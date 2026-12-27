"use client";

import { BookOpen, Star, X } from "lucide-react";
import Link from "next/link";
import { readerHref } from "@/lib/catalog";
import { useEffect, useRef } from "react";
import { BookCover } from "@/components/book/BookCover";
import { DownloadButton } from "@/components/library/DownloadButton";
import { FavoriteButton } from "@/components/profile/FavoriteButton";
import { progressOf, useLibrary } from "@/lib/library";
import type { Book } from "@/types/book";

export function BookSheet({ book, onClose }: { book: Book | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const library = useLibrary();

  useEffect(() => {
    if (book && !ref.current?.open) ref.current?.showModal();
  }, [book]);

  if (!book) return null;

  const percent = progressOf(library, book);
  const lastRead = library.progress[book.id]?.updatedAt;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={book.title}
      className="m-auto max-h-[85dvh] w-[min(92vw,36rem)] rounded-2xl border border-line bg-surface p-5 text-foreground backdrop:bg-black/70"
    >
      <div className="flex justify-end">
        <button type="button" onClick={() => ref.current?.close()} aria-label="Fermer" className="cursor-pointer p-1">
          <X className="size-5" />
        </button>
      </div>
      <div className="flex gap-4">
        <div className="w-28 shrink-0">
          <BookCover book={book} />
        </div>
        <div>
          <h2 className="font-serif text-2xl font-semibold">{book.title}</h2>
          <p className="text-muted">{book.author}</p>
          {book.isRealContent ? (
            <p className="mt-2 text-sm font-semibold text-accent">{book.isImported ? "Importé par vous" : "Domaine public"}</p>
          ) : (
            <p className="mt-2 flex items-center gap-1 text-sm">
              <Star className="size-4 fill-accent text-accent" />
              {book.rating.toLocaleString("fr-FR")} · {book.readsCount.toLocaleString("fr-FR")} lectures
            </p>
          )}
          <p className="mt-2 text-xs text-muted">{book.categories.join(" · ")}</p>
        </div>
      </div>
      <p className="mt-4 font-serif italic">{book.excerpt}</p>
      <p className="mt-3 text-sm text-muted">
        Progression : {Math.round(percent * 100)} %
        {lastRead ? ` · Dernière lecture le ${new Date(lastRead).toLocaleDateString("fr-FR")}` : ""}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link href={readerHref(book)} onClick={() => ref.current?.close()} className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-background">
          <BookOpen className="size-4" /> Lire
        </Link>
        <DownloadButton book={book} />
        <FavoriteButton book={book} />
      </div>
    </dialog>
  );
}