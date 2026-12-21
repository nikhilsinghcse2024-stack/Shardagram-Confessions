import { DEFAULT_BANNED_WORDS, ScreeningResult } from '../types';
import { runRegexAndKeywordScreening } from './moderation';

const RATE_WINDOW_MS = 60 * 60 * 1000;

function checkLocalRateLimit(
  storageKey: string,
  maxPerHour: number
): { allowed: boolean; cooldownMinutes: number } {
  const limit = Math.max(1, Math.min(20, Math.floor(maxPerHour || 3)));
  const now = Date.now();
  try {
    const raw = localStorage.getItem(storageKey);
    const prev = raw ? (JSON.parse(raw) as number[]) : [];
    const active = prev.filter((t) => typeof t === 'number' && now - t < RATE_WINDOW_MS);
    if (active.length >= limit) {
      const oldest = Math.min(...active);
      const remainingMs = Math.max(60_000, RATE_WINDOW_MS - (now - oldest));
      return { allowed: false, cooldownMinutes: Math.ceil(remainingMs / 60_000) };
    }
    return { allowed: true, cooldownMinutes: 0 };
  } catch {
    return { allowed: true, cooldownMinutes: 0 };
  }
}

function recordLocalRateLimit(storageKey: string): void {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(storageKey);
    const prev = raw ? (JSON.parse(raw) as number[]) : [];
    const active = prev.filter((t) => typeof t === 'number' && now - t < RATE_WINDOW_MS);
    active.push(now);
    localStorage.setItem(storageKey, JSON.stringify(active));
  } catch {
    // ignore storage errors
  }
}

function isJsonResponse(resp: Response): boolean {
  const ct = resp.headers.get('content-type') || '';
  return ct.includes('application/json');
}

function runLocalConfessionScreening(params: {
  text: string;
  honeypot: string;
  elapsedMs: number;
  rateLimitPerHour: number;
}): { ok: boolean; result: ScreeningResult } {
  if (params.honeypot.trim().length > 0) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Submission blocked by spam protection.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        message: 'Something looked automated. Please refresh and try again.',
      },
    };
  }

  if (params.elapsedMs < 1500) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Submitted too quickly.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        message: 'Please take a moment to review your confession before sending.',
      },
    };
  }

  const cleanText = params.text.trim();
  if (cleanText.length < 20 || cleanText.length > 600) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Confession must be between 20 and 600 characters.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        message: 'Please write between 20 and 600 characters.',
      },
    };
  }

  const rlKey = 'shardagram_rl_confess';
  const rl = checkLocalRateLimit(rlKey, params.rateLimitPerHour);
  if (!rl.allowed) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Rate limit reached.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        cooldownMinutes: rl.cooldownMinutes,
        message: `You've sent a few confessions recently. Please wait about ${rl.cooldownMinutes} minute${rl.cooldownMinutes === 1 ? '' : 's'} before posting again.`,
      },
    };
  }

  const check = runRegexAndKeywordScreening(cleanText, DEFAULT_BANNED_WORDS);
  if (check.selfHarm) {
    return {
      ok: true,
      result: {
        decision: 'care',
        risk: 'review',
        reasons: check.reasons,
        flaggedPhrases: check.flaggedPhrases,
        containsPersonalInfo: check.containsPersonalInfo,
        selfHarm: true,
      },
    };
  }

  if (check.blocked) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: check.reasons,
        flaggedPhrases: check.flaggedPhrases,
        containsPersonalInfo: check.containsPersonalInfo,
        selfHarm: false,
        message:
          check.reasons.join(' ') ||
          'Please remove personal details or blocked words and try again.',
      },
    };
  }

  recordLocalRateLimit(rlKey);
  return {
    ok: true,
    result: {
      decision: 'approve',
      risk: 'ok',
      reasons: [],
      flaggedPhrases: [],
      containsPersonalInfo: false,
      selfHarm: false,
    },
  };
}

export async function screenConfessionSubmission(params: {
  text: string;
  category: string;
  mood?: string;
  replyTo?: number;
  honeypot: string;
  elapsedMs: number;
  deviceId: string;
  rateLimitPerHour: number;
}): Promise<{ ok: boolean; result: ScreeningResult }> {
  try {
    const resp = await fetch('/api/screen-confession', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (
      isJsonResponse(resp) &&
      (resp.ok || resp.status === 400 || resp.status === 422 || resp.status === 429)
    ) {
      const data = (await resp.json()) as ScreeningResult & { error?: string };
      return {
        ok: resp.ok,
        result: {
          ...data,
          message: data.message || data.error,
        },
      };
    }
  } catch {
    // Backend API unavailable (e.g. static hosting like Vercel) — fall back to local checks.
  }

  return runLocalConfessionScreening(params);
}

export async function screenCommentSubmission(params: {
  text: string;
  honeypot: string;
  deviceId: string;
}): Promise<{ ok: boolean; result: ScreeningResult }> {
  try {
    const resp = await fetch('/api/screen-comment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    if (
      isJsonResponse(resp) &&
      (resp.ok || resp.status === 400 || resp.status === 422 || resp.status === 429)
    ) {
      const data = (await resp.json()) as ScreeningResult & { error?: string };
      return {
        ok: resp.ok,
        result: {
          ...data,
          message: data.message || data.error,
        },
      };
    }
  } catch {
    // Backend API unavailable (e.g. static hosting like Vercel) — fall back to local checks.
  }

  if (params.honeypot.trim().length > 0) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Blocked by spam protection.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        message: 'Something looked automated. Please refresh and try again.',
      },
    };
  }

  const cleanText = params.text.trim();
  if (cleanText.length < 2 || cleanText.length > 300) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Comments must be between 2 and 300 characters.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        message: 'Comments must be between 2 and 300 characters.',
      },
    };
  }

  const rlKey = 'shardagram_rl_comment';
  const rl = checkLocalRateLimit(rlKey, 6);
  if (!rl.allowed) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: ['Rate limit reached.'],
        flaggedPhrases: [],
        containsPersonalInfo: false,
        selfHarm: false,
        message: `Please wait about ${rl.cooldownMinutes} minute${rl.cooldownMinutes === 1 ? '' : 's'} before commenting again.`,
      },
    };
  }

  const check = runRegexAndKeywordScreening(cleanText, DEFAULT_BANNED_WORDS);
  if (check.selfHarm) {
    return {
      ok: true,
      result: {
        decision: 'care',
        risk: 'review',
        reasons: check.reasons,
        flaggedPhrases: check.flaggedPhrases,
        containsPersonalInfo: false,
        selfHarm: true,
      },
    };
  }

  if (check.blocked) {
    return {
      ok: false,
      result: {
        decision: 'auto_reject',
        risk: 'reject',
        reasons: check.reasons,
        flaggedPhrases: check.flaggedPhrases,
        containsPersonalInfo: check.containsPersonalInfo,
        selfHarm: false,
        message:
          check.reasons.join(' ') ||
          'Please remove personal details or blocked words and try again.',
      },
    };
  }

  recordLocalRateLimit(rlKey);
  return {
    ok: true,
    result: {
      decision: 'approve',
      risk: 'ok',
      reasons: [],
      flaggedPhrases: [],
      containsPersonalInfo: false,
      selfHarm: false,
    },
  };
}
