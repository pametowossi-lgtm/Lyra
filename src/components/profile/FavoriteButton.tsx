"use client";

import { Heart } from "lucide-react";
import { toggleFavorite, useProfile } from "@/lib/profile";
import type { Book } from "@/types/book";

export function FavoriteButton({ book }: { book: Book }) {
  const { ready, favorites } = useProfile();
  const active = Boolean(favorites[book.id]);

  return (
    <button
      type="button"
      disabled={!ready}
      aria-pressed={active}
      aria-label={`${active ? "Retirer des favoris" : "Ajouter aux favoris"} : ${book.title}`}
      onClick={() => void toggleFavorite(book.id)}
      className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
    >
      <Heart className={`size-4 ${active ? "fill-accent text-accent" : ""}`} />
      {active ? "Retirer des favoris" : "Ajouter aux favoris"}
    </button>
  );
}