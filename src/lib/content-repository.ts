import "server-only";
import { cache } from "react";
import { cachePublicContent } from "./public-content-cache";
import {
  CATALOG_SEARCH_KINDS,
  foldCatalogSearchText,
  normalizeCatalogSearchQuery,
  searchBundledCatalog,
  type CatalogSearchItem,
  type CatalogSearchResults,
} from "./catalog-search";
import {
  defaultStudies,
  defaultTopics,
  defaultVideos,
  getDefaultStudyArticle,
} from "./content-defaults";
import type {
  ReferenceCandidate,
  ScriptureReference,
  StudyDetail,
  StudyDocumentAdmin,
  StudySummary,
  TopicDetail,
  TopicSummary,
  VideoDetail,
  VideoSummary,
} from "./content-types";
import { getSql } from "./db";
import {
  attachOtherTopicToUnassignedStudies,
  includeOtherTopic,
} from "./other-topic";
import {
  formatOsisReference,
  sortScriptureReferencesInBibleOrder,
  type ScriptureReferenceRange,
} from "./scripture-references";
import { parseStudyArticle, STUDY_ARTICLE_VERSION } from "./study-article";
import { getPublicSeries, getStudySeries } from "./study-series-repository";
import { publishedSeriesParts, type SeriesPartKind } from './study-series-core';

type Row = Record<string, unknown>;

function jsonArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try { return JSON.parse(value) as T[]; } catch { return []; }
  }
  return [];
}

function mapTopic(row: Row): TopicSummary {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description),
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order ?? 0),
    studyCount: Number(row.study_count ?? 0),
    videoCount: Number(row.video_count ?? 0),
  };
}

function mapReference(value: unknown): ScriptureReference {
  const row = value as Row;
  const osisStart = String(row.osisStart ?? row.osis_start ?? "");
  const osisEnd = String(row.osisEnd ?? row.osis_end ?? "");
  return {
    id: row.id ? String(row.id) : undefined,
    label: formatOsisReference(osisStart, osisEnd) ?? String(row.label ?? row.display_label ?? ""),
    osisStart,
    osisEnd,
    bookCode: row.bookCode ? String(row.bookCode) : row.book_code ? String(row.book_code) : undefined,
    startChapter: row.startChapter ? Number(row.startChapter) : row.start_chapter ? Number(row.start_chapter) : undefined,
    startVerse: row.startVerse ? Number(row.startVerse) : row.start_verse ? Number(row.start_verse) : undefined,
    endChapter: row.endChapter ? Number(row.endChapter) : row.end_chapter ? Number(row.end_chapter) : undefined,
    endVerse: row.endVerse ? Number(row.endVerse) : row.end_verse ? Number(row.end_verse) : undefined,
  };
}

function mapStudy(row: Row): StudySummary {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    summary: String(row.summary),
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order ?? 0),
    status: row.status === "draft" ? "draft" : "published",
    pdfUrl: row.document_id ? `/api/documents/${row.document_id}` : String(row.pdf_url ?? ""),
    pdfFilename: row.original_filename ? String(row.original_filename) : undefined,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at ? String(row.updated_at) : null,
    topics: jsonArray<Row>(row.topics).map(mapTopic),
    references: jsonArray<Row>(row.references).map(mapReference),
  };
}

function mapVideo(row: Row): VideoSummary {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    description: String(row.description),
    seoTitle: row.seo_title ? String(row.seo_title) : null,
    seoDescription: row.seo_description ? String(row.seo_description) : null,
    youtubeUrl: String(row.youtube_url),
    youtubeId: String(row.youtube_id),
    channelName: row.channel_name ? String(row.channel_name) : null,
    speaker: row.speaker ? String(row.speaker) : null,
    thumbnailUrl: row.thumbnail_url ? String(row.thumbnail_url) : `https://i.ytimg.com/vi/${row.youtube_id}/maxresdefault.jpg`,
    uploadDate: row.upload_date ? String(row.upload_date) : null,
    featured: Boolean(row.featured),
    sortOrder: Number(row.sort_order ?? 0),
    status: row.status === "draft" ? "draft" : "published",
    topics: jsonArray<Row>(row.topics).map(mapTopic),
  };
}

