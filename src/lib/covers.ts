import { covers } from "@/data/covers.generated";
import type { Book } from "@/types/book";

export const COVER_CACHE = "lyra-covers";

// Un fichier de public/covers/ passe avant la valeur coverUrl du livre
export function coverFor(book: Pick<Book, "id" | "coverUrl">) {
  return covers[book.id] ?? book.coverUrl;
}
