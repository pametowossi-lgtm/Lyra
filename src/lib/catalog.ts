import { books } from "@/data/books";
import type { DownloadRecord } from "@/lib/db";
import type { Book } from "@/types/book";

// Le catalogue, précédé des livres importés sur cet appareil
export function allBooks(downloads: Record<string, DownloadRecord>): Book[] {
  const imported = Object.values(downloads).map((record) => record.book).filter((book) => book.isImported);
  return [...imported, ...books];
}

// Les livres importés passent par une page fixe, disponible hors ligne
export function readerHref(book: Book) {
  return book.isImported ? `/read/import?livre=${encodeURIComponent(book.id)}` : `/read/${book.id}`;
}
