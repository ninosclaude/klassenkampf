// Klassenkampf — Weihnachtsedition Service Worker (Network-First + vollständiges Offline-Precaching aller Assets)
const CACHE_NAME = 'klassenkampf-v13';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './js/main.js',
  './js/engine.js',
  './js/opponents.js',
  './js/renderer.js',
  './js/audio.js',
  './js/input.js',
  './js/controller-ui.js',
  './js/assets.js',
  './js/font.js',
  './js/texts.js',
  './js/highscores.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  // Alle Pixel-Art-Assets precachen -> 100 % offline-fähig bei schlechtem Party-WLAN!
  './assets/marx.json',
  './assets/marx.png',
  './assets/miet-hai.json',
  './assets/miet-hai.png',
  './assets/kryptobro.json',
  './assets/kryptobro.png',
  './assets/baron-monopol.json',
  './assets/baron-monopol.png',
  './assets/tech-millionaer.json',
  './assets/tech-millionaer.png',
  './assets/koenig-leberkaes.json',
  './assets/koenig-leberkaes.png',
  './assets/portraits.json',
  './assets/portraits.png',
  './assets/hud.json',
  './assets/hud.png',
  './assets/controller.json',
  './assets/controller.png',
  './assets/btn9.png',
  './assets/btn9-primary.png',
  './assets/btn9-down.png',
  './assets/ring.png',
  './assets/title.png',
  './assets/logo.png',
  './assets/logo-small.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
