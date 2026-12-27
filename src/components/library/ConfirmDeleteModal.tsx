"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { cancelDelete, usePendingDelete } from "@/lib/confirm-delete";
import { useOnline } from "@/lib/useOnline";

export function ConfirmDeleteModal() {
  const request = usePendingDelete();
  const online = useOnline();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (request && !ref.current?.open) ref.current?.showModal();
  }, [request]);

  if (!request) return null;

  const close = () => ref.current?.close();

  function confirm(action: () => void) {
    action();
    close();
  }

  return (
    // La touche Échap est gérée par <dialog>
    <dialog
      ref={ref}
      onClose={cancelDelete}
      onClick={(event) => event.target === event.currentTarget && close()}
      aria-labelledby="confirm-delete-title"
      aria-describedby="confirm-delete-text"
      className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="p-6">
        <h2 id="confirm-delete-title" className="font-serif text-xl font-semibold">
          {request.title}
        </h2>
        <p id="confirm-delete-text" className="mt-3 text-muted">
          {request.message}
        </p>
        {!online && request.offlineWarning && (
          <p className="mt-3 text-sm font-semibold">
            {request.offlineWarning}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={close} className="cursor-pointer rounded-full border border-line px-5 py-2.5 font-semibold hover:bg-background">
            Annuler
          </button>
          <button type="button" onClick={() => confirm(request.onConfirm)} className="flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700">
            <Trash2 className="size-4" /> Supprimer
          </button>
        </div>
      </div>
    </dialog>
  );
}