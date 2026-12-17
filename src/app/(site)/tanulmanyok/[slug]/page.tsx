import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs, breadcrumbJsonLd } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { StudyDetailView } from "@/components/study-detail-view";
import { getStudyBySlug } from "@/lib/content-repository";
import { absoluteSiteUrl } from "@/lib/site-config";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = await getStudyBySlug(slug);

  return study
    ? {
        title: study.seoTitle || study.title,
        description: study.seoDescription || study.summary,
        alternates: { canonical: `/tanulmanyok/${slug}` },
        openGraph: {
          type: "article",
          title: study.seoTitle || study.title,
          description: study.seoDescription || study.summary,
        },
      }
    : {};
}

export default async function StudyPage({ params }: Props) {
  const { slug } = await params;
  const study = await getStudyBySlug(slug);

  if (!study) notFound();

  const crumbs = [
    { label: "Kezdőlap", href: "/" },
    { label: "Tanulmányok", href: "/tanulmanyok" },
    ...(study.series ? [{ label: study.series.title, href: `/sorozatok/${study.series.slug}` }] : []),
    { label: study.title, href: `/tanulmanyok/${study.slug}` },
  ];

  return (
    <div className="page-shell">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: study.title,
          description: study.summary,
          inLanguage: "hu",
          mainEntityOfPage: absoluteSiteUrl(`/tanulmanyok/${study.slug}`),
          publisher: { "@type": "Organization", name: "Élő Víz" },
          ...(study.series ? {
            isPartOf: { "@type": "CreativeWorkSeries", "@id": absoluteSiteUrl(`/sorozatok/${study.series.slug}`), name: study.series.title },
            ...(study.series.author ? { author: { "@type": "Person", name: study.series.author } } : {}),
          } : {}),
        }}
      />
      <Breadcrumbs items={[...crumbs.slice(0, -1), { label: study.title }]} />
      <StudyDetailView study={study} />
    </div>
  );
}
