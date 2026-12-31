"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { BookCard } from "@/components/book/BookCard";
import { BookSheet } from "@/components/book/BookSheet";
import { NoDownloads, WelcomeCard } from "@/components/library/EmptyStates";
import { allBooks } from "@/lib/catalog";
import { progressOf, useLibrary } from "@/lib/library";
import type { Book } from "@/types/book";

const FILTERS = ["Tous", "En cours", "Téléchargés hors ligne"] as const;
const SUGGESTIONS = ["parure", "horla", "lupin"];

function BookGrid({ books, onSelect }: { books: Book[]; onSelect: (book: Book) => void }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
      {books.map((book) => (
        <li key={book.id} className="min-w-0">
          <BookCard book={book} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
}

export function LibraryView() {
  const library = useLibrary();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Tous");
  const [opened, setOpened] = useState<Book | null>(null);

  if (!library.ready) return <p className="text-muted">Chargement…</p>;

  const downloads = Object.values(library.downloads);
  // La copie téléchargée est prioritaire sur le catalogue
  const all = new Map(allBooks(library.downloads).map((book) => [book.id, book]));
  downloads.forEach((item) => all.set(item.id, item.book));
  const catalog = [...all.values()];

  // "Tous" : vos livres d'abord, puis les vrais textes, puis les démonstrations
  const rank = (book: Book) =>
    library.downloads[book.id] || library.progress[book.id] ? 0 : book.isRealContent ? 1 : 2;
  const list = catalog
    .filter((book) => {
      const percent = progressOf(library, book);
      if (filter === "En cours") return percent > 0 && percent < 1;
      if (filter === "Téléchargés hors ligne") return Boolean(library.downloads[book.id]);
      return true;
    })
    .sort((a, b) => rank(a) - rank(b));

  const noHistory = Object.keys(library.progress).length === 0;
  const starters = catalog
    .filter((book) => book.isRealContent && book.categories.includes("Lectures courtes"))
    .slice(0, 4);
  const suggestions = SUGGESTIONS.flatMap((id) => all.get(id) ?? []);

  return (
    <>
      {library.loadError && (
        <p role="alert" className="mb-4 rounded-lg border border-red-500 p-3">
          Le stockage de ce navigateur est inaccessible (navigation privée ?).
        </p>
      )}
      <p className="flex items-center gap-2 text-sm text-muted">
        <Download className="size-4 shrink-0 text-accent" />
        {downloads.length} hors ligne · Touchez ↓ sur un livre pour lire sans réseau
      </p>

      <div className="flex flex-wrap gap-2 py-4">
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

      {filter === "Tous" && noHistory && starters.length > 0 && (
        <section className="pb-8">
          <h2 className="text-lg font-semibold">Pour commencer</h2>
          <p className="pb-3 text-sm text-muted">Des formats courts, à lire en une pause.</p>
          <BookGrid books={starters} onSelect={setOpened} />
        </section>
      )}
      {filter === "Tous" && noHistory && <h2 className="pb-3 text-lg font-semibold">Tous les livres</h2>}

      {list.length > 0 ? (
        <BookGrid books={list} onSelect={setOpened} />
      ) : filter === "En cours" ? (
        <WelcomeCard suggestions={suggestions} />
      ) : (
        <NoDownloads onShowAll={() => setFilter("Tous")} />
      )}
      <BookSheet book={opened} onClose={() => setOpened(null)} />
    </>
  );
}
