import Link from "next/link";
import { ScriptureText } from "@/components/scripture-text";
import { StudyArticle } from "@/components/study-article";
import { StudyBibleReader, StudyBibleWorkspace } from "@/components/study-bible-reader";
import { StudySeriesContents, StudySeriesNavigation } from "@/components/study-series-navigation";
import type { StudyDetail } from "@/lib/content-types";
import { seriesPartLabel } from "@/lib/study-series-core";

export function StudyDetailView({ study, preview = false }: { study: StudyDetail; preview?: boolean }) {
  const seriesPart = study.series?.parts.find((part) => part.id === study.id);

  return (
    <StudyBibleWorkspace key={study.id}>
      <div className="detail-grid study-detail-grid">
        <div className="detail-copy study-detail__intro">
          <p className="eyebrow">{seriesPart ? seriesPartLabel(seriesPart) : "Bibliatanulmány"}</p>
          {study.series ? <Link className="text-link study-series-link" href={`/sorozatok/${study.series.slug}`}>{study.series.title}</Link> : null}
          <h1 id="study-title">{study.title}</h1>
          <div className="study-summary"><p className="study-summary__label">Összefoglaló</p><p className="lead"><ScriptureText text={study.summary} /></p></div>
        </div>
        <aside className="detail-sidebar study-detail__sidebar">
          {study.series ? <div className="detail-sidebar__section study-detail__series"><h2>A sorozat részei</h2><Link className="text-link" href={`/sorozatok/${study.series.slug}`}>{study.series.title}</Link><StudySeriesContents series={study.series} currentStudyId={study.id} currentStudyHref={preview ? "#study-title" : undefined} /></div> : null}
          <div className="detail-sidebar__section study-detail__topics">
            <h2>Témák</h2>
            <ul>
              {study.topics.map((topic) => (
                <li key={topic.id}>
                  <Link className="text-link" href={`/temak/${topic.slug}`}>
                    {topic.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {study.pdfFilename ? (
            <div className="detail-sidebar__section study-detail__document">
              <h2>Dokumentum</h2>
              <a
                className="button"
                href={study.pdfUrl}
                target="_blank"
                rel="noopener"
              >
                Nyomtatás
              </a>
            </div>
          ) : null}
          {!study.series && study.relatedStudies.length ? (
            <div className="detail-sidebar__section study-detail__related-studies">
              <h2>Kapcsolódó tanulmányok</h2>
              <ul>
                {study.relatedStudies.map((relatedStudy) => (
                  <li key={relatedStudy.id}>
                    <Link className="text-link" prefetch={false} href={`/tanulmanyok/${relatedStudy.slug}`}>
                      {relatedStudy.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {study.relatedVideos.length ? (
            <div className="detail-sidebar__section study-detail__related-videos">
              <h2>Kapcsolódó videók</h2>
              <ul>
                {study.relatedVideos.map((video) => (
                  <li key={video.id}>
                    <Link className="text-link" href={`/videok/${video.slug}`}>
                      {video.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <StudyBibleReader references={study.references.map(({ label, osisStart, osisEnd }) => ({ label, osisStart, osisEnd }))} />
        </aside>
        <article className="detail-copy study-detail__article" aria-labelledby="study-title">
          <h2 className="study-body-heading">Tanulmány</h2>
          {study.article
            ? <StudyArticle article={study.article} />
            : <p className="study-article__fallback">A teljes tanulmány jelenleg a PDF-dokumentumban olvasható.</p>}
          {study.series ? <StudySeriesNavigation series={study.series} studyId={study.id} /> : null}
        </article>
      </div>
    </StudyBibleWorkspace>
  );
}
