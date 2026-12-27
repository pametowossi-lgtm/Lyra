"use client";

import { useState, type CSSProperties } from "react";
import { BookRail } from "@/components/book/BookRail";
import { BookSheet } from "@/components/book/BookSheet";
import { HeroBanner } from "@/components/home/HeroBanner";
import { books } from "@/data/books";
import { allBooks } from "@/lib/catalog";
import { progressOf, useLibrary } from "@/lib/library";
import { EDITORIAL_ROWS, type Book, type EditorialRow } from "@/types/book";

function booksFor(row: EditorialRow) {
  const list = books.filter((book) => book.editorialRows.includes(row));
  if (row === "Les plus lus") list.sort((a, b) => b.readsCount - a.readsCount);
  if (row === "Les plus aimés") list.sort((a, b) => b.likesCount - a.likesCount);
  return list;
}

export function HomeView() {
  const [hero, setHero] = useState<Book>(books[0]);
  const [opened, setOpened] = useState<Book | null>(null);

  const library = useLibrary();
  // Les lectures les plus récentes en premier
  const lastRead = (book: Book) => library.progress[book.id]?.updatedAt ?? "";
  const resume = allBooks(library.downloads)
    .filter((book) => {
      const percent = progressOf(library, book);
      return percent > 0 && percent < 1;
    })
    .sort((a, b) => lastRead(b).localeCompare(lastRead(a)));

  function select(book: Book) {
    setHero(book);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <>
      <div className="animate-fade-up" style={{ "--i": 2 } as CSSProperties}>
        <HeroBanner book={hero.isImported && !library.downloads[hero.id] ? books[0] : hero} onOpen={setOpened} />
      </div>
      {EDITORIAL_ROWS.map((row, index) => (
        // Seules les premières rangées, visibles à l'ouverture, sont animées
        <div key={row} className={index < 3 ? "animate-fade-up" : undefined} style={{ "--i": index + 3 } as CSSProperties}>
          <BookRail title={row} books={row === "Reprendre la lecture" ? resume : booksFor(row)} onSelect={select} onDetails={setOpened} />
        </div>
      ))}
      <BookSheet book={opened} onClose={() => setOpened(null)} />
    </>
  );
}