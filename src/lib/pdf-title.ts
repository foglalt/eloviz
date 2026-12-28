import type { PdfArticleLine } from './study-article.ts';

const lessonPrefix = /^\d+\s*\.\s*(?:lecke|melléklet|rész|fejezet)\b\s*(?:[–—:\-]\s*)?/iu;

export function withoutLessonNumber(value: string) {
  return value.replace(lessonPrefix, '').replace(/\s+/gu, ' ').trim();
}

// Prefer a prominent first-page heading, never a filename or an arbitrary
// opening paragraph. Uncertain documents keep the editable title field empty.
export function findPdfTitle(input: readonly PdfArticleLine[], documentTitle?: string) {
  const lines = input.filter((line) => /\p{L}/u.test(line.text) && line.y > 48)
    .toSorted((a, b) => b.y - a.y || a.x - b.x);
  if (!lines.length) return null;
  const sizes = lines.map((line) => line.fontSize).toSorted((a, b) => a - b);
  const bodySize = sizes[Math.floor(sizes.length / 2)];
  const start = lines.findIndex((line, index) => index < 8 && line.y > line.pageHeight * 0.55
    && (line.fontSize >= bodySize * 1.3 || lessonPrefix.test(line.text)));
  if (start < 0) return null;
  const first = lines[start];
  if (!lessonPrefix.test(first.text) && lines.slice(0, start).some((line) => (
    line.fontSize >= bodySize * 0.95 && (/[.!?…]$/u.test(line.text.trim()) || line.text.trim().split(/\s+/u).length > 8)
  ))) return null;
  const heading = [first];
  const displayTitle = () => withoutLessonNumber(heading.map((line) => line.text).join(' '));
  const expected = documentTitle ? withoutLessonNumber(documentTitle).toLocaleLowerCase('hu-HU') : '';
  for (const line of lines.slice(start + 1, start + 4)) {
    const previous = heading.at(-1)!;
    if (expected && displayTitle().toLocaleLowerCase('hu-HU') === expected) break;
    if (first.fontSize < bodySize * 1.3 && !expected) break;
    if (Math.abs(line.fontSize - first.fontSize) > 1 || previous.y - line.y > first.fontSize * 1.8) break;
    if (first.fontSize < bodySize * 1.3 && !expected.startsWith(withoutLessonNumber(`${displayTitle()} ${line.text}`).toLocaleLowerCase('hu-HU'))) break;
    heading.push(line);
  }
  const title = displayTitle();
  return title.length >= 2 && title.length <= 160 && /\p{L}/u.test(title) ? { title, lines: heading } : null;
}

export function titleFromPdfLines(input: readonly PdfArticleLine[]): string | null {
  return findPdfTitle(input)?.title ?? null;
}
