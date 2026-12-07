"use client";

import { createContext, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import type { BiblePassage } from "@/lib/bible-passage-core";
import { bibleBookByCode, bibleVerseHref } from "@/lib/bible-core";
import { BiblePassagePicker } from "./bible-passage-picker";

type Reference = { label: string; osisStart: string; osisEnd: string };
type Selection = Pick<Reference, "osisStart" | "osisEnd"> | { query: string };
type ReaderContext = {
  data: BiblePassage | null;
  status: "idle" | "loading" | "ready" | "error";
  error: string;
  load: (selection: Selection) => void;
  retry: () => void;
  readerOpen: boolean;
  openReader: (origin?: HTMLElement) => void;
  closeReader: () => void;
};
const ReaderContext = createContext<ReaderContext | null>(null);

export function StudyBibleWorkspace({ children }: { children: ReactNode }) {
  const [data, setData] = useState<BiblePassage | null>(null);
  const [status, setStatus] = useState<ReaderContext["status"]>("idle");
  const [error, setError] = useState("");
  const [readerOpen, setReaderOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const pending = useRef<AbortController | null>(null);
  const lastSelection = useRef<Selection | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  function openReader(origin?: HTMLElement) {
    if (!readerOpen) opener.current = origin ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setReaderOpen(true);
  }

  function closeReader() {
    const scrollY = window.scrollY;
    const mobile = window.matchMedia("(max-width: 820px)").matches;
    setReaderOpen(false);
    requestAnimationFrame(() => {
      const target = opener.current?.isConnected ? opener.current : document.querySelector<HTMLElement>(mobile ? ".study-bible-launcher" : ".study-bible-open");
      target?.focus({ preventScroll: true });
      if (!mobile) window.scrollTo(0, scrollY);
    });
  }

  async function load(selection: Selection, origin?: HTMLElement) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    lastSelection.current = selection;
    setData(null);
    setError("");
    setStatus("loading");
    openReader(origin);
    const params = "query" in selection ? new URLSearchParams({ q: selection.query })
      : new URLSearchParams({ start: selection.osisStart, end: selection.osisEnd });
    try {
      const response = await fetch(`/api/bible/passage?${params}`, { signal: controller.signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "A Biblia most nem tölthető be.");
      if (controller.signal.aborted || pending.current !== controller) return;
      setData(result as BiblePassage);
      setStatus("ready");
    } catch (failure) {
      if (controller.signal.aborted || pending.current !== controller) return;
      setError(failure instanceof Error ? failure.message : "A Biblia most nem tölthető be. Próbáld újra.");
      setStatus("error");
    }
  }

  function openReference(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-bible-start]") : null;
    if (!anchor?.dataset.bibleStart || !anchor.dataset.bibleEnd) return;
    event.preventDefault();
    void load({ osisStart: anchor.dataset.bibleStart, osisEnd: anchor.dataset.bibleEnd }, anchor);
  }

  return <ReaderContext value={{ data, status, error, load,
    retry: () => { if (lastSelection.current) void load(lastSelection.current); }, readerOpen, openReader, closeReader }}>
    <div className="study-bible-workspace" data-bible-active={readerOpen} onClick={openReference}>{children}</div>
  </ReaderContext>;
}

function useReader() {
  const value = useContext(ReaderContext);
  if (!value) throw new Error("Study Bible reader needs its workspace.");
  return value;
}

function sizeDesktopReader(reader: HTMLElement) {
  let frame = 0;
  const update = () => {
    const top = Math.max(96, reader.getBoundingClientRect().top);
    reader.style.setProperty("--study-reader-top", `${top}px`);
  };
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  };
  update();
  reader.querySelector<HTMLElement>(".study-bible-text")?.focus({ preventScroll: true });
  const observer = new ResizeObserver(schedule);
  observer.observe(reader);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}

