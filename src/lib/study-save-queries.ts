import type { NeonQueryFunctionInTransaction } from '@neondatabase/serverless';
import type { z } from 'zod';
import type { studyInputSchema } from './content-validation.ts';
import type { ExtractedPdfDocument } from './pdf-extract-core.ts';
import { canonicalStudyRelationPair } from './study-relations.ts';
import { SERIES_EDIT_LOCK, seriesMembershipQueries } from './study-series-editing.ts';
import { DETECTOR_VERSION, detectScriptureReferences, mergeScriptureReferenceRanges } from './scripture-references.ts';

export type StudyInput = z.infer<typeof studyInputSchema>;
export type PreparedStudyPdf = {
  buffer: Buffer;
  filename: string;
  hash: string;
  extraction: ExtractedPdfDocument;
  candidates: ReturnType<typeof detectScriptureReferences>;
  finalizedReferences: ReturnType<typeof mergeScriptureReferenceRanges>;
};
export type StoredStudyPdf = { storageKind: 'blob' | 'database'; storageKey: string; fileData: Buffer | null };

export function studyMetadataQueries(transaction: NeonQueryFunctionInTransaction<false, false>, studyId: string, data: StudyInput, status: 'draft' | 'published') {
  const relatedStudyPairs = [...new Set(data.relatedStudyIds)]
    .map((relatedStudyId) => canonicalStudyRelationPair(studyId, relatedStudyId))
    .filter((pair) => pair !== null);
  return [
    transaction.query(SERIES_EDIT_LOCK),
    data.id
      ? transaction.query(`UPDATE studies SET slug=$2,title=$3,summary=$4,seo_title=NULLIF($5,''),seo_description=NULLIF($6,''),
          status=CASE WHEN published_document_id IS NOT NULL THEN $7 ELSE 'draft' END,
          featured=$8,sort_order=$9,updated_at=now(),
          published_at=CASE WHEN $7='published' AND published_document_id IS NOT NULL THEN COALESCE(published_at,now()) ELSE published_at END
          WHERE id=$1 RETURNING id::text,status`, [studyId, data.slug, data.title, data.summary, data.seoTitle, data.seoDescription, status, data.featured, data.sortOrder])
      : transaction.query(`INSERT INTO studies(id,slug,title,summary,seo_title,seo_description,status,featured,sort_order,published_at) VALUES($1,$2,$3,$4,NULLIF($5,''),NULLIF($6,''),$7,$8,$9,CASE WHEN $7='published' THEN now() END) RETURNING id::text,status`, [studyId, data.slug, data.title, data.summary, data.seoTitle, data.seoDescription, status, data.featured, data.sortOrder]),
    transaction.query("DELETE FROM study_topics WHERE study_id=$1", [studyId]),
    ...data.topicIds.map((topicId, index) =>
      transaction.query("INSERT INTO study_topics(study_id,topic_id,sort_order) VALUES($1,$2,$3)", [studyId, topicId, index])),
    transaction.query("DELETE FROM study_videos WHERE study_id=$1", [studyId]),
    ...data.relatedVideoIds.map((videoId, index) =>
      transaction.query("INSERT INTO study_videos(study_id,video_id,sort_order) VALUES($1,$2,$3)", [studyId, videoId, index])),
    transaction.query("DELETE FROM study_relations WHERE study_a_id=$1 OR study_b_id=$1", [studyId]),
    ...relatedStudyPairs.map((pair, index) =>
      transaction.query(
        "INSERT INTO study_relations(study_a_id,study_b_id,sort_order) VALUES($1,$2,$3)",
        [pair.studyAId, pair.studyBId, index],
      )),
    ...seriesMembershipQueries(transaction, studyId, data.seriesId, data.seriesPosition, data.seriesKind),
  ];
}

export function studyPdfQueries(transaction: NeonQueryFunctionInTransaction<false, false>, studyId: string, documentId: string, prepared: PreparedStudyPdf, stored: StoredStudyPdf) {
  const { buffer, filename, hash, extraction, candidates, finalizedReferences } = prepared;
  const pages = extraction.pages;
  return [
    transaction.query("SELECT id FROM studies WHERE id=$1 FOR UPDATE", [studyId]),
    transaction.query(`INSERT INTO study_documents(id,study_id,version_number,original_filename,byte_size,sha256,storage_kind,storage_key,file_data,extraction_status,extraction_error,extracted_text,article_content,article_extraction_version)
      SELECT $1,$2,COALESCE(max(version_number),0)+1,$3,$4,$5,$6,$7,$8,'complete',NULL,$9,$10::jsonb,$11
      FROM study_documents WHERE study_id=$2`, [documentId, studyId, filename, buffer.length, hash, stored.storageKind, stored.storageKey, stored.fileData, pages.join("\n\n"), JSON.stringify(extraction.article), extraction.article.version]),
    ...candidates.map((candidate, index) => {
      const referenceValues = [documentId, candidate.rawText, candidate.displayLabel, candidate.bookCode, candidate.startChapter, candidate.startVerse, candidate.endChapter, candidate.endVerse, candidate.osisStart, candidate.osisEnd, candidate.pageNumber, candidate.contextSnippet, DETECTOR_VERSION, index];
      return transaction.query(`INSERT INTO study_reference_candidates(document_id,raw_text,display_label,book_code,start_chapter,start_verse,end_chapter,end_verse,osis_start,osis_end,page_number,context_snippet,detector_version,review_status,sort_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'accepted',$14)`, referenceValues);
    }),
    ...finalizedReferences.map((reference, index) => transaction.query(`INSERT INTO study_scripture_references(study_id,document_id,display_label,book_code,start_chapter,start_verse,end_chapter,end_verse,osis_start,osis_end,sort_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`, [studyId, documentId, reference.displayLabel, reference.bookCode, reference.startChapter, reference.startVerse, reference.endChapter, reference.endVerse, reference.osisStart, reference.osisEnd, index])),
  ];
}

export function selectStudyPdfQuery(transaction: NeonQueryFunctionInTransaction<false, false>, studyId: string, documentId: string, expectedDocumentId: string | null, status: 'draft' | 'published') {
  return transaction.query(`UPDATE studies s SET published_document_id=d.id,reference_reviewed=true,updated_at=now()
    FROM study_documents d
    WHERE s.id=$1 AND d.id=$2 AND d.study_id=s.id AND d.extraction_status='complete'
      AND s.published_document_id IS NOT DISTINCT FROM $3::uuid AND s.status=$4
    RETURNING s.id`, [studyId, documentId, expectedDocumentId, status]);
}
