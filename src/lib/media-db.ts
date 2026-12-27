import { openDB, type DBSchema, type IDBPDatabase } from "idb";

export type ImageKind = "avatar" | "banner";

// Base séparée : les images et le temps de lecture ne touchent pas à la base principale
interface MediaDB extends DBSchema {
  images: { key: ImageKind; value: Blob };
  stats: { key: "readingSeconds"; value: number };
}

let connection: Promise<IDBPDatabase<MediaDB>> | null = null;

function db() {
  connection ??= openDB<MediaDB>("lyra-media", 1, {
    upgrade(database) {
      database.createObjectStore("images");
      database.createObjectStore("stats");
    },
  });
  return connection;
}

export async function getImage(kind: ImageKind) {
  return (await db()).get("images", kind);
}

export async function saveImage(kind: ImageKind, image: Blob) {
  await (await db()).put("images", image, kind);
}

export async function deleteImage(kind: ImageKind) {
  await (await db()).delete("images", kind);
}

export async function getSeconds() {
  return (await (await db()).get("stats", "readingSeconds")) ?? 0;
}

export async function addSeconds(seconds: number) {
  const transaction = (await db()).transaction("stats", "readwrite");
  const total = ((await transaction.store.get("readingSeconds")) ?? 0) + seconds;
  await transaction.store.put(total, "readingSeconds");
  await transaction.done;
  return total;
}