const CACHE_NAME = "english-trainer-v7";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js",
  "./js/vocab.js",
  "./js/db.js",
  "./js/seed.js",
  "./js/categories.js",
  "./js/quiz.js",
  "./js/stats.js",
  "./js/review.js",
  "./js/data/cards.js",
  "./js/data/daily-writing-prompts.js",
  "./js/daily-writing.js",
  "./js/speech.js",
  "./js/ielts/ielts-data.js",
  "./js/ielts/ielts-data-productive.js",
  "./js/ielts/ielts-engine.js",
  "./js/ielts/ielts-selfassess.js",
  "./js/ielts/ielts-writing.js",
  "./js/ielts/ielts-speaking.js",
  "./js/ielts/ielts-app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => cached);
    })
  );
});
