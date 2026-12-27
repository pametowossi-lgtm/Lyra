export const CATEGORIES = [
  "Roman", "Polar & Thriller", "SF", "Fantasy", "Romance", "Classiques",
  "BD/Manga", "Développement personnel", "Business & Finance", "Histoire",
  "Biographies", "Psychologie", "Sciences & Tech", "Philosophie",
  "Lectures courtes",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const EDITORIAL_ROWS = [
  "Reprendre la lecture", "Ceux du moment", "Les plus lus", "Les plus aimés",
  "Recommandés pour vous", "Coups de cœur", "Nouveautés",
] as const;

export type EditorialRow = (typeof EDITORIAL_ROWS)[number];

export type OfflineStatus =
  | "none" | "queued" | "downloading" | "downloaded" | "outdated" | "error";

export interface Chapter {
  id: string;
  title: string;
  content: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  coverGradient: [string, string];
  coverUrl?: string;
  categories: Category[];
  editorialRows: EditorialRow[];
  progress: number; // de 0 à 1
  rating: number; // sur 5
  readsCount: number;
  likesCount: number;
  excerpt: string;
  chapters: Chapter[]; // vide tant que le contenu de contentUrl n'est pas chargé
  contentUrl?: string;
  isRealContent?: boolean;
  isImported?: boolean;
}