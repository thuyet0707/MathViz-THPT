/* Bài giảng tương tác — đồ thị kéo tham số + bảng biến thiên + khối 3D */
(function () {
  "use strict";

  var db = { topics: [], lessons: [], questions: [] };
  var currentLesson = null;
  var learnedKey = "mv_learned_" + ((API.session() || {}).userId || "guest");
  var learned = [];
  try { learned = JSON.parse(localStorage.getItem(learnedKey) || "[]"); } catch (e) { learned = []; }

  var graphState = { kind: "cubic", params: { a: 1, b: -3, c: 0, d: 2 }, extrema: true, asym: false };
  var solidRotator = null;
  var solidKind = "pyramid";

  function saveLearned() { localStorage.setItem(learnedKey, JSON.stringify(learned)); }

  /* Dựng nội dung bài giảng từ mảng block:
     h | p | f | ul | ol | note | warn | table */
  function renderBlocks(blocks) {
    if (!blocks || !blocks.length) return "";
    return blocks.map(function (b) {
      if (!b || !b.t) return "";
      switch (b.t) {
        case "h":
          return '<h4 class="blk-h">' + MV.esc(b.x) + "</h4>";
        case "p":
          return '<p class="blk-p">' + MV.esc(b.x) + "</p>";
        case "f":
          return '<div class="blk-f">' + MV.esc(b.x) + "</div>";
        case "ul":
          return '<ul class="blk-ul">' + (b.x || []).map(function (it) { return "<li>" + MV.esc(it) + "</li>"; }).join("") + "</ul>";
        case "ol":
          return '<ol class="blk-ol">' + (b.x || []).map(function (it) { return "<li>" + MV.esc(it) + "</li>"; }).join("") + "</ol>";
        case "note":
          return '<div class="callout info blk-note">' + MV.icon("info") + " " + MV.esc(b.x) + "</div>";
        case "warn":
          return '<div class="callout warn blk-note">' + MV.icon("alert") + " " + MV.esc(b.x) + "</div>";
        case "table":
          return '<div class="table-wrap blk-table"><table class="table"><thead><tr>' +
            (b.head || []).map(function (h) { return "<th>" + MV.esc(h) + "</th>"; }).join("") +
            "</tr></thead><tbody>" +
            (b.rows || []).map(function (r) {
              return "<tr>" + r.map(function (c) { return "<td>" + MV.esc(c) + "</td>"; }).join("") + "</tr>";
            }).join("") +
            "</tbody></table></div>";
        default:
          return "";
      }
    }).join("");
  }

  function lessonsOf(topicId) {
    return db.lessons.filter(function (l) { return l.topicId === Number(topicId); });
  }

  function renderTopicSelect(activeTopic) {
    var sel = document.getElementById("topic-select");
    sel.innerHTML = db.topics.map(function (t) {
      return '<option value="' + t.id + '"' + (t.id === Number(activeTopic) ? " selected" : "") + ">" + MV.esc(t.name) + "</option>";
    }).join("");
  }

  function renderList(topicId) {
    var rows = lessonsOf(topicId);
    var host = document.getElementById("lesson-list");
    document.getElementById("lesson-count").textContent = rows.filter(function (r) { return r.status === "published"; }).length + " bài";
    if (!rows.length) {
      host.innerHTML = MV.state({ title: "Chuyên đề chưa có bài giảng", text: "Giáo viên có thể thêm bài trong mục Soạn bài giảng." });
      return;
    }
    host.innerHTML = rows.map(function (l, i) {
      var active = currentLesson && currentLesson.id === l.id ? " is-active" : "";
      var done = learned.indexOf(l.id) >= 0;
      return '<button class="lesson-item' + active + '" data-lesson="' + l.id + '" style="width:100%;background:none;border:1px solid transparent;text-align:left">' +
        '<span class="idx">' + (done ? "✓" : String(i + 1).padStart(2, "0")) + "</span>" +
        "<span style=\"min-width:0\"><strong>" + MV.esc(l.title) + "</strong><span>" +
          MV.esc(l.summary).slice(0, 46) + (l.summary.length > 46 ? "…" : "") + "</span></span>" +
        (l.status === "draft" ? '<span class="badge warn plain" style="margin-left:auto">Nháp</span>' : "") +
      "</button>";
    }).join("");

    host.querySelectorAll("[data-lesson]").forEach(function (b) {
      b.addEventListener("click", function () { selectLesson(Number(b.dataset.lesson)); });
    });

    var pub = rows.filter(function (r) { return r.status === "published"; });
    var doneCount = pub.filter(function (r) { return learned.indexOf(r.id) >= 0; }).length;
    var pct = pub.length ? Math.round(doneCount / pub.length * 100) : 0;
    var bar = document.querySelector("#topic-progress i");
    if (bar) bar.style.width = pct + "%";
    var txt = document.getElementById("topic-progress-text");
    if (txt) txt.textContent = pct + "%";
  }

  function selectLesson(id, silent) {
    var l = db.lessons.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    currentLesson = l;
    renderList(l.topicId);

    document.getElementById("lesson-title").textContent = l.title;
    document.getElementById("lesson-summary").textContent = l.summary + " · " + l.durationMin + " phút · " +
      (l.status === "published" ? "Đã phát hành" : "Bản nháp");
    document.getElementById("practice-btn").href = "quiz-taking.html?topic=" + l.topicId + "&lesson=" + l.id;

    var c = l.content || {};
    var theoryHtml = renderBlocks(c.blocks);
    document.getElementById("lesson-theory").innerHTML = theoryHtml ||
      (c.theory || []).map(function (p) { return "<p>" + MV.esc(p) + "</p>"; }).join("") ||
      '<p class="muted">Chưa có nội dung lý thuyết.</p>';

    document.getElementById("lesson-note").innerHTML = '<strong>Ghi nhớ nhanh:</strong> ' +
      MV.esc((c.tips || ["Đọc kỹ điều kiện xác định trước khi biến đổi."])[0]);

    var exampleHtml = renderBlocks(c.exampleBlocks);
    document.getElementById("lesson-examples").innerHTML = exampleHtml ||
      (c.examples || []).map(function (p) { return "<p>" + MV.esc(p) + "</p>"; }).join("") ||
      '<p class="muted">Chưa có ví dụ.</p>';

    document.getElementById("lesson-tips").innerHTML = (c.tips || []).map(function (t) {
      return '<div class="callout warn mb-1">' + MV.icon("alert") + " " + MV.esc(t) + "</div>";
    }).join("") || '<p class="muted">Chưa có mẹo giải.</p>';

    var related = db.questions.filter(function (q) { return q.lessonId === l.id; }).slice(0, 4);
    document.getElementById("related-questions").innerHTML = related.length
      ? related.map(function (q) {
          return '<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)">' +
            '<span class="small clamp-2" style="flex:1">' + MV.esc(q.text) + "</span>" +
            '<span class="tag-diff ' + q.difficulty + '">' + MV.diffLabel(q.difficulty) + "</span></div>";
        }).join("")
      : '<p class="small muted">Bài này chưa có câu hỏi riêng — dùng đề luyện theo chuyên đề.</p>';

    graphState.kind = (l.graph && l.graph.type) || "cubic";
    graphState.params = Object.assign({ a: 1, b: -3, c: 0, d: 2 }, (l.graph && l.graph.params) || {});
    document.getElementById("fn-kind").value = ["cubic", "quadratic", "rational", "exp", "log", "area"].indexOf(graphState.kind) >= 0 ? graphState.kind : "cubic";
    syncSliders();
    drawGraph();
    drawExampleGraph();

    if (!silent) {
      var tab = document.querySelector('[data-tab="theory"]');
      switchTab("theory");
    }
  }

  /* ---------------------- Đồ thị ---------------------- */
  function exprText() {
    var p = graphState.params;
    function n(v) { return Number(v).toFixed(1).replace(".", ","); }
    switch (graphState.kind) {
      case "quadratic": return "y = " + n(p.a) + "x² + " + n(p.b) + "x + " + n(p.c);
      case "rational": return "y = (" + n(p.a) + "x + " + n(p.b) + ") / (" + n(p.c) + "x + " + n(p.d) + ")";
      case "exp": return "y = " + n(p.a) + "·" + n(Math.abs(p.b) > 1 ? Math.abs(p.b) : 2) + "^x + " + n(p.d);
      case "log": return "y = " + n(p.a) + "·log" + n(Math.abs(p.b) > 1 ? Math.abs(p.b) : 2) + "(x) + " + n(p.d);
      case "area": return "y = " + n(p.a) + "x² — diện tích gạch chéo từ 0 tới x";
      default: return "y = " + n(p.a) + "x³ + " + n(p.b) + "x² + " + n(p.c) + "x + " + n(p.d);
    }
  }

  function syncSliders() {
    ["a", "b", "c", "d"].forEach(function (k) {
      var input = document.getElementById("p" + k);
      var out = document.getElementById("p" + k + "-v");
      if (!input) return;
      input.value = graphState.params[k];
      out.textContent = Number(graphState.params[k]).toFixed(1).replace(".", ",");
    });
    document.getElementById("fn-expr").textContent = exprText();
  }

  function variation() {
    var p = graphState.params, kind = graphState.kind;
    var host = document.getElementById("variation-table");
    var comment = document.getElementById("graph-comment");

    if (kind === "cubic") {
      var A = 3 * p.a, B = 2 * p.b, C = p.c;
      var disc = B * B - 4 * A * C;
      var roots = [];
      if (Math.abs(A) > 1e-9 && disc > 1e-9) {
        roots = [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)].sort(function (x, y) { return x - y; });
      }
      document.getElementById("extrema-count").textContent = roots.length;
      document.getElementById("inflection").textContent = "x = " + (Math.abs(A) > 1e-9 ? (-B / (3 * A)).toFixed(2).replace(".", ",") : "—");

      if (!roots.length) {
        host.innerHTML = '<table class="var-table"><tr><th>x</th><td>−∞</td><td colspan="2">+∞</td></tr>' +
          "<tr><th>y′</th><td colspan=\"3\" class=\"arrow\">" + (p.a > 0 ? "cùng dấu dương" : "cùng dấu âm") + "</td></tr>" +
          "<tr><th>y</th><td colspan=\"3\">" + (p.a > 0 ? "luôn tăng ↗" : "luôn giảm ↘") + "</td></tr></table>";
      } else {
        host.innerHTML = '<table class="var-table">' +
          "<tr><th>x</th><td>−∞</td><td>" + roots[0].toFixed(2).replace(".", ",") + "</td><td>" + roots[1].toFixed(2).replace(".", ",") + "</td><td>+∞</td></tr>" +
          '<tr><th>y′</th><td>' + (p.a > 0 ? "+" : "−") + "</td><td>0</td><td>" + (p.a > 0 ? "−" : "+") + "</td><td>" + (p.a > 0 ? "+" : "−") + "</td></tr>" +
          '<tr><th>y</th><td>' + (p.a > 0 ? "−∞" : "+∞") + '</td><td class="arrow">' + (p.a > 0 ? "CĐ" : "CT") + '</td><td class="arrow">' + (p.a > 0 ? "CT" : "CĐ") + '</td><td>' + (p.a > 0 ? "+∞" : "−∞") + "</td></tr>" +
          "</table>";
      }
      comment.innerHTML = MV.icon("info") + " " + (p.a > 0
        ? "a &gt; 0 nên nhánh phải đi lên (+∞), nhánh trái đi xuống (−∞)."
        : p.a < 0 ? "a &lt; 0 nên nhánh phải đi xuống (−∞), nhánh trái đi lên (+∞)."
        : "a = 0: đồ thị thoái hoá thành parabol, không còn là hàm bậc ba.") +
        (roots.length ? " Có " + roots.length + " cực trị vì Δ′ = " + disc.toFixed(1).replace(".", ",") + " &gt; 0." : " Δ′ ≤ 0 nên hàm đơn điệu trên ℝ.");
      return;
    }

    if (kind === "rational") {
      var cd = p.c || 1;
      var tc = -p.d / cd, tn = p.a / cd;
      document.getElementById("extrema-count").textContent = "0";
      document.getElementById("inflection").textContent = "tâm I(" + tc.toFixed(1).replace(".", ",") + "; " + tn.toFixed(1).replace(".", ",") + ")";
      host.innerHTML = '<table class="var-table"><tr><th>x</th><td>−∞</td><td>' + tc.toFixed(2).replace(".", ",") + "</td><td>+∞</td></tr>" +
        '<tr><th>y′</th><td colspan="3">' + ((p.a * p.d - p.b * p.c) > 0 ? "dương" : "âm") + "</td></tr>" +
        '<tr><th>y</th><td>' + tn.toFixed(2).replace(".", ",") + '</td><td class="arrow">||</td><td>' + tn.toFixed(2).replace(".", ",") + "</td></tr></table>";
      comment.innerHTML = MV.icon("info") + " Tiệm cận đứng x = " + tc.toFixed(1).replace(".", ",") +
        ", tiệm cận ngang y = " + tn.toFixed(1).replace(".", ",") + ". Hàm " +
        ((p.a * p.d - p.b * p.c) > 0 ? "đồng biến" : "nghịch biến") + " trên từng khoảng xác định.";
      return;
    }

    document.getElementById("extrema-count").textContent = (kind === "quadratic" || kind === "area") ? "1" : "—";
    document.getElementById("inflection").textContent = "—";
    host.innerHTML = '<table class="var-table"><tr><th>x</th><td>−∞</td><td>+∞</td></tr><tr><th>y</th><td colspan="2">' +
      (kind === "exp" ? "tăng nhanh ↗" : kind === "log" ? "tăng chậm ↗ (x &gt; 0)" : kind === "area" ? "parabol y = ax²" : "parabol") + "</td></tr></table>";
    comment.innerHTML = MV.icon("info") + " " + (kind === "exp"
      ? "Hàm mũ luôn dương và tăng rất nhanh — chú ý đổi cơ số khi giải phương trình."
      : kind === "log" ? "Chỉ xác định khi x &gt; 0; đồ thị nhận trục Oy làm tiệm cận đứng."
      : kind === "area" ? "Vùng gạch chéo là phần diện tích dưới parabol y = ax² — kéo a để thấy diện tích co giãn theo hệ số."
      : "Parabol: đỉnh tại x = −b/(2a).");
  }

  function drawGraph() {
    var canvas = document.getElementById("main-canvas");
    if (!canvas) return;
    MVCharts.plot(canvas, {
      kind: graphState.kind, params: graphState.params,
      showExtrema: graphState.extrema, showAsymptote: graphState.asym,
      xMin: -6, xMax: 6
    });
    variation();
    document.getElementById("fn-expr").textContent = exprText();
  }

  function drawExampleGraph() {
    var c = document.getElementById("example-canvas");
    if (!c || !currentLesson) return;
    var g = currentLesson.graph || {};
    MVCharts.plot(c, { kind: g.type || "cubic", params: g.params || { a: 1, b: -3, c: 0, d: 2 }, showExtrema: true, xMin: -4, xMax: 5 });
  }

  /* ---------------------- Khối 3D ---------------------- */
  var SOLID_INFO = {
    pyramid: {
      notes: ["Đáy là hình vuông cạnh a, đỉnh nằm trên đường thẳng vuông góc với tâm đáy.", "Đường cao hạ từ đỉnh xuống tâm đáy (nét đứt vàng).", "Cạnh bên KHÔNG phải đường cao — đây là bẫy hay gặp nhất."],
      formula: "V = ⅓ · a² · h   |   h² = cạnh bên² − (a√2/2)²"
    },
    cube: {
      notes: ["Sáu mặt vuông bằng nhau, 12 cạnh bằng nhau.", "Đường chéo khối d = a√3.", "Thể tích chỉ phụ thuộc một cạnh: V = a³."],
      formula: "V = a³   |   Sxq = 4a²   |   d = a√3"
    },
    tetra: {
      notes: ["Bốn mặt là tam giác đều cạnh a.", "Chiều cao h = a√6/3.", "Thể tích V = a³√2/12."],
      formula: "V = a³√2 / 12   |   h = a√6 / 3"
    },
    cone: {
      notes: ["Đường sinh l nối đỉnh với một điểm trên đường tròn đáy.", "l² = r² + h² — không được nhầm l với h.", "Thiết diện qua trục là tam giác cân."],
      formula: "Sxq = πrl   |   V = ⅓πr²h"
    },
    cylinder: {
      notes: ["Hai đáy là hai đường tròn bằng nhau.", "Thiết diện qua trục là hình chữ nhật 2r × h.", "Diện tích toàn phần = 2πr² + 2πrh."],
      formula: "Sxq = 2πrh   |   V = πr²h"
    },
    sphere: {
      notes: ["Mọi điểm trên mặt cầu cách tâm một khoảng R.", "Thiết diện qua tâm là đường tròn lớn bán kính R.", "Diện tích mặt cầu = 4πR², thể tích = 4/3πR³."],
      formula: "S = 4πR²   |   V = 4/3πR³"
    }
  };

  function renderSolid(kind) {
    solidKind = kind;
    var canvas = document.getElementById("solid-canvas");
    if (solidRotator) { solidRotator.stop(); solidRotator = null; }
    var info = SOLID_INFO[kind] || SOLID_INFO.pyramid;
    document.getElementById("solid-notes").innerHTML = info.notes.map(function (n) { return "<li>" + MV.esc(n) + "</li>"; }).join("");
    document.getElementById("solid-formula").textContent = info.formula;

    var auto = document.getElementById("auto-rotate").checked;
    if (auto && window.MVGeo) {
      solidRotator = MVGeo.animate(canvas, { solid: kind, angle: 0.6, tilt: 0.42, speed: 0.012, labels: kind === "cube" ? ["A","B","C","D","A′","B′","C′","D′"] : null });
    } else if (window.MVGeo) {
      MVGeo.interactive(canvas, { solid: kind, angle: 0.6, tilt: 0.42, labels: kind === "cube" ? ["A","B","C","D","A′","B′","C′","D′"] : null });
    }
  }

  /* ---------------------- Tab ---------------------- */
  function switchTab(name) {
    MV.$$("#lesson-tabs .tab").forEach(function (t) { t.classList.toggle("is-active", t.dataset.tab === name); });
    MV.$$("[data-panel]").forEach(function (p) { p.classList.toggle("hide", p.dataset.panel !== name); });
    if (name === "graph") { drawGraph(); }
    if (name === "solid") { renderSolid(solidKind); }
    if (name === "example") { drawExampleGraph(); }
  }

  /* ---------------------- Khởi động ---------------------- */
  window.addEventListener("mv:ready", function () {
    var hostList = document.getElementById("lesson-list");
    hostList.innerHTML = MV.skeletonRows(6);

    API.snapshot(["topics", "lessons", "questions"]).then(function (data) {
      db = data;
      var topicParam = MV.query("topic");
      var lessonParam = MV.query("lesson");
      var activeTopic = topicParam ? Number(topicParam) : (db.lessons[0] ? db.lessons[0].topicId : db.topics[0].id);

      renderTopicSelect(activeTopic);
      var first = lessonParam ? db.lessons.filter(function (l) { return l.id === Number(lessonParam); })[0] : null;
      if (!first) first = lessonsOf(activeTopic).filter(function (l) { return l.status === "published"; })[0] || lessonsOf(activeTopic)[0];
      if (first) { activeTopic = first.topicId; renderTopicSelect(activeTopic); }
      if (first) selectLesson(first.id, true); else renderList(activeTopic);
    }).catch(function () {
      hostList.innerHTML = MV.state({ kind: "error", title: "Không tải được bài giảng", text: "Thử tải lại trang." });
    });

    document.getElementById("topic-select").addEventListener("change", function (ev) {
      renderTopicSelect(ev.target.value);
      var first = lessonsOf(ev.target.value)[0];
      if (first) selectLesson(first.id, true); else renderList(ev.target.value);
    });

    document.getElementById("lesson-tabs").addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-tab]");
      if (t) switchTab(t.dataset.tab);
    });

    /* Đồ thị */
    ["a", "b", "c", "d"].forEach(function (k) {
      document.getElementById("p" + k).addEventListener("input", function (ev) {
        graphState.params[k] = Number(ev.target.value);
        document.getElementById("p" + k + "-v").textContent = Number(ev.target.value).toFixed(1).replace(".", ",");
        drawGraph();
      });
    });
    document.getElementById("fn-kind").addEventListener("change", function (ev) {
      graphState.kind = ev.target.value;
      drawGraph();
    });
    document.getElementById("show-extrema").addEventListener("change", function (ev) {
      graphState.extrema = ev.target.checked; drawGraph();
    });
    document.getElementById("show-asym").addEventListener("change", function (ev) {
      graphState.asym = ev.target.checked; drawGraph();
    });
    document.getElementById("reset-graph").addEventListener("click", function () {
      graphState.params = { a: 1, b: -3, c: 0, d: 2 };
      syncSliders(); drawGraph();
      MV.toast("Đã đưa tham số về mặc định", "info", 1500);
    });

    /* 3D */
    document.getElementById("solid-kind").addEventListener("change", function (ev) { renderSolid(ev.target.value); });
    document.getElementById("auto-rotate").addEventListener("change", function () { renderSolid(solidKind); });
    document.getElementById("solid-reset").addEventListener("click", function () { renderSolid(solidKind); MV.toast("Đã đặt lại góc xoay", "info", 1400); });

    /* Đánh dấu đã học */
    document.getElementById("mark-learned").addEventListener("click", function () {
      if (!currentLesson) return;
      var i = learned.indexOf(currentLesson.id);
      if (i >= 0) { learned.splice(i, 1); MV.toast("Đã bỏ đánh dấu bài này", "info"); }
      else { learned.push(currentLesson.id); MV.toast("Đã đánh dấu hoàn thành bài học", "ok"); }
      saveLearned();
      renderList(currentLesson.topicId);
    });

    window.addEventListener("resize", MV.debounce(function () {
      drawGraph(); drawExampleGraph();
    }, 260));
  });
})();
