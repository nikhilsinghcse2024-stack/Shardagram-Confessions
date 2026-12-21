import { Category, Confession, PastelKey, REACTION_META } from '../types';

export type StoryThemeId = 'paper' | 'peach' | 'lavender' | 'mint' | 'butter' | 'night';

export interface StoryThemeSpec {
  id: StoryThemeId;
  label: string;
  swatchBg: string;
  canvasBg: string;
  dotColor: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accentText: string;
  doodleA: string;
  doodleB: string;
  tapeBg: string;
  tapeBorder: string;
  divider: string;
  invertLogo: boolean;
  chipBg: string;
  badgeShadow: string;
}

const LIGHT_PASTELS: Record<PastelKey, string> = {
  peach: '#FFD9C7',
  lavender: '#E3D9FF',
  mint: '#D3F0E4',
  butter: '#FFF1B8',
};

const DARK_PASTELS: Record<PastelKey, string> = {
  peach: '#3B2822',
  lavender: '#2C2540',
  mint: '#1D352E',
  butter: '#3A321B',
};

export const STORY_THEME_OPTIONS: { id: StoryThemeId; label: string; swatch: string }[] = [
  { id: 'paper', label: 'Paper', swatch: '#FBF8F3' },
  { id: 'peach', label: 'Peach', swatch: '#FFD9C7' },
  { id: 'lavender', label: 'Lavender', swatch: '#E3D9FF' },
  { id: 'mint', label: 'Mint', swatch: '#D3F0E4' },
  { id: 'butter', label: 'Butter', swatch: '#FFF1B8' },
  { id: 'night', label: 'Night', swatch: '#17151F' },
];

export const VIBE_STICKERS = [
  { id: 'tea', label: 'Spilled the tea ☕' },
  { id: 'classic', label: 'Campus classic 🎓' },
  { id: 'late', label: '2 AM thought 🌙' },
  { id: 'crush', label: 'Who is this? 👀' },
  { id: 'real', label: 'Real talk 💯' },
  { id: 'vibes', label: 'No names, just vibes 🤫' },
  { id: 'none', label: 'No sticker' },
] as const;

export type VibeStickerId = (typeof VIBE_STICKERS)[number]['id'];

export function defaultStickerForCategory(category: Category): VibeStickerId {
  switch (category) {
    case 'Crush':
      return 'crush';
    case 'Hostel':
      return 'late';
    case 'Canteen':
    case 'Campus life':
    case 'Exams':
      return 'classic';
    case 'Funny':
      return 'tea';
    case 'Regret':
    case 'Wholesome':
      return 'real';
    default:
      return 'vibes';
  }
}

