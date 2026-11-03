// Callback Desk service worker: makes the app installable and usable offline.
// The page is fetched network-first so a new index.html shows up on the next open;
// the cached copy is only used when the network is down or too slow.
// Paths are relative to this file, so the app works from any folder (/, /callback-desk/...).
'use strict';
const VERSION = 'cd-v2';
const SHELL = VERSION + '-shell';
const FONTS = VERSION + '-fonts';
const HOME = new URL('./', self.location).href;
const PRECACHE = [HOME, 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
const NET_TIMEOUT = 4000;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION + '-')).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function pageFromNetwork(req) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), NET_TIMEOUT);
    fetch(req).then((res) => {
      clearTimeout(timer);
      if (res.ok) caches.open(SHELL).then((c) => c.put(HOME, res.clone()));
      resolve(res);
    }, (err) => { clearTimeout(timer); reject(err); });
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (req.mode === 'navigate' && url.origin === self.location.origin) {
    e.respondWith(pageFromNetwork(req).catch(() => caches.match(HOME).then((r) => r || fetch(req))));
    return;
  }

  // Google Fonts: serve from cache at once, refresh in the background.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then((c) => c.match(req).then((hit) => {
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; });
      if (hit) { net.catch(() => {}); return hit; }
      return net;
    })));
    return;
  }

  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
  }
});
