import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { runRegexAndKeywordScreening } from './src/lib/moderation.ts';
import { DEFAULT_BANNED_WORDS, ScreeningResult } from './src/types.ts';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const RATE_LIMIT_SALT =
  process.env.RATE_LIMIT_SALT || crypto.randomBytes(32).toString('hex');

const DEFAULT_ADMIN_EMAILS = ['hello.bottlesup@gmail.com'];
const ADMIN_EMAILS = new Set(
  (process.env.ADMIN_EMAILS || DEFAULT_ADMIN_EMAILS.join(','))
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

// Short-lived in-memory rate limit buckets keyed ONLY by salted SHA-256 hashes (no raw IPs retained)
const rateBuckets = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;

function cleanupExpiredBuckets(now: number) {
  for (const [key, timestamps] of rateBuckets.entries()) {
    const active = timestamps.filter((t) => now - t < WINDOW_MS);
    if (active.length === 0) {
      rateBuckets.delete(key);
    } else {
      rateBuckets.set(key, active);
    }
  }
}

setInterval(() => cleanupExpiredBuckets(Date.now()), 10 * 60 * 1000).unref();

function getClientIpHash(req: Request, deviceId: string): string {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket.remoteAddress || 'unknown';
  return crypto
    .createHash('sha256')
    .update(`${RATE_LIMIT_SALT}|${rawIp}|${deviceId.slice(0, 64)}`)
    .digest('hex');
}

function checkAndRecordRateLimit(
  bucketKey: string,
  maxPerHour: number
): { allowed: boolean; cooldownMinutes: number } {
  const now = Date.now();
  const limit = Math.max(1, Math.min(20, Math.floor(maxPerHour || 3)));
  const existing = (rateBuckets.get(bucketKey) || []).filter(
    (t) => now - t < WINDOW_MS
  );
  if (existing.length >= limit) {
    const oldest = Math.min(...existing);
    const remainingMs = Math.max(60_000, WINDOW_MS - (now - oldest));
    return { allowed: false, cooldownMinutes: Math.ceil(remainingMs / 60_000) };
  }
  existing.push(now);
  rateBuckets.set(bucketKey, existing);
  return { allowed: true, cooldownMinutes: 0 };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/admin/allowlist-status', (req: Request, res: Response) => {
    const emailParam =
      typeof req.query.email === 'string'
        ? req.query.email.trim().toLowerCase()
        : '';
    res.json({
      allowed: Boolean(emailParam && ADMIN_EMAILS.has(emailParam)),
      configuredCount: ADMIN_EMAILS.size,
    });
  });

  app.post('/api/screen-confession', (req: Request, res: Response) => {
    try {
      const {
        text,
        honeypot,
        elapsedMs,
        deviceId,
        rateLimitPerHour,
      } = req.body ?? {};

      // Invisible honeypot check
      if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
        const result: ScreeningResult = {
          decision: 'auto_reject',
          risk: 'reject',
          reasons: ['Submission blocked by spam protection.'],
          flaggedPhrases: [],
          containsPersonalInfo: false,
          selfHarm: false,
          message: 'Something looked automated. Please refresh and try again.',
        };
        res.status(400).json(result);
        return;
      }

      if (typeof elapsedMs === 'number' && elapsedMs < 1500) {
        const result: ScreeningResult = {
          decision: 'auto_reject',
          risk: 'reject',
          reasons: ['Submitted too quickly.'],
          flaggedPhrases: [],
          containsPersonalInfo: false,
          selfHarm: false,
          message: 'Please take a moment to review your confession before sending.',
        };
        res.status(429).json(result);
        return;
      }

      if (typeof text !== 'string') {
        res.status(400).json({ error: 'Confession text is required.' });
        return;
      }

      const cleanText = text.trim();
      if (cleanText.length < 20 || cleanText.length > 600) {
        res.status(400).json({
          decision: 'auto_reject',
          risk: 'reject',
          reasons: ['Confession must be between 20 and 600 characters.'],
          flaggedPhrases: [],
          containsPersonalInfo: false,
          selfHarm: false,
          message: 'Please write between 20 and 600 characters.',
        } satisfies ScreeningResult);
        return;
      }

      // Rate limit using salted hash (raw IP is never stored or logged)
      const safeDevice = typeof deviceId === 'string' ? deviceId : 'anon';
      const bucketKey = `confess:${getClientIpHash(req, safeDevice)}`;
      const rl = checkAndRecordRateLimit(
        bucketKey,
        typeof rateLimitPerHour === 'number' ? rateLimitPerHour : 3
      );
      if (!rl.allowed) {
        res.status(429).json({
          decision: 'auto_reject',
          risk: 'reject',
          reasons: ['Rate limit reached.'],
          flaggedPhrases: [],
          containsPersonalInfo: false,
          selfHarm: false,
          cooldownMinutes: rl.cooldownMinutes,
          message: `You've sent a few confessions recently. Please wait about ${rl.cooldownMinutes} minute${rl.cooldownMinutes === 1 ? '' : 's'} before posting again.`,
        } satisfies ScreeningResult);
        return;
      }

      // Local safety checks: self-harm/crisis, phone numbers, emails, @handles, links, roll numbers, banned words
      const check = runRegexAndKeywordScreening(cleanText, DEFAULT_BANNED_WORDS);
      if (check.selfHarm) {
        res.json({
          decision: 'care',
          risk: 'review',
          reasons: check.reasons,
          flaggedPhrases: check.flaggedPhrases,
          containsPersonalInfo: check.containsPersonalInfo,
          selfHarm: true,
        } satisfies ScreeningResult);
        return;
      }

      if (check.blocked) {
        res.status(422).json({
          decision: 'auto_reject',
          risk: 'reject',
          reasons: check.reasons,
          flaggedPhrases: check.flaggedPhrases,
          containsPersonalInfo: check.containsPersonalInfo,
          selfHarm: false,
          message:
            check.reasons.join(' ') ||
            'Please remove personal details or blocked words and try again.',
        } satisfies ScreeningResult);
        return;
      }

      // Passed all local checks -> auto-publish as 'approved'
      res.json({
        decision: 'approve',
        risk: 'ok',
        reasons: [],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
      } satisfies ScreeningResult);
    } catch (error) {
      console.error('screen-confession error:', error);
      res.status(500).json({ error: 'Could not process submission.' });
    }
  });

  app.post('/api/screen-comment', (req: Request, res: Response) => {
    try {
      const { text, deviceId, honeypot } = req.body ?? {};
      if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
        res.status(400).json({ error: 'Blocked by spam protection.' });
        return;
      }
      if (typeof text !== 'string') {
        res.status(400).json({ error: 'Comment text is required.' });
        return;
      }
      const cleanText = text.trim();
      if (cleanText.length < 2 || cleanText.length > 300) {
        res.status(400).json({ error: 'Comments must be between 2 and 300 characters.' });
        return;
      }

      const safeDevice = typeof deviceId === 'string' ? deviceId : 'anon';
      const bucketKey = `comment:${getClientIpHash(req, safeDevice)}`;
      const rl = checkAndRecordRateLimit(bucketKey, 6);
      if (!rl.allowed) {
        res.status(429).json({
          error: `Please wait about ${rl.cooldownMinutes} minute${rl.cooldownMinutes === 1 ? '' : 's'} before commenting again.`,
        });
        return;
      }

      const check = runRegexAndKeywordScreening(cleanText, DEFAULT_BANNED_WORDS);
      if (check.selfHarm) {
        res.json({
          decision: 'care',
          selfHarm: true,
          risk: 'review',
          reasons: check.reasons,
          flaggedPhrases: check.flaggedPhrases,
          containsPersonalInfo: false,
        } satisfies ScreeningResult);
        return;
      }
      if (check.blocked) {
        res.status(422).json({
          decision: 'auto_reject',
          risk: 'reject',
          reasons: check.reasons,
          flaggedPhrases: check.flaggedPhrases,
          containsPersonalInfo: check.containsPersonalInfo,
          selfHarm: false,
          message:
            check.reasons.join(' ') ||
            'Please remove personal details or blocked words and try again.',
        } satisfies ScreeningResult);
        return;
      }

      res.json({
        decision: 'approve',
        risk: 'ok',
        reasons: [],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
      } satisfies ScreeningResult);
    } catch (error) {
      console.error('screen-comment error:', error);
      res.status(500).json({ error: 'Could not process comment.' });
    }
  });

  function getPublicOrigin(req: Request): string {
    const protoHeader = req.headers['x-forwarded-proto'];
    const proto =
      typeof protoHeader === 'string' && protoHeader.trim()
        ? protoHeader.split(',')[0].trim()
        : req.protocol || 'http';
    const host = req.headers.host || '';
    if (host && !host.startsWith('localhost') && !host.startsWith('127.0.0.1')) {
      return `${proto}://${host}`;
    }
    if (process.env.APP_URL && process.env.APP_URL.startsWith('http')) {
      return process.env.APP_URL.replace(/\/+$/, '');
    }
    return host ? `${proto}://${host}` : `http://localhost:${PORT}`;
  }

  function injectAbsolutePreviewUrls(html: string, req: Request): string {
    const origin = getPublicOrigin(req);
    const previewUrl = `${origin}/og-preview.png`;
    return html
      .replace(/content="\/og-preview\.png"/g, `content="${previewUrl}"`)
      .replace(/"image":\s*"\/og-preview\.png"/g, `"image": "${previewUrl}"`);
  }

  // Dev uses Vite middlewares; production serves built dist/
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    const htmlRoutes = new Set(['/', '/feed', '/wall', '/confess', '/top', '/rules', '/privacy', '/admin']);
    app.use(async (req: Request, res: Response, next) => {
      if (req.method === 'GET' && htmlRoutes.has(req.path)) {
        try {
          const raw = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
          const transformed = await vite.transformIndexHtml(req.originalUrl, raw);
          res
            .status(200)
            .set({ 'Content-Type': 'text/html; charset=utf-8' })
            .end(injectAbsolutePreviewUrls(transformed, req));
          return;
        } catch (err) {
          vite.ssrFixStacktrace(err as Error);
          next(err);
          return;
        }
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get(/^(?!\/api).*/, (req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        const raw = fs.readFileSync(indexHtml, 'utf-8');
        res
          .status(200)
          .set({ 'Content-Type': 'text/html; charset=utf-8' })
          .end(injectAbsolutePreviewUrls(raw, req));
      } else {
        res.status(404).send('App build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shardagram Confessions server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
