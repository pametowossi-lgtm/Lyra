import { CloudOff } from "lucide-react";
import Link from "next/link";
import { BookCover } from "@/components/book/BookCover";
import { readerHref } from "@/lib/catalog";
import type { Book } from "@/types/book";

export function WelcomeCard({ suggestions }: { suggestions: Book[] }) {
  return (
    <section className="max-w-xl rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-serif text-xl font-semibold">Par quoi commencer ?</h2>
      <p className="mt-1 text-sm text-muted">Aucune lecture en cours. Touchez un livre pour l&apos;ouvrir.</p>
      <ul className="mt-4 grid grid-cols-3 gap-3">
        {suggestions.map((book) => (
          <li key={book.id} className="min-w-0">
            <Link href={readerHref(book)} className="block transition-transform hover:-translate-y-1 motion-reduce:transform-none">
              <BookCover book={book} />
              <span className="mt-2 line-clamp-2 text-sm font-semibold">{book.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function NoDownloads({ onShowAll }: { onShowAll: () => void }) {
  return (
    <div className="max-w-xl rounded-2xl border border-line bg-surface p-5 text-center">
      <CloudOff className="mx-auto size-6 text-accent" />
      <p className="mt-2 text-sm">
        Aucun livre téléchargé. Touchez ↓ sous un livre : il reste lisible sans connexion.
      </p>
      <button type="button" onClick={onShowAll} className="mt-4 cursor-pointer rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-background">
        Voir tous les livres
      </button>
    </div>
  );
}