function ReaderPanel({ references, onClose, modal = false }: { references: Reference[]; onClose: () => void; modal?: boolean }) {
  const { data, status, error, load, retry, readerOpen } = useReader();
  const [pickerVisible, setPickerVisible] = useState(false);
  const searchRef = useRef<HTMLDetailsElement>(null);
  const versesRef = useRef<HTMLDivElement>(null);
  const titleId = modal ? "study-bible-modal-title" : "study-bible-title";
  const showSelection = data?.chapters.some((chapter) => chapter.verses.some((verse) => !verse.selected));
  const selectedStart = data?.selectedStart;
  useEffect(() => {
    if (status === "loading" && searchRef.current) searchRef.current.open = false;
  }, [status]);
  useEffect(() => {
    if (!readerOpen || !selectedStart) return;
    const frame = requestAnimationFrame(() => {
      const reader = versesRef.current;
      if (!reader) return;
      const verse = showSelection && reader.querySelector(`[data-osis="${selectedStart}"]`);
      reader.scrollTop = verse
        ? reader.scrollTop + verse.getBoundingClientRect().top - reader.getBoundingClientRect().top - 8
        : 0;
    });
    return () => cancelAnimationFrame(frame);
  }, [readerOpen, selectedStart, showSelection]);
  const selectedKey = data ? `${data.selectedStart}-${data.selectedEnd}` : "";
  const previous = data?.previous;
  const next = data?.next;

  function read(selection: Selection) {
    if (searchRef.current) searchRef.current.open = false;
    versesRef.current?.focus({ preventScroll: true });
    load(selection);
  }

  function readVerse(bookCode: string, chapter: number, verse?: number) {
    if (verse !== undefined) {
      const osis = `${bookCode}.${chapter}.${verse}`;
      read({ osisStart: osis, osisEnd: osis });
    } else {
      const book = bibleBookByCode(bookCode);
      if (book) read({ query: `${book.name} ${chapter}` });
    }
  }

  return <div className="study-bible-panel">
    <header className="study-bible-panel__header">
      <div className="study-bible-panel__title">
        <h2 id={titleId} aria-live="polite">{data?.label ?? "Biblia"}</h2>
        <p>{data?.translation ?? "Károli 1908"}</p>
      </div>
      <button type="button" className="study-bible-close" aria-label="Biblia bezárása" onClick={onClose}>×</button>
    </header>
    <details className="study-bible-search" ref={searchRef} open={readerOpen && status === "idle"}
      onToggle={(event) => setPickerVisible(event.currentTarget.open)}>
      <summary className="bible-tool">Ugrás igehelyhez</summary>
      <div className="study-bible-controls">
        {readerOpen && pickerVisible ? <BiblePassagePicker onRead={readVerse} /> : null}
        {references.length ? <label>A tanulmány igehelyei<select value={references.some((reference) => `${reference.osisStart}-${reference.osisEnd}` === selectedKey) ? selectedKey : ""}
          onChange={(event) => { const reference = references.find((item) => `${item.osisStart}-${item.osisEnd}` === event.target.value); if (reference) read(reference); }}>
          <option value="">Válassz egy igeszakaszt</option>
          {references.map((reference) => <option key={`${reference.osisStart}-${reference.osisEnd}`} value={`${reference.osisStart}-${reference.osisEnd}`}>{reference.label}</option>)}
        </select></label> : null}
      </div>
    </details>
    <div className="study-bible-text" ref={versesRef} role="region" aria-label="Biblia szövege" tabIndex={0} aria-busy={status === "loading"}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        const container = event.currentTarget;
        const steps: Record<string, number> = { ArrowDown: 40, ArrowUp: -40, PageDown: container.clientHeight * .85, PageUp: -container.clientHeight * .85 };
        if (event.key in steps) { event.preventDefault(); container.scrollTop += steps[event.key]; }
        else if (event.key === "Home" || event.key === "End") { event.preventDefault(); container.scrollTop = event.key === "Home" ? 0 : container.scrollHeight; }
      }}>
      {status === "loading" ? <p role="status">Igeszakasz betöltése…</p> : null}
      {status === "error" ? <div><p role="alert">{error}</p><button type="button" className="text-link" onClick={retry}>Újrapróbálás</button></div> : null}
      {data ? <>{data.chapters.map((chapter) => <section key={chapter.number}>
        {data.chapters.length > 1 ? <h3>{chapter.label}</h3> : null}
        <ol className="study-bible-verses">
          {chapter.verses.map((verse) => <li key={verse.osis} value={verse.number} data-osis={verse.osis} data-selected={showSelection && verse.selected}>
            <span className="study-bible-verse-number">{verse.number}</span><p>{verse.text}</p>
          </li>)}
        </ol>
      </section>)}
        <details className="bible-source study-bible-source"><summary>Szövegforrás</summary>
          <p>{data.attribution} <a href={data.sourceUrl} target="_blank" rel="noopener">Forrás</a></p>
        </details>
      </> : null}
    </div>
    {data ? <footer className="study-bible-footer">
      {previous ? <button className="bible-tool" type="button" onClick={() => read({ query: previous.query })} aria-label={`Előző fejezet: ${previous.label}`}>←</button> : <span />}
      <a className="bible-tool" href={data.href} target="_blank" rel="noopener">Biblia új lapon <span aria-hidden="true">↗</span></a>
      {next ? <button className="bible-tool" type="button" onClick={() => read({ query: next.query })} aria-label={`Következő fejezet: ${next.label}`}>→</button> : <span />}
    </footer> : null}
  </div>;
}

