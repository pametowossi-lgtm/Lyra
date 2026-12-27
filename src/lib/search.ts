import type { Book } from "@/types/book";

// "Étoile" et "etoile" doivent donner les mêmes résultats
function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function searchBooks(list: Book[], query: string) {
  const needle = normalize(query.trim());
  if (!needle) return [];
  return list.filter((book) =>
    normalize(`${book.title} ${book.author} ${book.categories.join(" ")}`).includes(needle),
  );
}