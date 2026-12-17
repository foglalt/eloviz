import 'server-only';
import { cache } from 'react';
import { getSql } from './db';
import { cachePublicContent } from './public-content-cache';
import { publishedSeriesParts, type SeriesPartKind } from './study-series-core';

export type SeriesPart = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  position: number;
  kind: SeriesPartKind;
  status: 'draft' | 'published';
  hasPublishedDocument: boolean;
};
export type StudySeries = {
  id: string;
  slug: string;
  title: string;
  description: string;
  author: string;
  sourceUrl: string;
  status: 'draft' | 'published';
  updatedAt: string;
  revision: string;
  parts: SeriesPart[];
};
export type SeriesStudyOption = SeriesPart & { seriesId: string | null; seriesTitle: string | null };
type Row = Record<string, unknown>;

function mapPart(row: Row): SeriesPart {
  return {
    id: String(row.id), slug: String(row.slug), title: String(row.title),
    summary: String(row.summary ?? ''), position: Number(row.position ?? 0),
    kind: row.kind === 'supplement' ? 'supplement' : 'lesson',
    status: row.status === 'published' ? 'published' : 'draft',
    hasPublishedDocument: Boolean(row.has_published_document),
  };
}

async function loadSeries(publicOnly: boolean): Promise<StudySeries[]> {
  const sql = getSql();
  if (!sql) return [];
  const seriesRows = await sql.query(`
    WITH visible_series AS (
      SELECT id, slug, title, description, author, source_url, status, updated_at
      FROM study_series WHERE NOT $1::boolean OR status='published'
    ), visible_parts AS (
      SELECT s.id::text, s.slug, s.title, s.summary, s.status, (d.id IS NOT NULL) AS has_published_document,
        p.series_id, p.position, p.kind
      FROM study_series_parts p
      JOIN visible_series series ON series.id=p.series_id
      JOIN studies s ON s.id=p.study_id
      LEFT JOIN study_documents d ON d.id=s.published_document_id AND d.study_id=s.id AND d.extraction_status='complete'
      WHERE NOT $1::boolean OR (s.status='published' AND d.id IS NOT NULL)
    ), part_lists AS (
      SELECT series_id, jsonb_agg(to_jsonb(p) - 'series_id' ORDER BY kind, position) AS items
      FROM visible_parts p GROUP BY series_id
    )
    SELECT series.id::text, series.slug, series.title, series.description, series.author, series.source_url,
      series.status, series.updated_at, series.updated_at::text AS revision, COALESCE(part_lists.items, '[]'::jsonb) AS parts
    FROM visible_series series LEFT JOIN part_lists ON part_lists.series_id=series.id
    ORDER BY series.title`, [publicOnly]);
  return (seriesRows as Row[]).map((row) => {
    const parts = (row.parts as Row[]).map(mapPart);
    return {
      id: String(row.id), slug: String(row.slug), title: String(row.title),
      description: String(row.description), author: String(row.author ?? ''),
      sourceUrl: String(row.source_url ?? ''), status: row.status === 'published' ? 'published' as const : 'draft' as const,
      updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
      revision: String(row.revision), parts: publicOnly ? publishedSeriesParts(parts) : parts,
    };
  });
}

const loadPublishedSeries = cachePublicContent("series", () => loadSeries(true));
const loadAdminSeries = cache(() => loadSeries(false));

export async function listPublicSeries({ includeEmpty = false }: { includeEmpty?: boolean } = {}) {
  const series = await loadPublishedSeries();
  return includeEmpty ? series : series.filter((item) => item.parts.length > 0);
}
export function listAdminSeries() { return loadAdminSeries(); }
export async function getPublicSeries(slug: string) {
  return (await listPublicSeries({ includeEmpty: true })).find((series) => series.slug === slug) ?? null;
}
export async function getAdminSeries(id: string) {
  return (await listAdminSeries()).find((series) => series.id === id) ?? null;
}
export async function getStudySeries(studyId: string) {
  return (await listPublicSeries()).find((series) => series.parts.some((part) => part.id === studyId)) ?? null;
}
export async function listSeriesStudyOptions(): Promise<SeriesStudyOption[]> {
  const sql = getSql();
  if (!sql) return [];
  const rows = await sql.query(`SELECT s.id::text, s.slug, s.title, s.summary, s.status,
    (d.id IS NOT NULL) AS has_published_document,
    p.position, p.kind, p.series_id::text, series.title AS series_title
    FROM studies s LEFT JOIN study_series_parts p ON p.study_id=s.id
    LEFT JOIN study_documents d ON d.id=s.published_document_id AND d.study_id=s.id AND d.extraction_status='complete'
    LEFT JOIN study_series series ON series.id=p.series_id ORDER BY s.title`);
  return (rows as Row[]).map((row) => ({
    ...mapPart(row), seriesId: row.series_id ? String(row.series_id) : null,
    seriesTitle: row.series_title ? String(row.series_title) : null,
  }));
}

export async function getSeriesDefaultTopicIds(seriesId: string, kind: SeriesPartKind = 'lesson') {
  const sql = getSql();
  if (!sql) return [];
  const rows = await sql.query(`SELECT topic_id::text FROM study_topics WHERE study_id=(
    SELECT study_id FROM study_series_parts WHERE series_id=$1 AND kind=$2 ORDER BY position DESC LIMIT 1
  ) ORDER BY sort_order`, [seriesId, kind]);
  return rows.map((row) => String(row.topic_id));
}
