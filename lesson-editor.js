/* Soạn bài giảng (Giáo viên) */
(function () {
  "use strict";

  var db = { lessons: [], topics: [], questions: [] };
  var selectedId = null;

  var GRAPH_TYPES = [
    { v: "cubic", l: "Bậc ba" }, { v: "quadratic", l: "Bậc hai" }, { v: "rational", l: "Phân thức" },
    { v: "exp", l: "Mũ" }, { v: "log", l: "Lôgarit" }, { v: "area", l: "Diện tích dưới parabol" }
  ];

  function stats() {
    var pub = db.lessons.filter(function (l) { return l.status === "published"; }).length;
    var draft = db.lessons.filter(function (l) { return l.status === "draft"; }).length;
    var sample = db.lessons.filter(function (l) { return l.isSample; }).length;
    var items = [
      { label: "Tổng bài giảng", value: db.lessons.length, icon: "book" },
      { label: "Đã phát hành", value: pub, icon: "check" },
      { label: "Bản nháp", value: draft, icon: "edit" },
      { label: "Bài mẫu công khai", value: sample, icon: "eye" }
    ];
    document.getElementById("lesson-stats").innerHTML = items.map(function (it) {
      return '<div class="stat"><span class="label">' + it.label + '</span><span class="value">' + it.value + '</span>' +
        '<span class="stat-icon">' + MV.icon(it.icon) + "</span></div>";
    }).join("");
  }

  function render() {
    stats();
    var topic = document.getElementById("filter-topic").value;
    var q = (document.getElementById("lesson-search").value || "").toLowerCase();
    var rows = db.lessons.filter(function (l) {
      if (topic !== "all" && String(l.topicId) !== topic) return false;
      if (q && l.title.toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var host = document.getElementById("lesson-table");
    if (!rows.length) {
      host.innerHTML = MV.state({ icon: "book", title: "Chưa có bài giảng", text: "Tạo bài giảng mới hoặc bỏ bộ lọc.",
        action: '<button class="btn btn-primary btn-sm" id="empty-new">+ Bài giảng mới</button>' });
      var en = document.getElementById("empty-new");
      if (en) en.addEventListener("click", function () { openForm(null); });
      return;
    }

    host.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
      "<th>Bài giảng</th><th>Chuyên đề</th><th class=\"num\">Phút</th><th>Trạng thái</th><th>Hình minh hoạ</th><th></th>" +
      "</tr></thead><tbody>" +
      rows.map(function (l) {
        var t = db.topics.filter(function (x) { return x.id === l.topicId; })[0];
        return '<tr data-row="' + l.id + '" style="cursor:pointer">' +
          '<td><div class="table-title">' + MV.esc(l.title) + (l.isSample ? ' <span class="badge info plain">Mẫu</span>' : "") + "</div>" +
            '<div class="xs muted clamp-2">' + MV.esc(l.summary) + "</div></td>" +
          "<td>" + MV.esc(t ? t.name : "—") + "</td>" +
          '<td class="num">' + l.durationMin + "</td>" +
          '<td><span class="badge ' + (l.status === "published" ? "ok" : "warn") + '">' + (l.status === "published" ? "Đã phát hành" : "Bản nháp") + "</span></td>" +
          '<td><span class="chip">' + MV.esc(((GRAPH_TYPES.filter(function (g) { return g.v === (l.graph && l.graph.type); })[0]) || {}).l || "—") + "</span></td>" +
          '<td><div class="actions-cell">' +
            '<button class="btn btn-ghost btn-sm" data-edit="' + l.id + '">Sửa</button>' +
            (l.status === "published"
              ? '<button class="btn btn-ghost btn-sm" data-unpub="' + l.id + '">Gỡ</button>'
              : '<button class="btn btn-ghost btn-sm" data-pub="' + l.id + '">Phát hành</button>') +
            '<button class="btn btn-quiet btn-sm" data-del="' + l.id + '">' + MV.icon("trash") + "</button>" +
          "</div></td></tr>";
      }).join("") + "</tbody></table></div>";

    host.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); openForm(Number(b.dataset.edit)); });
    });
    host.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); removeLesson(Number(b.dataset.del)); });
    });
    host.querySelectorAll("[data-pub]").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); togglePub(Number(b.dataset.pub), "published"); });
    });
    host.querySelectorAll("[data-unpub]").forEach(function (b) {
      b.addEventListener("click", function (ev) { ev.stopPropagation(); togglePub(Number(b.dataset.unpub), "draft"); });
    });
    host.querySelectorAll("[data-row]").forEach(function (tr) {
      tr.addEventListener("click", function () { preview(Number(tr.dataset.row)); });
    });

    if (selectedId) preview(selectedId);
  }

  function preview(id) {
    var l = db.lessons.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    selectedId = id;
    document.getElementById("preview-badge").textContent = l.status === "published" ? "Đã phát hành" : "Bản nháp";
    document.getElementById("preview-content").innerHTML =
      "<h3 style=\"margin-top:0\">" + MV.esc(l.title) + "</h3>" +
      '<div class="row tight mb-2"><span class="chip">' + l.durationMin + ' phút</span><span class="chip">' +
        MV.esc((db.topics.filter(function (t) { return t.id === l.topicId; })[0] || {}).name || "") + "</span></div>" +
      "<p>" + MV.esc(l.summary) + "</p>" +
      (l.content.theory || []).map(function (p) { return "<p>" + MV.esc(p) + "</p>"; }).join("");

    var canvas = document.getElementById("preview-canvas");
    var g = l.graph || {};
    MVCharts && MVCharts.plot(canvas, { kind: ["cubic", "quadratic", "rational", "exp", "log", "area"].indexOf(g.type) >= 0 ? g.type : "cubic", params: g.params || { a: 1, b: -3, c: 0, d: 2 }, showExtrema: true });
  }

  function togglePub(id, status) {
    API.update("lessons", id, { status: status }).then(function () {
      MV.toast(status === "published" ? "Đã phát hành bài giảng" : "Đã chuyển về bản nháp", "ok");
      reload();
    }).catch(function (e) { MV.toast(e.message, "err"); });
  }

  function removeLesson(id) {
    MV.confirm({ title: "Xoá bài giảng?", message: "Bài giảng sẽ bị xoá khỏi mock API. Câu hỏi liên quan vẫn giữ lại.", okText: "Xoá", danger: true })
      .then(function (yes) {
        if (!yes) return;
        API.remove("lessons", id).then(function () {
          MV.toast("Đã xoá bài giảng", "ok");
          reload();
        }).catch(function (e) { MV.toast(e.message, "err"); });
      });
  }

  function openForm(id) {
    var l = id ? db.lessons.filter(function (x) { return x.id === id; })[0] : null;
    var c = (l && l.content) || { theory: [], examples: [], tips: [] };
    var g = (l && l.graph) || { type: "cubic", params: { a: 1, b: -3, c: 0, d: 2 } };

    var body =
      '<div class="form-row">' +
        '<div class="field" style="grid-column:span 2"><label for="f-title">Tiêu đề bài giảng *</label>' +
          '<input class="input" id="f-title" value="' + MV.esc(l ? l.title : "") + '" placeholder="VD: Khảo sát hàm số bậc ba" /></div>' +
        '<div class="field"><label for="f-topic">Chuyên đề *</label><select class="select" id="f-topic">' +
          db.topics.map(function (t) { return '<option value="' + t.id + '"' + (l && l.topicId === t.id ? " selected" : "") + ">" + MV.esc(t.name) + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label for="f-dur">Thời lượng (phút)</label><input class="input" id="f-dur" type="number" min="5" max="180" value="' + (l ? l.durationMin : 45) + '" /></div>' +
        '<div class="field"><label for="f-status">Trạng thái</label><select class="select" id="f-status">' +
          '<option value="draft"' + (!l || l.status === "draft" ? " selected" : "") + ">Bản nháp</option>" +
          '<option value="published"' + (l && l.status === "published" ? " selected" : "") + ">Phát hành</option></select></div>" +
      "</div>" +
      '<div class="field"><label for="f-summary">Tóm tắt hiển thị ở danh sách</label>' +
        '<textarea class="textarea" id="f-summary" style="min-height:70px" placeholder="Một câu mô tả nội dung bài">' + MV.esc(l ? l.summary : "") + "</textarea></div>" +
      '<div class="field"><label for="f-theory">Lý thuyết (mỗi dòng là một ý)</label>' +
        '<textarea class="textarea" id="f-theory" placeholder="Hàm bậc ba có dạng y = ax³ + bx² + cx + d…">' + MV.esc((c.theory || []).join("\n")) + "</textarea></div>" +
      '<div class="field"><label for="f-examples">Ví dụ (mỗi dòng một ví dụ)</label>' +
        '<textarea class="textarea" id="f-examples" placeholder="Ví dụ 1. Khảo sát y = x³ − 3x² + 2…">' + MV.esc((c.examples || []).join("\n")) + "</textarea></div>" +
      '<div class="field"><label for="f-tips">Mẹo &amp; bẫy (mỗi dòng một ý)</label>' +
        '<textarea class="textarea" id="f-tips" style="min-height:70px" placeholder="Đổi dấu a làm đồ thị lật chiều…">' + MV.esc((c.tips || []).join("\n")) + "</textarea></div>" +
      '<div class="form-row">' +
        '<div class="field"><label for="f-gtype">Dạng đồ thị minh hoạ</label><select class="select" id="f-gtype">' +
          GRAPH_TYPES.map(function (gt) { return '<option value="' + gt.v + '"' + (g.type === gt.v ? " selected" : "") + ">" + gt.l + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label for="f-ga">Hệ số a</label><input class="input" id="f-ga" type="number" step="0.1" value="' + ((g.params || {}).a != null ? g.params.a : 1) + '" /></div>' +
        '<div class="field"><label for="f-gb">Hệ số b</label><input class="input" id="f-gb" type="number" step="0.1" value="' + ((g.params || {}).b != null ? g.params.b : -3) + '" /></div>' +
      "</div>" +
      '<label class="check"><input type="checkbox" id="f-sample"' + (l && l.isSample ? " checked" : "") + " /> Hiển thị ở thư viện bài mẫu cho khách</label>" +
      '<div class="callout info small mt-2">' + MV.icon("info") + " Nội dung lưu vào mock API, hiển thị ngay ở màn hình Bài giảng của học sinh nếu trạng thái là Phát hành.</div>";

    var m = MV.modal({
      title: l ? "Sửa bài giảng" : "Bài giảng mới",
      wide: true, body: body,
      footer: '<button class="btn btn-ghost" data-close>Huỷ</button>' +
        '<button class="btn btn-primary" id="save-lesson">' + MV.icon("save") + " Lưu bài giảng</button>"
    });

    document.getElementById("save-lesson").addEventListener("click", function () {
      var title = document.getElementById("f-title").value.trim();
      if (title.length < 4) { MV.toast("Tiêu đề quá ngắn", "err"); return; }
      var newTheory = document.getElementById("f-theory").value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      var newExamples = document.getElementById("f-examples").value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      var newTips = document.getElementById("f-tips").value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      var oldContent = (l && l.content) || {};
      var oldTheory = oldContent.theory || [];
      var oldExamples = oldContent.examples || [];
      /* Giữ nguyên các block nội dung phong phú (bảng, công thức, ghi chú…) nếu phần chữ tương ứng không bị sửa */
      var sameArr = function (a, b) { return a.length === b.length && a.every(function (v, i) { return v === b[i]; }); };
      var content = {
        theory: newTheory, examples: newExamples, tips: newTips,
        blocks: sameArr(newTheory, oldTheory) ? (oldContent.blocks || []) : [],
        exampleBlocks: sameArr(newExamples, oldExamples) ? (oldContent.exampleBlocks || []) : []
      };
      var oldGraph = (l && l.graph) || {};
      var oldParams = oldGraph.params || {};
      var newA = document.getElementById("f-ga").value === "" ? 1 : Number(document.getElementById("f-ga").value);
      var newB = document.getElementById("f-gb").value === "" ? 0 : Number(document.getElementById("f-gb").value);
      var payload = {
        title: title,
        topicId: Number(document.getElementById("f-topic").value),
        durationMin: Number(document.getElementById("f-dur").value) || 45,
        status: document.getElementById("f-status").value,
        summary: document.getElementById("f-summary").value.trim() || "Bài giảng chuyên đề.",
        isSample: document.getElementById("f-sample").checked,
        content: content,
        graph: {
          type: document.getElementById("f-gtype").value,
          params: {
            a: newA, b: newB,
            c: oldParams.c == null ? 0 : oldParams.c,
            d: oldParams.d == null ? 2 : oldParams.d
          }
        }
      };
      var p = l ? API.update("lessons", l.id, payload) : API.create("lessons", payload);
      p.then(function (row) {
        m.close();
        MV.toast(l ? "Đã cập nhật bài giảng" : "Đã tạo bài giảng mới", "ok");
        selectedId = row.id;
        reload();
      }).catch(function (e) { MV.toast(e.message, "err"); });
    });
  }

  function reload() {
    API.snapshot(["lessons", "topics", "questions"]).then(function (data) {
      db = data;
      render();
    });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("lesson-table").innerHTML = MV.skeletonRows(5);
    API.snapshot(["lessons", "topics", "questions"]).then(function (data) {
      db = data;
      document.getElementById("filter-topic").innerHTML = '<option value="all">Mọi chuyên đề</option>' +
        db.topics.map(function (t) { return '<option value="' + t.id + '">' + MV.esc(t.name) + "</option>"; }).join("");
      render();
    }).catch(function () {
      document.getElementById("lesson-table").innerHTML = MV.state({ kind: "error", title: "Không tải được dữ liệu" });
    });

    document.getElementById("new-lesson").addEventListener("click", function () { openForm(null); });
    document.getElementById("filter-topic").addEventListener("change", render);
    document.getElementById("lesson-search").addEventListener("input", MV.debounce(render, 200));
  });
})();
