"use client";

import { useSyncExternalStore } from "react";
import * as store from "@/lib/db";
import type { Favorite, Note, ReadingStatus, UserProfile } from "@/types/profile";

interface ProfileState {
  ready: boolean;
  error: string;
  profile: UserProfile;
  favorites: Record<string, Favorite>;
  notes: Note[];
}

const initial: ProfileState = {
  ready: false, error: "", profile: { name: "Lecteur", bio: "" }, favorites: {}, notes: [],
};

let state = initial;
let started = false;
const listeners = new Set<() => void>();

function update(change: Partial<ProfileState>) {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

// Exécute une écriture et signale l'échec à l'écran ; renvoie true si elle a réussi
async function attempt(task: () => Promise<void>) {
  try {
    await task();
    update({ error: "" });
    return true;
  } catch {
    update({ error: "Enregistrement impossible sur cet appareil." });
    return false;
  }
}

async function load() {
  try {
    const [profile, favorites, notes] = await Promise.all([store.getProfile(), store.listFavorites(), store.listNotes()]);
    update({
      ready: true,
      profile: profile ?? initial.profile,
      favorites: Object.fromEntries(favorites.map((item) => [item.bookId, item])),
      notes,
    });
  } catch {
    update({ ready: true, error: "Stockage inaccessible. Fermez les autres onglets Lyra puis rechargez." });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void load();
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useProfile() {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}

export function statusOf(favorite: boolean, percent: number, record?: store.ProgressRecord): ReadingStatus {
  return {
    favorite,
    completed: Boolean(record?.completedAt) || percent >= 1,
    inProgress: percent > 0 && percent < 1,
  };
}

export function updateProfile(profile: UserProfile) {
  return attempt(async () => {
    await store.saveProfile(profile);
    update({ profile });
  });
}

export function toggleFavorite(bookId: string) {
  return attempt(async () => {
    const favorites = { ...state.favorites };
    if (favorites[bookId]) {
      await store.deleteFavorite(bookId);
      delete favorites[bookId];
    } else {
      favorites[bookId] = { bookId, addedAt: new Date().toISOString() };
      await store.saveFavorite(favorites[bookId]);
    }
    update({ favorites });
  });
}

export function addNote(bookId: string, content: string) {
  return attempt(async () => {
    // Date et hasard : identifiant unique, même sans HTTPS
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const note: Note = { id, bookId, content, updatedAt: new Date().toISOString() };
    await store.saveNote(note);
    update({ notes: [...state.notes, note] });
  });
}

export function removeNote(id: string) {
  return attempt(async () => {
    await store.deleteNote(id);
    update({ notes: state.notes.filter((note) => note.id !== id) });
  });
}