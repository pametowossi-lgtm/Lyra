import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Book } from "@/types/book";
import type { Favorite, Note, UserProfile } from "@/types/profile";

export interface DownloadRecord {
  id: string;
  book: Book; // métadonnées et chapitres
  sizeBytes: number;
  downloadedAt: string;
}

export interface ProgressRecord {
  bookId: string;
  percent: number; // de 0 à 1
  chapterIndex?: number;
  completedAt?: string; // conservé même si le livre est relu
  updatedAt: string;
}

interface LyraDB extends DBSchema {
  books: { key: string; value: DownloadRecord };
  progress: { key: string; value: ProgressRecord };
  profile: { key: string; value: UserProfile };
  favorites: { key: string; value: Favorite };
  notes: { key: string; value: Note };
}

let connection: Promise<IDBPDatabase<LyraDB>> | null = null;

function db() {
  connection ??= openDB<LyraDB>("lyra", 2, {
    // Chaque version ajoute ses magasins sans toucher aux données existantes
    upgrade(database, oldVersion) {
      if (oldVersion < 1) {
        database.createObjectStore("books", { keyPath: "id" });
        database.createObjectStore("progress", { keyPath: "bookId" });
      }
      if (oldVersion < 2) {
        database.createObjectStore("profile");
        database.createObjectStore("favorites", { keyPath: "bookId" });
        database.createObjectStore("notes", { keyPath: "id" });
      }
    },
    // Laisse la place à une version plus récente ouverte dans un autre onglet
    blocking(_current, _blocked, event) {
      (event.target as IDBDatabase).close();
      connection = null;
    },
  });
  return connection;
}

export async function saveBook(book: Book) {
  const record: DownloadRecord = {
    id: book.id,
    book,
    sizeBytes: new Blob([JSON.stringify(book)]).size,
    downloadedAt: new Date().toISOString(),
  };
  await (await db()).put("books", record);
  return record;
}

export async function listBooks() {
  return (await db()).getAll("books");
}

export async function deleteBook(id: string) {
  await (await db()).delete("books", id);
}

export async function saveProgress(bookId: string, percent: number, chapterIndex: number) {
  const transaction = (await db()).transaction("progress", "readwrite");
  const previous = await transaction.store.get(bookId);
  const now = new Date().toISOString();
  const completedAt =
    previous?.completedAt ??
    (previous && previous.percent >= 1 ? previous.updatedAt : undefined) ??
    (percent >= 1 ? now : undefined);
  const record: ProgressRecord = { bookId, percent, chapterIndex, completedAt, updatedAt: now };
  await transaction.store.put(record);
  await transaction.done;
  return record;
}

export async function listProgress() {
  return (await db()).getAll("progress");
}

export async function getProfile() {
  return (await db()).get("profile", "me");
}

export async function saveProfile(profile: UserProfile) {
  await (await db()).put("profile", profile, "me");
}

export async function listFavorites() {
  return (await db()).getAll("favorites");
}

export async function saveFavorite(favorite: Favorite) {
  await (await db()).put("favorites", favorite);
}

export async function deleteFavorite(bookId: string) {
  await (await db()).delete("favorites", bookId);
}

export async function listNotes() {
  return (await db()).getAll("notes");
}

export async function saveNote(note: Note) {
  await (await db()).put("notes", note);
}

export async function deleteNote(id: string) {
  await (await db()).delete("notes", id);
}