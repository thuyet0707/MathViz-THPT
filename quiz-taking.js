/* Luyện trắc nghiệm */
(function () {
  "use strict";

  var db = { topics: [], questions: [] };
  var engine = null;
  var elapsedTimer = null;
  var elapsed = 0;
  var lastWrong = [];

  function pool() {
    var topic = document.getElementById("setup-topic").value;
    var diff = document.getElementById("setup-diff").value;
    return db.questions.filter(function (q) {
      if (q.status && q.status !== "published") return false;
      if (topic !== "all" && String(q.topicId) !== topic) return false;
      if (diff !== "all" && q.difficulty !== diff) return false;
      return true;
    });
  }

  function updatePool() {
    var n = pool().length;
    document.getElementById("pool-count").textContent = n + " câu khả dụng";
    document.getElementById("setup-hint").innerHTML = MV.icon("info") + " " +
      (n ? "Bộ câu hỏi hiện có <strong>" + n + "</strong> câu phù hợp bộ lọc." : "Không có câu nào phù hợp — thử đổi chuyên đề hoặc độ khó.");
    document.getElementById("start-btn").disabled = n === 0;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function start(customList) {
    var list = customList && customList.length ? shuffle(customList) : shuffle(pool());
    if (!(customList && customList.length)) {
      var want = document.getElementById("setup-count").value;
      if (want !== "all") list = list.slice(0, Number(want));
    }
    if (!list.length) { MV.toast("Không có câu hỏi để luyện", "err"); return; }

    document.getElementById("setup-panel").classList.add("hide");
    document.getElementById("result-panel").classList.add("hide");
    document.getElementById("quiz-panel").classList.remove("hide");

    elapsed = 0;
    var timerEl = document.getElementById("quiz-timer");
    elapsedTimer = setInterval(function () {
      elapsed++;
      timerEl.innerHTML = MV.icon("clock") + "<span>" + MV.fmt.clock(elapsed) + "</span>";
    }, 1000);
    timerEl.innerHTML = MV.icon("clock") + "<span>00:00</span>";

    engine = MVQuiz.create({
      questions: list,
      mode: "practice",
      cardEl: document.getElementById("quiz-card"),
      progressEl: document.getElementById("quiz-progress"),
      counterEl: document.getElementById("quiz-progress-label"),
      onFinish: function (result) { finish(result); }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finish(result) {
    clearInterval(elapsedTimer);
    engine.destroy();
    document.getElementById("quiz-panel").classList.add("hide");
    document.getElementById("result-panel").classList.remove("hide");

    MVQuiz && window.MVCharts && MVCharts.ring(document.getElementById("result-ring"), result.score, 10);
    document.getElementById("result-title").textContent = result.score >= 8 ? "Làm tốt lắm!" :
      result.score >= 5 ? "Tạm ổn — còn dạng bài cần ôn" : "Cần ôn lại phần này";
    document.getElementById("result-sub").textContent =
      "Đúng " + result.correct + "/" + result.total + " câu · " + MV.fmt.clock(result.durationSec) + " · chế độ luyện (không tính điểm thi)";
    document.getElementById("result-stats").innerHTML =
      '<span class="badge ok plain">Đúng ' + result.correct + "</span>" +
      '<span class="badge err plain">Sai ' + (result.total - result.correct) + "</span>" +
      '<span class="badge plain">Thời gian ' + MV.fmt.clock(result.durationSec) + "</span>";

    var bars = MVQuiz.byDangList(result);
    document.getElementById("result-bars").innerHTML = bars.map(function (b) {
      return '<div class="bar-item"><span class="ellipsis">' + MV.esc(b.label) + '</span><span class="bar"><i style="width:' + b.value + '%;background:' + (b.value < 50 ? "var(--danger)" : b.value < 80 ? "var(--warn)" : "") + '"></i></span><span class="val">' + b.display + "</span></div>";
    }).join("");

    var weakest = bars[0];
    document.getElementById("result-advice").innerHTML = MV.icon("target") +
      (weakest && weakest.value < 100
        ? " Nên ôn lại dạng <strong>" + MV.esc(weakest.label) + "</strong> (" + weakest.display + " câu đúng). Mở bài giảng tương ứng rồi luyện lại nhóm câu này."
        : " Bạn đã đúng toàn bộ dạng bài trong bộ này — thử tăng độ khó hoặc chuyển chuyên đề khác.");

    var wrong = result.questions.map(function (q, i) {
      return { q: q, picked: result.answers[i] };
    }).filter(function (x) { return x.picked !== x.q.correctIndex; });

    lastWrong = wrong.map(function (w) { return w.q; });
    var retryBtn = document.getElementById("retry-wrong-btn");
    if (retryBtn) {
      retryBtn.classList.toggle("hide", wrong.length === 0);
      retryBtn.innerHTML = MV.icon("refresh") + " Luyện lại " + wrong.length + " câu sai";
    }

    document.getElementById("wrong-count").textContent = wrong.length + " câu";
    document.getElementById("wrong-list").innerHTML = wrong.length ? wrong.map(function (w) {
      return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
        '<div class="row tight mb-1"><span class="tag-diff ' + w.q.difficulty + '">' + MV.diffLabel(w.q.difficulty) + "</span>" +
          '<span class="chip">' + MV.esc(w.q.dangBaiLabel || "Khác") + "</span></div>" +
        '<div class="small" style="font-weight:600">' + MV.esc(w.q.text) + "</div>" +
        '<div class="xs muted mt-1">Bạn chọn: ' + (w.picked == null ? "bỏ trống" : "ABCD".charAt(w.picked) + ". " + MV.esc(w.q.options[w.picked])) + "</div>" +
        '<div class="xs" style="color:var(--primary)">Đáp án: ' + "ABCD".charAt(w.q.correctIndex) + ". " + MV.esc(w.q.options[w.correctIndex]) + "</div>" +
        '<div class="xs muted mt-1">' + MV.esc(w.q.explanation) + "</div>" +
      "</div>";
    }).join("") : MV.state({ icon: "check", title: "Không có câu sai", text: "Toàn bộ câu trong lượt luyện này đều đúng." });

    /* Lưu lượt luyện vào mock API để trang Tiến độ thống kê được */
    var session = API.session();
    if (session && session.role === "student") {
      API.create("attempts", {
        userId: session.userId, examId: null, mode: "practice",
        topicId: result.questions[0] ? result.questions[0].topicId : null,
        score: result.score, correct: result.correct, total: result.total,
        durationSec: result.durationSec, submittedAt: new Date().toISOString(),
        wrongIds: wrong.map(function (w) { return w.q.id; }),
        byDang: (function () {
          var m = {};
          bars.forEach(function (b) { m[b.key] = b.total ? b.correct / b.total : 0; });
          return m;
        })()
      }).catch(function () { /* không chặn luồng học */ });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.addEventListener("mv:ready", function () {
    API.snapshot(["topics", "questions", "attempts"]).then(function (data) {
      db = data;
      var sel = document.getElementById("setup-topic");
      sel.innerHTML = '<option value="all">Tất cả chuyên đề</option>' + db.topics.map(function (t) {
        return '<option value="' + t.id + '">' + MV.esc(t.name) + "</option>";
      }).join("");
      var pre = MV.query("topic");
      if (pre) sel.value = pre;
      updatePool();

      /* Mở từ nút "Luyện tập" của một bài giảng: ?lesson=<id> */
      var lid = MV.query("lesson");
      if (lid) {
        var lqs = db.questions.filter(function (q) {
          return String(q.lessonId) === String(lid) && (!q.status || q.status === "published");
        });
        if (lqs.length) { sel.value = String(lqs[0].topicId); start(lqs); return; }
      }

      /* Mở từ nút "Luyện lại câu sai" của một lượt đã làm: ?wrong=<id lượt> */
      var wid = MV.query("wrong");
      if (wid) {
        var att = (db.attempts || []).filter(function (a) { return String(a.id) === String(wid); })[0];
        var ids = att && att.wrongIds ? att.wrongIds : [];
        var qs = db.questions.filter(function (q) { return ids.indexOf(q.id) >= 0; });
        if (qs.length) start(qs);
        else MV.toast("Lượt này không có câu sai để luyện lại", "info");
      }
    }).catch(function () {
      MV.toast("Không tải được ngân hàng câu hỏi", "err");
    });

    document.getElementById("setup-topic").addEventListener("change", updatePool);
    var retryBtn = document.getElementById("retry-wrong-btn");
    if (retryBtn) retryBtn.addEventListener("click", function () { if (lastWrong.length) start(lastWrong); });
    document.getElementById("setup-diff").addEventListener("change", updatePool);
    document.getElementById("start-btn").addEventListener("click", function () { start(); });

    document.getElementById("finish-btn").addEventListener("click", function () {
      if (!engine) return;
      var unanswered = engine.answers.filter(function (a) { return a == null; }).length;
      MV.confirm({
        title: "Kết thúc lượt luyện?",
        message: unanswered ? "Còn " + unanswered + " câu chưa trả lời. Kết thúc ngay?" : "Xem kết quả và các câu làm sai?",
        okText: "Xem kết quả"
      }).then(function (yes) { if (yes) engine.submit({ force: true }); });
    });

    document.getElementById("quit-btn").addEventListener("click", function () {
      MV.confirm({ title: "Thoát lượt luyện?", message: "Kết quả của lượt này sẽ không được lưu.", okText: "Thoát", danger: true })
        .then(function (yes) {
          if (!yes) return;
          clearInterval(elapsedTimer);
          if (engine) engine.destroy();
          document.getElementById("quiz-panel").classList.add("hide");
          document.getElementById("setup-panel").classList.remove("hide");
        });
    });

    document.getElementById("again-btn").addEventListener("click", function () {
      document.getElementById("result-panel").classList.add("hide");
      document.getElementById("setup-panel").classList.remove("hide");
      updatePool();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
})();
