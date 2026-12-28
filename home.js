/* Trang chủ (Khách) — MathViz THPT */
(function () {
  "use strict";

  function topicCard(t, lessonCount) {
    return '<article class="topic-card" style="--topic-color:' + MV.esc(t.color) + '">' +
      '<div class="topic-top">' +
        '<span class="topic-icon">' + MV.icon(t.icon || "layers") + "</span>" +
        '<div><h3>' + MV.esc(t.name) + "</h3><span class=\"xs muted\">Khối " + MV.esc(t.grade) + "</span></div>" +
      "</div>" +
      '<p class="clamp-3">' + MV.esc(t.description) + "</p>" +
      '<div class="topic-foot"><span class="badge plain">' + (lessonCount || 0) + " bài</span>" +
        '<a class="btn btn-ghost btn-sm" href="pages/topics.html?topic=' + t.id + '">Xem</a></div>' +
    "</article>";
  }

  function examCard(e, qCount) {
    var typeLabel = e.type === "mock" ? "Thi thử" : "Luyện chuyên đề";
    return '<article class="card">' +
      '<div class="row between"><span class="badge ' + (e.type === "mock" ? "warn" : "info") + '">' + typeLabel + "</span>" +
        '<span class="chip">' + MV.fmt.clock((e.durationMinute || 0) * 60) + "</span></div>" +
      '<h3 style="font-size:1rem;margin:10px 0 6px">' + MV.esc(e.title) + "</h3>" +
      '<p class="small muted mb-2">' + MV.esc(e.note || "") + "</p>" +
      '<div class="row between"><span class="xs muted">' + qCount + " câu hỏi</span>" +
        '<a class="btn btn-ghost btn-sm" href="pages/sample-library.html?exam=' + e.id + '">Xem cấu trúc</a></div>' +
    "</article>";
  }

  function initHero() {
    var canvas = document.getElementById("hero-canvas");
    if (!canvas || !window.MVCharts) return;
    var params = { a: 1, b: -3, c: 0, d: 2 };
    var dir = 1;

    function draw() {
      MVCharts.plot(canvas, { kind: "cubic", params: params, showExtrema: true, xMin: -3, xMax: 4, yMin: -6, yMax: 8 });
    }
    draw();
    redrawHero = draw;   /* đổi sáng/tối thì vẽ lại để canvas đổi màu theo token mới */

    /* Nhịp "thở" nhẹ: hệ số b đổi chậm để thấy cực trị dịch chuyển */
    var t = 0;
    var timer = setInterval(function () {
      if (document.hidden) return;
      t += 0.04;
      params.b = -3 + Math.sin(t) * 1.4;
      params.c = Math.cos(t * 0.8) * 1.6;
      draw();
    }, 90);

    window.addEventListener("resize", MV.debounce(draw, 220));
    document.addEventListener("visibilitychange", function () { if (!document.hidden) draw(); });
    window.addEventListener("beforeunload", function () { clearInterval(timer); });
  }

  function bindTheme() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var light = document.documentElement.getAttribute("data-theme") === "light";
    btn.innerHTML = MV.icon(light ? "moon" : "sun");
    btn.addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      var next = cur === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      API.savePrefs({ theme: next });
      btn.innerHTML = MV.icon(next === "light" ? "moon" : "sun");
      initHeroRedraw();
    });
  }
  var redrawHero = function () {};
  function initHeroRedraw() { redrawHero(); }

  function bindNav() {
    var menu = document.getElementById("nav-menu");
    var links = document.getElementById("nav-links");
    if (!menu || !links) return;
    var mq = window.matchMedia("(max-width: 900px)");
    function sync() { menu.style.display = mq.matches ? "grid" : "none"; if (!mq.matches) links.classList.remove("is-open"); }
    sync();
    mq.addEventListener ? mq.addEventListener("change", sync) : window.addEventListener("resize", sync);
    menu.addEventListener("click", function () { links.classList.toggle("is-open"); });
  }

  window.addEventListener("mv:ready", function (e) {
    var session = e.detail.session;
    var cta = document.getElementById("nav-cta");
    if (session && cta) {
      var first = cta.querySelector(".btn-ghost"), second = cta.querySelector(".btn-primary");
      if (first) { first.textContent = "Hồ sơ"; first.href = "pages/profile.html"; }
      if (second) { second.textContent = "Vào học"; second.href = "pages/lesson-view.html"; }
    }

    initHero();
    bindTheme();
    bindNav();

    API.snapshot(["topics", "lessons", "exams", "questions"]).then(function (db) {
      var topics = db.topics.filter(function (t) { return t.status === "active"; }).slice(0, 6);
      var host = document.getElementById("home-topics");
      if (host) host.innerHTML = '<div class="grid grid-auto">' + topics.map(function (t) {
        var count = db.lessons.filter(function (l) { return l.topicId === t.id && l.status === "published"; }).length;
        return topicCard(t, count);
      }).join("") + "</div>";

      var exams = db.exams.filter(function (x) { return x.status === "published"; }).slice(0, 3);
      var examHost = document.getElementById("home-exams");
      if (examHost) {
        examHost.innerHTML = exams.map(function (x) {
          var count = (x.questionIds || []).filter(function (id) {
            return db.questions.some(function (q) { return q.id === id; });
          }).length;
          return examCard(x, count);
        }).join("");
      }

      var meta = document.getElementById("hero-meta");
      if (meta) {
        meta.innerHTML =
          "<div><strong>" + db.topics.length + "</strong><span>chuyên đề</span></div>" +
          "<div><strong>" + db.lessons.filter(function (l) { return l.status === "published"; }).length + "</strong><span>bài giảng</span></div>" +
          "<div><strong>" + db.questions.length + "</strong><span>câu hỏi</span></div>" +
          "<div><strong>4</strong><span>vai trò</span></div>";
      }
    }).catch(function () {
      MV.toast("Không tải được dữ liệu — thử tải lại trang", "err");
    });
  });
})();
