import { NextRequest, NextResponse } from "next/server";
import { bibleBookByCode, bibleBookBySlug, bibleChapterPath, bibleVerseHref, parseBibleChapter, parseBibleLookup } from "@/lib/bible-core";
import { parseBiblePassageRequest } from "@/lib/bible-passage-core";
import { getBibleTextChapter, readableBiblePoints } from "@/lib/bible-text";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  const raw = query.get("q");
  let destination: string | null = null;
  if (raw !== null && raw.length <= 100) {
    const exact = parseBibleLookup(raw);
    const passage = exact ? null : parseBiblePassageRequest(query);
    if (passage?.wholeChapter) {
      const book = bibleBookByCode(passage.bookCode);
      if (book && await getBibleTextChapter(book.slug, String(passage.startChapter))) {
        destination = bibleChapterPath(book.slug, passage.startChapter);
      }
    } else {
      const range = exact ?? passage;
      if (range) {
        const points = await readableBiblePoints([range.osisStart, range.osisEnd]);
        if (points.has(range.osisStart) && points.has(range.osisEnd)) destination = bibleVerseHref(range.osisStart);
      }
    }
  } else if (raw === null) {
    const book = bibleBookBySlug(query.get("konyv") ?? "");
    const chapter = parseBibleChapter(query.get("fejezet") ?? "");
    if (book && chapter && await getBibleTextChapter(book.slug, String(chapter))) {
      destination = bibleChapterPath(book.slug, chapter);
    }
  }
  const response = NextResponse.redirect(new URL(destination ?? "/biblia#bible-reference-error", request.url), 303);
  response.headers.set("X-Robots-Tag", "noindex");
  return response;
}
