"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { allBooks, readerHref } from "@/lib/catalog";
import { useState } from "react";
import { useLibrary } from "@/lib/library";
import { searchBooks } from "@/lib/search";

export function HeaderSearch({
  className = "order-last w-full sm:order-none sm:ml-auto sm:w-80",
  placeholder = "Titre, auteur ou catégorie",
}: {
  className?: string;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const { downloads } = useLibrary();
  const results = searchBooks(allBooks(downloads), query);

  return (
    <div className={`relative ${className}`}>
      <label className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 focus-within:border-accent">
        <Search className="size-4 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          placeholder={placeholder}
          aria-label="Rechercher un livre"
          className="w-full bg-transparent text-sm focus-visible:outline-none!"
        />
      </label>
      {query.trim() && (
        <div className="absolute top-full left-0 z-20 mt-2 w-full min-w-72 max-h-80 overflow-y-auto rounded-2xl border border-line bg-background p-2 shadow-xl">
          <p aria-live="polite" className="px-3 py-1 text-xs text-muted">
            {results.length} résultat{results.length > 1 ? "s" : ""}
          </p>
          <ul>
            {results.map((book) => (
              <li key={book.id}>
                <Link href={readerHref(book)} onClick={() => setQuery("")} className="block rounded-lg px-3 py-2 hover:bg-accent/10">
                  <span className="block text-sm font-semibold">{book.title}</span>
                  <span className="block text-xs text-muted">
                    {[book.author, book.categories.join(", ")].filter(Boolean).join(" · ")}
                    {downloads[book.id] ? " · Téléchargé" : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
