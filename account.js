/* Hồ sơ / Cài đặt / Thông báo */
(function () {
  "use strict";

  var page = document.body.getAttribute("data-page");
  var session = null;
  var user = null;

  /* ----------------------------- HỒ SƠ ----------------------------- */
  function initProfile() {
    var form = document.getElementById("profile-form");
    var pwForm = document.getElementById("password-form");

    API.snapshot(["attempts"]).then(function (db) {
      user = MV.user;
      if (!user) return;
      var attempts = db.attempts.filter(function (a) { return String(a.userId) === String(user.id); });
      var avg = attempts.length ? attempts.reduce(function (s, a) { return s + a.score; }, 0) / attempts.length : 0;
      var learned = [];
      try { learned = JSON.parse(localStorage.getItem("mv_learned_" + user.id) || "[]"); } catch (e) { learned = []; }

      document.getElementById("profile-avatar").textContent = MV.init(user.name);
      document.getElementById("profile-avatar").style.background = user.avatarColor || "#34d3a6";
      document.getElementById("profile-name").textContent = user.name;
      document.getElementById("profile-role").textContent = MV.roleLabel(user.role);
      document.getElementById("profile-status").textContent = user.status === "active" ? "Đang hoạt động" : user.status;
      document.getElementById("profile-joined").textContent = "Tham gia " + MV.fmt.date(user.createdAt);
      document.getElementById("profile-stats").innerHTML =
        '<div class="stat"><span class="label">Lượt làm bài</span><span class="value">' + attempts.length + "</span></div>" +
        '<div class="stat"><span class="label">Điểm trung bình</span><span class="value">' + (attempts.length ? avg.toFixed(1).replace(".", ",") : "—") + "</span></div>" +
        '<div class="stat"><span class="label">Bài đã học</span><span class="value">' + learned.length + "</span></div>";

      document.getElementById("pf-name").value = user.name;
      document.getElementById("pf-email").value = user.email;
      document.getElementById("pf-grade").value = user.grade || "";
      document.getElementById("pf-color").value = user.avatarColor || "#34d3a6";

      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var name = document.getElementById("pf-name").value.trim();
        if (name.length < 2) { document.querySelector('[data-field="name"]').classList.add("has-error"); return; }
        document.querySelector('[data-field="name"]').classList.remove("has-error");
        var patch = {
          name: name,
          grade: document.getElementById("pf-grade").value ? Number(document.getElementById("pf-grade").value) : null,
          avatarColor: document.getElementById("pf-color").value
        };
        API.update("users", user.id, patch).then(function (u) {
          var s = API.session();
          s.name = u.name;
          localStorage.setItem("mv_session_v1", JSON.stringify(s));
          MV.toast("Đã lưu thông tin hồ sơ", "ok");
          setTimeout(function () { location.reload(); }, 600);
        }).catch(function (e) { MV.toast(e.message, "err"); });
      });

      pwForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var old = document.getElementById("pw-old").value;
        var nw = document.getElementById("pw-new").value;
        var cf = document.getElementById("pw-confirm").value;
        var bad = false;
        if (old !== user.password) { document.querySelector('[data-field="old"]').classList.add("has-error"); bad = true; }
        else document.querySelector('[data-field="old"]').classList.remove("has-error");
        if (nw.length < 6) { document.querySelector('[data-field="new"]').classList.add("has-error"); bad = true; }
        else document.querySelector('[data-field="new"]').classList.remove("has-error");
        if (cf !== nw) { document.querySelector('[data-field="confirm"]').classList.add("has-error"); bad = true; }
        else document.querySelector('[data-field="confirm"]').classList.remove("has-error");
        if (bad) { MV.toast("Kiểm tra lại các ô được đánh dấu đỏ", "err"); return; }

        API.update("users", user.id, { password: nw }).then(function () {
          MV.toast("Mật khẩu đã được cập nhật", "ok");
          pwForm.reset();
        }).catch(function (e) { MV.toast(e.message, "err"); });
      });
    });
  }

  /* ----------------------------- CÀI ĐẶT ----------------------------- */
  function initSettings() {
    var prefs = API.prefs();
    var seg = document.getElementById("theme-seg");
    seg.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("is-active", b.dataset.themeVal === (prefs.theme || "dark"));
      b.addEventListener("click", function () {
        var val = b.dataset.themeVal;
        document.documentElement.setAttribute("data-theme", val);
        API.savePrefs({ theme: val });
        seg.querySelectorAll("button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        MV.toast("Đã chuyển sang " + (val === "light" ? "nền sáng" : "nền tối"), "ok", 1400);
      });
    });

    var map = [
      ["pref-reduce", "reduceMotion"], ["pref-sound", "sound"],
      ["pref-mail-exam", "mailExam"], ["pref-mail-result", "mailResult"], ["pref-mail-weekly", "mailWeekly"]
    ];
    map.forEach(function (m) {
      var el = document.getElementById(m[0]);
      if (!el) return;
      el.checked = !!prefs[m[1]];
      el.addEventListener("change", function () {
        var patch = {}; patch[m[1]] = el.checked;
        API.savePrefs(patch);
        MV.toast("Đã lưu cài đặt", "ok", 1200);
      });
    });

    document.getElementById("export-data").addEventListener("click", function () {
      var raw = localStorage.getItem("mv_db_v1") || "{}";
      try {
        var blob = new Blob([JSON.stringify(JSON.parse(raw), null, 2)], { type: "application/json" });
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "mathviz-db-export.json";
        a.click();
        URL.revokeObjectURL(a.href);
        MV.toast("Đã xuất tệp dữ liệu", "ok");
      } catch (e) {
        MV.toast("Không xuất được dữ liệu", "err");
      }
    });

    document.getElementById("reset-data").addEventListener("click", function () {
      MV.confirm({
        title: "Khôi phục dữ liệu mẫu?",
        message: "Mọi thay đổi bạn tạo (câu hỏi, đề, bài làm, tài khoản mới) sẽ mất và bạn sẽ bị đăng xuất.",
        okText: "Khôi phục", danger: true
      }).then(function (yes) {
        if (!yes) return;
        API.reset().then(function () {
          MV.toast("Đã khôi phục dữ liệu mẫu", "ok");
          setTimeout(function () { location.href = "../index.html"; }, 700);
        });
      });
    });
  }

  /* --------------------------- THÔNG BÁO --------------------------- */
  var notifFilter = "all";
  function renderNotifications() {
    var host = document.getElementById("notif-list");
    API.snapshot(["notifications"]).then(function (db) {
      var rows = db.notifications.filter(function (n) {
        return !n.userId || String(n.userId) === String(session.userId);
      }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });

      var list = rows.filter(function (n) {
        return notifFilter === "all" || (notifFilter === "unread" ? !n.read : n.read);
      });

      document.getElementById("notif-count").textContent = rows.filter(function (n) { return !n.read; }).length + " chưa đọc";

      if (!list.length) {
        host.innerHTML = MV.state({ icon: "bell", title: "Không có thông báo", text: notifFilter === "unread" ? "Bạn đã đọc hết thông báo." : "Chưa có gì mới." });
        return;
      }

      var typeIcon = { exam: "clipboard", result: "award", streak: "flame", system: "settings", content: "book" };
      host.innerHTML = list.map(function (n) {
        return '<article class="card" style="padding:14px 16px;' + (n.read ? "" : "border-color:rgba(52,211,166,.32)") + '">' +
          '<div class="row" style="align-items:flex-start">' +
            '<span class="stat-icon" style="position:static;flex:0 0 34px">' + MV.icon(typeIcon[n.type] || "bell") + "</span>" +
            '<div style="flex:1;min-width:0">' +
              '<div class="row between"><strong class="small">' + MV.esc(n.title) + "</strong>" +
              '<span class="xs muted">' + MV.fmt.datetime(n.createdAt) + "</span></div>" +
              '<p class="small muted mb-1 mt-1">' + MV.esc(n.body) + "</p>" +
              (n.read ? '<span class="xs muted">Đã đọc</span>' : '<button class="btn btn-ghost btn-sm" data-read="' + n.id + '">Đánh dấu đã đọc</button>') +
            "</div></div></article>";
      }).join("");

      host.querySelectorAll("[data-read]").forEach(function (b) {
        b.addEventListener("click", function () {
          API.update("notifications", Number(b.dataset.read), { read: true }).then(function () { renderNotifications(); });
        });
      });
    });
  }

  function initNotifications() {
    document.getElementById("notif-filter").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-val]");
      if (!b) return;
      notifFilter = b.dataset.val;
      document.querySelectorAll("#notif-filter button").forEach(function (x) { x.classList.toggle("is-active", x === b); });
      renderNotifications();
    });

    document.getElementById("mark-all").addEventListener("click", function () {
      API.snapshot(["notifications"]).then(function (db) {
        var mine = db.notifications.filter(function (n) {
          return !n.read && (!n.userId || String(n.userId) === String(session.userId));
        });
        Promise.all(mine.map(function (n) { return API.update("notifications", n.id, { read: true }); }))
          .then(function () {
            MV.toast("Đã đánh dấu " + mine.length + " thông báo", "ok");
            renderNotifications();
          });
      });
    });

    renderNotifications();
  }

  window.addEventListener("mv:ready", function (e) {
    session = e.detail.session;
    if (page === "profile") initProfile();
    if (page === "settings") initSettings();
    if (page === "notifications") initNotifications();
  });
})();
