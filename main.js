/* ==========================================================================
   MathViz THPT — Lõi giao diện
   Icon SVG, helper DOM, khung ứng dụng (sidebar + topbar), theme, toast, modal,
   kiểm soát vai trò, và khởi động trang.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------ Icon ------------------------------ */
  var ICONS = {
    chart: '<path d="M3 3v18h18"/><path d="m7 14 3-3 3 3 4-5"/>',
    sigma: '<path d="M18 4H6l7 8-7 8h12"/>',
    integral: '<path d="M17 4c-2 0-3 1.5-3 4v8c0 2.5-1 4-3 4"/><path d="M13 8h5"/>',
    cube: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5"/><path d="M12 12v10"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1"/><circle cx="15.5" cy="15.5" r="1"/><circle cx="12" cy="12" r="1"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
    library: '<path d="M4 4h5v16H4z"/><path d="M10 4h5v16h-5z"/><path d="m16.5 5 4 15"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 5.5a3 3 0 0 1 0 5.6"/><path d="M18.5 15.5A6 6 0 0 1 22 21"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.2a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 3h16"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="m12 3 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3 1.2-6.5L2.5 9.9 9 9z"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7L11 5"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8"/><path d="m17 4 3 3"/><path d="m14 7 3 3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m9 14-2 7 5-3 5 3-2-7"/>',
    flame: '<path d="M12 3c3 4 5 5.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-5 0 2 1 3 2 3 1-3 1-5 1-7z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M7 3v6h9"/><path d="M17 21v-7H7v7"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    flag: '<path d="M4 21V4h9l1 2h6v10h-7l-1-2H4"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9"/><path d="M3 3v6h6"/>',
    graduation: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.6-1.5 1.1-1.5 2"/><path d="M12 17h.01"/>',
    wifi: '<path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5.5 5.5 0 0 1 7 0"/><path d="M12 19h.01"/>'
  };

  function icon(name, cls) {
    var body = ICONS[name] || ICONS.info;
    return '<svg class="' + (cls || "ic") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  /* ------------------------------ Helper ------------------------------ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function initials(name) {
    var parts = String(name || "?").trim().split(/\s+/);
    return (parts[0] || "?").charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : "");
  }
  var fmt = {
    date: function (iso) {
      if (!iso) return "—";
      var d = new Date(iso);
      if (isNaN(d)) return "—";
      return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
    },
    datetime: function (iso) {
      if (!iso) return "—";
      var d = new Date(iso);
      if (isNaN(d)) return "—";
      return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }) + " · " +
             d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    },
    clock: function (sec) {
      sec = Math.max(0, Math.floor(sec));
      var m = Math.floor(sec / 60), s = sec % 60;
      return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    },
    num: function (n, digits) {
      if (n == null || isNaN(n)) return "—";
      return Number(n).toFixed(digits == null ? 1 : digits).replace(".", ",");
    },
    pct: function (n) { return Math.round(Number(n) || 0) + "%"; }
  };
  function debounce(fn, ms) {
    var t; return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms || 250); };
  }
  function roleLabel(role) {
    return { admin: "Quản trị viên", teacher: "Giáo viên", student: "Học sinh", guest: "Khách" }[role] || "Khách";
  }
  function diffLabel(d) { return { easy: "Cơ bản", medium: "Trung bình", hard: "Nâng cao" }[d] || d; }

  /* ------------------------------ Toast ------------------------------ */
  function toast(msg, type, ms) {
    var stack = $("#toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "toast-stack";
      stack.className = "toast-stack";
      document.body.appendChild(stack);
    }
    var ico = type === "err" ? "alert" : type === "info" ? "info" : "check";
    var node = document.createElement("div");
    node.className = "toast " + (type || "ok");
    node.setAttribute("role", "status");
    node.innerHTML = icon(ico) + "<div>" + esc(msg) + "</div>";
    stack.appendChild(node);
    setTimeout(function () {
      node.classList.add("is-out");
      setTimeout(function () { node.remove(); }, 220);
    }, ms || 3200);
  }

  /* ------------------------------ Âm thanh ------------------------------ */
  var audioCtx = null;
  function beep(kind) {
    try {
      if (!API.prefs().sound) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      var seq = kind === "ok" ? [[660, 0], [880, 0.09]] : kind === "err" ? [[300, 0], [220, 0.09]] : [[520, 0]];
      seq.forEach(function (pair) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = pair[0];
        gain.gain.setValueAtTime(0.0001, now + pair[1]);
        gain.gain.exponentialRampToValueAtTime(0.09, now + pair[1] + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + pair[1] + 0.12);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(now + pair[1]); osc.stop(now + pair[1] + 0.14);
      });
    } catch (e) { /* trình duyệt chặn phát tiếng thì bỏ qua */ }
  }

  /* ------------------------------ Modal ------------------------------ */
  var openModals = [];
  function modal(opts) {
    var backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML =
      '<div class="modal ' + (opts.wide ? "wide" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || "Hộp thoại") + '">' +
        '<div class="modal-head"><h3>' + esc(opts.title || "") + '</h3>' +
          '<button class="icon-btn" data-close aria-label="Đóng">' + icon("close") + "</button></div>" +
        '<div class="modal-body">' + (opts.body || "") + "</div>" +
        (opts.footer === false ? "" : '<div class="modal-foot">' + (opts.footer || '<button class="btn btn-ghost" data-close>Đóng</button>') + "</div>") +
      "</div>";
    document.body.appendChild(backdrop);
    document.body.style.overflow = "hidden";
    var api = {
      el: backdrop,
      body: $(".modal-body", backdrop),
      close: function () {
        backdrop.remove();
        openModals = openModals.filter(function (m) { return m !== api; });
        if (!openModals.length) document.body.style.overflow = "";
      }
    };
    openModals.push(api);
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop || e.target.closest("[data-close]")) api.close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && openModals[openModals.length - 1] === api) api.close();
    });
    requestAnimationFrame(function () { backdrop.classList.add("is-open"); });
    if (opts.onMount) opts.onMount(api);
    return api;
  }

  function confirmDialog(opts) {
    return new Promise(function (resolve) {
      var m = modal({
        title: opts.title || "Xác nhận",
        body: '<p class="mb-0">' + esc(opts.message || "") + "</p>",
        footer: '<button class="btn btn-ghost" data-close>Huỷ</button>' +
                '<button class="btn ' + (opts.danger ? "btn-danger" : "btn-primary") + '" data-ok>' + esc(opts.okText || "Đồng ý") + "</button>"
      });
      $("[data-ok]", m.el).addEventListener("click", function () { m.close(); resolve(true); });
      m.el.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) resolve(false); });
    });
  }

  /* ------------------------------ Shell ------------------------------ */
  var NAV = {
    public: [
      { group: "Khám phá", items: [
        { href: "../index.html", label: "Trang chủ", icon: "home", page: "index" },
        { href: "topics.html", label: "Chuyên đề", icon: "layers", page: "topics" },
        { href: "sample-library.html", label: "Thư viện đề mẫu", icon: "library", page: "sample-library" }
      ] },
      { group: "Tài khoản", items: [
        { href: "login.html", label: "Đăng nhập", icon: "lock", page: "login" },
        { href: "register.html", label: "Đăng ký", icon: "user", page: "register" }
      ] }
    ],
    student: [
      { group: "Học tập", items: [
        { href: "lesson-view.html", label: "Bài giảng", icon: "book", page: "lesson-view" },
        { href: "quiz-taking.html", label: "Luyện trắc nghiệm", icon: "target", page: "quiz-taking" },
        { href: "mock-exam.html", label: "Thi thử", icon: "clock", page: "mock-exam" },
        { href: "my-progress.html", label: "Tiến độ của tôi", icon: "activity", page: "my-progress" },
        { href: "formula-sheet.html", label: "Sổ tay công thức", icon: "clipboard", page: "formula-sheet" }
      ] },
      { group: "Khám phá", items: [
        { href: "topics.html", label: "Chuyên đề", icon: "layers", page: "topics" },
        { href: "sample-library.html", label: "Thư viện đề mẫu", icon: "library", page: "sample-library" },
        { href: "notifications.html", label: "Thông báo", icon: "bell", page: "notifications" }
      ] },
      { group: "Tài khoản", items: [
        { href: "profile.html", label: "Hồ sơ", icon: "user", page: "profile" },
        { href: "settings.html", label: "Cài đặt", icon: "settings", page: "settings" }
      ] }
    ],
    teacher: [
      { group: "Giảng dạy", items: [
        { href: "lesson-editor.html", label: "Soạn bài giảng", icon: "edit", page: "lesson-editor" },
        { href: "question-bank.html", label: "Ngân hàng câu hỏi", icon: "layers", page: "question-bank" },
        { href: "exam-manager.html", label: "Quản lý đề & chấm", icon: "clipboard", page: "exam-manager" },
        { href: "class-stats.html", label: "Thống kê lớp", icon: "chart", page: "class-stats" }
      ] },
      { group: "Nội dung", items: [
        { href: "topics.html", label: "Chuyên đề", icon: "book", page: "topics" },
        { href: "sample-library.html", label: "Thư viện đề mẫu", icon: "library", page: "sample-library" },
        { href: "notifications.html", label: "Thông báo", icon: "bell", page: "notifications" }
      ] },
      { group: "Tài khoản", items: [
        { href: "profile.html", label: "Hồ sơ", icon: "user", page: "profile" },
        { href: "settings.html", label: "Cài đặt", icon: "settings", page: "settings" }
      ] }
    ],
    admin: [
      { group: "Hệ thống", items: [
        { href: "admin-dashboard.html", label: "Bảng điều khiển", icon: "grid", page: "admin-dashboard" },
        { href: "admin-users.html", label: "Quản lý tài khoản", icon: "users", page: "admin-users" },
        { href: "admin-topics.html", label: "Quản lý chuyên đề", icon: "layers", page: "admin-topics" }
      ] },
      { group: "Nội dung", items: [
        { href: "lesson-view.html", label: "Xem bài giảng", icon: "book", page: "lesson-view" },
        { href: "class-stats.html", label: "Thống kê lớp", icon: "chart", page: "class-stats" },
        { href: "notifications.html", label: "Thông báo", icon: "bell", page: "notifications" }
      ] },
      { group: "Tài khoản", items: [
        { href: "profile.html", label: "Hồ sơ", icon: "user", page: "profile" },
        { href: "settings.html", label: "Cài đặt", icon: "settings", page: "settings" }
      ] }
    ]
  };

  function themeApply(theme) {
    document.documentElement.setAttribute("data-theme", theme === "light" ? "light" : "dark");
  }
  function themeToggle() {
    var cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    var next = cur === "light" ? "dark" : "light";
    themeApply(next);
    API.savePrefs({ theme: next });
    var btn = $("#theme-toggle");
    if (btn) btn.innerHTML = icon(next === "light" ? "moon" : "sun");
  }

  function renderShell(session, user) {
    var page = document.body.getAttribute("data-page") || "";
    var role = session ? session.role : "public";
    var nav = NAV[role] || NAV.public;

    var sideHost = $("#app-sidebar");
    if (sideHost) {
      var groups = nav.map(function (g) {
        return '<div class="nav-group"><div class="nav-label">' + esc(g.group) + "</div>" +
          g.items.map(function (it) {
            var active = it.page === page ? " is-active" : "";
            var count = it.page === "notifications" ? '<span class="nav-count" data-notif-count></span>' : "";
            return '<a class="nav-link' + active + '" href="' + it.href + '"' +
              (it.page === page ? ' aria-current="page"' : "") + ">" + icon(it.icon) +
              "<span>" + esc(it.label) + "</span>" + count + "</a>";
          }).join("") + "</div>";
      }).join("");

      sideHost.className = "sidebar";
      sideHost.innerHTML =
        '<a class="brand" href="../index.html" aria-label="MathViz THPT — trang chủ">' +
          '<span class="brand-mark">' + icon("sigma") + "</span>" +
          '<span class="brand-text"><strong>MathViz THPT</strong><span>Học Toán bằng hình ảnh</span></span>' +
        "</a>" + groups +
        '<div class="sidebar-foot">' +
          (session
            ? '<div class="role-card">' +
                '<span class="avatar" style="background:' + esc(user && user.avatarColor || "#34d3a6") + '">' + esc(initials(session.name)) + "</span>" +
                '<span class="meta"><strong>' + esc(session.name) + "</strong><span>" + roleLabel(session.role) + "</span></span>" +
                '<button class="icon-btn" id="logout-btn" title="Đăng xuất" aria-label="Đăng xuất" style="margin-left:auto;width:32px;height:32px">' + icon("logout") + "</button>" +
              "</div>"
            : '<a class="btn btn-primary btn-block" href="login.html">' + icon("lock") + " Đăng nhập</a>" +
              '<p class="xs muted center mt-1 mb-0">Chưa có tài khoản? <a href="register.html">Đăng ký</a></p>') +
        "</div>";
    }

    var topHost = $("#app-topbar");
    if (topHost) {
      var title = document.body.getAttribute("data-title") || "";
      var crumb = document.body.getAttribute("data-crumb") || "MathViz THPT";
      topHost.className = "topbar";
      topHost.innerHTML =
        '<button class="icon-btn menu-toggle" id="menu-toggle" aria-label="Mở menu">' + icon("menu") + "</button>" +
        '<div><div class="crumb">' + esc(crumb) + "</div><h1>" + esc(title) + "</h1></div>" +
        '<div class="topbar-actions">' +
          '<button class="icon-btn" id="theme-toggle" aria-label="Đổi chế độ sáng/tối">' + icon(document.documentElement.getAttribute("data-theme") === "light" ? "moon" : "sun") + "</button>" +
          (session ? '<a class="icon-btn" href="notifications.html" aria-label="Thông báo" style="position:relative">' + icon("bell") + '<span class="dot hide" data-notif-dot></span></a>' : "") +
          (session ? '<a class="row tight" href="profile.html" style="gap:8px"><span class="avatar sm" style="background:' + esc(user && user.avatarColor || "#34d3a6") + '">' + esc(initials(session.name)) + "</span>" +
            '<span class="small hide-sm" style="font-weight:600">' + esc(session.name.split(" ").slice(-1)[0]) + "</span></a>" : "") +
        "</div>";

      var mt = $("#menu-toggle");
      if (mt) mt.addEventListener("click", function () {
        var sb = $("#app-sidebar");
        var bd = $("#drawer-backdrop");
        sb.classList.toggle("is-open");
        if (bd) bd.classList.toggle("is-open", sb.classList.contains("is-open"));
      });
      var tgl = $("#theme-toggle");
      if (tgl) tgl.addEventListener("click", themeToggle);
      var lo = $("#logout-btn");
      if (lo) lo.addEventListener("click", function () {
        API.logout();
        toast("Đã đăng xuất", "info");
        setTimeout(function () { location.href = "../index.html"; }, 500);
      });
    }

    /* Nút đăng xuất ở sidebar mobile + backdrop */
    if (!document.getElementById("drawer-backdrop")) {
      var bd = document.createElement("div");
      bd.id = "drawer-backdrop";
      bd.className = "drawer-backdrop";
      bd.addEventListener("click", function () {
        $("#app-sidebar").classList.remove("is-open");
        bd.classList.remove("is-open");
      });
      document.body.appendChild(bd);
    }
  }

  async function refreshBadges(session) {
    if (!session) return;
    try {
      var r = await API.list("notifications", { filter: function (n) {
        return (!n.userId || String(n.userId) === String(session.userId));
      } });
      var unread = r.items.filter(function (n) { return !n.read; }).length;
      var dot = $("[data-notif-dot]");
      if (dot) dot.classList.toggle("hide", unread === 0);
      $$("[data-notif-count]").forEach(function (el) {
        el.textContent = unread || "";
        el.style.display = unread ? "" : "none";
      });
    } catch (e) { /* bỏ qua */ }
  }

  /* ------------------------------ Guard ------------------------------ */
  function guard(session) {
    var need = document.body.getAttribute("data-require");
    if (!need) return true;
    var allowed = need.split(",").map(function (s) { return s.trim(); });
    if (!session) {
      var next = location.pathname.split("/").pop() + location.search;
      location.replace("login.html?next=" + encodeURIComponent(next));
      return false;
    }
    if (allowed.indexOf(session.role) < 0 && allowed.indexOf("any") < 0) {
      location.replace("403.html?role=" + encodeURIComponent(session.role));
      return false;
    }
    return true;
  }

  /* ------------------------------ Trạng thái ------------------------------ */
  function stateHTML(opts) {
    opts = opts || {};
    var kind = opts.kind || "empty";
    var ico = kind === "error" ? "alert" : kind === "loading" ? "refresh" : opts.icon || "info";
    return '<div class="state ' + kind + '">' +
      '<div class="state-icon">' + icon(ico) + "</div>" +
      "<h4>" + esc(opts.title || "Chưa có dữ liệu") + "</h4>" +
      (opts.text ? "<p>" + esc(opts.text) + "</p>" : "") +
      (opts.action ? '<div class="mt-1">' + opts.action + "</div>" : "") +
      "</div>";
  }
  function skeletonCards(n, height) {
    var out = "";
    for (var i = 0; i < (n || 3); i++) {
      out += '<div class="card skeleton-card"><div class="skeleton h-16" style="width:40%"></div>' +
        '<div class="skeleton h-24" style="width:80%"></div>' +
        '<div class="skeleton h-16" style="width:60%"></div></div>';
    }
    return '<div class="grid grid-auto">' + out + "</div>";
  }
  function skeletonRows(n) {
    var out = "";
    for (var i = 0; i < (n || 5); i++) out += '<div class="skeleton h-24 mb-1"></div>';
    return out;
  }

  /* ------------------------------ Boot ------------------------------ */
  var MV = {
    ROOT: null, icon: icon, $: $, $$: $$, esc: esc, fmt: fmt, init: initials,
    toast: toast, modal: modal, confirm: confirmDialog, beep: beep,
    roleLabel: roleLabel, diffLabel: diffLabel, debounce: debounce,
    state: stateHTML, skeletonCards: skeletonCards, skeletonRows: skeletonRows,
    session: null, user: null,
    go: function (page) { location.href = page; },
    query: function (k) { return new URLSearchParams(location.search).get(k); }
  };
  window.MV = MV;

  function motionApply(on) {
    document.documentElement.setAttribute("data-motion", on ? "reduce" : "normal");
    document.documentElement.style.scrollBehavior = on ? "auto" : "";
  }

  function installSkipLink() {
    var main = document.querySelector("main");
    if (!main) return;
    if (!main.id) main.id = "main-content";
    main.setAttribute("tabindex", "-1");
    if (document.querySelector(".skip-link")) return;
    var a = document.createElement("a");
    a.className = "skip-link";
    a.href = "#" + main.id;
    a.textContent = "Bỏ qua thanh menu — tới nội dung chính";
    document.body.insertBefore(a, document.body.firstChild);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") return;
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(API.ROOT + "sw.js").catch(function () { /* không chặn trang khi đăng ký lỗi */ });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var prefs = API.prefs();
    themeApply(prefs.theme);
    motionApply(!!prefs.reduceMotion);
    installSkipLink();
    registerServiceWorker();
    API.on("prefs", function (p) { if (p) motionApply(!!p.reduceMotion); });

    var session = API.session();
    MV.session = session;

    if (document.body.hasAttribute("data-require") || document.getElementById("app-sidebar")) {
      if (!guard(session)) return;
    }
    renderShell(session, null);

    API.init().then(function () {
      return API.currentUser();
    }).then(function (user) {
      MV.user = user;
      if (user && document.getElementById("app-sidebar")) renderShell(MV.session, user);
      refreshBadges(MV.session);
      document.body.classList.add("is-ready");
      window.dispatchEvent(new CustomEvent("mv:ready", { detail: { user: user, session: MV.session } }));
    }).catch(function (err) {
      console.error(err);
      toast("Không tải được dữ liệu giả lập", "err");
    });

    API.on("session", function (s) { MV.session = s; });
  });

  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-scroll]");
    if (link) {
      var target = document.querySelector(link.getAttribute("data-scroll"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
})();
