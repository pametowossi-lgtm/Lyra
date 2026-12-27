import { BookOpen, Heart } from "lucide-react";
import Link from "next/link";
import { readerHref } from "@/lib/catalog";
import { BookCover } from "@/components/book/BookCover";
import { toggleFavorite } from "@/lib/profile";
import type { Book } from "@/types/book";

export function FavoritesSection({ books }: { books: Book[] }) {
  return (
    <section>
      <h2 className="pb-4 font-serif text-xl font-semibold">Mes favoris</h2>
      {books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-8 text-center text-muted">
          <Heart className="mx-auto mb-3 size-6 text-accent" />
          Pas encore de coup de cœur. Ouvrez la fiche d&apos;un livre pour l&apos;ajouter.
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {books.map((book) => (
            <li key={book.id} className="group flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl motion-reduce:transform-none">
              <Link href={readerHref(book)} tabIndex={-1} aria-hidden>
                <BookCover book={book} />
              </Link>
              <p className="mt-3 truncate font-semibold">{book.title}</p>
              <p className="truncate text-sm text-muted">{book.author}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Link href={readerHref(book)} aria-label={`Lire ${book.title}`} className="flex items-center gap-1.5 rounded-full bg-accent/15 px-4 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/25">
                  <BookOpen className="size-4" /> Lire
                </Link>
                <button type="button" onClick={() => void toggleFavorite(book.id)} aria-label={`Retirer des favoris : ${book.title}`} title="Retirer des favoris" className="cursor-pointer rounded-full p-2 text-accent transition-transform hover:scale-110 motion-reduce:transform-none">
                  <Heart className="size-5 fill-current" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}