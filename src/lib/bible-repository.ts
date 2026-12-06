import "server-only";
import { cache } from "react";
import { getBibleTextChapter } from "./bible-text";
import { getSql } from "./db";
import { BIBLE_STUDY_LINKS_TAG, cachePublicContent } from "./public-content-cache";
import { scriptureReferenceRangesOverlap } from "./scripture-references";

type StudyLink = { id: string; slug: string; title: string; osisStart: string; osisEnd: string };

const loadBibleStudyLinks = cachePublicContent("bible-study-links", async (): Promise<StudyLink[]> => {
  const sql = getSql();
  if (!sql) return [];
  return await sql.query(`
    SELECT s.id::text, s.slug, s.title, r.osis_start AS "osisStart", r.osis_end AS "osisEnd"
    FROM studies s
    JOIN study_documents d ON d.id=s.published_document_id AND d.study_id=s.id
    JOIN study_scripture_references r ON r.study_id=s.id AND r.document_id=d.id
    WHERE s.status='published'
    ORDER BY s.sort_order, s.title, r.sort_order`) as StudyLink[];
}, BIBLE_STUDY_LINKS_TAG);

export const getBibleChapter = cache(async (slug: string, rawChapter: string) => {
  const content = await getBibleTextChapter(slug, rawChapter);
  if (!content) return null;
  const { book, chapter, verses } = content;
  const links = await loadBibleStudyLinks();
  const chapterRange = {
    osisStart: verses[0].osis, osisEnd: verses[verses.length - 1].osis,
  };
  const relevant = links.filter((reference) => scriptureReferenceRangesOverlap(reference, chapterRange));
  return { ...content, verses: verses.map((verse) => {
    const point = { osisStart: verse.osis };
    const studies = new Map<string, Pick<StudyLink, "id" | "slug" | "title">>();
    for (const reference of relevant) {
      if (scriptureReferenceRangesOverlap(reference, point)) {
        const { id, slug, title } = reference;
        studies.set(id, { id, slug, title });
      }
    }
    return { ...verse, studies: [...studies.values()] };
  }) };
});