const studyTopics = `COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', t.id::text, 'slug', t.slug, 'title', t.title, 'description', t.description,
        'featured', t.featured, 'sort_order', t.sort_order
      ) ORDER BY st.sort_order, t.sort_order, t.title)
      FROM study_topics st JOIN topics t ON t.id = st.topic_id
      WHERE st.study_id = s.id AND t.status = 'published'
    ), '[]'::jsonb)`;

const studyReferences = `COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', r.id::text, 'label', r.display_label, 'osis_start', r.osis_start,
        'osis_end', r.osis_end, 'book_code', r.book_code, 'start_chapter', r.start_chapter,
        'start_verse', r.start_verse, 'end_chapter', r.end_chapter, 'end_verse', r.end_verse
      ) ORDER BY r.sort_order, r.created_at)
      FROM study_scripture_references r
      WHERE r.study_id = s.id AND r.document_id = d.id
    ), '[]'::jsonb)`;

const studiesQuery = `
  SELECT s.id::text, s.slug, s.title, s.summary, s.seo_title, s.seo_description,
    s.status, s.featured, s.sort_order, s.updated_at, d.id::text AS document_id,
    d.original_filename, ${studyTopics} AS topics, ${studyReferences} AS references
  FROM studies s
  JOIN study_documents d ON d.id = s.published_document_id
  WHERE s.status = 'published'
  ORDER BY s.sort_order, s.title`;

const videosQuery = `
  SELECT v.id::text, v.slug, v.title, v.description, v.youtube_url, v.youtube_id,
    v.channel_name, v.speaker, v.thumbnail_url, v.upload_date, v.seo_title, v.seo_description,
    v.status, v.featured, v.sort_order, v.updated_at,
    COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', t.id::text, 'slug', t.slug, 'title', t.title, 'description', t.description,
        'featured', t.featured, 'sort_order', t.sort_order,
        'study_count', (SELECT count(*) FROM study_topics st JOIN studies s ON s.id=st.study_id
          WHERE st.topic_id=t.id AND s.status='published' AND s.published_document_id IS NOT NULL)
      ) ORDER BY vt.sort_order, t.sort_order, t.title)
      FROM video_topics vt JOIN topics t ON t.id = vt.topic_id
      WHERE vt.video_id = v.id AND t.status = 'published'
    ), '[]'::jsonb) AS topics
  FROM videos v
  WHERE v.status = 'published'
  ORDER BY v.sort_order, v.title`;

const unassignedPublicStudyCountQuery = `
  SELECT count(*)::int AS count
  FROM studies s
  WHERE s.status = 'published'
    AND s.published_document_id IS NOT NULL
    AND NOT EXISTS (
      SELECT 1
      FROM study_topics st
      JOIN topics t ON t.id = st.topic_id AND t.status = 'published'
      WHERE st.study_id = s.id
    )`;

const loadPublicTopics = cachePublicContent("topics", async () => {
  const sql = getSql();
  if (!sql) return defaultTopics;
  const [rows, countRows] = await Promise.all([
    sql.query(`
      SELECT t.id::text, t.slug, t.title, t.description, t.seo_title, t.seo_description, t.featured, t.sort_order,
        (SELECT count(*) FROM study_topics st JOIN studies s ON s.id = st.study_id
          WHERE st.topic_id = t.id AND s.status = 'published' AND s.published_document_id IS NOT NULL) AS study_count,
        (SELECT count(*) FROM video_topics vt JOIN videos v ON v.id = vt.video_id
          WHERE vt.topic_id = t.id AND v.status = 'published') AS video_count
      FROM topics t WHERE t.status = 'published'
      ORDER BY t.sort_order, t.title`),
    sql.query(unassignedPublicStudyCountQuery),
  ]);
  return includeOtherTopic((rows as Row[]).map(mapTopic), Number(countRows[0]?.count ?? 0));
});

const loadPublicStudies = cachePublicContent("study-index", async () => {
  const sql = getSql();
  if (!sql) return defaultStudies;
  const rows = await sql.query(studiesQuery);
  return attachOtherTopicToUnassignedStudies((rows as Row[]).map(mapStudy));
});

const loadPublicVideos = cachePublicContent("video-index", async () => {
  const sql = getSql();
  if (!sql) return defaultVideos;
  return (await sql.query(videosQuery) as Row[]).map(mapVideo);
});

