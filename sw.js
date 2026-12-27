/* مرشد المعلم — service worker
   يخزّن التطبيق على التليفون أول مرة يفتح بالنت، وبعد كده يفتح أوفلاين. */
var CACHE = 'morshed-colors-v64';
var ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './splash/splash_flat.mp4',
  './fonts/baloo-bhaijaan-2.woff2','./fonts/tajawal-300.woff2','./fonts/tajawal-500.woff2',
  './fonts/tajawal-700.woff2',
  './icons/app-icon-192-v2.png',
  './icons/app-icon-512-v2.png',
  './icons/app-icon-maskable-192-v2.png',
  './icons/app-icon-maskable-512-v2.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon-180.png',
  './sfx/page.mp3',
  './icons/mark.png',
  './icons/person-mark-192.png',
  './icons/person-only-256.png',
  './icons/app-icon-192.png',
  './icons/app-icon-512.png',
  './icons/app-icon-maskable-192.png',
  './icons/app-icon-maskable-512.png',
  './cover-01-classic.pdf','./cover-01-classic.jpg',
  './cover-02-arch.pdf','./cover-02-arch.jpg',
  './cover-03-light.pdf','./cover-03-light.jpg',
  './cover-04-circle.pdf','./cover-04-circle.jpg',
  './ar-1-dad.pdf','./ar-1-dad.jpg',
  './ar-2-lughat.pdf','./ar-2-lughat.jpg',
  './ar-3-mushaf.pdf','./ar-3-mushaf.jpg',
  './ar-4-medallion.pdf','./ar-4-medallion.jpg',
  './sc-1-flask.pdf','./sc-1-flask.jpg',
  './prep-day-01-portrait.pdf','./prep-day-01-portrait.jpg',
  './prep-day-02-portrait.pdf','./prep-day-02-portrait.jpg',
  './prep-day-03-portrait.pdf','./prep-day-03-portrait.jpg',
  './prep-day-04-landscape.pdf','./prep-day-04-landscape.jpg',
  './prep-day-05-landscape.pdf','./prep-day-05-landscape.jpg',
  './prep-day-06-landscape.pdf','./prep-day-06-landscape.jpg',
  './prep/models/m-olive.jpg',
  './prep/models/m-sandy.jpg',
  './prep/models/c-peach.jpg',
  './prep/models/c-blue.jpg',
  './prep/models/c-rose.jpg',
  './prep/models/c-gold.jpg',
  './prep/models/c-lilac.jpg',
  './prep/ar-mubtada.jpg',
  './perf-week1.pdf',
  './perf-week1-assess.pdf',
  './perf-week1-assess-solved.pdf',
  './perf-w1-p1.jpg','./perf-w1-p2.jpg','./perf-w1-p3.jpg',
  './assess-w1-p1.jpg','./assess-w1-p2.jpg',
  './solved-w1-p1.jpg','./solved-w1-p2.jpg',
  './perf-w1-solved-p1.jpg','./perf-w1-solved-p2.jpg','./perf-w1-solved-p3.jpg',
  './prep-w1-p1.jpg','./prep-w1-p2.jpg','./prep-w1-p3.jpg','./prep-w1-p4.jpg','./prep-w1-p5.jpg',
  './prep-w1-l1.jpg','./prep-w1-l2.jpg','./prep-w1-l3.jpg','./prep-w1-l4.jpg','./prep-w1-l5.jpg',
  './print.html',
];

self.addEventListener('install', function (e) {
  /* كل ملف لوحده: لو أي ملف ناقص على السيرفر مايوقفش تنصيب النسخة الجديدة */
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) {
        return Promise.all(ASSETS.map(function (u) {
          return c.add(new Request(u, { cache: 'reload' })).catch(function () { return null; });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (k) {
          return k === CACHE ? null : caches.delete(k);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  /* ملفات الكتب الكبيرة: من الشبكة مباشرة، من غير كاش */
  if (url.pathname.indexOf('/books/') !== -1) return;

  e.respondWith((async function () {
    var cache = await caches.open(CACHE);
    var hit = await cache.match(req, { ignoreSearch: true });

    /* الشبكة الأول: أي تعديل جديد يظهر على طول.
       لو النت بطيء أكتر من ٢.٥ ثانية نعرض المحفوظ، والتحديث يكمل في الخلفية. */
    var isDoc = (req.mode === 'navigate') || (req.destination === 'document') || /\.html$/.test(url.pathname);
    var net = fetch(req, isDoc ? {cache:'no-store'} : undefined).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        cache.put(req, res.clone());
      }
      return res;
    }).catch(function () { return null; });

    /* صفحات HTML: من الشبكة دايماً لو النت شغال، والكاش للطوارئ بس —
       عشان أي تعديل في صفحة يظهر على طول من غير ما يعلق على نسخة قديمة. */
    if (hit && isDoc) {
      var freshDoc = await net;
      return freshDoc || hit;
    }
    if (hit) {
      var fresh = await Promise.race([net, new Promise(function (r) { setTimeout(function () { r(null); }, 2500); })]);
      return fresh || hit;
    }

    var fresh2 = await net;
    if (fresh2) return fresh2;

    var fallback = await cache.match('./index.html', { ignoreSearch: true });
    if (fallback) return fallback;

    return new Response('أوفلاين — افتح التطبيق مرة واحدة بالنت الأول.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  })());
});
