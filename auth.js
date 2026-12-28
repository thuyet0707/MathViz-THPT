/* Đăng nhập / Đăng ký / Quên mật khẩu */
(function () {
  "use strict";

  var page = document.body.getAttribute("data-page");

  function setError(name, on) {
    var f = document.querySelector('[data-field="' + name + '"]');
    if (f) f.classList.toggle("has-error", !!on);
  }
  function alertBox(el, msg, type) {
    if (!el) return;
    el.classList.remove("hide", "warn", "info");
    el.classList.add(type || "warn");
    el.innerHTML = MV.icon(type === "info" ? "info" : "alert") + " " + MV.esc(msg);
  }
  var reMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function drawAuthCanvas() {
    var c = document.getElementById("auth-canvas");
    if (!c || !window.MVCharts) return;
    var draw = function () {
      MVCharts.plot(c, { kind: "cubic", params: { a: -0.6, b: 0, c: 2.2, d: 0 }, showExtrema: true, xMin: -4, xMax: 4, yMin: -6, yMax: 6 });
    };
    draw();
    window.addEventListener("resize", MV.debounce(draw, 240));
  }

  /* ------------------------------------------------------------------ */
  function initLogin() {
    var form = document.getElementById("login-form");
    var btn = document.getElementById("submit-btn");
    var alertEl = document.getElementById("login-alert");
    var demoHost = document.getElementById("demo-accounts");
    var session = API.session();
    var nextParam = MV.query("next");

    /* Đã đăng nhập và đang được chuyển tới một trang cụ thể (vd. Làm bài từ Thư viện đề mẫu) */
    if (session && nextParam && /^[\w\-.]+\.html/.test(nextParam)) {
      location.replace(nextParam);
      return;
    }

    if (session) {
      alertBox(alertEl, "Bạn đang đăng nhập với " + session.name + ". Muốn vào lại bằng tài khoản khác, hãy đăng xuất trước.", "info");
    }

    API.snapshot(["users"]).then(function (db) {
      var demos = [
        { role: "Học sinh", email: "student@mathviz.vn", name: "Trần Văn Thuyết" },
        { role: "Giáo viên", email: "teacher@mathviz.vn", name: "Nguyễn Thu Hà" },
        { role: "Quản trị viên", email: "admin@mathviz.vn", name: "Phạm Minh Quản" }
      ];
      demoHost.innerHTML = demos.map(function (d) {
        var u = db.users.filter(function (x) { return x.email === d.email; })[0];
        return '<button type="button" class="demo-account" data-email="' + d.email + '">' +
          '<span class="avatar sm" style="background:' + (u ? u.avatarColor : "#34d3a6") + '">' + MV.esc(MV.init(u ? u.name : d.name)) + "</span>" +
          "<span><strong>" + d.role + "</strong> · " + d.email + "</span></button>";
      }).join("");
      demoHost.querySelectorAll("[data-email]").forEach(function (b) {
        b.addEventListener("click", function () {
          document.getElementById("email").value = b.dataset.email;
          document.getElementById("password").value = "123456";
          setError("email", false); setError("password", false);
          MV.toast("Đã điền tài khoản demo", "info", 1500);
        });
      });
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = document.getElementById("email").value.trim();
      var pw = document.getElementById("password").value;

      setError("email", !reMail.test(email));
      setError("password", pw.length < 6);
      if (!reMail.test(email) || pw.length < 6) {
        alertBox(alertEl, "Kiểm tra lại email và mật khẩu.");
        return;
      }

      btn.disabled = true;
      btn.textContent = "Đang kiểm tra…";
      API.login(email, pw).then(function (u) {
        MV.toast("Xin chào " + u.name + "!", "ok");
        var next = MV.query("next");
        var fallback = u.role === "admin" ? "admin-dashboard.html" : u.role === "teacher" ? "class-stats.html" : "lesson-view.html";
        var target = next && /^[\w\-.]+\.html/.test(next) ? next : fallback;
        setTimeout(function () { location.href = target; }, 450);
      }).catch(function (err) {
        alertBox(alertEl, err.message || "Đăng nhập thất bại");
        btn.disabled = false;
        btn.textContent = "Đăng nhập";
      });
    });
  }

  /* ------------------------------------------------------------------ */
  function initRegister() {
    var form = document.getElementById("register-form");
    var btn = document.getElementById("submit-btn");
    var alertEl = document.getElementById("register-alert");
    var pw = document.getElementById("password");
    var confirm = document.getElementById("confirm");
    var bar = document.getElementById("pw-bar");
    var hint = document.getElementById("pw-hint");

    pw.addEventListener("input", function () {
      var v = pw.value;
      var score = 0;
      if (v.length >= 6) score++;
      if (v.length >= 10) score++;
      if (/[0-9]/.test(v) && /[a-zA-Z]/.test(v)) score++;
      if (/[^a-zA-Z0-9]/.test(v)) score++;
      var pct = Math.min(100, score * 25);
      bar.style.width = pct + "%";
      bar.style.background = score <= 1 ? "var(--danger)" : score === 2 ? "var(--warn)" : "";
      hint.textContent = score <= 1 ? "Mật khẩu yếu — thêm số hoặc ký tự đặc biệt."
        : score === 2 ? "Tạm ổn — nên dài hơn 10 ký tự."
        : "Mật khẩu tốt.";
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = document.getElementById("name").value.trim();
      var email = document.getElementById("email").value.trim();
      var grade = document.getElementById("grade").value;
      var role = (document.querySelector('input[name="role"]:checked') || {}).value || "student";
      var agree = document.getElementById("agree").checked;

      var bad = false;
      if (name.length < 2) { setError("name", true); bad = true; } else setError("name", false);
      if (!reMail.test(email)) { setError("email", true); bad = true; } else setError("email", false);
      if (pw.value.length < 6) { setError("password", true); bad = true; } else setError("password", false);
      if (confirm.value !== pw.value || !confirm.value) { setError("confirm", true); bad = true; } else setError("confirm", false);

      if (bad) { alertBox(alertEl, "Còn thông tin chưa hợp lệ, kiểm tra các ô được đánh dấu đỏ."); return; }
      if (!agree) { alertBox(alertEl, "Bạn cần tick đồng ý trước khi gửi yêu cầu."); return; }

      btn.disabled = true;
      btn.textContent = "Đang gửi yêu cầu…";

      API.register({
        name: name, email: email, password: pw.value,
        role: role, grade: role === "teacher" ? null : Number(grade)
      }).then(function (u) {
        form.classList.add("hide");
        document.getElementById("register-alert").classList.add("hide");
        var box = document.createElement("div");
        box.className = "card card-flat";
        box.innerHTML =
          '<div class="state" style="padding:1rem 0">' +
            '<div class="state-icon" style="color:var(--warn);background:rgba(245,165,36,.1);border-color:rgba(245,165,36,.3)">' + MV.icon("clock") + "</div>" +
            "<h4>Đã gửi yêu cầu đăng ký</h4>" +
            '<p>Tài khoản <strong>' + MV.esc(u.email) + "</strong> đang ở trạng thái <strong>chờ duyệt</strong>. Quản trị viên xác nhận xong bạn mới đăng nhập được.</p>" +
            '<div class="row" style="justify-content:center"><a class="btn btn-primary btn-sm" href="login.html">Về trang đăng nhập</a>' +
            '<a class="btn btn-ghost btn-sm" href="../index.html">Trang chủ</a></div>' +
          "</div>" +
          '<div class="callout info small mt-2">Luồng duyệt: quản trị viên mở <strong>Quản lý tài khoản</strong> → chọn tài khoản đang chờ → Duyệt. Đây là nghiệp vụ bắt buộc trong đồ án.</div>';
        form.parentNode.insertBefore(box, form.nextSibling);
        MV.toast("Yêu cầu đăng ký đã được ghi nhận", "ok");
      }).catch(function (err) {
        alertBox(alertEl, err.message || "Không gửi được yêu cầu");
        btn.disabled = false;
        btn.textContent = "Gửi yêu cầu đăng ký";
      });
    });
  }

  /* ------------------------------------------------------------------ */
  function initForgot() {
    var form = document.getElementById("forgot-form");
    var btn = document.getElementById("submit-btn");
    var alertEl = document.getElementById("forgot-alert");
    var result = document.getElementById("forgot-result");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = document.getElementById("email").value.trim();
      if (!reMail.test(email)) { setError("email", true); alertBox(alertEl, "Email chưa đúng định dạng."); return; }
      setError("email", false);

      btn.disabled = true; btn.textContent = "Đang xử lý…";
      API.snapshot(["users"]).then(function (db) {
        var u = db.users.filter(function (x) { return x.email.toLowerCase() === email.toLowerCase(); })[0];
        btn.disabled = false; btn.textContent = "Gửi lại liên kết";

        if (!u) {
          alertBox(alertEl, "Email này chưa có trong hệ thống. Kiểm tra lại hoặc đăng ký tài khoản mới.");
          return;
        }
        alertEl.classList.add("hide");
        form.classList.add("hide");
        document.getElementById("forgot-title").textContent = "Đã gửi liên kết (mô phỏng)";
        document.getElementById("forgot-sub").textContent = "Trong môi trường đồ án, liên kết đặt lại hiển thị ngay bên dưới thay vì gửi email thật.";
        result.classList.remove("hide");
        result.innerHTML =
          '<div class="callout info">' + MV.icon("mail") + " Liên kết gửi tới <strong>" + MV.esc(email) + "</strong>:</div>" +
          '<div class="formula-line mt-1">mathviz.vn/reset?token=' + btoa(email).replace(/=/g, "") + "&uid=" + u.id + "</div>" +
          '<p class="small muted">Mật khẩu hiện tại của tài khoản demo vẫn là <span class="mono">123456</span>. Trong sản phẩm thật, bước này gọi API gửi mail và token hết hạn sau 15 phút.</p>' +
          '<a class="btn btn-primary btn-sm" href="login.html">Về trang đăng nhập</a>';
        MV.toast("Đã tạo liên kết đặt lại mật khẩu", "ok");
      }).catch(function () {
        btn.disabled = false; btn.textContent = "Gửi liên kết đặt lại";
        alertBox(alertEl, "Có lỗi khi xử lý, thử lại sau.");
      });
    });
  }

  window.addEventListener("mv:ready", function () {
    drawAuthCanvas();
    if (page === "login") initLogin();
    if (page === "register") initRegister();
    if (page === "forgot-password") initForgot();
  });
})();
