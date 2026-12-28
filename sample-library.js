/* Thư viện đề mẫu — Khách xem trước, học sinh vào làm */
(function () {
  "use strict";

  var db = { exams: [], questions: [], topics: [] };
  var filters = { type: "all", topic: "all" };

  function diffStats(exam) {
    var qs = (exam.questionIds || []).map(function (id) {
      return db.questions.filter(function (q) { return q.id === id; })[0];
    }).filter(Boolean);
    var s = { easy: 0, medium: 0, hard: 0 };
    qs.forEach(function (q) { s[q.difficulty] = (s[q.difficulty] || 0) + 1; });
    return { list: qs, stats: s };
  }

  function card(e) {
    var d = diffStats(e);
    var total = d.list.length || 1;
    var topic = db.topics.filter(function (t) { return t.id === e.topicId; })[0];
    return '<article class="card">' +
      '<div class="row between mb-1">' +
        '<span class="badge ' + (e.type === "mock" ? "warn" : "info") + '">' + (e.type === "mock" ? "Thi thử" : "Luyện chuyên đề") + "</span>" +
        '<span class="chip">' + MV.fmt.clock((e.durationMinute || 0) * 60) + "</span>" +
      "</div>" +
      '<h3 style="font-size:1rem;margin:6px 0">' + MV.esc(e.title) + "</h3>" +
      '<p class="small muted clamp-2">' + MV.esc(e.note || "Đề minh hoạ công khai.") + "</p>" +
      '<div class="row tight mb-2">' +
        '<span class="badge plain">' + d.list.length + " câu</span>" +
        (topic ? '<span class="badge plain">' + MV.esc(topic.name) + "</span>" : '<span class="badge plain">Tổng hợp</span>') +
      "</div>" +
      '<div class="bar-list">' +
        '<div class="bar-item"><span>Cơ bản</span><span class="bar"><i style="width:' + Math.round(d.stats.easy / total * 100) + '%"></i></span><span class="val">' + d.stats.easy + "</span></div>" +
        '<div class="bar-item"><span>Trung bình</span><span class="bar"><i style="width:' + Math.round(d.stats.medium / total * 100) + '%;background:var(--warn)"></i></span><span class="val">' + d.stats.medium + "</span></div>" +
        '<div class="bar-item"><span>Nâng cao</span><span class="bar"><i style="width:' + Math.round(d.stats.hard / total * 100) + '%;background:var(--danger)"></i></span><span class="val">' + d.stats.hard + "</span></div>" +
      "</div>" +
      '<div class="row between mt-2">' +
        '<button class="btn btn-ghost btn-sm" data-preview="' + e.id + '">Xem cấu trúc</button>' +
        '<a class="btn btn-primary btn-sm" href="login.html?next=mock-exam.html%3Fexam%3D' + e.id + '">Làm bài</a>' +
      "</div>" +
    "</article>";
  }

  function render() {
    var host = document.getElementById("library-host");
    if (!host) return;
    var rows = db.exams.filter(function (e) { return e.status === "published"; });
    if (filters.type !== "all") rows = rows.filter(function (e) { return e.type === filters.type; });
    if (filters.topic !== "all") rows = rows.filter(function (e) { return String(e.topicId) === filters.topic; });

    var cnt = document.getElementById("library-count");
    if (cnt) cnt.textContent = rows.length + " đề công khai";

    if (!rows.length) {
      host.innerHTML = MV.state({ title: "Chưa có đề trong bộ lọc này", text: "Chọn loại đề khác hoặc xem tất cả." });
      return;
    }
    host.innerHTML = '<div class="grid grid-auto">' + rows.map(card).join("") + "</div>";

    host.querySelectorAll("[data-preview]").forEach(function (b) {
      b.addEventListener("click", function () { preview(Number(b.dataset.preview)); });
    });
  }

  function preview(id) {
    var e = db.exams.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var d = diffStats(e);
    var body =
      '<div class="row tight mb-2">' +
        '<span class="badge ' + (e.type === "mock" ? "warn" : "info") + '">' + (e.type === "mock" ? "Thi thử" : "Luyện chuyên đề") + "</span>" +
        '<span class="chip">' + (e.durationMinute || 0) + " phút</span>" +
        '<span class="chip">' + d.list.length + " câu</span>" +
      "</div>" +
      "<p>" + MV.esc(e.note || "") + "</p>" +
      '<div class="divider"></div><h4 class="small">Danh sách câu hỏi (xem trước nội dung)</h4>' +
      '<div class="stack">' + d.list.map(function (q, i) {
        return '<div style="padding:9px 0;border-bottom:1px solid var(--line)">' +
          '<div class="row tight mb-1"><span class="mono xs muted">Câu ' + (i + 1) + "</span>" +
            '<span class="tag-diff ' + q.difficulty + '">' + MV.diffLabel(q.difficulty) + "</span>" +
            "<span class=\"chip\">" + MV.esc(q.dangBaiLabel || "Khác") + "</span></div>" +
          '<div class="small">' + MV.esc(q.text) + "</div>" +
        "</div>";
      }).join("") + "</div>" +
      '<div class="callout info mt-2">Khách xem được cấu trúc. Để làm bài có tính điểm và lưu kết quả, cần đăng nhập tài khoản học sinh.</div>';

    MV.modal({
      title: e.title, wide: true, body: body,
      footer: '<button class="btn btn-ghost" data-close>Đóng</button>' +
        '<a class="btn btn-primary" href="login.html?next=mock-exam.html%3Fexam%3D' + e.id + '">Đăng nhập để làm</a>'
    });
  }

  function bindSampleQuestion() {
    var q = db.questions.filter(function (x) { return x.difficulty === "medium"; })[0] || db.questions[0];
    if (!q) return;
    var qEl = document.getElementById("sample-question");
    var oEl = document.getElementById("sample-options");
    var exEl = document.getElementById("sample-explain");
    qEl.textContent = q.text;
    oEl.innerHTML = q.options.map(function (o, i) {
      return '<button class="option" data-i="' + i + '"><span class="key">' + "ABCD".charAt(i) + "</span><span>" + MV.esc(o) + "</span></button>";
    }).join("");
    oEl.querySelectorAll("[data-i]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.dataset.i);
        oEl.querySelectorAll(".option").forEach(function (x, xi) {
          x.classList.toggle("is-correct", xi === q.correctIndex);
          x.classList.toggle("is-wrong", xi === i && i !== q.correctIndex);
          x.disabled = true;
        });
        exEl.innerHTML = "<h4>" + (i === q.correctIndex ? MV.icon("check") + " Chính xác" : MV.icon("info") + " Lời giải") + "</h4>" +
          "<div>" + MV.esc(q.explanation) + "</div>" +
          (q.pitfall ? '<div class="pitfall">' + MV.icon("alert") + " Bẫy thường gặp: " + MV.esc(q.pitfall) + "</div>" : "");
        exEl.classList.add("is-open");
      });
    });
  }

  window.addEventListener("mv:ready", function () {
    var host = document.getElementById("library-host");
    host.innerHTML = MV.skeletonCards(3);

    API.snapshot(["exams", "questions", "topics"]).then(function (data) {
      db = data;
      var tf = document.getElementById("topic-filter");
      tf.innerHTML = '<option value="all">Mọi chuyên đề</option>' + db.topics.map(function (t) {
        return '<option value="' + t.id + '">' + MV.esc(t.name) + "</option>";
      }).join("");
      render();
      bindSampleQuestion();

      var canvas = document.getElementById("preview-canvas");
      if (canvas && window.MVCharts) {
        MVCharts.plot(canvas, { kind: "cubic", params: { a: 1, b: 0, c: -3, d: 1 }, showExtrema: true, xMin: -3, xMax: 3, yMin: -4, yMax: 5 });
        window.addEventListener("resize", MV.debounce(function () {
          MVCharts.plot(canvas, { kind: "cubic", params: { a: 1, b: 0, c: -3, d: 1 }, showExtrema: true, xMin: -3, xMax: 3, yMin: -4, yMax: 5 });
        }, 240));
      }

      var ex = MV.query("exam");
      if (ex) setTimeout(function () { preview(Number(ex)); }, 250);
    }).catch(function () {
      host.innerHTML = MV.state({ kind: "error", title: "Không tải được thư viện", text: "Thử tải lại trang." });
    });

    document.getElementById("type-filter").addEventListener("click", function (ev) {
      var chip = ev.target.closest("[data-type]");
      if (!chip) return;
      filters.type = chip.dataset.type;
      MV.$$("#type-filter .chip").forEach(function (c) { c.classList.toggle("is-active", c === chip); });
      render();
    });
    document.getElementById("topic-filter").addEventListener("change", function (ev) {
      filters.topic = ev.target.value;
      render();
    });
    document.getElementById("only-free").addEventListener("change", function () {
      render();
      MV.toast("Mọi đề trong thư viện đều xem trước miễn phí", "info", 1800);
    });
  });
})();