export function getStoryThemeSpec(theme: StoryThemeId, pastel: PastelKey): StoryThemeSpec {
  switch (theme) {
    case 'peach':
      return {
        id: 'peach',
        label: 'Peach',
        swatchBg: '#FFD9C7',
        canvasBg: '#FFD9C7',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: 'rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFF1B8',
        doodleB: '#E3D9FF',
        tapeBg: 'rgba(255,241,184,0.9)',
        tapeBorder: 'rgba(23,21,31,0.2)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
        badgeShadow: 'rgba(23,21,31,0.15)',
      };
    case 'lavender':
      return {
        id: 'lavender',
        label: 'Lavender',
        swatchBg: '#E3D9FF',
        canvasBg: '#E3D9FF',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: 'rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFD9C7',
        doodleB: '#D3F0E4',
        tapeBg: 'rgba(255,217,199,0.9)',
        tapeBorder: 'rgba(23,21,31,0.2)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
        badgeShadow: 'rgba(23,21,31,0.15)',
      };
    case 'mint':
      return {
        id: 'mint',
        label: 'Mint',
        swatchBg: '#D3F0E4',
        canvasBg: '#D3F0E4',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: 'rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFF1B8',
        doodleB: '#FFD9C7',
        tapeBg: 'rgba(227,217,255,0.9)',
        tapeBorder: 'rgba(23,21,31,0.2)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
        badgeShadow: 'rgba(23,21,31,0.15)',
      };
    case 'butter':
      return {
        id: 'butter',
        label: 'Butter',
        swatchBg: '#FFF1B8',
        canvasBg: '#FFF1B8',
        dotColor: 'rgba(23,21,31,0.085)',
        cardBg: '#FFFFFF',
        cardBorder: '#17151F',
        cardShadow: 'rgba(23,21,31,0.14)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#D3F0E4',
        doodleB: '#E3D9FF',
        tapeBg: 'rgba(211,240,228,0.92)',
        tapeBorder: 'rgba(23,21,31,0.2)',
        divider: 'rgba(23,21,31,0.14)',
        invertLogo: false,
        chipBg: '#FBF8F3',
        badgeShadow: 'rgba(23,21,31,0.15)',
      };
    case 'night':
      return {
        id: 'night',
        label: 'Night',
        swatchBg: '#17151F',
        canvasBg: '#121019',
        dotColor: 'rgba(245,242,236,0.07)',
        cardBg: DARK_PASTELS[pastel] || '#2C2540',
        cardBorder: 'rgba(245,242,236,0.84)',
        cardShadow: 'rgba(0,0,0,0.46)',
        ink: '#F5F2EC',
        inkSoft: '#C9C3D6',
        accent: '#FF886A',
        accentText: '#17151F',
        doodleA: '#FF886A',
        doodleB: '#3A321B',
        tapeBg: 'rgba(255,136,106,0.88)',
        tapeBorder: 'rgba(245,242,236,0.32)',
        divider: 'rgba(245,242,236,0.2)',
        invertLogo: true,
        chipBg: '#1B1825',
        badgeShadow: 'rgba(0,0,0,0.45)',
      };
    case 'paper':
    default:
      return {
        id: 'paper',
        label: 'Paper',
        swatchBg: '#FBF8F3',
        canvasBg: '#FBF8F3',
        dotColor: 'rgba(23,21,31,0.075)',
        cardBg: LIGHT_PASTELS[pastel] || '#FFD9C7',
        cardBorder: '#17151F',
        cardShadow: 'rgba(23,21,31,0.12)',
        ink: '#17151F',
        inkSoft: '#4A4658',
        accent: '#FF7A59',
        accentText: '#17151F',
        doodleA: '#FFF1B8',
        doodleB: '#E3D9FF',
        tapeBg: 'rgba(255,255,255,0.86)',
        tapeBorder: 'rgba(23,21,31,0.22)',
        divider: 'rgba(23,21,31,0.16)',
        invertLogo: false,
        chipBg: '#FFFFFF',
        badgeShadow: 'rgba(23,21,31,0.14)',
      };
  }
}

const LOGO_PATH = '/assets/aistudio/1000268062-removebg-preview__1__e1161f3d.png';
const DISPLAY_FONT = "'Bricolage Grotesque', 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";
const BODY_FONT = "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif";

let logoPromise: Promise<HTMLImageElement | null> | null = null;
let invertedLogoCanvas: HTMLCanvasElement | null = null;

function loadLogo(): Promise<HTMLImageElement | null> {
  if (logoPromise) return logoPromise;
  logoPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (val: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = setTimeout(() => {
      logoPromise = null;
      finish(null);
    }, 4000);
    const img = new Image();
    img.onload = () => {
      clearTimeout(timer);
      finish(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      logoPromise = null;
      finish(null);
    };
    img.src = LOGO_PATH;
  });
  return logoPromise;
}

