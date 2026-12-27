"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { allBooks, readerHref } from "@/lib/catalog";
import { useState } from "react";
import { useLibrary } from "@/lib/library";
import { searchBooks } from "@/lib/search";

export function HeaderSearch() {
  const [query, setQuery] = useState("");
  const { downloads } = useLibrary();
  const results = searchBooks(allBooks(downloads), query);

  return (
    <div className="relative order-last w-full sm:order-none sm:ml-auto sm:w-80">
      <label className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 focus-within:border-accent">
        <Search className="size-4 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          placeholder="Titre, auteur ou catégorie"
          aria-label="Rechercher un livre"
          className="w-full bg-transparent text-sm focus-visible:outline-none!"
        />
      </label>
      {query.trim() && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-line bg-background p-2 shadow-xl">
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