import type { Chapter } from "@/types/book";

export interface BookContent {
  title: string;
  author: string;
  chapters: Chapter[];
}

// Vérifie qu'un JSON ressemble bien à un livre avant de l'enregistrer
export function parseBookContent(data: unknown): BookContent {
  const book = (data ?? {}) as { title?: unknown; author?: unknown; chapters?: unknown };
  const list = Array.isArray(book.chapters) ? (book.chapters as Partial<Chapter>[]) : [];
  const chapters = list
    .filter((chapter) => typeof chapter?.content === "string" && chapter.content.trim())
    .map((chapter, index) => ({
      id: String(chapter.id ?? index + 1),
      title: String(chapter.title ?? `Chapitre ${index + 1}`),
      content: chapter.content as string,
    }));
  if (chapters.length === 0) throw new Error("Aucun chapitre lisible");
  return {
    title: typeof book.title === "string" ? book.title : "",
    author: typeof book.author === "string" ? book.author : "",
    chapters,
  };
}

export async function fetchBookContent(url: string) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Contenu indisponible : ${url}`);
  return parseBookContent(await response.json());
}
