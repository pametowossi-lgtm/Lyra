"use client";

import { useSyncExternalStore } from "react";
import * as store from "@/lib/media-db";
import type { ImageKind } from "@/lib/media-db";

interface MediaState {
  ready: boolean;
  avatar: string | null; // adresses temporaires créées à partir des images enregistrées
  banner: string | null;
  seconds: number;
  error: string;
}

const initial: MediaState = { ready: false, avatar: null, banner: null, seconds: 0, error: "" };
const MAX_SIZE: Record<ImageKind, number> = { avatar: 512, banner: 1600 };

let state = initial;
let started = false;
const listeners = new Set<() => void>();

function update(change: Partial<MediaState>) {
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

function show(kind: ImageKind, image: Blob | undefined) {
  const previous = state[kind];
  update({ [kind]: image ? URL.createObjectURL(image) : null });
  if (previous) URL.revokeObjectURL(previous);
}

// Réduit l'image avant de l'enregistrer, pour économiser l'espace
async function resize(file: File, max: number) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff"; // le JPEG ne gère pas la transparence
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Conversion impossible"))), "image/jpeg", 0.85),
  );
}

export async function setImage(kind: ImageKind, file: File) {
  try {
    const image = await resize(file, MAX_SIZE[kind]);
    await store.saveImage(kind, image);
    show(kind, image);
    update({ error: "" });
  } catch {
    update({ error: "Impossible d'utiliser cette image. Essayez un fichier JPEG ou PNG." });
  }
}

export async function removeImage(kind: ImageKind) {
  try {
    await store.deleteImage(kind);
    show(kind, undefined);
    update({ error: "" });
  } catch {
    update({ error: "Impossible de retirer l'image." });
  }
}

export async function addReadingTime(seconds: number) {
  try {
    update({ seconds: await store.addSeconds(seconds) });
  } catch {
    // Stockage indisponible : la lecture continue sans compteur
  }
}

async function load() {
  try {
    const [avatar, banner, seconds] = await Promise.all([store.getImage("avatar"), store.getImage("banner"), store.getSeconds()]);
    show("avatar", avatar);
    show("banner", banner);
    update({ ready: true, seconds });
  } catch {
    update({ ready: true, error: "Stockage des images inaccessible." });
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

export function useMedia() {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}