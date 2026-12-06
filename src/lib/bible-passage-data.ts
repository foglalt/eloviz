import "server-only";
import { BIBLE_TRANSLATION_NAME, bibleBookByCode, bibleBookBySlug, bibleChapterNeighbours, bibleVerseHref } from "./bible-core";
import { bibleEdition, getBibleTextRange, listBibleBooks } from "./bible-text";
import type { BiblePassage, BiblePassageRequest } from "./bible-passage-core";

export async function getBiblePassage(range: BiblePassageRequest): Promise<BiblePassage | null> {
  const book = bibleBookByCode(range.bookCode);
  if (!book) return null;
  const [chapterTexts, books] = await Promise.all([
    getBibleTextRange(book.code, range.startChapter, range.endChapter),
    listBibleBooks(),
  ]);
  const verses = chapterTexts.flatMap((chapter) => chapter.verses);
  if (!verses.some((verse) => verse.osis === range.osisStart)
    || (!range.wholeChapter && !verses.some((verse) => verse.osis === range.osisEnd))) return null;
  const selectedEnd = range.wholeChapter ? verses[verses.length - 1].osis : range.osisEnd;
  const chapters = chapterTexts.map(({ number, verses }) => ({
    number,
    label: `${book.name} ${number}`,
    verses: verses.map((verse) => ({ ...verse, selected: range.wholeChapter
      || (number * 1000 + verse.number >= range.startChapter * 1000 + range.startVerse
        && number * 1000 + verse.number <= range.endChapter * 1000 + range.endVerse) })),
  }));
  const counts = new Map(books.map((item) => [item.slug, item.chapters]));
  const previous = bibleChapterNeighbours(book.slug, range.startChapter, counts).previous;
  const next = bibleChapterNeighbours(book.slug, range.endChapter, counts).next;
  const neighbour = (point: typeof previous) => point ? {
    label: `${bibleBookBySlug(point.slug)!.name} ${point.chapter}`,
    query: `${bibleBookBySlug(point.slug)!.name} ${point.chapter}`,
  } : null;
  return { label: range.wholeChapter ? `${book.name} ${range.startChapter}` : range.displayLabel,
    translation: BIBLE_TRANSLATION_NAME, attribution: bibleEdition.attribution, sourceUrl: bibleEdition.sourceUrl,
    href: bibleVerseHref(range.osisStart)!, selectedStart: range.osisStart, selectedEnd,
    chapters, previous: neighbour(previous), next: neighbour(next) };
}
