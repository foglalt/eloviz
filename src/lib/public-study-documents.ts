import "server-only";
import { getSql } from "./db";
import { cachePublicContent } from "./public-content-cache";

type StudyDocument = {
  id: string;
  original_filename: string;
  storage_kind: "static" | "blob" | "database";
  storage_key: string;
  public_study_slug: string | null;
};

const listPublishedDocuments = cachePublicContent("published-pdf-index", async () => {
  const sql = getSql();
  if (!sql) return [];
  return await sql.query(`
    SELECT d.id::text, d.original_filename, d.storage_kind, d.storage_key, s.slug AS public_study_slug
    FROM studies s JOIN study_documents d ON d.id=s.published_document_id
    WHERE s.status='published'`) as StudyDocument[];
});

export async function getPublishedStudyDocument(id: string) {
  return (await listPublishedDocuments()).find((document) => document.id === id);
}

export async function getAdminStudyDocument(id: string) {
  const sql = getSql();
  if (!sql) return undefined;
  const rows = await sql.query(`
    SELECT id::text, original_filename, storage_kind, storage_key, NULL::text AS public_study_slug
    FROM study_documents WHERE id=$1`, [id]) as StudyDocument[];
  return rows[0];
}

export async function getLegacyStudyPdfBytes(id: string, isAdmin: boolean) {
  const sql = getSql();
  if (!sql) return null;
  const rows = await sql.query(`
    SELECT d.file_data FROM study_documents d WHERE d.id=$1 AND d.storage_kind='database'
      AND ($2::boolean OR EXISTS (
        SELECT 1 FROM studies s WHERE s.published_document_id=d.id AND s.status='published'
      ))`, [id, isAdmin]);
  return rows[0]?.file_data as Buffer | string | null | undefined;
}
