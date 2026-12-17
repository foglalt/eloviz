import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { getVideoBySlug } from "@/lib/content-repository";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const video = await getVideoBySlug(slug);
  return video
    ? {
        title: video.seoTitle || video.title,
        description: video.seoDescription || video.description,
        alternates: { canonical: `/videok/${slug}` },
      }
    : {};
}

export default async function VideoPage({ params }: Props) {
  const { slug } = await params;
  const video = await getVideoBySlug(slug);
  if (!video) notFound();
  const visibleTopics = video.topics.filter((topic) => (topic.studyCount ?? 0) > 0);

  const crumbs = [
    { label: "Kezdőlap", href: "/" },
    { label: "Videók", href: "/videok" },
    { label: video.title, href: `/videok/${video.slug}` },
  ];

  return (
    <div className="page-shell">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={[...crumbs.slice(0, -1), { label: video.title }]} />
      <div className="detail-grid">
        <article className="detail-copy">
          <p className="eyebrow">Videóajánló</p>
          <h1>{video.title}</h1>
          <p className="lead">{video.description}</p>
          <div className="video-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
              title={video.title}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <p>
            <a className="text-link" href={video.youtubeUrl} target="_blank" rel="noopener noreferrer">
              Megnézem a YouTube-on
            </a>
          </p>
        </article>
        <aside className="detail-sidebar">
          {visibleTopics.length ? <div className="detail-sidebar__section">
            <h2>Témák</h2>
            <ul>
              {visibleTopics.map((topic) => (
                <li key={topic.id}>
                  <Link className="text-link" href={`/temak/${topic.slug}`}>{topic.title}</Link>
                </li>
              ))}
            </ul>
          </div> : null}
          {video.speaker ? (
            <div className="detail-sidebar__section">
              <h2>Előadó</h2>
              <ul><li>{video.speaker}</li></ul>
            </div>
          ) : null}
          {video.channelName ? (
            <div className="detail-sidebar__section">
              <h2>Csatorna</h2>
              <ul><li>{video.channelName}</li></ul>
            </div>
          ) : null}
          {video.relatedStudies.length ? (
            <div className="detail-sidebar__section">
              <h2>Kapcsolódó tanulmányok</h2>
              <ul>
                {video.relatedStudies.map((study) => (
                  <li key={study.id}>
                    <Link className="text-link" prefetch={false} href={`/tanulmanyok/${study.slug}`}>
                      {study.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
