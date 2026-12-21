import { toBlob } from 'html-to-image';
import JSZip from 'jszip';
import { Confession } from '../types';

export function buildInstagramCaption(confession: Confession): string {
  const teaser =
    confession.text.length > 140
      ? `${confession.text.slice(0, 137).trim()}...`
      : confession.text.trim();

  return [
    `Confession #${confession.number} (${confession.category})`,
    '',
    `"${teaser}"`,
    '',
    'Relate? Comment 🙋',
    'Confess anonymously — link in bio.',
    '',
    '#ShardagramAgra #ShardaUniversityAgra #ShardaConfessions #AgraStudents #CampusLife #StudentConfessions',
  ].join('\n');
}

export function buildCarouselCaption(confessions: Confession[]): string {
  const nums = confessions.map((c) => `#${c.number}`).join(', ');
  return [
    `Late-night confession drop: ${nums} ✨`,
    '',
    'Swipe through and drop the number you relate to the most in the comments 🙋',
    'Confess anonymously — link in bio.',
    '',
    '#ShardagramAgra #ShardaUniversityAgra #ShardaConfessions #CampusLife #AgraStudents',
  ].join('\n');
}

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap';

let cachedFontEmbedCSS: string | null = null;

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
    reader.readAsDataURL(blob);
  });
}

async function getFontEmbedCSS(): Promise<string> {
  if (cachedFontEmbedCSS !== null) return cachedFontEmbedCSS;
  try {
    const res = await fetch(GOOGLE_FONTS_URL, { mode: 'cors' });
    if (!res.ok) throw new Error('Font stylesheet fetch failed');
    const css = await res.text();
    const urlMatches = Array.from(new Set(css.match(/url\((https:\/\/[^)]+)\)/g) || []));
    const replacements = await Promise.all(
      urlMatches.map(async (raw) => {
        const cleanUrl = raw.slice(4, -1).replace(/^['"]|['"]$/g, '');
        try {
          const fontRes = await fetch(cleanUrl, { mode: 'cors' });
          if (!fontRes.ok) return null;
          const fontBlob = await fontRes.blob();
          const dataUrl = await blobToDataUrl(fontBlob);
          return dataUrl ? { raw, replacement: `url(${dataUrl})` } : null;
        } catch {
          return null;
        }
      })
    );
    let inlined = css;
    for (const item of replacements) {
      if (item) {
        inlined = inlined.split(item.raw).join(item.replacement);
      }
    }
    cachedFontEmbedCSS = inlined;
    return inlined;
  } catch {
    cachedFontEmbedCSS = '';
    return '';
  }
}

export async function renderElementToPngBlob(
  el: HTMLElement,
  width: number,
  height: number,
  backgroundColor = '#FBF8F3'
): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed even if font readiness check fails
    }
  }
  const fontEmbedCSS = await getFontEmbedCSS();
  const blob = await toBlob(el, {
    width,
    height,
    pixelRatio: 1,
    cacheBust: false,
    backgroundColor,
    ...(fontEmbedCSS ? { fontEmbedCSS } : { skipFonts: true }),
  });
  if (!blob) throw new Error('Could not render image');
  return blob;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export async function downloadElementAsPng(
  el: HTMLElement,
  filename: string,
  width: number,
  height: number,
  backgroundColor = '#FBF8F3'
): Promise<void> {
  const blob = await renderElementToPngBlob(el, width, height, backgroundColor);
  downloadBlob(blob, filename);
}

export async function shareImageBlob(
  blob: Blob,
  filename: string,
  title: string,
  text: string
): Promise<'shared' | 'downloaded' | 'cancelled'> {
  try {
    const file = new File([blob], filename, { type: 'image/png' });
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({ files: [file], title, text });
      return 'shared';
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return 'cancelled';
    }
    // Fall through to direct download when native file share fails
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}

export async function downloadCarouselZip(
  elements: { el: HTMLElement; name: string }[],
  width: number,
  height: number,
  zipName: string
): Promise<void> {
  const zip = new JSZip();
  const fontEmbedCSS = await getFontEmbedCSS();
  for (const item of elements) {
    const blob = await toBlob(item.el, {
      width,
      height,
      pixelRatio: 1,
      cacheBust: false,
      backgroundColor: '#FBF8F3',
      ...(fontEmbedCSS ? { fontEmbedCSS } : { skipFonts: true }),
    });
    if (blob) {
      zip.file(item.name, blob);
    }
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipName;
  a.click();
  URL.revokeObjectURL(url);
}
