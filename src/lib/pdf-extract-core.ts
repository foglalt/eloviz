import {
  buildStudyArticle,
  type PdfArticleLine,
  type StudyArticle,
} from "./study-article.ts";
import { attachTextColors, extractTextColors } from "./pdf-text-color.ts";
import { attachTextFontWeight } from "./pdf-text-font.ts";
import { attachTextSpoilers, extractPdfUnderlines } from "./pdf-text-underline.ts";
import { cleanEmphasizedText, concatEmphasizedText, sliceEmphasizedText, type BoldRange, type EmphasizedText } from "./text-emphasis.ts";
import { titleFromPdfLines } from "./pdf-title.ts";

async function ensurePdfJsNodeGlobals() {
  const canvas = await import("@napi-rs/canvas");
  const runtime = globalThis as Record<string, unknown>;

  runtime.DOMMatrix ??= canvas.DOMMatrix;
  runtime.Path2D ??= canvas.Path2D;
  runtime.ImageData ??= canvas.ImageData;

  // PDF.js falls back to this worker in Node. Keep the import explicit so
  // Next.js includes it in the deployed server bundle instead of leaving a
  // runtime-relative import that fails inside a Vercel function.
  await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
}

type PdfTextItem = {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName?: string;
  boldRanges?: BoldRange[];
  spoilerRanges?: BoldRange[];
  breakAfter?: boolean;
};

function isPdfTextItem(value: unknown): value is PdfTextItem {
  return Boolean(
    value
    && typeof value === "object"
    && "str" in value
    && "transform" in value
    && Array.isArray((value as PdfTextItem).transform),
  );
}

function articleTextItems(items: unknown[], googleDocs: boolean) {
  if (!googleDocs) return items.filter(isPdfTextItem);

  const result: PdfTextItem[] = [];
  let previous: PdfTextItem | undefined;
  let markedSpace = false;
  for (const item of items) {
    if (isPdfTextItem(item)) {
      const current = { ...item };
      if (current.str.trim()) {
        if (markedSpace && previous && previous.transform[5] - item.transform[5] > Math.max(1.5, previous.height * 0.2)) {
          previous.breakAfter = true;
        }
        markedSpace = false;
        previous = current;
      }
      result.push(current);
    } else if (item && typeof item === "object" && "type" in item && item.type === "beginMarkedContentProps") {
      // Google Docs paints a zero-width ActualText Span at manual breaks and
      // after list labels. Only the marker followed by a new baseline is a break.
      markedSpace = "tag" in item && item.tag === "Span" && "id" in item && item.id === null;
    }
  }
  return result;
}

function joinLineItems(items: PdfTextItem[]) {
  return items.toSorted((left, right) => left.transform[4] - right.transform[4]).reduce(
    (result, item, index, sorted) => {
      const start = item.str.length - item.str.trimStart().length;
      const value = sliceEmphasizedText({ text: item.str, boldRanges: item.boldRanges, spoilerRanges: item.spoilerRanges }, start, item.str.trimEnd().length);
      if (!result.text) return value;
      const previous = sorted[index - 1];
      const previousEnd = previous.transform[4] + previous.width;
      const gap = item.transform[4] - previousEnd;
      const needsSpace = (/\s$/u.test(previous.str) || /^\s/u.test(item.str) || gap > 0.75)
        && !/^[,.;:!?)]/u.test(item.str.trimStart());
      return concatEmphasizedText(result, { text: needsSpace ? " " : "" }, value);
    },
    { text: "" } as EmphasizedText,
  );
}

function groupPageLines(
  items: PdfTextItem[],
  pageNumber: number,
  pageHeight: number,
): PdfArticleLine[] {
  const sorted = items.toSorted((left, right) => (
    right.transform[5] - left.transform[5] || left.transform[4] - right.transform[4]
  ));
  const groups: PdfTextItem[][] = [];

  for (const item of sorted) {
    if (!item.str.trim()) continue;
    const y = item.transform[5];
    const group = groups.at(-1);
    const groupY = group?.[0].transform[5];
    const tolerance = Math.max(1.5, item.height * 0.2);
    if (group && groupY !== undefined && Math.abs(groupY - y) <= tolerance) group.push(item);
    else groups.push([item]);
  }

  return groups.map((group) => ({
    pageNumber,
    pageHeight,
    x: Math.min(...group.map((item) => item.transform[4])),
    y: medianNumber(group.map((item) => item.transform[5])),
    fontSize: Math.max(...group.map((item) => item.height || Math.abs(item.transform[3]) || 1)),
    ...(group.some((item) => item.breakAfter) ? { breakAfter: true } : {}),
    ...cleanEmphasizedText(joinLineItems(group), false),
  })).filter((line) => line.text);
}

function medianNumber(values: number[]) {
  const sorted = values.toSorted((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export type ExtractedPdfDocument = {
  pages: string[];
  article: StudyArticle;
};

export async function extractPdfTitle(buffer: Buffer): Promise<string | null> {
  await ensurePdfJsNodeGlobals();
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer), disableFontFace: true, useSystemFonts: true });
  try {
    const document = await loadingTask.promise;
    const page = await document.getPage(1);
    const content = await page.getTextContent();
    const lines = groupPageLines(content.items.filter(isPdfTextItem) as PdfTextItem[], 1, page.getViewport({ scale: 1 }).height);
    return titleFromPdfLines(lines);
  } finally {
    await loadingTask.destroy();
  }
}

export async function extractPdfDocument(
  buffer: Buffer,
  documentTitle?: string,
): Promise<ExtractedPdfDocument> {
  await ensurePdfJsNodeGlobals();

  // Import PDF.js only after its Node canvas globals exist. Vercel otherwise
  // omits the optional canvas package and PDF.js fails before parsing the file.
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer),
    disableFontFace: true,
    useSystemFonts: true,
  });
  const document = await loadingTask.promise;
  const pages: string[] = [];
  const articlePages: PdfArticleLine[][] = [];

  try {
    const metadata = await document.getMetadata().catch(() => undefined);
    const producer = (metadata?.info as { Producer?: unknown } | undefined)?.Producer;
    const googleDocs = typeof producer === "string" && /\bGoogle Docs Renderer\b/i.test(producer);
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      const page = await document.getPage(pageNumber);
      const [textContent, operators, annotations] = await Promise.all([
        page.getTextContent({ includeMarkedContent: googleDocs }), page.getOperatorList(), page.getAnnotations(),
      ]);
      const coloredItems = attachTextColors(articleTextItems(textContent.items, googleDocs), extractTextColors(operators, pdfjs.OPS));
      const fonts = new Map([...new Set(coloredItems.map((item) => item.fontName).filter((name): name is string => Boolean(name)))]
        .filter((name) => page.commonObjs.has(name)).map((name) => [name, page.commonObjs.get(name)]));
      const textItems = attachTextFontWeight(attachTextSpoilers(coloredItems, extractPdfUnderlines(operators, pdfjs.OPS, annotations)), fonts);
      const viewport = page.getViewport({ scale: 1 });
      const lines = groupPageLines(textItems, pageNumber, viewport.height);
      const text = lines
        .map((line) => line.text)
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      pages.push(text);
      articlePages.push(lines);
      page.cleanup();
    }
  } finally {
    await loadingTask.destroy();
  }

  return { pages, article: buildStudyArticle(articlePages, documentTitle) };
}

export async function extractPdfPages(buffer: Buffer) {
  return (await extractPdfDocument(buffer)).pages;
}