export function StudyBibleReader({ references }: { references: Reference[] }) {
  const { readerOpen, openReader, closeReader } = useReader();
  const [mobile, setMobile] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px)");
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!mobile || !readerOpen || !dialog) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const previous = { position: body.style.position, top: body.style.top, width: body.style.width, overflow: body.style.overflow };
    Object.assign(body.style, { position: "fixed", top: `-${scrollY}px`, width: "100%", overflow: "hidden" });
    dialog.showModal();
    return () => {
      dialog.close();
      Object.assign(body.style, previous);
      const scrollBehavior = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = "auto";
      window.scrollTo(0, scrollY);
      document.documentElement.style.scrollBehavior = scrollBehavior;
    };
  }, [mobile, readerOpen]);

  return <>
    {mobile || !readerOpen ? <section className="detail-sidebar__section study-detail__references" aria-label="Bibliai hivatkozások">
      <h2>Bibliai hivatkozások</h2>
      <button className="button study-bible-open" type="button" onClick={(event) => openReader(event.currentTarget)} aria-haspopup={mobile ? "dialog" : undefined}>Biblia megnyitása</button>
      {references.length ? <ul>{references.map((reference) => <li key={`${reference.osisStart}-${reference.osisEnd}`}>
        <a className="text-link" href={bibleVerseHref(reference.osisStart) ?? "/biblia"}
          data-bible-start={reference.osisStart} data-bible-end={reference.osisEnd} data-bible-label={reference.label}>{reference.label}</a>
      </li>)}</ul> : null}
    </section> : null}
    {mobile ? <>
    <button className="study-bible-launcher" type="button" onClick={(event) => openReader(event.currentTarget)} aria-haspopup="dialog">Biblia</button>
    <dialog className="study-bible-modal" ref={dialogRef} aria-labelledby="study-bible-modal-title"
      onCancel={(event) => { event.preventDefault(); closeReader(); }}>
      <ReaderPanel references={references} onClose={closeReader} modal />
    </dialog>
  </> : readerOpen ? <section ref={sizeDesktopReader} className="detail-sidebar__section study-detail__references study-bible-reader" aria-labelledby="study-bible-title"
    onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); closeReader(); } }}>
    <ReaderPanel references={references} onClose={closeReader} />
  </section> : null}
  </>;
}
