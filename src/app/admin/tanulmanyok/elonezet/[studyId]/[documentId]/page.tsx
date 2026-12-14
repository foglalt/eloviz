import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AdminFormSubmit } from "@/components/admin-form-submit";
import { SiteHeader } from "@/components/site-header";
import { StudyDetailView } from "@/components/study-detail-view";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminStudyPreview } from "@/lib/content-repository";
import { isStudyVersionId } from "@/lib/study-publication";
import { selectStudyPdfAction } from "../../../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Tanulmány előnézete",
  robots: { index: false, follow: false, nocache: true },
};

export default async function StudyPreviewPage({ params }: { params: Promise<{ studyId: string; documentId: string }> }) {
  if (!(await isAdminAuthenticated())) redirect("/admin");
  const { studyId, documentId } = await params;
  if (!isStudyVersionId(studyId) || !isStudyVersionId(documentId)) notFound();

  const preview = await getAdminStudyPreview(studyId, documentId);
  if (!preview) notFound();
  const { study, status, activeDocumentId, versionNumber } = preview;
  const isSelected = activeDocumentId === documentId.toLowerCase();
  const isPublished = status === "published";

  return <>
    <SiteHeader />
    <main className="site-main" id="tartalom">
      <div className="page-shell">
        <div className="study-preview-bar">
          <div>
            <p><strong>Webes előnézet</strong> · v{versionNumber}</p>
            <p>{isSelected && isPublished ? "Jelenleg közzétett verzió" : isSelected ? "A vázlathoz kiválasztott verzió" : "Közzétételre még nincs kiválasztva"}</p>
          </div>
          <div className="study-preview-bar__actions">
            <Link prefetch={false} className="text-link" href={`/admin/tanulmanyok?edit=${study.id}#pdf-verziok`}>Vissza a PDF-verziókhoz</Link>
            {!isSelected ? (
              <form action={selectStudyPdfAction}>
                <input type="hidden" name="studyId" value={study.id} />
                <input type="hidden" name="documentId" value={documentId} />
                <input type="hidden" name="expectedDocumentId" value={activeDocumentId ?? ""} />
                <input type="hidden" name="status" value={status} />
                <AdminFormSubmit label={isPublished ? "Verzió közzététele" : "PDF kiválasztása a vázlathoz"} />
              </form>
            ) : null}
          </div>
        </div>
        <StudyDetailView study={study} preview />
      </div>
    </main>
  </>;
}
