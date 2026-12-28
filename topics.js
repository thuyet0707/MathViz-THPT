/* Chuyên đề — dùng cho Khách / Học sinh / Giáo viên */
(function () {
  "use strict";

  var all = { topics: [], lessons: [], questions: [] };
  var state = { grade: "all", q: "", sort: "order" };

  function countFor(topicId) {
    var lessons = all.lessons.filter(function (l) { return l.topicId === topicId && l.status === "published"; });
    var questions = all.questions.filter(function (q) { return q.topicId === topicId; });
    var hard = questions.filter(function (q) { return q.difficulty === "hard"; }).length;
    return { lessons: lessons.length, questions: questions.length, hard: hard };
  }

  function card(t) {
    var c = countFor(t.id);
    return '<article class="topic-card" style="--topic-color:' + MV.esc(t.color) + '">' +
      '<div class="topic-top">' +
        '<span class="topic-icon">' + MV.icon(t.icon || "layers") + "</span>" +
        "<div><h3>" + MV.esc(t.name) + '</h3><span class="xs muted">Khối ' + MV.esc(t.grade) + " · " + c.lessons + " bài giảng</span></div>" +
      "</div>" +
      '<p class="clamp-3">' + MV.esc(t.description) + "</p>" +
      '<div class="row tight mb-1">' +
        '<span class="badge plain">' + c.questions + " câu hỏi</span>" +
        (c.hard ? '<span class="badge err plain">' + c.hard + " câu nâng cao</span>" : "") +
      "</div>" +
      '<div class="topic-foot">' +
        '<button class="btn btn-ghost btn-sm" data-open="' + t.id + '">Xem chi tiết</button>' +
        '<a class="btn btn-primary btn-sm" href="lesson-view.html?topic=' + t.id + '">Vào học</a>' +
      "</div>" +
    "</article>";
  }

  function render() {
    var host = document.getElementById("topics-host");
    var rows = all.topics.filter(function (t) {
      if (t.status !== "active") return false;
      if (state.grade !== "all" && String(t.grade) !== state.grade) return false;
      if (state.q) {
        var hay = (t.name + " " + t.description + " " + t.slug).toLowerCase();
        if (hay.indexOf(state.q.toLowerCase()) < 0) return false;
      }
      return true;
    });

    if (state.sort === "name") rows.sort(function (a, b) { return a.name.localeCompare(b.name, "vi"); });
    else if (state.sort === "-lessonCount") rows.sort(function (a, b) { return countFor(b.id).lessons - countFor(a.id).lessons; });
    else rows.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

    if (!rows.length) {
      host.innerHTML = MV.state({
        title: "Không có chuyên đề phù hợp",
        text: "Thử bỏ từ khoá tìm kiếm hoặc chọn khối lớp khác.",
        action: '<button class="btn btn-ghost btn-sm" data-reset>Xoá bộ lọc</button>'
      });
      host.querySelector("[data-reset]").addEventListener("click", function () {
        state = { grade: "all", q: "", sort: "order" };
        document.getElementById("search-input").value = "";
        MV.$$("#grade-filter .chip").forEach(function (c) { c.classList.toggle("is-active", c.dataset.grade === "all"); });
        document.getElementById("sort-select").value = "order";
        render();
      });
      return;
    }

    host.innerHTML = '<div class="grid grid-auto">' + rows.map(card).join("") + "</div>" +
      '<p class="xs muted mt-2">Hiển thị ' + rows.length + "/" + all.topics.length + " chuyên đề.</p>";

    host.querySelectorAll("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () { openDetail(Number(b.dataset.open)); });
    });
  }

  function openDetail(id) {
    var t = all.topics.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var c = countFor(id);
    var lessons = all.lessons.filter(function (l) { return l.topicId === id && l.status === "published"; });
    MV.modal({
      title: t.name,
      wide: true,
      body:
        '<div class="row tight mb-2"><span class="badge plain">Khối ' + t.grade + "</span>" +
          '<span class="badge info plain">' + c.lessons + " bài giảng</span>" +
          '<span class="badge warn plain">' + c.questions + " câu hỏi</span></div>" +
        "<p>" + MV.esc(t.description) + "</p>" +
        '<div class="divider"></div>' +
        "<h4 class=\"small\">Bài giảng trong chuyên đề</h4>" +
        (lessons.length
          ? '<div class="stack">' + lessons.map(function (l, i) {
              return '<div class="row between" style="padding:8px 0;border-bottom:1px solid var(--line)">' +
                '<span class="small"><span class="mono muted">' + String(i + 1).padStart(2, "0") + "</span> " + MV.esc(l.title) + "</span>" +
                '<span class="xs muted">' + l.durationMin + " phút</span></div>";
            }).join("") + "</div>"
          : '<p class="small muted">Chưa có bài giảng nào được phát hành.</p>') +
        '<div class="callout mt-2">Học sinh cần đăng nhập để lưu tiến độ và làm bài luyện.</div>',
      footer: '<button class="btn btn-ghost" data-close>Đóng</button>' +
        '<a class="btn btn-primary" href="lesson-view.html?topic=' + t.id + '">Vào học chuyên đề này</a>'
    });
  }

  window.addEventListener("mv:ready", function (e) {
    var session = e.detail.session;
    if (session) {
      var cta = document.getElementById("cta-register");
      if (cta) { cta.textContent = "Vào bài giảng"; cta.href = "lesson-view.html"; }
    }

    var host = document.getElementById("topics-host");
    host.innerHTML = MV.skeletonCards(6);

    API.snapshot(["topics", "lessons", "questions"]).then(function (db) {
      all = db;
      var pre = MV.query("topic");
      if (pre) {
        var hit = db.topics.filter(function (t) { return String(t.id) === pre; })[0];
        if (hit) state.q = "";
      }
      render();
      if (pre) setTimeout(function () { openDetail(Number(pre)); }, 200);
    }).catch(function () {
      host.innerHTML = MV.state({ kind: "error", title: "Không tải được dữ liệu", text: "Kiểm tra kết nối rồi thử lại.", action: '<button class="btn btn-ghost btn-sm" onclick="location.reload()">Tải lại</button>' });
    });

    document.getElementById("search-input").addEventListener("input", MV.debounce(function (ev) {
      state.q = ev.target.value.trim();
      render();
    }, 220));

    document.getElementById("grade-filter").addEventListener("click", function (ev) {
      var chip = ev.target.closest("[data-grade]");
      if (!chip) return;
      state.grade = chip.dataset.grade;
      MV.$$("#grade-filter .chip").forEach(function (c) { c.classList.toggle("is-active", c === chip); });
      render();
    });

    document.getElementById("sort-select").addEventListener("change", function (ev) {
      state.sort = ev.target.value;
      render();
    });
  });
})();
