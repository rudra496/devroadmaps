// Service Worker for DevRoadmaps — Offline Support
const CACHE_NAME = 'devroadmaps-v7';
const STATIC_ASSETS = [
  './',
  './index.html',
  './roadmap.html',
  './css/style.css',
  './manifest.json',
  './achievements.json',
  './en.json',
  './bn.json',
  './icons/icon.svg',
  './js/main.js',
  './js/community.js',
  './js/community-forum.js',
  './js/learning-paths.js',
  './js/timer.js',
  './js/share-card.js',
  './js/command-palette.js',
  './js/daily-challenge.js',
  './js/notes.js',
  './js/comparison.js',
  './js/project-ideas.js',
  './js/interview-prep.js',
  './js/data-export.js',
  './js/skill-radar.js',
  './js/certifications.js',
  './roadmaps/index.json',
];

// Cache roadmap JSON files
const ROADMAP_FILES = [
  'frontend', 'backend', 'fullstack', 'ml-ai', 'devops', 'mobile',
  'cybersecurity', 'data-engineer', 'blockchain', 'game-dev',
  'embedded-iot', 'product-manager', 'devsecops', 'qa-engineer',
  'technical-writer', 'low-code-no-code', 'cloud-architect',
  'platform-engineer', 'sre', 'ar-vr'
];

// Install event — cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      const assets = [
        ...STATIC_ASSETS,
        ...ROADMAP_FILES.map((id) => `./roadmaps/${id}.json`),
      ];
      return Promise.all(assets.map(async (asset) => {
        const request = new Request(new URL(asset, self.registration.scope));
        const response = await fetch(request);
        if (!response.ok || response.type === 'opaque') {
          throw new Error(`Unable to precache ${asset}`);
        }
        await cache.put(request, response.clone());
      }));
    })
  );
  self.skipWaiting();
});

// Activate event — clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key.startsWith('devroadmaps-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch event — cache-first strategy
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip external requests
  const requestUrl = new URL(event.request.url);
  const scopeUrl = new URL(self.registration.scope);
  if (
    requestUrl.origin !== scopeUrl.origin ||
    !requestUrl.pathname.startsWith(scopeUrl.pathname)
  ) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request);
      if (cached) return cached;

      try {
        const response = await fetch(event.request);
        if (response.ok && response.type !== 'opaque') {
          await cache.put(event.request, response.clone());
        }
        return response;
      } catch {
        if (event.request.mode === 'navigate') {
          const fallbackPage = requestUrl.pathname.endsWith('/roadmap.html')
            ? './roadmap.html'
            : './index.html';
          const fallback = await cache.match(new URL(fallbackPage, scopeUrl));
          if (fallback) return fallback;
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      }
    })()
  );
});

// Handle offline/online status
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CHECK_OFFLINE') {
    // Just acknowledging — the client handles offline detection
  }
});
