import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminContentFormFields } from "@/components/admin-content-form-fields";
import { AdminContentIndex } from "@/components/admin-content-index";
import { AdminContentWorkspace } from "@/components/admin-content-workspace";
import { AdminDeletePanel } from "@/components/admin-delete-panel";
import { AdminEditorPanel } from "@/components/admin-editor-panel";
import { AdminStudyForm, AdminStudyTitleAndPdf } from "@/components/admin-study-form";
import { AdminFormSubmit } from "@/components/admin-form-submit";
import { AdminStudyRelationPicker } from "@/components/admin-study-relation-picker";
import { AdminStudySeriesFields } from "@/components/admin-study-series-fields";
import { AdminStudyTopicsPicker } from "@/components/admin-study-topics-picker";
import { getSeriesDefaultTopicIds, listAdminSeries } from "@/lib/study-series-repository";
import { nextSeriesPosition } from '@/lib/study-series-core';
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getAdminStudy,
  listAdminStudyIndex,
  listAdminTopicOptions,
  listAdminVideoOptions,
} from "@/lib/content-repository";
import {
  deleteStudyDocumentAction,
  uploadStudyPdfAction,
} from "../actions";

type Props = {
  searchParams: Promise<{
    edit?: string;
    message?: string;
    error?: string;
    q?: string;
    page?: string;
    series?: string;
    kind?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function AdminStudiesPage({ searchParams }: Props) {
  if (!(await isAdminAuthenticated())) redirect("/admin");
  const query = await searchParams;
  const search = query.q?.trim().slice(0, 120) ?? "";
  const requestedPage = Number.parseInt(query.page ?? "1", 10) || 1;
  const [studyIndex, selected, topics, series, videos] = await Promise.all([
    listAdminStudyIndex(search, requestedPage),
    query.edit ? getAdminStudy(query.edit) : Promise.resolve(null),
    listAdminTopicOptions(),
    listAdminSeries(),
    listAdminVideoOptions(),
  ]);
  const newSeries = !selected ? series.find((item) => item.id === query.series) : undefined;
  const newKind = query.kind === 'supplement' ? 'supplement' : 'lesson';
  const defaultTopicIds = newSeries ? await getSeriesDefaultTopicIds(newSeries.id, newKind) : [];
  const documents = selected?.documents ?? [];
  const activePdf = documents.find(({ id }) => id === selected?.publishedDocumentId);
  const pdfVersions = activePdf
    ? [activePdf, ...documents.filter(({ id }) => id !== activePdf.id)]
    : documents;
  const indexItems = studyIndex.items.map((study) => {
    const documentState = study.documentCount === 0
      ? "nincs PDF"
      : study.hasPublishedDocument
        ? study.status === "published" ? "éles PDF" : "PDF a vázlathoz kiválasztva"
        : "PDF kiválasztásra vár";

    return {
      id: study.id,
      title: study.title,
      meta: `${study.documentCount} PDF · ${documentState}`,
      status: study.status,
    };
  });

  return (
    <AdminContentWorkspace
      eyebrow="PDF-könyvtár"
      title="Tanulmányok"
      message={query.message}
      error={query.error}
      successKey={selected ? `${selected.id}:${selected.updatedAt}:${documents[0]?.id ?? ""}:${documents.length}` : undefined}
      index={(
        <AdminContentIndex
          basePath="/admin/tanulmanyok"
          heading="Tanulmányok"
          countLabel={`${studyIndex.total} anyag`}
          searchId="study-search"
          search={search}
          selectedId={selected?.id}
          page={studyIndex.page}
          pageCount={studyIndex.pageCount}
          paginationLabel="Tanulmánylista lapozása"
          items={indexItems}
          emptyLabel="Nincs találat."
        />
      )}
    >
      <AdminEditorPanel
        title={selected ? "Tanulmány szerkesztése" : "Új tanulmány"}
        help={selected ? "Módosítsd az adatokat, vagy tölts fel új PDF-verziót lentebb." : "Add meg az adatokat és válaszd ki a PDF-et, majd mentsd el együtt. A PDF-ből automatikusan elkészül az olvasási nézet és felismerjük az igehelyeket. PDF nélkül vázlatot menthetsz."}
      >
        <AdminStudyForm
          key={selected ? `${selected.id}:${selected.updatedAt ?? ""}:${selected.seriesKind}:${selected.seriesPosition}` : `new:${newSeries?.id ?? ""}:${newKind}`}
        >
          {selected ? <input type="hidden" name="id" value={selected.id} /> : null}
          <AdminContentFormFields
            record={selected}
            showTitle={Boolean(selected)}
            featuredLabel="Kiemelt tanulmány"
            statusHelp={activePdf
              ? `Publikált állapotban a v${activePdf.versionNumber} PDF-et látják az olvasók.`
              : "Kiválasztott PDF nélkül a tanulmány mentéskor vázlat marad."}
          >
            {!selected ? <AdminStudyTitleAndPdf /> : null}
            <div className="field field--full">
              <label htmlFor="summary">Összefoglaló</label>
              <textarea id="summary" name="summary" defaultValue={selected?.summary} minLength={30} maxLength={1500} required />
            </div>
            <AdminStudySeriesFields
              options={series.map((item) => ({ id: item.id, title: item.title, nextLessonPosition: nextSeriesPosition(item.parts, 'lesson'), nextSupplementPosition: nextSeriesPosition(item.parts, 'supplement') }))}
              initialSeriesId={selected?.seriesId ?? newSeries?.id}
              initialPosition={selected?.seriesPosition ?? (newSeries ? nextSeriesPosition(newSeries.parts, newKind) : 1)}
              initialKind={selected?.seriesKind ?? newKind}
            />
            {(selected?.relatedStudyIds ?? []).map((id) => <input key={id} type="hidden" name="relatedStudyIds" value={id} />)}
            <section className="study-relations field--full" aria-labelledby="study-relations-heading">
              <h3 id="study-relations-heading">Kapcsolódó tartalmak</h3>
              <AdminStudyTopicsPicker
                options={topics.map(({ id, title }) => ({ id, label: title }))}
                selectedIds={selected?.topics.map(({ id }) => id) ?? defaultTopicIds}
              />
              <AdminStudyRelationPicker kind="videos" options={videos} selectedIds={selected?.relatedVideoIds} />
            </section>
          </AdminContentFormFields>
          <div className="form-actions field--full">
            <AdminFormSubmit label={selected ? "Adatok mentése" : "Tanulmány létrehozása"} pendingLabel="Tanulmány mentése és feldolgozása…" enableSaveShortcut />
            {selected?.seriesId ? <Link className="text-link" href={`/admin/tanulmanyok?series=${selected.seriesId}&kind=${selected.seriesKind}`}>{selected.seriesKind === 'supplement' ? '+ Következő melléklet létrehozása' : '+ Következő lecke létrehozása'}</Link> : null}
          </div>
        </AdminStudyForm>
      </AdminEditorPanel>

      {selected ? (
        <section className="admin-panel" id="pdf-verziok" aria-labelledby="study-pdfs-heading">
          <div className="admin-panel__heading">
            <h2 id="study-pdfs-heading">PDF-verziók</h2>
          </div>
          <p className="pdf-version-help">
            {selected.status === "published"
              ? "A feltöltés külön verziót ment. Az éles PDF-et a kiválasztott verzió előnézetéből cserélheted le."
              : activePdf
                ? "A megjelölt PDF akkor lesz nyilvános, ha a tanulmányt Publikált állapotban mented. Másik PDF-et az előnézetből választhatsz ki."
                : "A tanulmány vázlat. A következő feltöltés PDF-et rendel hozzá, vagy kiválaszthatsz egy már feltöltött verziót az előnézetéből."}
          </p>
          <form action={uploadStudyPdfAction} className="upload-form">
            <input type="hidden" name="studyId" value={selected.id} />
            <div className="field pdf-version-upload">
              <label htmlFor="study-version-file">Új PDF-fájl <small>(legfeljebb 12 MB)</small></label>
              <input id="study-version-file" name="pdf" type="file" accept="application/pdf,.pdf" required />
            </div>
            <AdminFormSubmit
              label="PDF-verzió feltöltése"
              pendingLabel="A PDF feltöltése és feldolgozása…"
              className="button"
            />
          </form>
          {pdfVersions.length > 0 ? (
            <ul className="document-history" aria-label="Feltöltött PDF-verziók">
              {pdfVersions.map((document) => {
                const isActive = activePdf?.id === document.id;
                const isLive = isActive && selected.status === "published";
                const version = `v${document.versionNumber}`;
                return (
                  <li key={document.id} className={isActive ? "document-history__active" : undefined}>
                    <div className="document-history__meta">
                      <div className="document-history__title">
                        <strong>{version} · {document.originalFilename}</strong>
                        <span className={isLive ? "pdf-version-status pdf-version-status--live" : "pdf-version-status"}>
                          {isLive ? "Éles PDF" : isActive ? "Vázlathoz kiválasztva" : "Mentett verzió"}
                        </span>
                      </div>
                      <span>
                        {Math.round(document.byteSize / 1024)} kB ·{" "}
                        {document.extractionStatus === "complete"
                          ? `${document.candidates.length} igehely${document.articleAvailable ? " · HTML nézet elkészült" : ""}`
                          : "feldolgozás sikertelen"}
                      </span>
                    </div>
                    <div className="document-history__actions">
                      {document.extractionStatus === "complete" ? (
                        <Link className="document-link" prefetch={false}
                          href={`/admin/tanulmanyok/elonezet/${selected.id}/${document.id}`} target="_blank" rel="noopener noreferrer">
                          {isActive ? `Webes előnézet (${version})` : `Előnézet és kiválasztás (${version})`} ↗
                        </Link>
                      ) : null}
                      <Link
                        className="document-link"
                        prefetch={false}
                        href={`/api/documents/${document.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Nyomtatás ({version}) ↗
                      </Link>
                      {isLive ? (
                        <small className="document-protected">
                          Az éles PDF eltávolításakor a tanulmány vázlatra kerül.
                        </small>
                      ) : null}
                      <form action={deleteStudyDocumentAction} className="document-delete">
                        <input type="hidden" name="studyId" value={selected.id} />
                        <input type="hidden" name="documentId" value={document.id} />
                        <label>
                          <input type="checkbox" name="confirmed" required /> Törlés megerősítése
                        </label>
                        <button className="admin-link-button admin-link-button--danger" type="submit">
                          Eltávolítás
                        </button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </section>
      ) : null}

      {selected ? <AdminDeletePanel entity="study" id={selected.id} title={selected.title} /> : null}
    </AdminContentWorkspace>
  );
}
