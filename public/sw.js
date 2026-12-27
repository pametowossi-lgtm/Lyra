const CACHE = "lyra-shell-v9";
const PAGES = ["/", "/bibliotheque", "/parcourir", "/profil", "/read/import"];
const FILES = ["/manifest.webmanifest", "/icon.svg"];

// Installation : mettre en cache les pages et tous les fichiers qu'elles utilisent
async function precache() {
  const cache = await caches.open(CACHE);
  const assets = new Set(FILES);

  for (const page of PAGES) {
    const response = await fetch(page, { cache: "reload" });
    if (!response.ok) throw new Error(`Page indisponible : ${page}`);
    const html = await response.clone().text();
    await cache.put(page, response);
    for (const [url] of html.matchAll(/\/_next\/static\/[^"'\\\s)<>]+/g)) assets.add(url);
  }

  // Les polices sont référencées dans les feuilles de style
  for (const url of [...assets].filter((item) => item.includes(".css"))) {
    const css = await (await fetch(url)).text();
    for (const [, path] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (path.startsWith("data:")) continue;
      assets.add(new URL(path, new URL(url, self.location.origin)).pathname);
    }
  }

  await cache.addAll([...assets]);
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("lyra-") && key !== CACHE && key !== "lyra-covers").map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

const UNAVAILABLE = `<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Lyra hors ligne</title>
<body style="font-family:sans-serif;background:#0c0d10;color:#f2efe9;padding:2rem">
<h1>Livre non téléchargé</h1><p>Reconnectez-vous pour l'ouvrir.</p>
<a style="color:#f5a524" href="/bibliotheque">Voir ma bibliothèque</a></body></html>`;

// Pages : réseau d'abord, cache en secours
async function page(request) {
  const cache = await caches.open(CACHE);
  const path = new URL(request.url).pathname;
  const reader = path.startsWith("/read/");
  try {
    const response = await fetch(request);
    // Une page de lecture n'est rafraîchie que si son livre est téléchargé
    const keep = PAGES.includes(path) || (reader && (await cache.match(path, { ignoreVary: true })));
    if (response.ok && keep) await cache.put(path, response.clone());
    return response;
  } catch {
    const saved = await cache.match(path, { ignoreVary: true });
    if (saved) return saved;
    if (reader) return new Response(UNAVAILABLE, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    return (await cache.match("/", { ignoreVary: true })) ?? Response.error();
  }
}

// Fichiers : cache d'abord, leur nom change à chaque nouvelle version
async function asset(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request, { ignoreVary: true });
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

// Couvertures : réponse immédiate depuis le cache, mise à jour en arrière-plan.
// Ce cache survit aux changements de version de l'application.
async function cover(event) {
  const cache = await caches.open("lyra-covers");
  const saved = await cache.match(event.request, { ignoreVary: true });
  const fresh = fetch(event.request).then(async (response) => {
    if (response.ok) await cache.put(event.request, response.clone());
    else if (response.status === 404) await cache.delete(event.request);
    return response;
  });
  if (!saved) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  return saved;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/covers/")) {
    event.respondWith(cover(event));
  } else if (request.mode === "navigate") {
    event.respondWith(page(request));
  } else if (url.pathname.startsWith("/_next/static/") || FILES.includes(url.pathname)) {
    event.respondWith(asset(request));
  }
});