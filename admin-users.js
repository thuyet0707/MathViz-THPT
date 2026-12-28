/* Quản lý tài khoản (Admin) */
(function () {
  "use strict";

  var db = { users: [] };
  var STATUS_LABEL = { active: "Đang hoạt động", pending: "Chờ duyệt", blocked: "Đã khoá", rejected: "Bị từ chối" };

  function kpi() {
    var pending = db.users.filter(function (u) { return u.status === "pending"; }).length;
    var active = db.users.filter(function (u) { return u.status === "active"; }).length;
    var teachers = db.users.filter(function (u) { return u.role === "teacher"; }).length;
    var items = [
      { label: "Tổng tài khoản", value: db.users.length, icon: "users" },
      { label: "Đang hoạt động", value: active, icon: "check" },
      { label: "Chờ duyệt", value: pending, icon: "clock" },
      { label: "Giáo viên", value: teachers, icon: "graduation" }
    ];
    document.getElementById("user-kpi").innerHTML = items.map(function (it) {
      return '<div class="stat"><span class="label">' + it.label + '</span><span class="value">' + it.value + '</span>' +
        '<span class="stat-icon">' + MV.icon(it.icon) + "</span></div>";
    }).join("");
    document.getElementById("pending-badge").textContent = pending + " chờ duyệt";
  }

  function render() {
    kpi();
    var q = (document.getElementById("user-search").value || "").toLowerCase();
    var role = document.getElementById("filter-role").value;
    var status = document.getElementById("filter-status").value;

    var rows = db.users.filter(function (u) {
      if (role !== "all" && u.role !== role) return false;
      if (status !== "all" && u.status !== status) return false;
      if (q && (u.name + " " + u.email).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });

    document.getElementById("user-count").textContent = rows.length + " tài khoản";
    var host = document.getElementById("user-table");
    if (!rows.length) {
      host.innerHTML = MV.state({ icon: "users", title: "Không có tài khoản phù hợp", text: "Bỏ bộ lọc để xem toàn bộ." });
      return;
    }

    host.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
      "<th>Người dùng</th><th>Email</th><th>Vai trò</th><th>Khối</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr></thead><tbody>" +
      rows.map(function (u) {
        return "<tr>" +
          '<td><div class="row tight"><span class="avatar sm" style="background:' + u.avatarColor + '">' + MV.esc(MV.init(u.name)) + "</span>" +
            '<span class="table-title small">' + MV.esc(u.name) + "</span></div></td>" +
          '<td class="small muted">' + MV.esc(u.email) + "</td>" +
          '<td><select class="select" data-role="' + u.id + '" style="padding:5px 28px 5px 8px;font-size:var(--fs-xs)">' +
            ["student", "teacher", "admin"].map(function (r) {
              return '<option value="' + r + '"' + (u.role === r ? " selected" : "") + ">" + MV.roleLabel(r) + "</option>";
            }).join("") + "</select></td>" +
          '<td class="num xs">' + (u.grade || "—") + "</td>" +
          '<td><span class="badge ' + (u.status === "active" ? "ok" : u.status === "pending" ? "warn" : u.status === "blocked" ? "err" : "") + '">' +
            (STATUS_LABEL[u.status] || u.status) + "</span></td>" +
          '<td class="num xs">' + MV.fmt.date(u.createdAt) + "</td>" +
          '<td><div class="actions-cell">' +
            (u.status === "pending"
              ? '<button class="btn btn-primary btn-sm" data-approve="' + u.id + '">Duyệt</button>' +
                '<button class="btn btn-danger btn-sm" data-reject="' + u.id + '">Từ chối</button>'
              : u.status === "active"
                ? '<button class="btn btn-ghost btn-sm" data-block="' + u.id + '">Khoá</button>'
                : '<button class="btn btn-ghost btn-sm" data-activate="' + u.id + '">Mở</button>') +
            '<button class="btn btn-quiet btn-sm" data-del="' + u.id + '" aria-label="Xoá">' + MV.icon("trash") + "</button>" +
          "</div></td></tr>";
      }).join("") + "</tbody></table></div>";

    bind(host);
  }

  function update(id, patch, msg) {
    return API.update("users", id, patch).then(function () {
      MV.toast(msg, "ok");
      reload();
    }).catch(function (e) { MV.toast(e.message, "err"); });
  }

  function bind(host) {
    host.querySelectorAll("[data-approve]").forEach(function (b) {
      b.addEventListener("click", function () { update(Number(b.dataset.approve), { status: "active" }, "Đã duyệt tài khoản"); });
    });
    host.querySelectorAll("[data-reject]").forEach(function (b) {
      b.addEventListener("click", function () {
        MV.confirm({ title: "Từ chối đăng ký?", message: "Người dùng sẽ không thể đăng nhập với tài khoản này.", okText: "Từ chối", danger: true })
          .then(function (yes) { if (yes) update(Number(b.dataset.reject), { status: "rejected" }, "Đã từ chối tài khoản"); });
      });
    });
    host.querySelectorAll("[data-block]").forEach(function (b) {
      b.addEventListener("click", function () { update(Number(b.dataset.block), { status: "blocked" }, "Đã khoá tài khoản"); });
    });
    host.querySelectorAll("[data-activate]").forEach(function (b) {
      b.addEventListener("click", function () { update(Number(b.dataset.activate), { status: "active" }, "Đã mở lại tài khoản"); });
    });
    host.querySelectorAll("[data-role]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        update(Number(sel.dataset.role), { role: sel.value }, "Đã đổi vai trò thành " + MV.roleLabel(sel.value));
      });
    });
    host.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var u = db.users.filter(function (x) { return x.id === Number(b.dataset.del); })[0];
        if (u && u.id === (API.session() || {}).userId) { MV.toast("Không thể xoá tài khoản đang đăng nhập", "err"); return; }
        MV.confirm({ title: "Xoá tài khoản?", message: "Tài khoản và dữ liệu liên quan sẽ bị xoá khỏi mock API.", okText: "Xoá", danger: true })
          .then(function (yes) {
            if (!yes) return;
            API.remove("users", Number(b.dataset.del)).then(function () { MV.toast("Đã xoá tài khoản", "ok"); reload(); });
          });
      });
    });
  }

  function reload() {
    API.snapshot(["users"]).then(function (data) { db = data; render(); });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("user-table").innerHTML = MV.skeletonRows(6);
    API.snapshot(["users"]).then(function (data) { db = data; render(); })
      .catch(function () { document.getElementById("user-table").innerHTML = MV.state({ kind: "error", title: "Không tải được danh sách tài khoản" }); });

    document.getElementById("user-search").addEventListener("input", MV.debounce(render, 200));
    document.getElementById("filter-role").addEventListener("change", render);
    document.getElementById("filter-status").addEventListener("change", render);
  });
})();
