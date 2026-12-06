import Link from "next/link";
import { bibleBookBySlug, bibleBookPath, bibleChapterPath, bibleChapterNeighbours } from "@/lib/bible-core";
import type { listBibleBooks } from "@/lib/bible-text";

export function BibleReferenceForm({ error, compact = false }: { error?: string; compact?: boolean }) {
  return <form className="bible-reference-form" action="/biblia/megnyitas" method="get">
    <label htmlFor="bible-reference">Ugrás igehelyhez</label>
    <div>
      <input id="bible-reference" name="q" placeholder="Pl. Jn 3:16 vagy Jn 3" maxLength={100} required aria-describedby={error ? "bible-reference-error" : undefined} />
      <button className={compact ? "bible-tool" : "button"} type="submit">{compact ? "Ugrás" : "Megnyitás"}</button>
    </div>
    {error ? <p id="bible-reference-error" role="alert">{error}</p> : null}
  </form>;
}

type NavigationProps = { slug: string; chapter: number; books: Awaited<ReturnType<typeof listBibleBooks>> };

export function BibleNavigation({ slug, chapter, books }: NavigationProps) {
  return <details className="bible-chapter-picker">
    <summary className="bible-tool">Könyv és fejezet</summary>
    <div className="bible-chapter-picker__panel">
      <form action="/biblia/megnyitas" method="get" className="bible-selector">
        <label>Könyv<select name="konyv" defaultValue={slug}>{books.map((book) => (
          <option key={book.code} value={book.slug}>{book.name}</option>
        ))}</select></label>
        <label>Fejezet<input type="number" inputMode="numeric" name="fejezet" min={1} max={150} defaultValue={chapter} required /></label>
        <button className="bible-tool" type="submit">Olvasás</button>
      </form>
      <Link prefetch={false} className="bible-picker-link" href={bibleBookPath(slug)}>A könyv összes fejezete</Link>
      <BibleReferenceForm compact />
    </div>
  </details>;
}

export function BibleChapterPager({ slug, chapter, books }: NavigationProps) {
  const counts = new Map(books.map((book) => [book.slug, book.chapters]));
  const { previous, next } = bibleChapterNeighbours(slug, chapter, counts);
  function neighbourLabel(point: { slug: string; chapter: number }) {
    return [bibleBookBySlug(point.slug)?.name, point.chapter].join(" ");
  }
  return <nav className="bible-prev-next" aria-label="Fejezetváltás">
    {previous ? <Link prefetch={false} href={bibleChapterPath(previous.slug, previous.chapter)} rel="prev">
      <small>← Előző fejezet</small>{neighbourLabel(previous)}
    </Link> : <span />}
    {next ? <Link prefetch={false} href={bibleChapterPath(next.slug, next.chapter)} rel="next">
      <small>Következő fejezet →</small>{neighbourLabel(next)}
    </Link> : <span />}
  </nav>;
}
