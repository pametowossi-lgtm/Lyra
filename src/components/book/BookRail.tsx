import type { KeyboardEvent } from "react";
import { BookCard } from "@/components/book/BookCard";
import type { Book } from "@/types/book";

// Flèches gauche et droite : passer d'une carte à l'autre, comme sur console
function moveFocus(event: KeyboardEvent<HTMLUListElement>) {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  const cards = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-card]"));
  const next = cards[cards.indexOf(document.activeElement as HTMLButtonElement) + step];
  if (next) {
    event.preventDefault();
    next.focus();
  }
}

export function BookRail({
  title,
  books,
  onSelect,
  onDetails,
}: {
  title: string;
  books: Book[];
  onSelect: (book: Book) => void;
  onDetails: (book: Book) => void;
}) {
  if (books.length === 0) return null;

  return (
    <section className="pb-6">
      <h2 className="pb-2 text-lg font-semibold">{title}</h2>
      <ul onKeyDown={moveFocus} className="-mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 py-2">
        {books.map((book) => (
          <li key={book.id} className="w-32 shrink-0 snap-start sm:w-36">
            <BookCard book={book} onSelect={onSelect} onDetails={onDetails} />
          </li>
        ))}
      </ul>
    </section>
  );
}