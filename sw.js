// 산업안전기사 실기 암기장 — 오프라인 캐시
// 문항을 고치면 CACHE_NAME 버전을 올리면 된다.
const CACHE_NAME = 'safety-exam-v8';
const APP_SHELL = [
  './', './index.html', './manifest.json',
  './data/01_law.js', './data/02_accident.js', './data/03_system.js', './data/04_machine.js',
  './data/05_electric.js', './data/06_chemical.js', './data/07_construction.js', './data/08_ppe.js', './data/09_frequent.js', './data/10_criteria.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-192-maskable.png', './icons/icon-512-maskable.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME && k !== 'sx-meta').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 네트워크 우선(온라인이면 항상 최신 문항), 실패 시 캐시
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.status === 200 && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});

// ===== 매일 학습 알림 (서버는 빈 푸시만 보내고, 문구는 여기서 진도를 보고 만든다) =====
const pick = a => a[Math.floor(Math.random() * a.length)];
async function noteText() {
  let m = {};
  try { const r = await (await caches.open('sx-meta')).match('./__meta'); if (r) m = await r.json(); } catch (e) {}
  const d = new Date(), t = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const due = (m.dueBy && (m.dueBy[t] ?? Object.values(m.dueBy).pop())) || 0;
  const streak = m.last >= t - 1 ? (m.streak || 0) : 0, np = Math.min(m.np || 20, m.left ?? 20);
  if (d.getHours() >= 21 && streak > 0) return pick([
    { title: `🔥 연속 ${streak}일이 끊기기 직전!`, body: `자기 전에 5분만. ${due ? `복습 ${due}문항이 남았어요.` : '한 묶음만 풀고 자요.'}` },
    { title: `${streak}일 연속 기록, 오늘 여기서 멈출 거예요?`, body: '지금 열면 아직 늦지 않았어요 ✍️' }
  ]);
  const list = [
    { title: '오늘의 실기 암기 시간이에요 📚', body: due ? `복습 ${due}문항이 기다리고 있어요.` : `새 문항 ${np}개, 10분이면 충분해요.` },
    { title: '합격까지 한 걸음 더 ✍️', body: due ? `복습 ${due}문항부터 끝내 볼까요?` : '어제 외운 것, 오늘 한 번 더 보면 오래 가요.' },
    { title: '산업안전기사 실기, 오늘도 한 판?', body: '틀린 문제는 따라 쓰면서 바로 외워져요.' }
  ];
  if (streak > 0) list.push({ title: `🔥 ${streak}일 연속 학습 중!`, body: `오늘도 이어가면 ${streak + 1}일째예요.` });
  else list.push({ title: '다시 시작해 볼까요?', body: '오늘 한 문항이라도 풀면 연속 학습이 시작돼요.' });
  return pick(list);
}
self.addEventListener('push', e => {
  e.waitUntil(noteText().then(n => self.registration.showNotification(n.title, {
    body: n.body, icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag: 'daily-study', renotify: true, data: { url: './' }
  })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => c.url.includes('/safety-exam/')); return w ? w.focus() : self.clients.openWindow('./');
  }));
});
