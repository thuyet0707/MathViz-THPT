/* Quản lý chuyên đề (Admin) */
(function () {
  "use strict";

  var db = { topics: [], lessons: [], questions: [] };
  var ICONS = ["chart", "sigma", "integral", "cube", "compass", "dice", "layers", "book"];
  var COLORS = ["#34d3a6", "#7c6bff", "#38bdf8", "#f5a524", "#f4526b", "#a78bfa", "#22d3ee", "#fb7185"];

  function kpi() {
    var active = db.topics.filter(function (t) { return t.status === "active"; }).length;
    var items = [
      { label: "Tổng chuyên đề", value: db.topics.length, icon: "layers" },
      { label: "Đang bật", value: active, icon: "check" },
      { label: "Bài giảng", value: db.lessons.length, icon: "book" },
      { label: "Câu hỏi", value: db.questions.length, icon: "clipboard" }
    ];
    document.getElementById("topic-kpi").innerHTML = items.map(function (it) {
      return '<div class="stat"><span class="label">' + it.label + '</span><span class="value">' + it.value + '</span>' +
        '<span class="stat-icon">' + MV.icon(it.icon) + "</span></div>";
    }).join("");
  }

  function render() {
    kpi();
    var rows = db.topics.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    document.getElementById("topic-count").textContent = rows.length + " chuyên đề";
    var host = document.getElementById("topic-table");

    host.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
      "<th class=\"num\">Thứ tự</th><th>Chuyên đề</th><th class=\"num\">Khối</th><th class=\"num\">Bài</th><th class=\"num\">Câu</th><th>Trạng thái</th><th></th></tr></thead><tbody>" +
      rows.map(function (t, i) {
        var lessons = db.lessons.filter(function (l) { return l.topicId === t.id; }).length;
        var qs = db.questions.filter(function (q) { return q.topicId === t.id; }).length;
        return '<tr><td class="num">' +
            '<button class="btn btn-quiet btn-sm" data-up="' + t.id + '" aria-label="Lên"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
            '<button class="btn btn-quiet btn-sm" data-down="' + t.id + '" aria-label="Xuống"' + (i === rows.length - 1 ? " disabled" : "") + ">↓</button></td>" +
          '<td><div class="row tight"><span class="topic-icon" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:' + t.color + '22;color:' + t.color + '">' +
            MV.icon(t.icon || "layers") + '</span><div><div class="table-title small">' + MV.esc(t.name) + '</div><div class="xs muted clamp-2">' + MV.esc(t.description) + "</div></div></div></td>" +
          '<td class="num">' + t.grade + "</td>" +
          '<td class="num">' + lessons + "</td>" +
          '<td class="num">' + qs + "</td>" +
          '<td><span class="badge ' + (t.status === "active" ? "ok" : "warn") + '">' + (t.status === "active" ? "Đang bật" : "Tạm ẩn") + "</span></td>" +
          '<td><div class="actions-cell">' +
            '<button class="btn btn-ghost btn-sm" data-edit="' + t.id + '">Sửa</button>' +
            '<button class="btn btn-ghost btn-sm" data-toggle="' + t.id + '">' + (t.status === "active" ? "Ẩn" : "Bật") + "</button>" +
            '<button class="btn btn-quiet btn-sm" data-del="' + t.id + '" aria-label="Xoá">' + MV.icon("trash") + "</button>" +
          "</div></td></tr>";
      }).join("") + "</tbody></table></div>";

    host.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { openForm(Number(b.dataset.edit)); });
    });
    host.querySelectorAll("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = db.topics.filter(function (x) { return x.id === Number(b.dataset.toggle); })[0];
        API.update("topics", t.id, { status: t.status === "active" ? "hidden" : "active" }).then(function () {
          MV.toast(t.status === "active" ? "Đã tạm ẩn chuyên đề" : "Đã bật lại chuyên đề", "ok");
          reload();
        });
      });
    });
    host.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = db.topics.filter(function (x) { return x.id === Number(b.dataset.del); })[0];
        var l = db.lessons.filter(function (x) { return x.topicId === t.id; }).length;
        MV.confirm({
          title: "Xoá chuyên đề?",
          message: l ? "Chuyên đề còn " + l + " bài giảng. Xoá chuyên đề sẽ khiến các bài này không còn chuyên đề." : "Chuyên đề sẽ bị xoá khỏi mock API.",
          okText: "Xoá", danger: true
        }).then(function (yes) {
          if (!yes) return;
          API.remove("topics", t.id).then(function () { MV.toast("Đã xoá chuyên đề", "ok"); reload(); });
        });
      });
    });
    host.querySelectorAll("[data-up]").forEach(function (b) {
      b.addEventListener("click", function () { swapOrder(Number(b.dataset.up), -1); });
    });
    host.querySelectorAll("[data-down]").forEach(function (b) {
      b.addEventListener("click", function () { swapOrder(Number(b.dataset.down), 1); });
    });
  }

  function swapOrder(id, dir) {
    var rows = db.topics.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var i = rows.findIndex(function (t) { return t.id === id; });
    var j = i + dir;
    if (j < 0 || j >= rows.length) return;
    var a = rows[i], b = rows[j];
    var oa = a.order || i + 1, ob = b.order || j + 1;
    Promise.all([
      API.update("topics", a.id, { order: ob, delay: 10 }),
      API.update("topics", b.id, { order: oa, delay: 10 })
    ]).then(function () { reload(); }).catch(function (e) { MV.toast(e.message, "err"); });
  }

  function openForm(id) {
    var t = id ? db.topics.filter(function (x) { return x.id === id; })[0] : null;
    var body =
      '<div class="field"><label for="t-name">Tên chuyên đề *</label>' +
        '<input class="input" id="t-name" value="' + MV.esc(t ? t.name : "") + '" placeholder="VD: Hàm số & đồ thị" /></div>' +
      '<div class="field"><label for="t-slug">Slug (dùng cho URL)</label>' +
        '<input class="input" id="t-slug" value="' + MV.esc(t ? t.slug : "") + '" placeholder="ham-so-do-thi" /></div>' +
      '<div class="form-row">' +
        '<div class="field"><label for="t-grade">Khối lớp</label><select class="select" id="t-grade">' +
          [10, 11, 12].map(function (g) { return '<option value="' + g + '"' + (t && t.grade === g ? " selected" : "") + ">Khối " + g + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label for="t-order">Thứ tự</label><input class="input" id="t-order" type="number" value="' + (t ? (t.order || 1) : db.topics.length + 1) + '" /></div>' +
      "</div>" +
      '<div class="field"><label for="t-desc">Mô tả</label><textarea class="textarea" id="t-desc" style="min-height:70px">' + MV.esc(t ? t.description : "") + "</textarea></div>" +
      '<div class="form-row">' +
        '<div class="field"><label for="t-icon">Biểu tượng</label><select class="select" id="t-icon">' +
          ICONS.map(function (ic) { return '<option value="' + ic + '"' + (t && t.icon === ic ? " selected" : "") + ">" + ic + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label for="t-color">Màu nhấn</label><select class="select" id="t-color">' +
          COLORS.map(function (c) { return '<option value="' + c + '"' + (t && t.color === c ? " selected" : "") + ">" + c + "</option>"; }).join("") +
        "</select></div>" +
      "</div>" +
      '<label class="check"><input type="checkbox" id="t-status"' + (!t || t.status === "active" ? " checked" : "") + " /> Đang bật (hiện với học sinh)</label>";

    var m = MV.modal({
      title: t ? "Sửa chuyên đề" : "Chuyên đề mới", wide: true, body: body,
      footer: '<button class="btn btn-ghost" data-close>Huỷ</button>' +
        '<button class="btn btn-primary" id="save-topic">' + MV.icon("save") + " Lưu chuyên đề</button>"
    });

    document.getElementById("save-topic").addEventListener("click", function () {
      var name = document.getElementById("t-name").value.trim();
      if (name.length < 3) { MV.toast("Tên chuyên đề quá ngắn", "err"); return; }
      var payload = {
        name: name,
        slug: document.getElementById("t-slug").value.trim() || name.toLowerCase().replace(/\s+/g, "-"),
        grade: Number(document.getElementById("t-grade").value),
        order: Number(document.getElementById("t-order").value) || 1,
        description: document.getElementById("t-desc").value.trim(),
        icon: document.getElementById("t-icon").value,
        color: document.getElementById("t-color").value,
        status: document.getElementById("t-status").checked ? "active" : "hidden",
        lessonCount: t ? t.lessonCount : 0
      };
      (t ? API.update("topics", t.id, payload) : API.create("topics", payload)).then(function () {
        m.close();
        MV.toast(t ? "Đã cập nhật chuyên đề" : "Đã tạo chuyên đề mới", "ok");
        reload();
      }).catch(function (e) { MV.toast(e.message, "err"); });
    });
  }

  function reload() {
    API.snapshot(["topics", "lessons", "questions"]).then(function (data) { db = data; render(); });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("topic-table").innerHTML = MV.skeletonRows(5);
    API.snapshot(["topics", "lessons", "questions"]).then(function (data) { db = data; render(); })
      .catch(function () { document.getElementById("topic-table").innerHTML = MV.state({ kind: "error", title: "Không tải được chuyên đề" }); });
    document.getElementById("new-topic").addEventListener("click", function () { openForm(null); });
  });
})();
