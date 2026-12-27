import { books } from "@/data/books";
import { COVER_CACHE, coverFor } from "@/lib/covers";

// Le même nom que dans public/sw.js
const CACHE = "lyra-shell-v9";

function enabled() {
  return process.env.NODE_ENV === "production" && "caches" in window;
}

// Garde la page de lecture d'un livre et les fichiers dont elle a besoin
export async function cacheReaderPage(id: string) {
  if (!enabled()) return;
  const path = `/read/${id}`;
  const response = await fetch(path, { cache: "reload" });
  if (!response.ok) throw new Error(`Page indisponible : ${path}`);

  const cache = await caches.open(CACHE);
  const html = await response.clone().text();
  const assets = new Set(Array.from(html.matchAll(/\/_next\/static\/[^"'\\\s)<>]+/g), ([url]) => url));
  for (const url of assets) {
    if (!(await cache.match(url, { ignoreVary: true }))) await cache.add(url);
  }
  await cache.put(path, response);

  // La couverture est un plus : son absence ne fait pas échouer le téléchargement
  const book = books.find((item) => item.id === id);
  const cover = book && coverFor(book);
  if (cover?.startsWith("/covers/")) {
    await caches.open(COVER_CACHE).then((images) => images.add(cover)).catch(() => {});
  }
}

export async function removeReaderPage(id: string) {
  if (!enabled()) return;
  const cache = await caches.open(CACHE);
  await cache.delete(`/read/${id}`, { ignoreVary: true });
}