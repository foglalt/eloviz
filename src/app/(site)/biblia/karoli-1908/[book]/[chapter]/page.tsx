import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BibleReaderLayout } from "@/components/bible-reader-layout";
import { BibleChapterPager, BibleNavigation } from "@/components/bible-navigation";
import { breadcrumbJsonLd } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { bibleBookPath, bibleChapterPath } from "@/lib/bible-core";
import { getBibleChapter } from "@/lib/bible-repository";
import { bibleEdition, getBibleTextChapter, listBibleBooks } from "@/lib/bible-text";

type Props = { params: Promise<{book:string;chapter:string}> };
// Generate on first read so deploys do not pre-render 1,189 chapter pages.
export function generateStaticParams() { return []; }

export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {book,chapter}=await params;
  const content=await getBibleTextChapter(book,chapter);
  return content ? { title:`${content.book.name} ${content.chapter} – Károli 1908`,description:`${content.book.name} ${content.chapter}. fejezet a revideált Károli Bibliában, kapcsolódó tanulmányokkal.`,alternates:{canonical:bibleChapterPath(book,content.chapter)} } : {};
}
export default async function BibleChapterPage({params}:Props) {
  const {book,chapter}=await params;
  const [content, books] = await Promise.all([getBibleChapter(book,chapter), listBibleBooks()]);
  if (!content) notFound();
  const title=`${content.book.name} ${content.chapter}`;
  const crumbs=[{label:"Kezdőlap",href:"/"},{label:"Biblia",href:"/biblia"},{label:content.book.name,href:bibleBookPath(book)},{label:`${content.chapter}. fejezet`,href:bibleChapterPath(book,content.chapter)}];
  return <div className="page-shell bible-reader">
    <JsonLd data={breadcrumbJsonLd(crumbs)} />
    <BibleReaderLayout key={`${book}-${content.chapter}`}
      heading={<header className="bible-reader-heading">
        <Link prefetch={false} className="bible-library-link" href="/biblia">← Biblia</Link>
        <h1 id="bible-title">{title}</h1>
        <p>Károli 1908</p>
      </header>}
      navigation={<BibleNavigation slug={book} chapter={content.chapter} books={books} />}
      hasConnectedStudies={content.verses.some((verse) => verse.studies.length > 0)}>
      <article aria-labelledby="bible-title" className="bible-reading-column">
        <ol id="bible-verses" className="bible-verses">{content.verses.map((verse)=><li key={verse.osis} id={`vers-${verse.number}`} value={verse.number} className="bible-verse">
          <p><a className="bible-verse-number" href={`#vers-${verse.number}`} aria-label={`${verse.number}. vers hivatkozása`}>{verse.number}</a><span>{verse.text}</span></p>
          {verse.studies.length ? <div className="bible-verse-studies" role="group" aria-label={`${content.chapter}:${verse.number} vershez kapcsolódó tanulmányok`}>
            <ul>{verse.studies.map((study) => <li key={study.id}><Link prefetch={false} href={`/tanulmanyok/${study.slug}`}>{study.title}</Link></li>)}</ul>
          </div> : null}
        </li>)}</ol>
        <BibleChapterPager slug={book} chapter={content.chapter} books={books} />
        <p className="bible-source">{bibleEdition.attribution} <a href={bibleEdition.sourceUrl} target="_blank" rel="noopener">Szövegforrás</a></p>
      </article>
    </BibleReaderLayout>
  </div>;
}
