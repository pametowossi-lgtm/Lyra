import { BookOpen, Info } from "lucide-react";
import Link from "next/link";
import { readerHref } from "@/lib/catalog";
import { BookCover } from "@/components/book/BookCover";
import { DownloadButton } from "@/components/library/DownloadButton";
import type { Book } from "@/types/book";

export function HeroBanner({ book, onOpen }: { book: Book; onOpen: (book: Book) => void }) {
  const [from, to] = book.coverGradient;

  return (
    <section
      aria-label="Livre à la une"
      className="mb-8 flex items-center gap-6 overflow-hidden rounded-2xl border border-line p-6 text-white sm:p-8"
      style={{ background: `linear-gradient(120deg, ${to}, ${from})` }}
    >
      <div className="min-w-0 flex-1 rounded-xl bg-black/35 p-4">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">{book.title}</h2>
        <p className="mt-1 text-sm font-medium">{book.author}</p>
        <p className="mt-3 max-w-md">{book.excerpt}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link href={readerHref(book)} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-black">
            <BookOpen className="size-4" /> Lire
          </Link>
          <DownloadButton book={book} />
          <button type="button" onClick={() => onOpen(book)} aria-label="Voir la fiche" className="cursor-pointer rounded-full border border-white/50 p-2.5">
            <Info className="size-5" />
          </button>
        </div>
      </div>
      <div className="hidden w-40 shrink-0 rotate-3 sm:block">
        <BookCover book={book} />
      </div>
    </section>
  );
}