/* AI 회의실 푸시 알림 + 홈 화면 배지 — sw v2277 */
const SW_VERSION = 'v2277';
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
    try { await self.navigator.setAppBadge(data.count || data.badge || 1); } catch (e) {}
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

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  // 이전 버전 캐시/구독 정리를 위해 새 SW가 즉시 활성화된다
  await self.clients.claim();
})()));
