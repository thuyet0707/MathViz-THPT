/* Thi thử */
(function () {
  "use strict";

  var db = { exams: [], questions: [], topics: [] };
  var selected = null;
  var engine = null;
  var result = null;

  function questionsOf(exam) {
    return (exam.questionIds || []).map(function (id) {
      return db.questions.filter(function (q) { return q.id === id; })[0];
    }).filter(Boolean);
  }

  function examCard(e) {
    var qs = questionsOf(e);
    var host = db.topics.filter(function (t) { return t.id === e.topicId; })[0];
    return '<article class="card">' +
      '<div class="row between"><span class="badge ' + (e.type === "mock" ? "warn" : "info") + '">' +
        (e.type === "mock" ? "Thi thử" : "Luyện chuyên đề") + "</span>" +
        '<span class="chip">' + (e.durationMinute || 0) + " phút</span></div>" +
      '<h3 style="font-size:1rem;margin:8px 0 4px">' + MV.esc(e.title) + "</h3>" +
      '<p class="small muted clamp-2">' + MV.esc(e.note || "") + "</p>" +
      '<div class="row tight mb-2"><span class="badge plain">' + qs.length + " câu</span>" +
        (host ? '<span class="badge plain">' + MV.esc(host.name) + "</span>" : '<span class="badge plain">Tổng hợp</span>') + "</div>" +
      '<div class="row between"><span class="xs muted">Thang điểm 10</span>' +
        '<button class="btn btn-primary btn-sm" data-pick="' + e.id + '">Vào thi</button></div>' +
    "</article>";
  }

  function renderList() {
    var rows = db.exams.filter(function (e) { return e.status === "published"; });
    var host = document.getElementById("exam-list");
    host.innerHTML = rows.length
      ? '<div class="grid grid-auto">' + rows.map(examCard).join("") + "</div>"
      : MV.state({ title: "Chưa có đề nào được phát hành", text: "Giáo viên cần phát hành đề trong mục Quản lý đề & chấm." });
    host.querySelectorAll("[data-pick]").forEach(function (b) {
      b.addEventListener("click", function () { showIntro(Number(b.dataset.pick)); });
    });
  }

  function showIntro(id) {
    var e = db.exams.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    selected = e;
    var qs = questionsOf(e);
    var diff = { easy: 0, medium: 0, hard: 0 };
    qs.forEach(function (q) { diff[q.difficulty]++; });

    document.getElementById("exam-list-panel").classList.add("hide");
    document.getElementById("exam-result").classList.add("hide");
    document.getElementById("exam-intro-panel").classList.remove("hide");
    document.getElementById("intro-type").textContent = e.type === "mock" ? "Thi thử" : "Luyện chuyên đề";
    document.getElementById("intro-title").textContent = e.title;
    document.getElementById("intro-note").textContent = e.note || "Đề minh hoạ theo cấu trúc thi THPT.";
    document.getElementById("intro-count").textContent = qs.length;
    document.getElementById("intro-time").textContent = (e.durationMinute || 0) + "′";
    var total = qs.length || 1;
    document.getElementById("intro-diff").innerHTML = ["easy", "medium", "hard"].map(function (k) {
      return '<div class="bar-item"><span>' + MV.diffLabel(k) + '</span><span class="bar"><i style="width:' +
        Math.round(diff[k] / total * 100) + "%;background:" + (k === "hard" ? "var(--danger)" : k === "medium" ? "var(--warn)" : "") +
        '"></i></span><span class="val">' + diff[k] + "</span></div>";
    }).join("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startExam() {
    if (!selected) return;
    var qs = questionsOf(selected);
    if (!qs.length) { MV.toast("Đề chưa có câu hỏi hợp lệ", "err"); return; }

    document.getElementById("exam-intro-panel").classList.add("hide");
    document.getElementById("exam-room").classList.remove("hide");
    document.getElementById("exam-name").textContent = selected.title;

    engine = MVQuiz.create({
      questions: qs,
      mode: "exam",
      durationSec: (selected.durationMinute || 30) * 60,
      cardEl: document.getElementById("exam-card"),
      navEl: document.getElementById("exam-nav"),
      timerEl: document.getElementById("exam-timer"),
      progressEl: document.getElementById("exam-progress"),
      counterEl: document.getElementById("exam-label"),
      onFinish: function (r) { result = r; showResult(r); }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showResult(r) {
    document.getElementById("exam-room").classList.add("hide");
    document.getElementById("exam-result").classList.remove("hide");

    MVCharts.ring(document.getElementById("exam-ring"), r.score, 10);
    document.getElementById("exam-result-title").textContent = selected.title;
    document.getElementById("exam-result-sub").textContent =
      "Đúng " + r.correct + "/" + r.total + " câu · " + MV.fmt.clock(r.durationSec) + " · nộp lúc " +
      new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    document.getElementById("exam-result-stats").innerHTML =
      '<span class="badge ok plain">' + r.correct + " đúng</span>" +
      '<span class="badge err plain">' + (r.total - r.correct) + " sai/bỏ trống</span>" +
      '<span class="badge plain">Điểm ' + String(r.score).replace(".", ",") + "/10</span>";

    var bars = MVQuiz.byDangList(r);
    document.getElementById("exam-bars").innerHTML = bars.map(function (b) {
      return '<div class="bar-item"><span class="ellipsis">' + MV.esc(b.label) + '</span><span class="bar"><i style="width:' + b.value +
        "%;background:" + (b.value < 50 ? "var(--danger)" : b.value < 80 ? "var(--warn)" : "") +
        '"></i></span><span class="val">' + b.display + "</span></div>";
    }).join("");

    var weak = bars.filter(function (b) { return b.value < 80; });
    document.getElementById("exam-advice").innerHTML = weak.length
      ? weak.map(function (b) {
          return '<div class="callout warn small">' + MV.icon("target") + " <strong>" + MV.esc(b.label) + "</strong> — đúng " + b.display +
            ". Ôn lại bài giảng rồi luyện nhóm câu này trước khi thi lại.</div>";
        }).join("")
      : '<div class="callout small">' + MV.icon("check") + " Không có dạng bài nào dưới 80%. Thử đề nâng cao hơn.</div>";

    document.getElementById("exam-review-count").textContent = r.total + " câu";
    document.getElementById("exam-review").innerHTML = r.questions.map(function (q, i) {
      var picked = r.answers[i];
      var ok = picked === q.correctIndex;
      return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
        '<div class="row tight mb-1"><span class="mono xs ' + (ok ? "" : "") + '" style="color:' + (ok ? "var(--primary)" : "var(--danger)") + '">Câu ' + (i + 1) + (ok ? " ✓" : " ✗") + "</span>" +
          '<span class="tag-diff ' + q.difficulty + '">' + MV.diffLabel(q.difficulty) + "</span>" +
          '<span class="chip">' + MV.esc(q.dangBaiLabel || "Khác") + "</span></div>" +
        '<div class="small">' + MV.esc(q.text) + "</div>" +
        '<div class="xs muted mt-1">Bạn chọn: ' + (picked == null ? "bỏ trống" : "ABCD".charAt(picked) + ". " + MV.esc(q.options[picked])) + "</div>" +
        (ok ? "" : '<div class="xs" style="color:var(--primary)">Đáp án đúng: ' + "ABCD".charAt(q.correctIndex) + ". " + MV.esc(q.options[q.correctIndex]) + "</div>") +
        (ok ? "" : '<div class="xs muted mt-1">' + MV.esc(q.explanation) + "</div>") +
      "</div>";
    }).join("");

    var session = API.session();
    if (session) {
      API.create("attempts", {
        userId: session.userId, examId: selected.id, mode: selected.type === "mock" ? "mock" : "practice",
        score: r.score, correct: r.correct, total: r.total, durationSec: r.durationSec,
        submittedAt: new Date().toISOString(),
        wrongIds: r.questions.filter(function (q, i) { return r.answers[i] !== q.correctIndex; }).map(function (q) { return q.id; }),
        byDang: (function () {
          var m = {};
          bars.forEach(function (b) { m[b.key] = b.total ? b.correct / b.total : 0; });
          return m;
        })()
      }).catch(function () {});
      API.create("logs", {
        actor: session.name, action: "Nộp bài", target: selected.title,
        at: new Date().toISOString(), level: "info"
      }).catch(function () {});
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("exam-list").innerHTML = MV.skeletonCards(3);
    API.snapshot(["exams", "questions", "topics"]).then(function (data) {
      db = data;
      renderList();
      var pre = MV.query("exam");
      if (pre) showIntro(Number(pre));
    }).catch(function () {
      document.getElementById("exam-list").innerHTML = MV.state({ kind: "error", title: "Không tải được đề thi", text: "Thử tải lại trang." });
    });

    document.getElementById("intro-start").addEventListener("click", startExam);
    document.getElementById("intro-back").addEventListener("click", function () {
      document.getElementById("exam-intro-panel").classList.add("hide");
      document.getElementById("exam-list-panel").classList.remove("hide");
    });
    document.getElementById("exam-submit").addEventListener("click", function () {
      if (engine) engine.submit();
    });
    document.getElementById("exam-quit").addEventListener("click", function () {
      MV.confirm({ title: "Thoát phòng thi?", message: "Bài làm hiện tại sẽ bị xoá và không được chấm.", okText: "Thoát", danger: true })
        .then(function (yes) {
          if (!yes) return;
          if (engine) engine.destroy();
          document.getElementById("exam-room").classList.add("hide");
          document.getElementById("exam-list-panel").classList.remove("hide");
          selected = null;
        });
    });
    document.getElementById("exam-again").addEventListener("click", function () {
      document.getElementById("exam-result").classList.add("hide");
      document.getElementById("exam-list-panel").classList.remove("hide");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
