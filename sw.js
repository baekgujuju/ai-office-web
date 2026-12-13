/* AI 회의실 푸시 알림 + 홈 화면 배지 */
self.addEventListener('push', (event) => {
  let data = {title: 'AI 회의실', body: '새 발언이 있습니다', count: 1};
  try { data = Object.assign(data, event.data.json()); } catch (e) {}
  event.waitUntil((async () => {
    await self.registration.showNotification(data.title, {
      body: data.body,
      icon: 'icon-v2-512.png',
      badge: 'icon-v2-512.png',
      tag: 'ai-office',
    });
    if (self.navigator && self.navigator.setAppBadge) {
      try { await self.navigator.setAppBadge(data.count || 1); } catch (e) {}
    }
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const w of wins) {
      if ('focus' in w) return w.focus();
    }
    return self.clients.openWindow('./');
  })());
});

/* 페이지·스크립트는 항상 최신본을 받는다 (옛 화면 캐시 방지) */
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' || url.pathname.endsWith('.html')
      || url.pathname.endsWith('.js') || url.pathname.endsWith('.css')) {
    event.respondWith(fetch(event.request, {cache: 'no-store'}).catch(() => caches.match(event.request)));
  }
});
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