export async function listPublicTopics({ includeEmpty = false }: { includeEmpty?: boolean } = {}) {
  const topics = await loadPublicTopics();
  return includeEmpty ? topics : topics.filter((topic) => (topic.studyCount ?? 0) > 0);
}

export const listPublicStudies = loadPublicStudies;
export const listPublicVideos = loadPublicVideos;

export async function searchPublicCatalog(
  rawQuery: string,
  selectedKinds: readonly CatalogSearchItem["kind"][] = CATALOG_SEARCH_KINDS,
  scriptureFilter: ScriptureReferenceRange | null = null,
): Promise<CatalogSearchResults> {
  const query = normalizeCatalogSearchQuery(rawQuery);
  const hasText = foldCatalogSearchText(query).length >= 2;
  if (!hasText && !scriptureFilter) return { query, topics: [], studies: [], videos: [], total: 0 };
  const [topics, studies, videos] = await Promise.all([
    hasText && selectedKinds.includes("topic") ? listPublicTopics() : [],
    selectedKinds.includes("study") ? listPublicStudies() : [],
    hasText && selectedKinds.includes("video") ? listPublicVideos() : [],
  ]);
  return searchBundledCatalog(query, topics, studies, videos, selectedKinds, scriptureFilter);
}

const studyRelationIds = `ARRAY(SELECT video_id::text FROM study_videos WHERE study_id=s.id ORDER BY sort_order) AS related_videos,
    ARRAY(SELECT (CASE WHEN study_a_id=s.id THEN study_b_id ELSE study_a_id END)::text
      FROM study_relations WHERE study_a_id=s.id OR study_b_id=s.id ORDER BY sort_order) AS related_studies`;

const loadPublicStudyDetails = cachePublicContent(`study-details-${STUDY_ARTICLE_VERSION}`, async (id: string) => {
  const sql = getSql();
  if (!sql) return null;
  const rows = await sql.query(`
    SELECT d.article_content, ${studyRelationIds}
    FROM studies s JOIN study_documents d ON d.id=s.published_document_id
    WHERE s.id=$1 AND s.status='published'`, [id]);
  const row = rows[0];
  return row ? {
    article: parseStudyArticle(row.article_content),
    relatedVideoIds: row.related_videos as string[],
    relatedStudyIds: row.related_studies as string[],
  } : null;
});

const loadPublicVideoRelations = cachePublicContent("video-relations", async (id: string) => {
  const sql = getSql();
  if (!sql) return [];
  const rows = await sql.query(`
    SELECT r.study_id::text AS id FROM study_videos r
    JOIN videos v ON v.id=r.video_id WHERE v.id=$1 AND v.status='published' ORDER BY r.sort_order`, [id]);
  return rows.map((row) => String(row.id));
});

export async function getTopicBySlug(slug: string): Promise<TopicDetail | null> {
  const [topics, studies, videos] = await Promise.all([listPublicTopics({ includeEmpty: true }), listPublicStudies(), listPublicVideos()]);
  const topic = topics.find((item) => item.slug === slug);
  if (!topic) return null;
  return {
    ...topic,
    studies: studies.filter((study) => study.topics.some((item) => item.id === topic.id)),
    videos: videos.filter((video) => video.topics.some((item) => item.id === topic.id)),
  };
}

export const getStudyBySlug = cache(async (slug: string): Promise<StudyDetail | null> => {
  const studies = await listPublicStudies();
  const study = studies.find((item) => item.slug === slug);
  if (!study) return null;

  const [details, series, videos] = await Promise.all([
    loadPublicStudyDetails(study.id), getStudySeries(study.id), listPublicVideos(),
  ]);
  if (!details && getSql()) return null;
  const article = details?.article ?? getDefaultStudyArticle(study.slug);

  return {
    ...study,
    article,
    series,
    references: sortScriptureReferencesInBibleOrder(study.references),
    ...publicStudyRelations(study, studies, videos, details?.relatedStudyIds, details?.relatedVideoIds),
  };
});

