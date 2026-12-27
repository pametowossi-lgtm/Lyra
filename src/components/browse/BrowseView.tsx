"use client";

import { useState } from "react";
import { BookCard } from "@/components/book/BookCard";
import { BookSheet } from "@/components/book/BookSheet";
import { books } from "@/data/books";
import { CATEGORIES, type Book, type Category } from "@/types/book";

export function BrowseView() {
  const [category, setCategory] = useState<Category | null>(null);
  const [opened, setOpened] = useState<Book | null>(null);
  const results = books.filter((book) => !category || book.categories.includes(category));

  return (
    <>
      <div className="flex flex-wrap gap-2 pb-5">
        {[null, ...CATEGORIES].map((item) => (
          <button
            key={item ?? "Tout"}
            type="button"
            aria-pressed={category === item}
            onClick={() => setCategory(item)}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${
              category === item ? "border-accent bg-accent font-semibold text-background" : "border-line bg-surface"
            }`}
          >
            {item ?? "Tout"}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="pb-3 text-sm text-muted">
        {results.length} livre{results.length > 1 ? "s" : ""}
      </p>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
        {results.map((book) => (
          <li key={book.id} className="min-w-0">
            <BookCard book={book} onSelect={setOpened} />
          </li>
        ))}
      </ul>
      <BookSheet book={opened} onClose={() => setOpened(null)} />
    </>
  );
}