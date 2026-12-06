import type { Metadata } from "next";
import Link from "next/link";
import { BibleReferenceForm } from "@/components/bible-navigation";
import { BIBLE_TRANSLATION_NAME, bibleBookPath } from "@/lib/bible-core";
import { bibleEdition, listBibleBooks } from "@/lib/bible-text";

export const metadata: Metadata = { title: "Biblia – Károli 1908", description: "A revideált Károli Biblia (1908) könyvei és fejezetei, kapcsolódó bibliatanulmányokkal.", alternates: { canonical: "/biblia" } };
const testaments = [["OT", "Ószövetség"], ["NT", "Újszövetség"]] as const;

export default async function BiblePage({ searchParams }: { searchParams: Promise<{ hiba?: string }> }) {
  const [books, query] = await Promise.all([listBibleBooks(), searchParams]);
  return <div className="page-shell bible-index">
    <header className="bible-index-header">
      <div><h1>Biblia</h1><p>{BIBLE_TRANSLATION_NAME}</p></div>
      <BibleReferenceForm error={query.hiba ? "Az igeszakasz nem található. Ellenőrizd a könyvet, a fejezetet és a versszámot." : undefined} />
    </header>
    <nav className="bible-testament-links" aria-label="Testamentumok">
      {testaments.map(([id, label]) => <a className="bible-tool" key={id} href={`#testament-${id}`}>{label}</a>)}
    </nav>
    <div className="bible-testaments">
      {testaments.map(([id, label]) => <section key={id} aria-labelledby={`testament-${id}`}>
        <h2 id={`testament-${id}`}>{label}</h2>
        <ul className="bible-book-list">
          {books.filter((book) => book.testament === id).map((book) => <li key={book.code}>
            <Link prefetch={false} href={bibleBookPath(book.slug)}><span>{book.name}</span><small>{book.chapters} fejezet</small></Link>
          </li>)}
        </ul>
      </section>)}
    </div>
    <p className="bible-source">{bibleEdition.attribution} <a href={bibleEdition.sourceUrl} target="_blank" rel="noopener">Szövegforrás</a></p>
  </div>;
}