function publicStudyRelations(study: StudySummary, studies: StudySummary[], videos: VideoSummary[],
  relatedStudyIds: string[] = [], relatedVideoIds: string[] = []) {
  return {
    relatedStudies: relatedStudyIds.length
      ? studies.filter((candidate) => relatedStudyIds.includes(candidate.id))
      : [],
    relatedVideos: relatedVideoIds.length
      ? videos.filter((video) => relatedVideoIds.includes(video.id))
      : videos.filter((video) => video.topics.some((topic) => study.topics.some((item) => item.id === topic.id))).slice(0, 3),
  };
}

// The caller authenticates before invoking this loader. Only the reusable,
// public catalogues below use a persistent cache.
export async function getAdminStudyPreview(studyId: string, documentId: string) {
  const sql = getSql();
  if (!sql) return null;
  const rows = await sql.query(`
    SELECT s.id::text, s.slug, s.title, s.summary, s.status, s.published_document_id::text,
      d.id::text AS document_id, d.original_filename, d.version_number, d.article_content,
      active_pdf.version_number AS active_version_number,
      ${studyTopics} AS topics, ${studyReferences} AS references, ${studyRelationIds},
      series.slug AS series_slug, part.position, part.kind
    FROM studies s
    JOIN study_documents d ON d.study_id=s.id AND d.id=$2
    LEFT JOIN study_documents active_pdf ON active_pdf.id=s.published_document_id AND active_pdf.study_id=s.id
    LEFT JOIN study_series_parts part ON part.study_id=s.id
    LEFT JOIN study_series series ON series.id=part.series_id AND series.status='published'
    WHERE s.id=$1 AND d.extraction_status='complete'`, [studyId, documentId]);
  const row = rows[0] as Row | undefined;
  if (!row) return null;

  const [study] = attachOtherTopicToUnassignedStudies([mapStudy(row)]);
  const relatedStudyIds = jsonArray<string>(row.related_studies);
  const [studies, videos, series] = await Promise.all([
    relatedStudyIds.length ? listPublicStudies() : [],
    listPublicVideos(),
    row.series_slug ? getPublicSeries(String(row.series_slug)) : null,
  ]);
  const status = row.status === "published" ? "published" : "draft";
  const activeDocumentId = row.published_document_id ? String(row.published_document_id) : null;
  const detail: StudyDetail = {
    ...study,
    article: parseStudyArticle(row.article_content) ?? getDefaultStudyArticle(study.slug),
    references: sortScriptureReferencesInBibleOrder(study.references),
    ...publicStudyRelations(study, studies, videos, relatedStudyIds, jsonArray<string>(row.related_videos)),
    series: series ? {
      ...series,
      parts: publishedSeriesParts([
        ...series.parts.filter((part) => part.id !== study.id),
        {
          id: study.id, slug: study.slug, title: study.title, summary: study.summary,
          position: Number(row.position), kind: row.kind === 'supplement' ? 'supplement' : 'lesson',
          status: 'published', hasPublishedDocument: true,
        },
      ]),
    } : null,
  };
  return {
    study: detail, status, activeDocumentId,
    versionNumber: Number(row.version_number),
    activeVersionNumber: row.active_version_number == null ? null : Number(row.active_version_number),
  };
}

export const getVideoBySlug = cache(async (slug: string): Promise<VideoDetail | null> => {
  const [videos, studies] = await Promise.all([listPublicVideos(), listPublicStudies()]);
  const video = videos.find((item) => item.slug === slug);
  if (!video) return null;

  const relatedIds = await loadPublicVideoRelations(video.id);
  return {
    ...video,
    relatedStudies: relatedIds.length
      ? studies.filter((study) => relatedIds.includes(study.id))
      : studies.filter((study) => study.topics.some((topic) => video.topics.some((item) => item.id === topic.id))).slice(0, 3),
  };
});

export type AdminTopic = TopicSummary & { status: "draft" | "published"; seoTitle: string; seoDescription: string };
export type AdminStudy = Omit<StudySummary, "pdfUrl"> & {
  seoTitle: string;
  seoDescription: string;
  publishedDocumentId: string | null;
  referenceReviewed: boolean;
  documents: StudyDocumentAdmin[];
  relatedStudyIds: string[];
  relatedVideoIds: string[];
  seriesId: string | null;
  seriesPosition: number;
  seriesKind: SeriesPartKind;
};
export type AdminStudyIndexItem = {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published";
  documentCount: number;
  hasPublishedDocument: boolean;
};
export type AdminStudyIndexPage = {
  items: AdminStudyIndexItem[];
  total: number;
  page: number;
  pageCount: number;
};
export type AdminStudyOption = {
  id: string;
  title: string;
  status: "draft" | "published";
};
export type AdminContentIndexItem = {
  id: string;
  title: string;
  meta: string;
  status: "draft" | "published";
};
export type AdminContentIndexPage = {
  items: AdminContentIndexItem[];
  total: number;
  page: number;
  pageCount: number;
};
export type AdminOverview = {
  topicCount: number;
  studyCount: number;
  videoCount: number;
};
export type AdminVideo = VideoSummary & { seoTitle: string; seoDescription: string; relatedStudyIds: string[] };

