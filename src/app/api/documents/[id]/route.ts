import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getBlobPdf } from "@/lib/document-storage";
import { getAdminStudyDocument, getLegacyStudyPdfBytes, getPublishedStudyDocument } from "@/lib/public-study-documents";
import { absoluteSiteUrl } from "@/lib/site-config";

type Props = { params: Promise<{ id: string }> };
const DOCUMENT_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function asArrayBuffer(value: Buffer) {
  return Uint8Array.from(value).buffer;
}

export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  if (!DOCUMENT_ID.test(id)) return new NextResponse("Not found", { status: 404 });
  const documentId = id.toLowerCase();
  const published = await getPublishedStudyDocument(documentId);
  const isAdmin = !published && await isAdminAuthenticated();
  const document = published ?? (isAdmin ? await getAdminStudyDocument(documentId) : undefined);
  if (!document) return new NextResponse("Not found", { status: 404 });

  let body: BodyInit;
  if (document.storage_kind === "blob") {
    const result = await getBlobPdf(document.storage_key);
    if (!result?.stream) return new NextResponse("Not found", { status: 404 });
    body = result.stream as unknown as BodyInit;
  } else if (document.storage_kind === "static") {
    const relative = document.storage_key.replace(/^\/+/, "");
    const absolute = path.resolve(process.cwd(), "public", relative);
    const allowedRoot = path.resolve(process.cwd(), "public", "studies");
    if (!absolute.startsWith(allowedRoot)) return new NextResponse("Not found", { status: 404 });
    body = asArrayBuffer(await readFile(absolute));
  } else {
    const bytes = await getLegacyStudyPdfBytes(documentId, isAdmin);
    if (!bytes) return new NextResponse("Not found", { status: 404 });
    const buffer = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes.replace(/^\\x/, ""), "hex");
    body = asArrayBuffer(buffer);
  }

  const safeName = document.original_filename.replace(/["\r\n]/g, "");
  const headers: Record<string, string> = {
    "Content-Type": "application/pdf",
    "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(safeName)}`,
    "X-Robots-Tag": published ? "noindex, follow" : "noindex, nofollow",
    "Cache-Control": "private, no-store",
  };
  if (document.public_study_slug) {
    headers.Link = `<${absoluteSiteUrl(`/tanulmanyok/${document.public_study_slug}`)}>; rel="canonical"`;
  }

  return new NextResponse(body, { headers });
}
