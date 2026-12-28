/* ==========================================================================
   MathViz THPT — Module luyện tập / thi thử
   ========================================================================== */
(function () {
  "use strict";

  function IC(n) { return window.MV ? MV.icon(n) : ""; }
  function esc(s) { return window.MV ? MV.esc(s) : String(s || ""); }

  function create(cfg) {
    var questions = cfg.questions || [];
    var mode = cfg.mode || "practice";
    var answers = new Array(questions.length).fill(null);
    var revealed = new Array(questions.length).fill(false);
    var flags = new Array(questions.length).fill(false);
    var current = 0;
    var finished = false;
    var startedAt = Date.now();
    var timer = null;
    var remain = cfg.durationSec || null;

    var els = {
      card: cfg.cardEl,
      nav: cfg.navEl,
      timer: cfg.timerEl,
      progress: cfg.progressEl,
      counter: cfg.counterEl
    };

    var api = {
      answers: answers,
      get index() { return current; },
      get finished() { return finished; },

      render: function () {
        renderCard();
        renderNav();
        renderMeta();
      },

      goTo: function (i) {
        if (i < 0 || i >= questions.length) return;
        current = i;
        api.render();
      },
      next: function () { if (current < questions.length - 1) api.goTo(current + 1); },
      prev: function () { if (current > 0) api.goTo(current - 1); },

      choose: function (optIdx) {
        if (finished) return;
        if (mode === "practice" && revealed[current]) return;
        answers[current] = optIdx;
        if (mode === "practice") revealed[current] = true;
        api.render();
        if (mode === "practice") {
          var q = questions[current];
          var ok = optIdx === q.correctIndex;
          if (window.MV) {
            MV.toast(ok ? "Chính xác!" : "Chưa đúng — xem giải thích bên dưới", ok ? "ok" : "err", 1600);
            if (MV.beep) MV.beep(ok ? "ok" : "err");
          }
        }
      },

      toggleFlag: function () {
        flags[current] = !flags[current];
        api.render();
      },

      submit: function (opts2) {
        if (finished) return;
        var unanswered = answers.filter(function (a) { return a == null; }).length;
        if (!(opts2 && opts2.force) && unanswered > 0) {
          MV.confirm({
            title: "Còn " + unanswered + " câu chưa trả lời",
            message: "Bạn vẫn muốn nộp bài? Các câu bỏ trống sẽ tính là sai.",
            okText: "Nộp bài",
            danger: true
          }).then(function (yes) { if (yes) api.submit({ force: true }); });
          return;
        }
        finish();
      },

      destroy: function () {
        clearInterval(timer);
        document.removeEventListener("keydown", onKey);
      }
    };

    function renderMeta() {
      if (els.progress) {
        var answered = answers.filter(function (a) { return a != null; }).length;
        els.progress.innerHTML = '<div class="progress"><i style="width:' + Math.round(answered / questions.length * 100) + '%"></i></div>';
      }
      if (els.counter) els.counter.textContent = "Câu " + (current + 1) + "/" + questions.length;
    }

    function renderCard() {
      if (!els.card) return;
      var q = questions[current];
      if (!q) { els.card.innerHTML = MV.state({ title: "Chưa có câu hỏi", text: "Chọn chuyên đề khác để luyện tập." }); return; }
      var isRevealed = mode === "practice" && revealed[current];
      var chosen = answers[current];

      var optionsHTML = q.options.map(function (opt, idx) {
        var cls = "option";
        if (chosen === idx) cls += " is-selected";
        if (isRevealed) {
          if (idx === q.correctIndex) cls += " is-correct";
          else if (chosen === idx) cls += " is-wrong";
        }
        return '<button class="' + cls + '" data-opt="' + idx + '"' + (isRevealed ? " disabled" : "") + ">" +
          '<span class="key">' + "ABCD".charAt(idx) + "</span><span>" + esc(opt) + "</span></button>";
      }).join("");

      var diffCls = q.difficulty === "hard" ? "hard" : q.difficulty === "medium" ? "medium" : "easy";

      els.card.innerHTML =
        '<div class="q-meta">' +
          '<span class="badge plain">Câu ' + (current + 1) + "</span>" +
          '<span class="tag-diff ' + diffCls + '">' + esc(MV.diffLabel(q.difficulty)) + "</span>" +
          (q.dangBaiLabel ? '<span class="chip">' + esc(q.dangBaiLabel) + "</span>" : "") +
          '<button class="btn btn-quiet btn-sm" data-flag style="margin-left:auto">' + IC("flag") +
            (flags[current] ? " Bỏ đánh dấu" : " Đánh dấu xem lại") + "</button>" +
        "</div>" +
        '<div class="q-text">' + esc(q.text) + "</div>" +
        '<div class="options">' + optionsHTML + "</div>" +
        '<div class="explain ' + (isRevealed ? "is-open" : "") + '" data-explain>' +
          "<h4>" + IC("info") + (chosen === q.correctIndex ? " Chính xác" : " Lời giải") + "</h4>" +
          "<div>" + esc(q.explanation) + "</div>" +
          (q.pitfall ? '<div class="pitfall">' + IC("alert") + " Bẫy thường gặp: " + esc(q.pitfall) + "</div>" : "") +
        "</div>" +
        '<div class="row between mt-2">' +
          '<button class="btn btn-ghost btn-sm" data-prev' + (current === 0 ? " disabled" : "") + ">" + IC("arrowLeft") + " Câu trước</button>" +
          '<div class="row tight">' +
            (mode === "practice" ? '<button class="btn btn-primary btn-sm" data-next>' + "Câu tiếp " + IC("arrowRight") + "</button>" : "") +
            (mode === "exam" && current === questions.length - 1 ? '<button class="btn btn-primary btn-sm" data-submit>' + IC("send") + " Nộp bài</button>" : "") +
            (mode === "exam" && current < questions.length - 1 ? '<button class="btn btn-ghost btn-sm" data-next>' + "Câu tiếp " + IC("arrowRight") + "</button>" : "") +
          "</div>" +
        "</div>";

      els.card.querySelectorAll("[data-opt]").forEach(function (btn) {
        btn.addEventListener("click", function () { api.choose(Number(btn.getAttribute("data-opt"))); });
      });
      var f = els.card.querySelector("[data-flag]");
      if (f) f.addEventListener("click", api.toggleFlag);
      var p = els.card.querySelector("[data-prev]");
      if (p) p.addEventListener("click", api.prev);
      var n = els.card.querySelector("[data-next]");
      if (n) n.addEventListener("click", api.next);
      var s = els.card.querySelector("[data-submit]");
      if (s) s.addEventListener("click", function () { api.submit(); });
    }

    function renderNav() {
      if (!els.nav) return;
      els.nav.innerHTML = questions.map(function (q, i) {
        var cls = "q-dot";
        if (answers[i] != null) cls += " is-done";
        if (flags[i]) cls += " is-flag";
        if (i === current) cls += " is-current";
        return '<button class="' + cls + '" data-go="' + i + '" aria-label="Câu ' + (i + 1) + '">' + (i + 1) + "</button>";
      }).join("");
      els.nav.querySelectorAll("[data-go]").forEach(function (b) {
        b.addEventListener("click", function () { api.goTo(Number(b.getAttribute("data-go"))); });
      });
    }

    function finish() {
      finished = true;
      if (timer) { clearInterval(timer); timer = null; }
      var correct = 0, byDang = {};
      questions.forEach(function (q, i) {
        var ok = answers[i] === q.correctIndex;
        if (ok) correct++;
        var key = q.dangBai || "khac";
        if (!byDang[key]) byDang[key] = { label: q.dangBaiLabel || "Khác", correct: 0, total: 0 };
        byDang[key].total++;
        if (ok) byDang[key].correct++;
      });
      var result = {
        mode: mode,
        correct: correct,
        total: questions.length,
        score: Math.round((correct / questions.length) * 100) / 10,
        durationSec: Math.round((Date.now() - startedAt) / 1000),
        byDang: byDang,
        answers: answers.slice(),
        questions: questions
      };
      if (cfg.onFinish) cfg.onFinish(result);
    }

    function startTimer() {
      if (!remain || !els.timer) return;
      function paint() {
        els.timer.innerHTML = IC("clock") + "<span>" + MV.fmt.clock(remain) + "</span>";
        els.timer.classList.toggle("is-low", remain <= 300);
      }
      paint();
      timer = setInterval(function () {
        remain--;
        if (remain <= 0) {
          remain = 0; paint();
          MV.toast("Hết giờ — bài đã được nộp tự động", "err");
          finish();
          return;
        }
        paint();
      }, 1000);
    }

    /* Phím tắt làm bài: 1-4 / A-D chọn đáp án, ← → chuyển câu */
    function onKey(e) {
      if (finished) return;
      var tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      if (document.querySelector(".modal-backdrop")) return;
      var k = String(e.key || "").toLowerCase();
      var idx = -1;
      if (k >= "1" && k <= "4") idx = Number(k) - 1;
      else if (k >= "a" && k <= "d") idx = k.charCodeAt(0) - 97;
      if (idx >= 0 && questions[current] && idx < questions[current].options.length) {
        e.preventDefault();
        api.choose(idx);
        return;
      }
      if (k === "arrowright") {
        e.preventDefault();
        if (current < questions.length - 1) api.next();
      } else if (k === "arrowleft") {
        e.preventDefault();
        if (current > 0) api.prev();
      }
    }
    document.addEventListener("keydown", onKey);

    api.render();
    startTimer();
    return api;
  }

  /* Tổng hợp kết quả theo dạng bài (dạng mảng để vẽ biểu đồ) */
  function byDangList(result) {
    return Object.keys(result.byDang || {}).map(function (k) {
      var d = result.byDang[k];
      return {
        key: k,
        label: d.label,
        value: d.total ? Math.round(d.correct / d.total * 100) : 0,
        display: d.correct + "/" + d.total,
        total: d.total,
        correct: d.correct
      };
    }).sort(function (a, b) { return a.value - b.value; });
  }

  window.MVQuiz = { create: create, byDangList: byDangList };
})();
