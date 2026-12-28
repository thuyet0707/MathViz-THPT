/* Bảng điều khiển (Admin) */
(function () {
  "use strict";

  var db = { users: [], attempts: [], classes: [], exams: [], questions: [], lessons: [], moderation: [], logs: [], topics: [] };

  function kpi() {
    var avg = db.attempts.length ? db.attempts.reduce(function (s, a) { return s + a.score; }, 0) / db.attempts.length : 0;
    var items = [
      { label: "Người dùng", value: db.users.length, icon: "users", delta: db.users.filter(function (u) { return u.status === "pending"; }).length + " chờ duyệt" },
      { label: "Lượt làm bài", value: db.attempts.length, icon: "activity", delta: "điểm TB " + (db.attempts.length ? avg.toFixed(1).replace(".", ",") : "—") },
      { label: "Câu hỏi", value: db.questions.length, icon: "layers", delta: db.exams.length + " đề đã tạo" },
      { label: "Bài giảng", value: db.lessons.length, icon: "book", delta: db.topics.length + " chuyên đề" }
    ];
    document.getElementById("dash-kpi").innerHTML = items.map(function (it) {
      return '<div class="stat"><span class="label">' + it.label + '</span><span class="value">' + it.value + '</span>' +
        '<span class="delta">' + it.delta + '</span><span class="stat-icon">' + MV.icon(it.icon) + "</span></div>";
    }).join("");
  }

  function renderCharts() {
    var roles = [
      { label: "Học sinh", key: "student" }, { label: "Giáo viên", key: "teacher" }, { label: "Quản trị", key: "admin" }
    ].map(function (r) {
      return { label: r.label, value: db.users.filter(function (u) { return u.role === r.key; }).length };
    });
    document.getElementById("role-total").textContent = db.users.length + " tài khoản";
    MVCharts.bars(document.getElementById("role-bars"), roles, { max: Math.max.apply(null, roles.map(function (r) { return r.value; }).concat([1])) });

    var statuses = [
      { label: "Hoạt động", key: "active", color: "var(--primary)" },
      { label: "Chờ duyệt", key: "pending", color: "var(--warn)" },
      { label: "Đã khoá", key: "blocked", color: "var(--danger)" },
      { label: "Từ chối", key: "rejected", color: "var(--muted)" }
    ].map(function (s) {
      return { label: s.label, value: db.users.filter(function (u) { return u.status === s.key; }).length, color: s.color };
    });
    MVCharts.bars(document.getElementById("status-bars"), statuses, { max: db.users.length || 1 });

    /* 7 ngày gần nhất — neo vào lượt nộp mới nhất trong dữ liệu (không phụ thuộc ngày mở trang) */
    var days = [], labels = [];
    var stamps = db.attempts.map(function (a) { return new Date(a.submittedAt).getTime(); }).filter(function (t) { return !isNaN(t); });
    var today = stamps.length ? new Date(Math.max.apply(null, stamps)) : new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(today.getTime() - i * 86400000);
      var key = d.toISOString().slice(0, 10);
      days.push(db.attempts.filter(function (a) { return String(a.submittedAt).slice(0, 10) === key; }).length);
      labels.push(d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }));
    }
    var canvas = document.getElementById("activity-chart");
    if (canvas) MVCharts.line(canvas, days.length ? days : [0], labels);
  }

  function renderModeration() {
    var pending = db.moderation.filter(function (m) { return m.status === "pending"; });
    document.getElementById("mod-count").textContent = pending.length + " chờ xử lý";
    var host = document.getElementById("moderation-list");
    if (!pending.length) {
      host.innerHTML = '<div class="callout small">' + MV.icon("check") + " Không còn nội dung nào chờ kiểm duyệt.</div>";
      return;
    }
    host.innerHTML = pending.map(function (m) {
      var who = db.users.filter(function (u) { return u.id === m.submittedBy; })[0];
      return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
        '<div class="row between mb-1"><span class="badge ' + (m.type === "lesson" ? "info" : "warn") + '">' + (m.type === "lesson" ? "Bài giảng" : "Câu hỏi") + "</span>" +
          '<span class="xs muted">' + MV.fmt.date(m.createdAt) + "</span></div>" +
        '<div class="small" style="font-weight:600">' + MV.esc(m.title) + "</div>" +
        '<div class="xs muted">Gửi bởi ' + MV.esc(who ? who.name : "—") + "</div>" +
        '<div class="row tight mt-1"><button class="btn btn-primary btn-sm" data-approve="' + m.id + '">Duyệt</button>' +
          '<button class="btn btn-danger btn-sm" data-reject="' + m.id + '">Từ chối</button></div>' +
      "</div>";
    }).join("");

    host.querySelectorAll("[data-approve]").forEach(function (b) {
      b.addEventListener("click", function () { decide(Number(b.dataset.approve), "approved", "Đã duyệt nội dung"); });
    });
    host.querySelectorAll("[data-reject]").forEach(function (b) {
      b.addEventListener("click", function () {
        MV.confirm({ title: "Từ chối nội dung?", message: "Ghi lý do vào nhật ký để giáo viên biết cần sửa gì.", okText: "Từ chối", danger: true })
          .then(function (yes) { if (yes) decide(Number(b.dataset.reject), "rejected", "Đã từ chối nội dung"); });
      });
    });
  }

  function decide(id, status, msg) {
    API.update("moderation", id, { status: status, reason: status === "rejected" ? "Cần chỉnh lại nội dung trước khi phát hành." : "" })
      .then(function () {
        API.create("logs", {
          actor: (API.session() || {}).name, action: status === "approved" ? "Duyệt nội dung" : "Từ chối nội dung",
          target: "Kiểm duyệt #" + id, at: new Date().toISOString(), level: status === "approved" ? "success" : "warn"
        }).catch(function () {});
        MV.toast(msg, "ok");
        reload();
      }).catch(function (e) { MV.toast(e.message, "err"); });
  }

  function renderLogs() {
    var rows = db.logs.slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); }).slice(0, 8);
    document.getElementById("log-list").innerHTML = rows.length ? rows.map(function (l) {
      var ico = l.level === "success" ? "check" : l.level === "warn" ? "alert" : "info";
      var color = l.level === "success" ? "var(--primary)" : l.level === "warn" ? "var(--warn)" : "var(--info)";
      return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:flex-start">' +
        '<span style="color:' + color + ';margin-top:2px">' + MV.icon(ico) + "</span>" +
        '<div style="flex:1;min-width:0"><div class="small"><strong>' + MV.esc(l.actor) + "</strong> — " + MV.esc(l.action) + "</div>" +
        '<div class="xs muted">' + MV.esc(l.target) + " · " + MV.fmt.datetime(l.at) + "</div></div></div>";
    }).join("") : '<p class="small muted">Chưa có hoạt động nào.</p>';
  }

  function reload() {
    API.snapshot(["users", "attempts", "classes", "exams", "questions", "lessons", "moderation", "logs", "topics"]).then(function (data) {
      db = data;
      kpi(); renderCharts(); renderModeration(); renderLogs();
    });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("dash-kpi").innerHTML = MV.skeletonRows(1);
    reload();
    window.addEventListener("resize", MV.debounce(function () { if (db.users.length) renderCharts(); }, 260));
  });
})();
