"use client";

import { Check, Download, LoaderCircle, RotateCcw, Trash2 } from "lucide-react";
import { askDelete } from "@/lib/confirm-delete";
import { download, remove, useLibrary } from "@/lib/library";
import type { Book } from "@/types/book";

export function DownloadButton({ book, compact = false }: { book: Book; compact?: boolean }) {
  const library = useLibrary();
  const saved = Boolean(library.downloads[book.id]);
  const busy = Boolean(library.busy[book.id]);
  const error = library.errors[book.id];

  const Icon = busy ? LoaderCircle : saved ? (compact ? Check : Trash2) : error ? RotateCcw : Download;
  const label = busy ? "En cours…" : saved ? "Supprimer" : error ? "Réessayer" : "Télécharger";

  // Un livre importé supprimé n'a aucune source à retélécharger
  if (book.isImported && !saved) return null;

  const askRemove = () =>
    askDelete({
      title: book.isImported ? "Supprimer ce livre importé ?" : "Supprimer le téléchargement ?",
      message: book.isImported
        ? `“${book.title}” sera définitivement supprimé. Il faudra réimporter le fichier.`
        : `Êtes-vous sûr de vouloir supprimer “${book.title}” de vos téléchargements hors ligne ?`,
      offlineWarning: book.isImported ? undefined : "Vous êtes hors ligne : impossible de le retélécharger avant le retour de la connexion.",
      onConfirm: () => void remove(book.id),
    });

  return (
    <span className={compact ? "shrink-0" : "inline-flex flex-wrap items-center gap-3"}>
      {saved && !compact && (
        <span className="flex items-center gap-1 text-sm font-semibold">
          <Check className="size-4" /> Téléchargé
        </span>
      )}
      <button
        type="button"
        disabled={busy || !library.ready}
        onClick={() => (saved ? askRemove() : void download(book))}
        aria-label={`${label} : ${book.title}`}
        title={error || (compact && saved ? "Téléchargé (cliquer pour supprimer)" : label)}
        className={`flex cursor-pointer items-center gap-2 rounded-full border border-current/40 font-semibold disabled:cursor-wait disabled:opacity-60 ${
          compact ? "p-1.5" : "px-5 py-2.5"
        } ${compact && saved ? "text-accent" : ""} ${compact && error ? "text-red-500" : ""}`}
      >
        <Icon className={`size-4 ${busy ? "animate-spin" : ""}`} />
        {!compact && label}
      </button>
      {error && !compact && (
        <span role="alert" className="w-full text-sm font-medium">{error}</span>
      )}
    </span>
  );
}