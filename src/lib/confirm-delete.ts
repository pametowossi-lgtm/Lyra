"use client";

import { useSyncExternalStore } from "react";

// Suppression en attente : un livre hors ligne, une note, ou autre chose plus tard
export interface DeleteRequest {
  title: string;
  message: string;
  offlineWarning?: string;
  onConfirm: () => void;
}

let pending: DeleteRequest | null = null;
const listeners = new Set<() => void>();

function set(request: DeleteRequest | null) {
  pending = request;
  listeners.forEach((listener) => listener());
}

export const askDelete = (request: DeleteRequest) => set(request);
export const cancelDelete = () => set(null);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePendingDelete() {
  return useSyncExternalStore(subscribe, () => pending, () => null);
}