"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ComponentType } from "react";
import { foldCatalogSearchText } from "@/lib/catalog-search";
import type { RelationOption } from "./admin-relation-picker";

type StudyRelationOption = RelationOption & {
  channelName?: string | null;
  thumbnailUrl?: string | null;
};

type Props = {
  kind: "topics" | "videos";
  options: StudyRelationOption[];
  selectedIds?: string[];
  CreateOption?: ComponentType<{ defaultTitle: string; onCreated: (option: RelationOption) => void }>;
};

const labels = {
  topics: {
    heading: "Témák",
    fieldName: "topicIds",
    open: "+ Téma kiválasztása",
    close: "Témaválasztó bezárása",
    search: "Témák keresése",
    placeholder: "Írd be a téma nevét…",
    selection: "Kiválasztott témák",
    results: "Választható témák",
    empty: "Téma nélkül az „Egyéb” témakörbe kerül.",
    unavailable: "Nincs több választható téma.",
    noMatch: "Nincs ilyen téma.",
  },
  videos: {
    heading: "Kapcsolódó videók",
    fieldName: "relatedVideoIds",
    open: "+ Videó kiválasztása",
    close: "Videóválasztó bezárása",
    search: "Videók keresése",
    placeholder: "Keresés cím vagy csatorna szerint…",
    selection: "Kiválasztott videók",
    results: "Választható videók",
    empty: "Még nincs kapcsolódó videó.",
    unavailable: "Nincs több választható videó.",
    noMatch: "Nincs ilyen videó.",
  },
};

export function AdminStudyRelationPicker({ kind, options, selectedIds = [], CreateOption }: Props) {
  const id = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [chosenIds, setChosenIds] = useState(() => new Set(selectedIds));
  const [createdOptions, setCreatedOptions] = useState<StudyRelationOption[]>([]);
  const [announcement, setAnnouncement] = useState("");
  const copy = labels[kind];
  const allOptions = [...createdOptions, ...options.filter((option) => !createdOptions.some(({ id }) => id === option.id))];
  const selected = allOptions.filter(({ id }) => chosenIds.has(id));
  const available = allOptions.filter(({ id }) => !chosenIds.has(id));
  const normalizedQuery = foldCatalogSearchText(query.trim().replace(/\s+/g, " "));
  const matches = open ? available.filter(({ label, channelName }) =>
    foldCatalogSearchText(channelName ? `${label} ${channelName}` : label).includes(normalizedQuery)
  ) : [];

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  function choose(option: RelationOption) {
    setChosenIds((current) => new Set(current).add(option.id));
    setQuery("");
    setAnnouncement(`Kiválasztva: ${option.label}`);
  }

  function remove(option: RelationOption) {
    setChosenIds((current) => {
      const next = new Set(current);
      next.delete(option.id);
      return next;
    });
    setAnnouncement(`Eltávolítva: ${option.label}`);
    toggleRef.current?.focus();
  }

  function closePicker() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <section className="study-relation" aria-labelledby={`${id}-heading`}>
      <div className="study-relation__heading">
        <h4 id={`${id}-heading`}>{copy.heading}</h4>
        <button
          ref={toggleRef}
          type="button"
          className="button button--outline button--small study-relation__toggle"
          aria-expanded={open}
          aria-controls={`${id}-chooser`}
          onClick={() => open ? closePicker() : setOpen(true)}
        >
          {open ? copy.close : copy.open}
        </button>
      </div>
      {selected.length ? (
        <ul className={`study-relation__selection study-relation__selection--${kind}`} aria-label={copy.selection}>
          {selected.map((option) => (
            <li className="study-relation__selected" key={option.id}>
              <input type="hidden" name={copy.fieldName} value={option.id} />
              {kind === "videos" ? <StudyVideoThumbnail url={option.thumbnailUrl} /> : null}
              <span className="study-relation__title">
                {option.label}
                {option.channelName ? <small>{option.channelName}</small> : null}
              </span>
              <button
                type="button"
                className="study-relation__remove"
                aria-label={`Kapcsolat eltávolítása: ${option.label}`}
                onClick={() => remove(option)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="study-relation__empty">{copy.empty}</p>}
      <div id={`${id}-chooser`} hidden={!open} className="study-relation__chooser" onKeyDown={(event) => {
        // The topic dialog is a portal into the document, outside this picker.
        if (event.key === "Escape" && event.currentTarget.contains(event.target as Node)) {
          event.preventDefault();
          closePicker();
        }
      }}>
        {open ? (
          <>
            <div className="field">
              <label htmlFor={`${id}-search`}>{copy.search}</label>
              <input
                ref={searchRef}
                id={`${id}-search`}
                type="search"
                value={query}
                placeholder={copy.placeholder}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.preventDefault();
                }}
              />
            </div>
            {matches.length ? (
              <ul className="study-relation__results" aria-label={copy.results}>
                {matches.map((option) => (
                  <li key={option.id}>
                    <button type="button" className="study-relation__result" onClick={() => {
                      choose(option);
                      searchRef.current?.focus();
                    }}>
                      <span className="study-relation__title">
                        {option.label}
                        {option.channelName ? <small>{option.channelName}</small> : null}
                      </span>
                      <span aria-hidden="true">+</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="study-relation__empty">{available.length ? copy.noMatch : copy.unavailable}</p>}
            {CreateOption ? (
              <CreateOption defaultTitle={query.trim().slice(0, 120)} onCreated={(option) => {
                setCreatedOptions((current) => [option, ...current]);
                choose(option);
                closePicker();
              }} />
            ) : null}
          </>
        ) : null}
      </div>
      <span className="visually-hidden" role="status">{announcement}</span>
    </section>
  );
}

function StudyVideoThumbnail({ url }: { url?: string | null }) {
  const [unavailable, setUnavailable] = useState(false);

  return (
    <span className="study-relation__thumbnail" aria-hidden="true">
      <span>▶</span>
      {url && !unavailable ? (
        <Image src={url} alt="" width={64} height={36} unoptimized referrerPolicy="no-referrer" onError={() => setUnavailable(true)} />
      ) : null}
    </span>
  );
}