function getInvertedLogoCanvas(img: HTMLImageElement): HTMLCanvasElement {
  if (invertedLogoCanvas) return invertedLogoCanvas;
  const w = img.naturalWidth || 500;
  const h = img.naturalHeight || 500;
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return off;
  octx.drawImage(img, 0, 0, w, h);
  try {
    const imageData = octx.getImageData(0, 0, w, h);
    const d = imageData.data;
    // Matches CSS: filter: invert(1) hue-rotate(180deg)
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const ir = 255 - d[i];
      const ig = 255 - d[i + 1];
      const ib = 255 - d[i + 2];
      const r = -0.574 * ir + 1.43 * ig + 0.144 * ib;
      const g = 0.426 * ir + 0.43 * ig + 0.144 * ib;
      const b = 0.426 * ir + 1.43 * ig - 0.856 * ib;
      d[i] = Math.max(0, Math.min(255, Math.round(r)));
      d[i + 1] = Math.max(0, Math.min(255, Math.round(g)));
      d[i + 2] = Math.max(0, Math.min(255, Math.round(b)));
    }
    octx.putImageData(imageData, 0, 0);
  } catch {
    // keep un-inverted if getImageData fails
  }
  invertedLogoCanvas = off;
  return off;
}

async function ensureFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load(`800 56px 'Bricolage Grotesque'`),
        document.fonts.load(`700 34px 'Bricolage Grotesque'`),
        document.fonts.load(`700 28px 'DM Sans'`),
        document.fonts.load(`500 48px 'DM Sans'`),
        document.fonts.ready,
      ]),
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]);
  } catch {
    // Proceed cleanly with loaded/fallback fonts
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawStarDoodle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke: string,
  rotationDeg: number
): void {
  const scale = size / 48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.translate(-24, -24);
  ctx.beginPath();
  ctx.moveTo(24, 4);
  ctx.bezierCurveTo(25.6, 15.6, 32.4, 22.4, 44, 24);
  ctx.bezierCurveTo(32.4, 25.6, 25.6, 32.4, 24, 44);
  ctx.bezierCurveTo(22.4, 32.4, 15.6, 25.6, 4, 24);
  ctx.bezierCurveTo(15.6, 22.4, 22.4, 15.6, 24, 4);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawCircleDoodle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke: string,
  highlightColor?: string
): void {
  const scale = size / 40;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  if (highlightColor) {
    ctx.beginPath();
    ctx.arc(-6, -6, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = highlightColor;
    ctx.globalAlpha = 0.22;
    ctx.fill();
  }
  ctx.restore();
}

function drawWavyUnderline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  stroke: string
): void {
  const sx = width / 260;
  const sy = height / 18;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.beginPath();
  ctx.moveTo(4, 11);
  ctx.bezierCurveTo(16, 5.5, 28, 12, 40, 11.5);
  ctx.bezierCurveTo(50, 11, 56, 10, 62, 9);
  ctx.bezierCurveTo(84, 2, 104, 15, 128, 8);
  ctx.bezierCurveTo(152, 1, 174, 15, 198, 8);
  ctx.bezierCurveTo(222, 1, 240, 13, 256, 7);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        // Break single ultra-long words cleanly
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const char of Array.from(word)) {
            const next = chunk + char;
            if (ctx.measureText(next).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = char;
            } else {
              chunk = next;
            }
          }
          current = chunk;
        } else {
          current = word;
        }
      }
    }
    if (current) lines.push(current);
  }

  return lines.length > 0 ? lines : [''];
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Could not encode PNG blob'));
        },
        'image/png',
        1
      );
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const parts = dataUrl.split(',');
      const binary = atob(parts[1]);
      const arr = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
      resolve(new Blob([arr], { type: 'image/png' }));
    } catch (err) {
      reject(err);
    }
  });
}

