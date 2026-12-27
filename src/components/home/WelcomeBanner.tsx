"use client";

import { X } from "lucide-react";
import { useSyncExternalStore, type CSSProperties } from "react";

const KEY = "lyra-welcome";
const listeners = new Set<() => void>();
let closed = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isVisible() {
  if (closed) return false;
  try {
    return localStorage.getItem(KEY) === null;
  } catch {
    return false;
  }
}

function close() {
  closed = true;
  try {
    localStorage.setItem(KEY, "seen");
  } catch {
    // Stockage indisponible : le bandeau reste fermé jusqu'au prochain chargement
  }
  listeners.forEach((listener) => listener());
}

export function WelcomeBanner() {
  const visible = useSyncExternalStore(subscribe, isVisible, () => false);
  if (!visible) return null;

  return (
    <div role="status" className="animate-fade-up mb-6 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-3" style={{ "--i": 1 } as CSSProperties}>
      <p className="text-sm">
        <span className="font-semibold">Bienvenue sur Lyra</span> — votre bibliothèque hors ligne.
      </p>
      <button type="button" onClick={close} aria-label="Fermer le message de bienvenue" className="cursor-pointer rounded-full p-2 text-muted hover:text-foreground">
        <X className="size-4" />
      </button>
    </div>
  );
}