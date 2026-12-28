/* ==========================================================================
   MathViz THPT — Service Worker
   Mục tiêu: mở lại trang khi không có mạng (chơi/làm bài offline sau lần tải đầu)
   - HTML + db.json: ưu tiên mạng (network-first), rớt mạng thì dùng bản lưu.
   - CSS / JS / ảnh / font cùng nguồn: ưu tiên bản lưu (cache-first), nền tự làm mới.
   Đổi CACHE để ép trình duyệt lấy bản mới sau khi cập nhật nội dung.
   ========================================================================== */
var CACHE = "mathviz-v1.2.1-20261228e";
var SCOPE = new URL("./", self.location).href;

var ASSETS = [
  "index.html",
  "manifest.webmanifest",
  "db.json",
  "assets/data/db.fallback.json",
  "assets/icons/favicon.svg",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/apple-touch-icon.png",
  "css/style.css",
  "css/responsive.css",
  "js/api.js",
  "js/main.js",
  "js/modules/charts.js",
  "js/modules/geometry.js",
  "js/modules/quiz.js",
  "js/pages/account.js",
  "js/pages/admin-dashboard.js",
  "js/pages/admin-topics.js",
  "js/pages/admin-users.js",
  "js/pages/auth.js",
  "js/pages/class-stats.js",
  "js/pages/exam-manager.js",
  "js/pages/formula-sheet.js",
  "js/pages/home.js",
  "js/pages/lesson-editor.js",
  "js/pages/lesson.js",
  "js/pages/mock-exam.js",
  "js/pages/my-progress.js",
  "js/pages/question-bank.js",
  "js/pages/quiz-taking.js",
  "js/pages/sample-library.js",
  "js/pages/topics.js",
  "pages/403.html",
  "pages/404.html",
  "pages/admin-dashboard.html",
  "pages/admin-topics.html",
  "pages/admin-users.html",
  "pages/class-stats.html",
  "pages/exam-manager.html",
  "pages/forgot-password.html",
  "pages/formula-sheet.html",
  "pages/lesson-editor.html",
  "pages/lesson-view.html",
  "pages/login.html",
  "pages/mock-exam.html",
  "pages/my-progress.html",
  "pages/notifications.html",
  "pages/profile.html",
  "pages/question-bank.html",
  "pages/quiz-taking.html",
  "pages/register.html",
  "pages/sample-library.html",
  "pages/settings.html",
  "pages/topics.html"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* addAll cả bộ: sai một tệp là lỗi cả mẻ -> dùng từng request để chịu lỗi lẻ */
      return Promise.all(ASSETS.map(function (rel) {
        return cache.add(SCOPE + rel).catch(function () { /* tệp lẻ lỗi thì bỏ qua */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k !== CACHE ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isHtml(request) {
  return request.mode === "navigate" ||
    (request.headers.get("accept") || "").indexOf("text/html") >= 0;
}

function putCache(request, response) {
  if (!response || response.status !== 200 || response.type === "opaque") return response;
  var copy = response.clone();
  caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
  return response;
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   /* font Google, ảnh ngoài: để trình duyệt tự lo */
  if (url.pathname.indexOf(new URL(SCOPE).pathname) !== 0) return;

  var isData = /\/db(\.fallback)?\.json$/.test(url.pathname);

  if (isHtml(req) || isData) {
    /* network-first: nội dung luôn mới khi có mạng */
    event.respondWith(
      fetch(req).then(function (res) { return putCache(req, res); }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          if (isHtml(req)) return caches.match(SCOPE + "index.html").then(function (i) {
            return i || new Response("<h1>MathViz THPT</h1><p>Bạn đang offline và trang này chưa được lưu.</p>", { headers: { "Content-Type": "text/html; charset=utf-8" } });
          });
          return new Response("{}", { headers: { "Content-Type": "application/json" } });
        });
      })
    );
    return;
  }

  /* cache-first cho tài nguyên tĩnh (bỏ qua ?v=... khi khớp bản đã lưu) */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) {
        /* làm mới nền, không chặn hiển thị */
        fetch(req).then(function (res) { putCache(req, res); }).catch(function () {});
        return hit;
      }
      return fetch(req).then(function (res) { return putCache(req, res); }).catch(function () {
        return new Response("", { status: 504, statusText: "Offline" });
      });
    })
  );
});
