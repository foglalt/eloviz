"use client";

import { useEffect, useRef, useState } from "react";
import { BIBLE_BOOKS, bibleBookByCode } from "@/lib/bible-core";

type VerseIndex = Record<string, Record<number, number[]>>;
type Step = "book" | "chapter" | "verse";
let verseIndexRequest: Promise<VerseIndex> | undefined;

function getVerseIndex() {
  verseIndexRequest ??= fetch("/api/bible/verse-index")
    .then((response) => {
      if (!response.ok) throw new Error("A választó betöltése sikertelen.");
      return response.json() as Promise<VerseIndex>;
    })
    .catch((error: unknown) => {
      verseIndexRequest = undefined;
      throw error;
    });
  return verseIndexRequest;
}

const steps = [["book", "Könyv"], ["chapter", "Fejezet"], ["verse", "Vers"]] as const;
const testaments = [["OT", "Ószövetség"], ["NT", "Újszövetség"]] as const;

export function BiblePassagePicker({ onRead }: { onRead: (book: string, chapter: number, verse?: number) => void }) {
  const [index, setIndex] = useState<VerseIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [testament, setTestament] = useState<"OT" | "NT">("OT");
  const [bookCode, setBookCode] = useState("");
  const [chapter, setChapter] = useState<number | null>(null);
  const step = chapter ? "verse" : bookCode ? "chapter" : "book";
  const book = bibleBookByCode(bookCode);
  const chapters = index?.[bookCode];
  const stepHeading = useRef<HTMLParagraphElement>(null);
  const focusStep = useRef(false);

  useEffect(() => {
    let active = true;
    getVerseIndex().then(
      (data) => { if (active) setIndex(data); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (focusStep.current) {
      focusStep.current = false;
      stepHeading.current?.focus({ preventScroll: true });
    }
  }, [step]);

  function goBack(destination: Step) {
    if (destination === step) return;
    focusStep.current = true;
    setChapter(null);
    if (destination === "book") setBookCode("");
  }

  if (failed) {
    return <div className="bible-picker-status">
      <p role="alert">Az igehelyválasztó most nem tölthető be.</p>
      <button className="bible-tool" type="button" onClick={() => { setFailed(false); setAttempt((value) => value + 1); }}>Újrapróbálás</button>
    </div>;
  }
  if (!index) return <p className="bible-picker-status" role="status">Igehelyek betöltése…</p>;

  return <div className="bible-passage-picker">
    <ol className="bible-picker-steps" aria-label="Igehely kiválasztása">
      {steps.map(([id, label]) => <li key={id}>
        <button className="bible-tool" type="button" aria-current={id === step ? "step" : undefined}
          aria-disabled={id === step ? true : undefined}
          disabled={(id === "chapter" && !book) || (id === "verse" && !chapter)}
          onClick={() => { if (id === "book" || (id === "chapter" && book)) goBack(id); }}>{label}</button>
      </li>)}
    </ol>
    {step === "book" ? <div className="bible-picker-testaments" role="group" aria-label="Testamentumok">
      {testaments.map(([id, label]) => <button className="bible-tool" key={id} type="button" aria-pressed={testament === id}
        onClick={() => setTestament(id)}>{label}</button>)}
    </div> : null}
    <div key={step === "book" ? testament : step} className="bible-picker-options">
      <p className="bible-picker-heading" ref={stepHeading} tabIndex={-1}>
        {step === "book" ? "Válassz könyvet" : step === "chapter" ? book?.name : `${book?.name} ${chapter}`}
      </p>
      {step === "book" ? <div className="bible-picker-books" key={testament}>
        {BIBLE_BOOKS.filter((item) => item.testament === testament && index[item.code]).map((item) => (
          <button className="bible-tool" key={item.code} type="button" onClick={() => { focusStep.current = true; setBookCode(item.code); }}>{item.name}</button>
        ))}
      </div> : step === "chapter" && chapters ? <div className="bible-picker-numbers">
        {Object.keys(chapters).map(Number).map((number) => (
          <button className="bible-tool" key={number} type="button" aria-label={`${number}. fejezet`}
            onClick={() => { focusStep.current = true; setChapter(number); }}>{number}</button>
        ))}
      </div> : chapter && chapters ? <>
        <button className="bible-tool bible-picker-whole" type="button" onClick={() => onRead(bookCode, chapter)}>Teljes fejezet</button>
        <div className="bible-picker-numbers">
          {chapters[chapter].map((verse) => (
            <button className="bible-tool" key={verse} type="button" aria-label={`${verse}. vers`}
              onClick={() => onRead(bookCode, chapter, verse)}>{verse}</button>
          ))}
        </div>
      </> : null}
    </div>
  </div>;
}
