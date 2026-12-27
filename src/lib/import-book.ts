import { parseBookContent } from "@/lib/book-content";
import type { Book, Chapter } from "@/types/book";

const MAX_BYTES = 5 * 1024 * 1024;
const COLORS: [string, string][] = [["#7c3f58", "#24101a"], ["#2f6f73", "#0d2224"], ["#6b5b95", "#1d1830"], ["#8a5a2b", "#2a1a0a"]];
const TEXT_HEADING = /^\s*(?:chapitre|chapter|partie)\s+(?:\d+|[ivxlc]+|premier|première)\b.{0,80}$/i;
const MARKDOWN_HEADING = /^#{1,2}\s+(.+?)\s*#*$/;

// UTF-8 d'abord ; sinon l'ancien encodage de Windows (Bloc-notes)
function decode(buffer: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

// Un paragraphe par ligne, comme l'attend le lecteur
function paragraphs(lines: string[]) {
  const text = lines.join("\n").trim();
  if (!/\n\s*\n/.test(text)) return text;
  return text
    .split(/\n\s*\n/)
    .map((block) => {
      // Les listes gardent leurs lignes ; le reste est recollé
      const isList = /^\s*([-*+]|\d+\.)\s/.test(block);
      return isList ? block.trim() : block.replace(/\s*\n\s*/g, " ").trim();
    })
    .filter(Boolean)
    .join("\n");
}

function split(text: string, markdown: boolean) {
  const sections: { title: string; lines: string[] }[] = [{ title: "", lines: [] }];
  for (const line of text.split("\n")) {
    const heading = markdown ? MARKDOWN_HEADING.exec(line)?.[1] : TEXT_HEADING.test(line) ? line.trim() : undefined;
    if (heading) sections.push({ title: heading, lines: [] });
    else sections[sections.length - 1].lines.push(markdown ? line.replace(/^#{3,}\s+|\*\*|__/g, "") : line);
  }
  return sections;
}

function toChapters(text: string, markdown: boolean, fallback: string): { title: string; chapters: Chapter[] } {
  const sections = split(text, markdown);
  let title = fallback;
  // Un titre sans texte en tête de fichier Markdown est le titre du livre
  if (markdown && sections.length > 2 && !paragraphs(sections[0].lines) && !paragraphs(sections[1].lines)) {
    title = sections[1].title;
    sections.splice(1, 1);
  }
  const filled = sections
    .map((section) => ({ title: section.title, content: paragraphs(section.lines) }))
    .filter((section) => section.content);
  const chapters = filled.map((section, index) => ({
    id: String(index + 1),
    title: section.title || (filled.length > 1 ? "Préambule" : title),
    content: section.content,
  }));
  return { title, chapters };
}

// Les messages de ces erreurs sont affichés à l'utilisateur
export async function readBookFile(file: File): Promise<Book> {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!["txt", "md", "json"].includes(extension)) throw new Error("Format non pris en charge (.txt, .md ou .json).");
  if (file.size > MAX_BYTES) throw new Error("Fichier trop volumineux (5 Mo maximum).");

  const text = decode(await file.arrayBuffer()).replace(/\r\n?/g, "\n");
  const name = file.name.replace(/\.[^.]+$/, "");
  let title: string;
  let author = "";
  let chapters: Chapter[];

  if (extension === "json") {
    try {
      const content = parseBookContent(JSON.parse(text));
      title = content.title || name;
      author = content.author;
      chapters = content.chapters;
    } catch {
      throw new Error("JSON non reconnu : il faut une liste « chapters » avec du texte.");
    }
  } else {
    ({ title, chapters } = toChapters(text, extension === "md", name));
  }
  if (chapters.length === 0) throw new Error("Ce fichier ne contient pas de texte.");

  const hash = [...title].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return {
    id: `import-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    author: author || "Auteur inconnu",
    coverGradient: COLORS[hash % COLORS.length],
    categories: [],
    editorialRows: [],
    progress: 0,
    rating: 0,
    readsCount: 0,
    likesCount: 0,
    excerpt: `${chapters[0].content.slice(0, 160).trim()}…`,
    chapters,
    isRealContent: true,
    isImported: true,
  };
}
