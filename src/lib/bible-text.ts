import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { BIBLE_BOOKS, bibleBookByCode, bibleBookBySlug, parseBibleChapter } from "./bible-core.ts";
import source from "../../data/bible/karoli-1908-source.json" with { type: "json" };

type Verse = { osis: string; number: number; text: string };
type SourceVerse = { osis: string; book_code: string; chapter_number: number; verse_number: number; text: string };

export const bibleEdition = {
  name: source.name, attribution: source.attribution, licenceUrl: source.licenceUrl, sourceUrl: source.sourceUrl,
};

async function loadBibleText() {
  const zip = await readFile(join(process.cwd(), "data/bible/karoli-1908-reader.json.gz"));
  const rows = JSON.parse(gunzipSync(zip).toString("utf8")) as SourceVerse[];
  const books = new Map<string, Map<number, Verse[]>>();
  for (const row of rows) {
    let chapters = books.get(row.book_code);
    if (!chapters) { chapters = new Map(); books.set(row.book_code, chapters); }
    let verses = chapters.get(row.chapter_number);
    if (!verses) { verses = []; chapters.set(row.chapter_number, verses); }
    verses.push({ osis: row.osis, number: row.verse_number, text: row.text });
  }
  return books;
}

let corpus: ReturnType<typeof loadBibleText> | undefined;
function bibleText() {
  corpus ??= loadBibleText().catch((error: unknown) => { corpus = undefined; throw error; });
  return corpus;
}

export async function listBibleBooks() {
  const books = await bibleText();
  return BIBLE_BOOKS.flatMap((book) => {
    const chapters = books.get(book.code);
    return chapters ? [{ ...book, chapters: chapters.size }] : [];
  });
}

export async function listBibleChapters() {
  const books = await bibleText();
  return BIBLE_BOOKS.flatMap((book) => [...(books.get(book.code)?.keys() ?? [])]
    .map((chapter) => ({ slug: book.slug, chapter })));
}

export async function listBibleVerseNumbers() {
  const books = await bibleText();
  return Object.fromEntries([...books].map(([book, chapters]) => [
    book,
    Object.fromEntries([...chapters].map(([chapter, verses]) => [chapter, verses.map((verse) => verse.number)])),
  ]));
}

export async function getBibleTextChapter(slug: string, rawChapter: string) {
  const book = bibleBookBySlug(slug);
  const chapter = parseBibleChapter(rawChapter);
  if (!book || !chapter) return null;
  const verses = (await bibleText()).get(book.code)?.get(chapter);
  return verses ? { book, chapter, verses } : null;
}

export async function readableBiblePoints(points: string[]) {
  const books = await bibleText();
  return new Set(points.filter((point) => {
    const [code, chapter] = point.split(".");
    return books.get(code)?.get(Number(chapter))?.some((verse) => verse.osis === point);
  }));
}

export async function getBibleTextRange(bookCode: string, start: number, end: number) {
  const book = bibleBookByCode(bookCode);
  if (!book) return [];
  const chapters = (await bibleText()).get(book.code);
  return Array.from({ length: end - start + 1 }, (_, index) => {
    const number = start + index;
    return { number, verses: chapters?.get(number) ?? [] };
  }).filter(({ verses }) => verses.length > 0);
}
