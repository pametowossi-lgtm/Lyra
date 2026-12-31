"use client";

import { Info } from "lucide-react";
import { BookCover } from "@/components/book/BookCover";
import { DownloadButton } from "@/components/library/DownloadButton";
import { progressOf, useLibrary } from "@/lib/library";
import type { Book } from "@/types/book";

export function BookCard({
  book,
  onSelect,
  onDetails,
}: {
  book: Book;
  onSelect: (book: Book) => void;
  onDetails?: (book: Book) => void;
}) {
  const percent = Math.round(progressOf(useLibrary(), book) * 100);

  return (
    <div className="group relative">
      <button
        type="button"
        data-card
        onClick={() => onSelect(book)}
        aria-label={`${book.title}, ${book.author}`}
        className="block w-full cursor-pointer text-left"
      >
        <div className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-[1.03] motion-reduce:transform-none">
          <BookCover book={book} />
        </div>
      </button>
      {/* Colonne fixe pour l'icône : le titre ne peut jamais passer dessous */}
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_2rem] items-start gap-2">
        <div className="min-h-14 min-w-0">
          <p title={book.title} className="line-clamp-2 text-sm leading-5 font-semibold break-words">{book.title}</p>
          <p className="truncate text-xs text-muted">{book.author}</p>
        </div>
        <div className="flex justify-end">
          <DownloadButton book={book} compact />
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Progression de lecture"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`mt-1.5 h-1 rounded-full bg-line ${percent ? "" : "invisible"}`}
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
      </div>
      {onDetails && (
        <button
          type="button"
          onClick={() => onDetails(book)}
          aria-label={`Fiche de ${book.title}`}
          className="absolute top-2 right-2 cursor-pointer rounded-full bg-black/60 p-1.5 text-white"
        >
          <Info className="size-4" />
        </button>
      )}
    </div>
  );
}