export const ADMIN_INDEX_PAGE_SIZE = 30;

type SimpleAdminIndexDefinition = {
  table: "topics" | "videos";
  metaExpression: string;
  searchExpression?: string;
};

async function listSimpleAdminIndex(
  definition: SimpleAdminIndexDefinition,
  search = "",
  requestedPage = 1,
): Promise<AdminContentIndexPage> {
  const sql = getSql();
  if (!sql) return { items: [], total: 0, page: 1, pageCount: 1 };
  const normalizedSearch = search.trim().slice(0, 120);
  const searchExpression = definition.searchExpression
    ?? "concat_ws(' ', content.title, content.slug)";
  const countRows = await sql.query(`
    SELECT count(*)::int AS count
    FROM ${definition.table} content
    WHERE $1 = ''
      OR strpos(lower(${searchExpression}), lower($1)) > 0`, [normalizedSearch]);
  const total = Number(countRows[0]?.count ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_INDEX_PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(requestedPage) || 1), pageCount);
  const rows = await sql.query(`
    SELECT content.id::text, content.title, content.status,
      ${definition.metaExpression} AS meta
    FROM ${definition.table} content
    WHERE $1 = ''
      OR strpos(lower(${searchExpression}), lower($1)) > 0
    ORDER BY content.sort_order, content.title
    LIMIT $2 OFFSET $3`, [normalizedSearch, ADMIN_INDEX_PAGE_SIZE, (page - 1) * ADMIN_INDEX_PAGE_SIZE]);

  return {
    items: (rows as Row[]).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      meta: String(row.meta),
      status: row.status === "published" ? "published" : "draft",
    })),
    total,
    page,
    pageCount,
  };
}

async function listAdminOptions(table: "topics" | "studies"): Promise<AdminStudyOption[]> {
  const sql = getSql();
  if (!sql) return [];
  const rows = await sql.query(`SELECT id::text, title, status FROM ${table} ORDER BY sort_order, title`);
  return (rows as Row[]).map((row) => ({
    id: String(row.id),
    title: String(row.title),
    status: row.status === "published" ? "published" : "draft",
  }));
}

export function listAdminTopicIndex(search = "", requestedPage = 1) {
  return listSimpleAdminIndex(
    { table: "topics", metaExpression: "left(content.description, 72)" },
    search,
    requestedPage,
  );
}

export function listAdminVideoIndex(search = "", requestedPage = 1) {
  return listSimpleAdminIndex(
    {
      table: "videos",
      metaExpression: `COALESCE(
        NULLIF(concat_ws(' · ', NULLIF(content.speaker, ''), NULLIF(content.channel_name, '')), ''),
        'Csatorna és előadó nélkül'
      )`,
      searchExpression: "concat_ws(' ', content.title, content.slug, content.channel_name, content.speaker)",
    },
    search,
    requestedPage,
  );
}

export async function getAdminTopic(id: string): Promise<AdminTopic | null> {
  const sql = getSql();
  if (!sql) return null;
  const rows = await sql.query(`
    SELECT id::text, slug, title, description, featured, sort_order, status,
      COALESCE(seo_title, '') AS seo_title,
      COALESCE(seo_description, '') AS seo_description
    FROM topics
    WHERE id = $1`, [id]);
  const row = (rows as Row[])[0];
  return row
    ? {
        ...mapTopic(row),
        status: row.status === "published" ? "published" : "draft",
        seoTitle: String(row.seo_title),
        seoDescription: String(row.seo_description),
      }
    : null;
}

export function listAdminTopicOptions() {
  return listAdminOptions("topics");
}

