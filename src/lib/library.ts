"use client";

import { useSyncExternalStore } from "react";
import { fetchBookContent } from "@/lib/book-content";
import * as store from "@/lib/db";
import { cacheReaderPage, removeReaderPage } from "@/lib/offline-cache";
import type { Book } from "@/types/book";

// Un seul état partagé : héros, cartes, fiches et Bibliothèque restent d'accord
interface LibraryState {
  ready: boolean;
  loadError: boolean;
  downloads: Record<string, store.DownloadRecord>;
  progress: Record<string, store.ProgressRecord>;
  busy: Record<string, boolean>;
  errors: Record<string, string>;
  notice: string;
}

const initial: LibraryState = {
  ready: false, loadError: false, downloads: {}, progress: {}, busy: {}, errors: {}, notice: "",
};

let state = initial;
let started = false;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
const OFFLINE_MESSAGE = "Connexion requise pour télécharger";
const listeners = new Set<() => void>();

function update(change: (current: LibraryState) => Partial<LibraryState>) {
  state = { ...state, ...change(state) };
  listeners.forEach((listener) => listener());
}

async function load() {
  try {
    const [books, progress] = await Promise.all([store.listBooks(), store.listProgress()]);
    update(() => ({
      ready: true,
      downloads: Object.fromEntries(books.map((item) => [item.id, item])),
      progress: Object.fromEntries(progress.map((item) => [item.bookId, item])),
    }));
    // En ligne : remet à jour les pages de lecture des livres déjà téléchargés
    if (navigator.onLine) {
      books
        .filter((item) => !item.book.isImported)
        .forEach((item) => void cacheReaderPage(item.id).catch(() => {}));
    }
  } catch {
    update(() => ({ ready: true, loadError: true }));
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void load();
    // Au retour du réseau, les messages "Connexion requise" disparaissent
    window.addEventListener("online", () => update(() => ({ errors: {}, notice: "" })));
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useLibrary() {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}

export function progressOf(library: LibraryState, book: Book) {
  return library.progress[book.id]?.percent ?? book.progress;
}

function errorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === "QuotaExceededError") {
    return "Espace insuffisant sur cet appareil.";
  }
  return "L'opération a échoué. Réessayez.";
}

async function run(id: string, task: () => Promise<void>) {
  if (state.busy[id]) return;
  update((s) => ({ busy: { ...s.busy, [id]: true }, errors: { ...s.errors, [id]: "" } }));
  try {
    await task();
  } catch (error) {
    update((s) => ({ errors: { ...s.errors, [id]: errorMessage(error) } }));
  } finally {
    update((s) => ({ busy: { ...s.busy, [id]: false } }));
  }
}

function refuseOffline(id: string) {
  clearTimeout(noticeTimer);
  update((s) => ({ errors: { ...s.errors, [id]: OFFLINE_MESSAGE }, notice: OFFLINE_MESSAGE }));
  noticeTimer = setTimeout(() => update(() => ({ notice: "" })), 4000);
}

export function download(book: Book) {
  if (!navigator.onLine) {
    refuseOffline(book.id);
    return Promise.resolve();
  }
  return run(book.id, async () => {
    // Demande au navigateur de ne pas effacer les données (il peut refuser)
    await navigator.storage?.persist?.().catch(() => false);
    // Vrai téléchargement du texte ; les livres de démonstration l'ont déjà
    const full = book.contentUrl
      ? { ...book, chapters: (await fetchBookContent(book.contentUrl)).chapters }
      : book;
    await cacheReaderPage(book.id);
    const record = await store.saveBook(full);
    update((s) => ({ downloads: { ...s.downloads, [book.id]: record } }));
  });
}

// L'import ne passe pas par le réseau : il fonctionne aussi hors ligne
export async function addImportedBook(book: Book) {
  await navigator.storage?.persist?.().catch(() => false);
  const record = await store.saveBook(book);
  update((s) => ({ downloads: { ...s.downloads, [book.id]: record } }));
}

export function remove(id: string) {
  return run(id, async () => {
    await store.deleteBook(id);
    await removeReaderPage(id);
    update((s) => {
      const downloads = { ...s.downloads };
      delete downloads[id];
      return { downloads };
    });
  });
}

export async function setProgress(bookId: string, percent: number, chapterIndex: number) {
  try {
    const record = await store.saveProgress(bookId, percent, chapterIndex);
    update((s) => ({ progress: { ...s.progress, [bookId]: record } }));
  } catch (error) {
    update((s) => ({ errors: { ...s.errors, [bookId]: errorMessage(error) } }));
  }
}