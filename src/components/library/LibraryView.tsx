"use client";

import { useEffect, useState } from "react";
import { BookCard } from "@/components/book/BookCard";
import { BookSheet } from "@/components/book/BookSheet";
import { ImportButton } from "@/components/library/ImportButton";
import { books } from "@/data/books";
import { progressOf, useLibrary } from "@/lib/library";
import type { Book } from "@/types/book";

const FILTERS = ["Tous", "En cours", "Téléchargés hors ligne"] as const;

function formatSize(bytes: number) {
  const units = ["o", "Ko", "Mo", "Go"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} ${units[unit]}`;
}

export function LibraryView() {
  const library = useLibrary();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tous");
  const [opened, setOpened] = useState<Book | null>(null);
  const [appUsage, setAppUsage] = useState<number | null>(null);

  const downloads = Object.values(library.downloads);
  const booksSize = downloads.reduce((total, item) => total + item.sizeBytes, 0);

  useEffect(() => {
    void navigator.storage?.estimate?.().then(({ usage }) => setAppUsage(usage ?? null));
  }, [library.downloads]);

  // La copie téléchargée est prioritaire sur le catalogue
  const all = new Map(books.map((book) => [book.id, book]));
  downloads.forEach((item) => all.set(item.id, item.book));

  const inProgress = (book: Book) => {
    const percent = progressOf(library, book);
    return percent > 0 && percent < 1;
  };
  const isMine = (book: Book) =>
    Boolean(library.downloads[book.id]) || progressOf(library, book) > 0;

  const list = [...all.values()].filter((book) => {
    if (filter === "En cours") return inProgress(book);
    if (filter === "Téléchargés hors ligne") return Boolean(library.downloads[book.id]);
    return isMine(book);
  });

  if (!library.ready) return <p className="text-muted">Chargement…</p>;

  return (
    <>
      {library.loadError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-500 p-3">
          Le stockage de ce navigateur est inaccessible (navigation privée ?).
        </p>
      )}
      <ImportButton />
      <div className="rounded-xl border border-line bg-surface p-4">
        <p className="font-semibold">
          {downloads.length} livre{downloads.length > 1 ? "s" : ""} hors ligne · {formatSize(booksSize)}
        </p>
        {appUsage !== null && (
          <p className="text-sm text-muted">Stockage total de l&apos;application (estimation) : {formatSize(appUsage)}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 py-5">
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${
              filter === item ? "border-accent bg-accent font-semibold text-background" : "border-line bg-surface"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="text-muted">Aucun livre ici pour le moment.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
          {list.map((book) => (
            <li key={book.id} className="min-w-0">
              <BookCard book={book} onSelect={setOpened} />
            </li>
          ))}
        </ul>
      )}
      <BookSheet book={opened} onClose={() => setOpened(null)} />
    </>
  );
}