export async function getAdminStudy(id: string): Promise<AdminStudy | null> {
  const sql = getSql();
  if (!sql) return null;
  const rows = await sql.query(`
    SELECT s.id::text, s.slug, s.title, s.summary, s.status, s.featured, s.sort_order,
      s.updated_at, s.published_document_id::text, s.reference_reviewed,
      (SELECT series_id::text FROM study_series_parts WHERE study_id=s.id) AS series_id,
      (SELECT position FROM study_series_parts WHERE study_id=s.id) AS series_position,
      (SELECT kind FROM study_series_parts WHERE study_id=s.id) AS series_kind,
      COALESCE(s.seo_title, '') AS seo_title, COALESCE(s.seo_description, '') AS seo_description,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id::text, 'slug', t.slug, 'title', t.title, 'description', t.description, 'featured', t.featured, 'sort_order', t.sort_order) ORDER BY t.sort_order) FROM study_topics st JOIN topics t ON t.id = st.topic_id WHERE st.study_id = s.id), '[]'::jsonb) AS topics,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('id', r.id::text, 'label', r.display_label, 'osis_start', r.osis_start, 'osis_end', r.osis_end) ORDER BY r.sort_order) FROM study_scripture_references r WHERE r.study_id = s.id AND r.document_id = s.published_document_id), '[]'::jsonb) AS references,
      COALESCE((SELECT jsonb_agg(related_id ORDER BY sort_order, related_id) FROM (
        SELECT (CASE WHEN sr.study_a_id = s.id THEN sr.study_b_id ELSE sr.study_a_id END)::text AS related_id,
          sr.sort_order
        FROM study_relations sr
        WHERE sr.study_a_id = s.id OR sr.study_b_id = s.id
      ) related), '[]'::jsonb) AS related_study_ids,
      COALESCE((SELECT jsonb_agg(video_id::text ORDER BY sort_order) FROM study_videos WHERE study_id = s.id), '[]'::jsonb) AS related_video_ids
    FROM studies s
    WHERE s.id = $1`, [id]);
  const row = (rows as Row[])[0];
  if (!row) return null;

  const documentRows = await sql.query(`
    SELECT d.id::text, d.version_number, d.original_filename, d.byte_size, d.extraction_status,
      d.extraction_error, d.created_at, (d.article_content IS NOT NULL) AS article_available,
      COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'id', c.id::text, 'raw_text', c.raw_text, 'label', c.display_label,
        'osis_start', c.osis_start, 'osis_end', c.osis_end, 'page_number', c.page_number,
        'context_snippet', c.context_snippet, 'review_status', c.review_status
      ) ORDER BY c.sort_order) FROM study_reference_candidates c WHERE c.document_id = d.id), '[]'::jsonb) AS candidates
    FROM study_documents d WHERE d.study_id = $1 ORDER BY d.version_number DESC`, [id]);
  const documents: StudyDocumentAdmin[] = (documentRows as Row[]).map((document) => ({
    id: String(document.id),
    versionNumber: Number(document.version_number),
    originalFilename: String(document.original_filename),
    byteSize: Number(document.byte_size),
    extractionStatus: document.extraction_status as StudyDocumentAdmin["extractionStatus"],
    extractionError: document.extraction_error ? String(document.extraction_error) : null,
    articleAvailable: Boolean(document.article_available),
    createdAt: String(document.created_at),
    candidates: jsonArray<Row>(document.candidates).map((candidate): ReferenceCandidate => ({
      ...mapReference(candidate),
      id: String(candidate.id),
      rawText: String(candidate.raw_text),
      pageNumber: candidate.page_number ? Number(candidate.page_number) : null,
      contextSnippet: candidate.context_snippet ? String(candidate.context_snippet) : null,
      reviewStatus: candidate.review_status as ReferenceCandidate["reviewStatus"],
    })),
  }));

  return {
    ...mapStudy({ ...row, document_id: row.published_document_id }),
    seoTitle: String(row.seo_title),
    seoDescription: String(row.seo_description),
    publishedDocumentId: row.published_document_id ? String(row.published_document_id) : null,
    referenceReviewed: Boolean(row.reference_reviewed),
    documents,
    relatedStudyIds: jsonArray<string>(row.related_study_ids),
    relatedVideoIds: jsonArray<string>(row.related_video_ids),
    seriesId: row.series_id ? String(row.series_id) : null,
    seriesPosition: Number(row.series_position ?? 1),
    seriesKind: row.series_kind === 'supplement' ? 'supplement' : 'lesson',
  };
}