export async function renderStoryCardToPngBlob(params: {
  confession: Confession;
  theme: StoryThemeId;
  stickerId: VibeStickerId;
}): Promise<{ blob: Blob; dataUrl: string; canvasBg: string }> {
  const { confession, theme, stickerId } = params;
  const palette = getStoryThemeSpec(theme, confession.pastel);
  const sticker =
    stickerId === 'none'
      ? null
      : VIBE_STICKERS.find((s) => s.id === stickerId)?.label || null;

  await ensureFontsReady();
  const logoImg = await loadLogo();

  const W = 1080;
  const H = 1920;
  const padX = 68;
  const padTop = 215;
  const padBottom = 205;
  const innerW = W - padX * 2; // 944px

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // 1. Canvas background + playful dot grid
  ctx.fillStyle = palette.canvasBg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = palette.dotColor;
  const step = 44;
  for (let y = 22; y < H; y += step) {
    for (let x = 22; x < W; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Decorative doodles
  drawStarDoodle(ctx, W - 116, 178, 104, palette.doodleA, palette.cardBorder, 12);
  drawCircleDoodle(ctx, 83, H - 381, 82, palette.doodleB, palette.cardBorder, palette.ink);
  drawStarDoodle(ctx, 68, 502, 64, palette.accent, palette.cardBorder, -16);
  drawCircleDoodle(ctx, W - 75, H - 477, 54, palette.accent, palette.cardBorder);

  // 3. Brand Header (Logo + "Shardagram Agra" + "Confession Wall" + underline + #number)
  const headerCenterY = padTop + 100;
  let textStartX = padX;

  if (logoImg) {
    const logoSize = 264;
    const logoDrawX = padX - 28;
    const logoDrawY = headerCenterY - logoSize / 2;
    const source = palette.invertLogo ? getInvertedLogoCanvas(logoImg) : logoImg;
    ctx.drawImage(source, logoDrawX, logoDrawY, logoSize, logoSize);
    textStartX = logoDrawX + logoSize - 10;
  }

  // Number badge on right (measure first so title can't collide)
  ctx.font = `800 36px ${DISPLAY_FONT}`;
  const numText = `#${confession.number}`;
  const numW = ctx.measureText(numText).width + 60;
  const numH = 68;
  const numCx = W - padX - numW / 2;
  const numCy = headerCenterY - 2;

  ctx.save();
  ctx.translate(numCx, numCy);
  ctx.rotate((4 * Math.PI) / 180);
  // Badge shadow
  roundRectPath(ctx, -numW / 2, -numH / 2 + 6, numW, numH, numH / 2);
  ctx.fillStyle = palette.badgeShadow;
  ctx.fill();
  // Badge fill & border
  roundRectPath(ctx, -numW / 2, -numH / 2, numW, numH, numH / 2);
  ctx.fillStyle = palette.accent;
  ctx.fill();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = palette.accentText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(numText, 0, 2);
  ctx.restore();

  // Brand title & subtitle (shrink slightly only if an unusually huge confession # steals width)
  const maxTitleW = W - padX - numW - 22 - textStartX;
  let titleSize = 56;
  ctx.font = `800 ${titleSize}px ${DISPLAY_FONT}`;
  while (titleSize > 40 && ctx.measureText('Shardagram Agra').width > maxTitleW) {
    titleSize -= 2;
    ctx.font = `800 ${titleSize}px ${DISPLAY_FONT}`;
  }
  const titleWidth = ctx.measureText('Shardagram Agra').width;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Shardagram Agra', textStartX, headerCenterY - 6);

  ctx.font = `700 34px ${DISPLAY_FONT}`;
  ctx.fillStyle = palette.inkSoft;
  ctx.fillText('Confession Wall', textStartX, headerCenterY + 38);

  const underlineW = Math.min(360, Math.max(240, titleWidth * 0.78));
  drawWavyUnderline(ctx, textStartX, headerCenterY + 50, underlineW, 18, palette.accent);

  // 4. Footer geometry (measured now so card knows exact vertical space available)
  const footerTopY = H - padBottom - 110;
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerTopY);
  ctx.lineTo(W - padX, footerTopY);
  ctx.stroke();

  const footerContentY = footerTopY + 58;
  ctx.font = `800 36px ${DISPLAY_FONT}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('@shardagram.agra', padX, footerContentY - 4);

  ctx.font = `400 24px ${BODY_FONT}`;
  ctx.fillStyle = palette.inkSoft;
  ctx.fillText('No names · No logins · By Sharda Agra Students', padX, footerContentY + 34);

  ctx.font = `800 26px ${DISPLAY_FONT}`;
  const ctaText = 'Send yours';
  const ctaW = ctx.measureText(ctaText).width + 58;
  const ctaH = 60;
  const ctaX = W - padX - ctaW;
  const ctaY = footerContentY - 24;
  roundRectPath(ctx, ctaX, ctaY, ctaW, ctaH, ctaH / 2);
  ctx.fillStyle = palette.accent;
  ctx.fill();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = palette.accentText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(ctaText, ctaX + ctaW / 2, ctaY + ctaH / 2 + 1);

  // 5. Measure & auto-fit Main Confession Card in vertical middle area
  const middleTop = headerCenterY + 132;
  const middleBottom = footerTopY - 48;
  const maxCardAreaH = middleBottom - middleTop;
  const cardW = innerW - 12; // small side safety for tilt
  const cardPadX = 64;
  const bodyMaxW = cardW - cardPadX * 2;
  const promptGap = sticker ? 62 : 44;
  const promptLineH = 40;
  const maxCardH = maxCardAreaH - promptGap - promptLineH - 42;

  const trimmed = confession.text.trim();
  const topReactions = REACTION_META.map((r) => ({
    emoji: r.emoji,
    count: confession.reactions[r.key] || 0,
  }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  const reactionItems = [
    `🙋 ${confession.relateCount} related`,
    ...topReactions.map((r) => `·  ${r.emoji} ${r.count}`),
  ];

  // Auto-size confession font so card always fits comfortably without clipping
  const fontCandidates = [58, 52, 48, 44, 40, 36, 32, 28];
  let chosenFontSize = 36;
  let chosenLineH = 48;
  let bodyLines: string[] = [];
  let cardPadTop = 68;
  let cardPadBottom = sticker ? 74 : 58;
  let sectionGap = 26;
  let cardH = 400;
  let reactionLines: string[][] = [];

  for (const size of fontCandidates) {
    const lh = Math.round(size * (size <= 38 ? 1.36 : 1.32));
    ctx.font = `500 ${size}px ${BODY_FONT}`;
    const lines = wrapTextLines(ctx, trimmed, bodyMaxW);

    ctx.font = `700 28px ${BODY_FONT}`;
    const rLines: string[][] = [[]];
    let rx = 0;
    for (const item of reactionItems) {
      const iw = ctx.measureText(item).width;
      if (rx > 0 && rx + 18 + iw > bodyMaxW) {
        rLines.push([item]);
        rx = iw;
      } else {
        rLines[rLines.length - 1].push(item);
        rx = rx > 0 ? rx + 18 + iw : iw;
      }
    }

    const compact = size <= 38;
    const pTop = compact ? 54 : 68;
    const pBot = sticker ? (compact ? 64 : 74) : compact ? 48 : 58;
    const gap = compact ? 20 : 26;
    const metaH = 46;
    const replyH = confession.replyTo ? 34 + gap * 0.5 : 0;
    const quoteH = 54;
    const bodyH = lines.length * lh;
    const reactH = 24 + rLines.length * 38;
    const totalH = pTop + metaH + replyH + quoteH + bodyH + reactH + gap * 3 + pBot;

    chosenFontSize = size;
    chosenLineH = lh;
    bodyLines = lines;
    cardPadTop = pTop;
    cardPadBottom = pBot;
    sectionGap = gap;
    cardH = totalH;
    reactionLines = rLines;

    if (totalH <= maxCardH) {
      break;
    }
  }

  // Center card + prompt vertically in the middle zone
  const groupH = cardH + promptGap + promptLineH;
  const cardTopY = middleTop + Math.max(24, (maxCardAreaH - groupH) / 2);
  const cardCenterX = W / 2;
  const cardCenterY = cardTopY + cardH / 2;

  ctx.save();
  ctx.translate(cardCenterX, cardCenterY);
  ctx.rotate((-1.1 * Math.PI) / 180);

  // Card offset pop shadow
  roundRectPath(ctx, -cardW / 2 + 12, -cardH / 2 + 14, cardW, cardH, 48);
  ctx.fillStyle = palette.cardShadow;
  ctx.fill();

  // Card surface + crisp border
  roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 48);
  ctx.fillStyle = palette.cardBg;
  ctx.fill();
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Inside card drawing cursor (relative to card center)
  const left = -cardW / 2 + cardPadX;
  const right = cardW / 2 - cardPadX;
  let y = -cardH / 2 + cardPadTop;

  // Card meta header
  ctx.font = `700 28px ${BODY_FONT}`;
  ctx.fillStyle = palette.inkSoft;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${confession.category}  ·  Sharda University Agra`, left, y + 20);

  if (confession.mood) {
    ctx.font = `400 46px ${BODY_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(confession.mood, right, y + 20);
  }
  y += 46 + (confession.replyTo ? sectionGap * 0.55 : sectionGap);

  if (confession.replyTo) {
    ctx.font = `600 26px ${BODY_FONT}`;
    ctx.fillStyle = palette.inkSoft;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Replying to confession #${confession.replyTo}`, left, y);
    y += 34 + sectionGap * 0.65;
  }

  // Chunky opening quote mark
  ctx.font = `800 108px ${DISPLAY_FONT}`;
  ctx.fillStyle = palette.accent;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('“', left - 4, y + 66);
  y += 58;

  // Confession body text
  ctx.font = `500 ${chosenFontSize}px ${BODY_FONT}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  for (const line of bodyLines) {
    if (line) {
      ctx.fillText(line, left, y);
    }
    y += chosenLineH;
  }

  y += sectionGap;

  // Divider above reactions
  ctx.strokeStyle = palette.divider;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left, y);
  ctx.lineTo(right, y);
  ctx.stroke();
  y += 22;

  // Reactions strip
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  for (const rLine of reactionLines) {
    let rx = left;
    for (let idx = 0; idx < rLine.length; idx++) {
      const part = rLine[idx];
      const isPrimary = idx === 0 && rLine === reactionLines[0];
      ctx.font = `${isPrimary ? 700 : 600} ${isPrimary ? 28 : 26}px ${BODY_FONT}`;
      ctx.fillStyle = isPrimary ? palette.ink : palette.inkSoft;
      ctx.fillText(part, rx, y);
      rx += ctx.measureText(part).width + 18;
    }
    y += 38;
  }

  // Masking tape strip centered on top edge of card
  ctx.save();
  ctx.translate(0, -cardH / 2 - 2);
  ctx.rotate((-1.4 * Math.PI) / 180);
  roundRectPath(ctx, -112, -23, 224, 46, 8);
  ctx.fillStyle = palette.tapeBg;
  ctx.fill();
  ctx.strokeStyle = palette.tapeBorder;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Optional tilted vibe sticker badge at bottom-right
  if (sticker) {
    ctx.save();
    ctx.font = `800 26px ${DISPLAY_FONT}`;
    const stW = ctx.measureText(sticker).width + 56;
    const stH = 56;
    const stCx = cardW / 2 - 44 - stW / 2;
    const stCy = cardH / 2 + 2;
    ctx.translate(stCx, stCy);
    ctx.rotate((3.5 * Math.PI) / 180);
    // Sticker shadow
    roundRectPath(ctx, -stW / 2, -stH / 2 + 7, stW, stH, stH / 2);
    ctx.fillStyle = palette.badgeShadow;
    ctx.fill();
    // Sticker body
    roundRectPath(ctx, -stW / 2, -stH / 2, stW, stH, stH / 2);
    ctx.fillStyle = palette.chipBg;
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sticker, 0, 1);
    ctx.restore();
  }

  ctx.restore();

  // 6. Playful engagement prompt right beneath card
  ctx.font = `700 32px ${DISPLAY_FONT}`;
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.92;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Seen this on campus too? Drop yours anonymously', W / 2, cardTopY + cardH + promptGap + 24);
  ctx.globalAlpha = 1;

  const blob = await canvasToPngBlob(canvas);
  const dataUrl = canvas.toDataURL('image/png');
  return { blob, dataUrl, canvasBg: palette.canvasBg };
}
