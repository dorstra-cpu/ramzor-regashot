import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Two builds:
//  - `npm run build`     → dist/index.html, one self-contained file (preview link / open locally)
//  - `npm run build:pwa` → dist-pwa/, installable PWA that works offline (for a static https host)

// Emits sw.js that precaches every file of the build, so the app opens offline.
function serviceWorker(): Plugin {
  return {
    name: 'ramzor-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = ['./', ...Object.keys(bundle).map((f) => `./${f}`), './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png'];
      const version = Date.now().toString(36);
      const source = `// Generated at build time. Cache-first, all data stays on the device.
const CACHE = 'ramzor-${version}';
const FILES = ${JSON.stringify(files)};
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Pages (HTML): network first, so a new version shows on the first open;
  // the cached copy is used only when offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      // Offline: the page precached with this version, so it matches the cached files.
      fetch(req).catch(() => caches.open(CACHE).then((c) => c.match('./', { ignoreVary: true }))),
    );
    return;
  }
  // Files with a hash in their name never change: cache first.
  e.respondWith(
    caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req)),
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

function pwaHead(): Plugin {
  return {
    name: 'ramzor-pwa-head',
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './icon-180.png' }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-capable', content: 'yes' }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'רמזור רגשות' }, injectTo: 'head' },
    ],
  };
}

export default defineConfig(({ mode }) =>
  mode === 'pwa'
    ? {
        base: './',
        plugins: [react(), pwaHead(), serviceWorker()],
        build: { outDir: 'dist-pwa' },
      }
    : {
        base: './',
        publicDir: false,
        plugins: [react(), viteSingleFile()],
      },
);