export async function listAdminStudyIndex(
  search = "",
  requestedPage = 1,
): Promise<AdminStudyIndexPage> {
  const sql = getSql();
  if (!sql) return { items: [], total: 0, page: 1, pageCount: 1 };
  const normalizedSearch = search.trim().slice(0, 120);
  const countRows = await sql.query(`
    SELECT count(*)::int AS count
    FROM studies s
    WHERE $1 = ''
      OR strpos(lower(s.title), lower($1)) > 0
      OR strpos(lower(s.slug), lower($1)) > 0`, [normalizedSearch]);
  const total = Number(countRows[0]?.count ?? 0);
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_INDEX_PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(requestedPage) || 1), pageCount);
  const rows = await sql.query(`
    SELECT s.id::text, s.title, s.slug, s.status,
      (SELECT count(*)::int FROM study_documents d WHERE d.study_id = s.id) AS document_count,
      (s.published_document_id IS NOT NULL) AS has_published_document
    FROM studies s
    WHERE $1 = ''
      OR strpos(lower(s.title), lower($1)) > 0
      OR strpos(lower(s.slug), lower($1)) > 0
    ORDER BY s.sort_order, s.title
    LIMIT $2 OFFSET $3`, [normalizedSearch, ADMIN_INDEX_PAGE_SIZE, (page - 1) * ADMIN_INDEX_PAGE_SIZE]);

  return {
    items: (rows as Row[]).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      slug: String(row.slug),
      status: row.status === "published" ? "published" : "draft",
      documentCount: Number(row.document_count ?? 0),
      hasPublishedDocument: Boolean(row.has_published_document),
    })),
    total,
    page,
    pageCount,
  };
}

export async function listAdminStudyOptions(): Promise<AdminStudyOption[]> {
  return listAdminOptions("studies");
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const sql = getSql();
  if (!sql) return { topicCount: 0, studyCount: 0, videoCount: 0 };
  const counts = await sql.query(`
    SELECT
      (SELECT count(*)::int FROM topics) AS topic_count,
      (SELECT count(*)::int FROM studies) AS study_count,
      (SELECT count(*)::int FROM videos) AS video_count`);

  return {
    topicCount: Number(counts[0]?.topic_count ?? 0),
    studyCount: Number(counts[0]?.study_count ?? 0),
    videoCount: Number(counts[0]?.video_count ?? 0),
  };
}

export async function getAdminVideo(id: string): Promise<AdminVideo | null> {
  const sql = getSql();
  if (!sql) return null;
  const rows = await sql.query(`
    SELECT v.*, v.id::text,
      COALESCE((SELECT jsonb_agg(jsonb_build_object('id', t.id::text, 'slug', t.slug, 'title', t.title, 'description', t.description, 'featured', t.featured, 'sort_order', t.sort_order) ORDER BY t.sort_order) FROM video_topics vt JOIN topics t ON t.id = vt.topic_id WHERE vt.video_id = v.id), '[]'::jsonb) AS topics,
      COALESCE((SELECT jsonb_agg(study_id::text ORDER BY sort_order) FROM study_videos WHERE video_id = v.id), '[]'::jsonb) AS related_study_ids
    FROM videos v
    WHERE v.id = $1`, [id]);
  const row = (rows as Row[])[0];
  return row
    ? {
        ...mapVideo(row),
        seoTitle: String(row.seo_title ?? ""),
        seoDescription: String(row.seo_description ?? ""),
        relatedStudyIds: jsonArray<string>(row.related_study_ids),
      }
    : null;
}

export async function listAdminVideoOptions() {
  const sql = getSql();
  if (!sql) return [];
  const rows = await sql.query(`
    SELECT id::text, title, youtube_id, channel_name
    FROM videos ORDER BY sort_order, title`);
  return (rows as Row[]).map((row) => ({
    id: String(row.id),
    label: String(row.title),
    channelName: row.channel_name ? String(row.channel_name) : null,
    thumbnailUrl: `https://i.ytimg.com/vi/${row.youtube_id}/mqdefault.jpg`,
  }));
}
