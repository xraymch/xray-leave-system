const CACHE_NAME = 'lms-xray-cache-v1.7';

// ไฟล์หลักของระบบในโปรเจกต์
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './xray-nlp.js',
  './xray-pet.js',
  './xray-brain.js',
  './xray-world.js',
  './xray-challenge.js',
  './lms-qa.js',
  './lms-ebook.js',
  './lms-analytics.js',
  './lms-access.js',
  './lms-announcements.js',
  './advanced-lms-user-guide.html',
  './sop-user.html',
  './sop-admin.html',
];

// โดเมนภายนอกที่อนุญาตให้ดักเก็บลงแคชอัตโนมัติ (UX/UI & Firebase SDK)
const ALLOWED_CDN_HOSTS = [
  'cdn.tailwindcss.com',
  'www.gstatic.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
];

// 1. ติดตั้ง Service Worker และเก็บไฟล์หลักลงแคช
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// 2. ล้างแคชเวอร์ชันเก่าทิ้งเมื่ออัปเดต sw.js
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 3. ดักจับการโหลดไฟล์ (Network-First สำหรับไฟล์ระบบ / Cache-First สำหรับ CDN)
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isAllowedCdn = ALLOWED_CDN_HOSTS.includes(url.hostname);

  // ข้ามการแคช API ของ Firestore / Google Apps Script (ปล่อยให้จัดการในระดับข้อมูล)
  if (!isSameOrigin && !isAllowedCdn) return;

  if (isAllowedCdn) {
    // ไฟล์ CDN (Tailwind / Firebase SDK / Fonts): ใช้แคชก่อนเพื่อความเร็ว และอัปเดตเบื้องหลัง
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && (res.status === 200 || res.type === 'opaque')) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  } else {
    // ไฟล์โค้ดของระบบ (HTML / JS): ดึงเวอร์ชันล่าสุดจากเน็ตก่อน ถ้าไม่มีเน็ตค่อยใช้แคช
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (req.mode === 'navigate') {
              return caches.match('./index.html', { ignoreSearch: true });
            }
          })
        )
    );
  }
});