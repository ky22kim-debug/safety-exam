// 산업안전기사 실기 암기장 — 오프라인 캐시
// 문항을 고치면 CACHE_NAME 버전을 올리면 된다.
const CACHE_NAME = 'safety-exam-v19';
const APP_SHELL = [
  './', './index.html', './manifest.json',
  './data/01_law.js', './data/02_accident.js', './data/03_system.js', './data/04_machine.js',
  './data/05_electric.js', './data/06_chemical.js', './data/07_construction.js', './data/08_ppe.js', './data/09_frequent.js', './data/10_criteria.js', './data/11_summary.js', './data/20_pilgi1.js', './data/21_pilgi2.js', './data/22_pilgi3.js', './data/23_pilgi4.js', './data/24_pilgi5.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-192-maskable.png', './icons/icon-512-maskable.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 네트워크 우선(온라인이면 항상 최신 문항), 실패 시 캐시
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // 같은 사이트 파일은 브라우저 HTTP 캐시(GitHub Pages 10분)를 건너뛰고 서버에 확인
    (new URL(e.request.url).origin === location.origin ? fetch(e.request, { cache: 'no-cache' }) : fetch(e.request)).then(res => {
      if (res && res.status === 200 && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
