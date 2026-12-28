/* Quản lý đề & chấm (Giáo viên) */
(function () {
  "use strict";

  var db = { exams: [], questions: [], topics: [], attempts: [], users: [] };
  var grading = { examId: "all", status: "all" };

  function qCount(e) {
    return (e.questionIds || []).filter(function (id) {
      return db.questions.some(function (q) { return q.id === id; });
    }).length;
  }

  /* --------------------------- Tab đề --------------------------- */
  function renderExams() {
    var host = document.getElementById("exam-table");
    if (!db.exams.length) {
      host.innerHTML = MV.state({ icon: "clipboard", title: "Chưa có đề nào", text: "Tạo đề đầu tiên từ ngân hàng câu hỏi.",
        action: '<button class="btn btn-primary btn-sm" id="empty-new-exam">+ Tạo đề</button>' });
      var b = document.getElementById("empty-new-exam");
      if (b) b.addEventListener("click", function () { openForm(null); });
      return;
    }

    host.innerHTML = '<div class="grid grid-auto">' + db.exams.map(function (e) {
      var t = db.topics.filter(function (x) { return x.id === e.topicId; })[0];
      var n = qCount(e);
      return '<article class="card">' +
        '<div class="row between mb-1"><span class="badge ' + (e.status === "published" ? "ok" : "warn") + '">' +
          (e.status === "published" ? "Đã phát hành" : "Bản nháp") + "</span>" +
          '<span class="chip">' + (e.durationMinute || 0) + " phút</span></div>" +
        '<h3 style="font-size:1rem;margin:6px 0">' + MV.esc(e.title) + "</h3>" +
        '<p class="small muted clamp-2">' + MV.esc(e.note || "") + "</p>" +
        '<div class="row tight mb-2"><span class="badge plain">' + n + " câu</span>" +
          '<span class="badge plain">' + (e.type === "mock" ? "Thi thử" : "Luyện chuyên đề") + "</span>" +
          (t ? '<span class="badge plain">' + MV.esc(t.name) + "</span>" : "") + "</div>" +
        '<div class="row between">' +
          '<div class="row tight">' +
            '<button class="btn btn-ghost btn-sm" data-edit="' + e.id + '">Sửa</button>' +
            '<button class="btn btn-ghost btn-sm" data-toggle="' + e.id + '">' + (e.status === "published" ? "Gỡ" : "Phát hành") + "</button>" +
          "</div>" +
          '<button class="btn btn-quiet btn-sm" data-del="' + e.id + '" aria-label="Xoá đề">' + MV.icon("trash") + "</button>" +
        "</div></article>";
    }).join("") + "</div>";

    host.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { openForm(Number(b.dataset.edit)); });
    });
    host.querySelectorAll("[data-toggle]").forEach(function (b) {
      b.addEventListener("click", function () {
        var e = db.exams.filter(function (x) { return x.id === Number(b.dataset.toggle); })[0];
        API.update("exams", e.id, { status: e.status === "published" ? "draft" : "published" }).then(function () {
          MV.toast(e.status === "published" ? "Đã gỡ đề khỏi danh sách thi" : "Đã phát hành đề", "ok");
          reload();
        });
      });
    });
    host.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        MV.confirm({ title: "Xoá đề thi?", message: "Đề sẽ bị xoá. Các bài làm cũ vẫn được giữ trong lịch sử.", okText: "Xoá", danger: true })
          .then(function (yes) {
            if (!yes) return;
            API.remove("exams", Number(b.dataset.del)).then(function () { MV.toast("Đã xoá đề", "ok"); reload(); });
          });
      });
    });
  }

  function openForm(id) {
    var e = id ? db.exams.filter(function (x) { return x.id === id; })[0] : null;
    var chosen = (e && e.questionIds) || [];
    var list = db.questions.filter(function (q) { return q.status !== "archived"; });

    var body =
      '<div class="form-row">' +
        '<div class="field" style="grid-column:span 2"><label for="e-title">Tên đề *</label>' +
          '<input class="input" id="e-title" value="' + MV.esc(e ? e.title : "") + '" placeholder="Đề luyện chuyên đề…" /></div>' +
      "</div>" +
      '<div class="form-row">' +
        '<div class="field"><label for="e-type">Hình thức</label><select class="select" id="e-type">' +
          '<option value="practice"' + (e && e.type === "practice" ? " selected" : "") + ">Luyện chuyên đề</option>" +
          '<option value="mock"' + (e && e.type === "mock" ? " selected" : "") + ">Thi thử</option></select></div>" +
        '<div class="field"><label for="e-min">Thời gian (phút)</label><input class="input" id="e-min" type="number" min="5" max="180" value="' + (e ? e.durationMinute : 30) + '" /></div>' +
        '<div class="field"><label for="e-topic">Chuyên đề chính</label><select class="select" id="e-topic">' +
          '<option value="">Tổng hợp nhiều chuyên đề</option>' +
          db.topics.map(function (t) { return '<option value="' + t.id + '"' + (e && e.topicId === t.id ? " selected" : "") + ">" + MV.esc(t.name) + "</option>"; }).join("") +
        "</select></div>" +
      "</div>" +
      '<div class="field"><label for="e-note">Ghi chú / hướng dẫn</label><input class="input" id="e-note" value="' + MV.esc(e ? (e.note || "") : "") + '" /></div>' +
      '<div class="field"><label>Chọn câu hỏi <span class="muted xs">(đã chọn <span id="pick-count">' + chosen.length + "</span> câu)</span></label>" +
        '<div class="scroll-x" style="max-height:240px;overflow-y:auto;border:1px solid var(--line);border-radius:12px">' +
          '<table class="table" style="min-width:520px"><tbody>' +
          list.map(function (q) {
            return '<tr><td style="width:36px"><input type="checkbox" class="pick-q" value="' + q.id + '"' + (chosen.indexOf(q.id) >= 0 ? " checked" : "") + " /></td>" +
              '<td><div class="small clamp-2">' + MV.esc(q.text) + '</div><div class="row tight mt-1"><span class="tag-diff ' + q.difficulty + '">' +
              MV.diffLabel(q.difficulty) + '</span><span class="chip">' + MV.esc(q.dangBaiLabel || "Khác") + "</span></div></td></tr>";
          }).join("") +
          "</tbody></table></div></div>" +
      '<div class="callout info small">' + MV.icon("info") + " Đề mới tạo ở trạng thái bản nháp; phát hành xong học sinh mới thấy trong mục Thi thử.</div>";

    var m = MV.modal({
      title: e ? "Sửa đề" : "Tạo đề mới", wide: true, body: body,
      footer: '<button class="btn btn-ghost" data-close>Huỷ</button>' +
        '<button class="btn btn-primary" id="save-exam">' + MV.icon("save") + " Lưu đề</button>"
    });

    m.el.querySelectorAll(".pick-q").forEach(function (cb) {
      cb.addEventListener("change", function () {
        document.getElementById("pick-count").textContent = m.el.querySelectorAll(".pick-q:checked").length;
      });
    });

    document.getElementById("save-exam").addEventListener("click", function () {
      var title = document.getElementById("e-title").value.trim();
      var ids = Array.prototype.slice.call(m.el.querySelectorAll(".pick-q:checked")).map(function (c) { return Number(c.value); });
      if (title.length < 4) { MV.toast("Tên đề quá ngắn", "err"); return; }
      if (!ids.length) { MV.toast("Chọn ít nhất 1 câu hỏi", "err"); return; }
      var topicVal = document.getElementById("e-topic").value;
      var payload = {
        title: title, type: document.getElementById("e-type").value,
        durationMinute: Number(document.getElementById("e-min").value) || 30,
        topicId: topicVal ? Number(topicVal) : null,
        note: document.getElementById("e-note").value.trim(),
        questionIds: ids,
        status: e ? e.status : "draft",
        createdBy: (API.session() || {}).userId
      };
      (e ? API.update("exams", e.id, payload) : API.create("exams", payload)).then(function () {
        m.close();
        MV.toast(e ? "Đã cập nhật đề" : "Đã tạo đề mới", "ok");
        reload();
      }).catch(function (err) { MV.toast(err.message, "err"); });
    });
  }

  /* --------------------------- Tab chấm --------------------------- */
  function renderGrading() {
    var sel = document.getElementById("grade-exam");
    var cur = sel.value || "all";
    sel.innerHTML = '<option value="all">Mọi đề</option>' + db.exams.map(function (e) {
      return '<option value="' + e.id + '">' + MV.esc(e.title) + "</option>";
    }).join("");
    sel.value = cur;

    var rows = db.attempts.filter(function (a) {
      if (grading.examId !== "all" && String(a.examId) !== grading.examId) return false;
      if (grading.status === "graded" && !a.feedback) return false;
      if (grading.status === "ungraded" && a.feedback) return false;
      return true;
    }).sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); });

    document.getElementById("grade-count").textContent = rows.length + " bài";

    var host = document.getElementById("grade-list");
    if (!rows.length) {
      host.innerHTML = MV.state({ icon: "clipboard", title: "Không có bài nộp trong bộ lọc", text: "Học sinh làm xong đề sẽ xuất hiện ở đây." });
      return;
    }

    host.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
      "<th>Học sinh</th><th>Đề</th><th class=\"num\">Điểm</th><th class=\"num\">Thời gian</th><th>Nộp lúc</th><th>Nhận xét của giáo viên</th><th></th></tr></thead><tbody>" +
      rows.map(function (a) {
        var u = db.users.filter(function (x) { return x.id === a.userId; })[0];
        var e = db.exams.filter(function (x) { return x.id === a.examId; })[0];
        return "<tr><td><div class=\"row tight\"><span class=\"avatar sm\" style=\"background:" + (u ? u.avatarColor : "#34d3a6") + "\">" +
            MV.esc(MV.init(u ? u.name : "?")) + '</span><span class="small">' + MV.esc(u ? u.name : "Không rõ") + "</span></div></td>" +
          '<td class="small">' + MV.esc(e ? e.title : (a.examId ? "Đề #" + a.examId : "Luyện chuyên đề")) + "</td>" +
          '<td class="num"><span class="badge ' + (a.score >= 8 ? "ok" : a.score >= 5 ? "warn" : "err") + '">' + String(a.score).replace(".", ",") + "</span></td>" +
          '<td class="num">' + MV.fmt.clock(a.durationSec || 0) + "</td>" +
          '<td class="num xs">' + MV.fmt.datetime(a.submittedAt) + "</td>" +
          '<td style="min-width:180px"><input class="input" data-feedback="' + a.id + '" value="' + MV.esc(a.feedback || "") + '" placeholder="Nhận xét ngắn…" /></td>' +
          '<td><button class="btn btn-primary btn-sm" data-save-fb="' + a.id + '">Lưu</button></td></tr>';
      }).join("") + "</tbody></table></div>";

    host.querySelectorAll("[data-save-fb]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = Number(b.dataset.saveFb);
        var val = host.querySelector('[data-feedback="' + id + '"]').value.trim();
        API.update("attempts", id, { feedback: val, gradedBy: (API.session() || {}).userId, gradedAt: new Date().toISOString() })
          .then(function () { MV.toast("Đã lưu nhận xét", "ok"); reload(); })
          .catch(function (err) { MV.toast(err.message, "err"); });
      });
    });
  }

  function reload() {
    API.snapshot(["exams", "questions", "topics", "attempts", "users"]).then(function (data) {
      db = data;
      renderExams();
      renderGrading();
    });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("exam-table").innerHTML = MV.skeletonCards(4);
    API.snapshot(["exams", "questions", "topics", "attempts", "users"]).then(function (data) {
      db = data;
      renderExams();
      renderGrading();
    }).catch(function () {
      document.getElementById("exam-table").innerHTML = MV.state({ kind: "error", title: "Không tải được dữ liệu đề" });
    });

    document.getElementById("new-exam").addEventListener("click", function () { openForm(null); });
    document.querySelectorAll(".tab").forEach(function (t) {
      t.addEventListener("click", function () {
        document.querySelectorAll(".tab").forEach(function (x) { x.classList.toggle("is-active", x === t); });
        document.querySelectorAll("[data-panel]").forEach(function (p) { p.classList.toggle("hide", p.dataset.panel !== t.dataset.tab); });
        if (t.dataset.tab === "grading") renderGrading();
      });
    });
    document.getElementById("grade-exam").addEventListener("change", function (e) { grading.examId = e.target.value; renderGrading(); });
    document.getElementById("grade-status").addEventListener("change", function (e) { grading.status = e.target.value; renderGrading(); });
  });
})();
