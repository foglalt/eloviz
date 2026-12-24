"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createStudyTopicAction, type StudyTopicState } from "@/app/admin/actions";
import { isSaveShortcut } from "@/lib/admin-save-shortcut";
import type { RelationOption } from "./admin-relation-picker";
import { AdminStudyRelationPicker } from "./admin-study-relation-picker";

type PickerProps = { options: RelationOption[]; selectedIds: string[] };

export function AdminStudyTopicsPicker({ options, selectedIds }: PickerProps) {
  return <AdminStudyRelationPicker kind="topics" options={options} selectedIds={selectedIds} CreateOption={StudyTopicCreate} />;
}

function StudyTopicCreate({ defaultTitle, onCreated }: { defaultTitle: string; onCreated: (option: RelationOption) => void }) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <button className="admin-link-button study-relation__create" type="button" aria-haspopup="dialog" onClick={() => setDialogOpen(true)}>
        + Új téma létrehozása
      </button>
      {dialogOpen ? createPortal(
        <StudyTopicDialog defaultTitle={defaultTitle} onAdd={onCreated} onClose={() => setDialogOpen(false)} />,
        document.body,
      ) : null}
    </>
  );
}

function StudyTopicDialog({ defaultTitle, onAdd, onClose }: {
  defaultTitle: string;
  onAdd: (option: RelationOption) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  const [state, action, pending] = useActionState(async (_previous: StudyTopicState, data: FormData) => {
    try {
      const result = await createStudyTopicAction(data);
      if ("option" in result) {
        dialogRef.current?.close();
        onAdd(result.option);
      }
      return result;
    } catch {
      return { error: "A téma mentése nem sikerült. Próbáld újra." };
    }
  }, { error: "" });
  const error = "error" in state ? state.error : "";

  useEffect(() => {
    dialogRef.current?.showModal();
    titleRef.current?.focus();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="admin-modal admin-topic-dialog"
      aria-labelledby={`${id}-heading`}
      onClose={onClose}
      onCancel={(event) => { if (pending) event.preventDefault(); }}
      onKeyDown={(event) => {
        if (!isSaveShortcut(event)) return;
        event.preventDefault();
        event.stopPropagation();
        if (!pending && !event.repeat) formRef.current?.requestSubmit();
      }}
    >
      <h2 id={`${id}-heading`}>Új téma</h2>
      <form ref={formRef} action={action} onReset={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor={`${id}-title`}>Téma címe</label>
          <input ref={titleRef} id={`${id}-title`} name="title" defaultValue={defaultTitle} minLength={2} maxLength={120} required readOnly={pending} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-description`}>Leírás</label>
          <textarea id={`${id}-description`} name="description" minLength={20} maxLength={1200} required readOnly={pending} />
        </div>
        {error ? <p className="admin-notice admin-notice--error" role="alert">{error}</p> : null}
        <div className="form-actions">
          <button type="submit" className="button button--primary button--small" disabled={pending}>{pending ? "Mentés…" : "Létrehozás és kiválasztás"}</button>
          <button type="button" className="button button--outline button--small" onClick={() => dialogRef.current?.close()} disabled={pending}>Mégse</button>
        </div>
      </form>
    </dialog>
  );
}
