"use client";

import { useSyncExternalStore } from "react";

export interface ReaderSettings {
  theme: "dark" | "light" | "sepia";
  font: "serif" | "sans";
  size: number; // en pixels
}

const KEY = "lyra-reader";
const fallback: ReaderSettings = { theme: "dark", font: "serif", size: 19 };
let current: ReaderSettings | null = null;
const listeners = new Set<() => void>();

function read(): ReaderSettings {
  if (current) return current;
  // Sans réglage enregistré, le lecteur suit le thème de l'application
  const theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
  try {
    current = { ...fallback, theme, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    current = { ...fallback, theme };
  }
  return current!;
}

export function changeSettings(change: Partial<ReaderSettings>) {
  current = { ...read(), ...change };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Stockage indisponible : réglages valables pour cette visite
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useReaderSettings() {
  return useSyncExternalStore(subscribe, read, () => fallback);
}