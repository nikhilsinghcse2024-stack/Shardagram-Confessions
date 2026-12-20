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

export async function downloadElementAsPng(
  el: HTMLElement,
  filename: string,
  width: number,
  height: number
): Promise<void> {
  const blob = await toBlob(el, {
    width,
    height,
    pixelRatio: 1,
    cacheBust: true,
    backgroundColor: '#FBF8F3',
  });
  if (!blob) throw new Error('Could not render image');
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadCarouselZip(
  elements: { el: HTMLElement; name: string }[],
  width: number,
  height: number,
  zipName: string
): Promise<void> {
  const zip = new JSZip();
  for (const item of elements) {
    const blob = await toBlob(item.el, {
      width,
      height,
      pixelRatio: 1,
      cacheBust: true,
      backgroundColor: '#FBF8F3',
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
