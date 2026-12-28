/* Ngân hàng câu hỏi (Giáo viên) */
(function () {
  "use strict";

  var db = { questions: [], topics: [], lessons: [] };

  var DANG = [
    { v: "cuc_tri", l: "Tìm cực trị" }, { v: "tiem_can", l: "Tiệm cận" }, { v: "tuong_giao", l: "Tương giao" },
    { v: "phuong_trinh_mu", l: "Phương trình mũ" }, { v: "bat_phuong_trinh_log", l: "Bất phương trình logarit" },
    { v: "nguyen_ham", l: "Nguyên hàm" }, { v: "tich_phan", l: "Tích phân" }, { v: "dien_tich", l: "Diện tích hình phẳng" },
    { v: "the_tich", l: "Thể tích khối đa diện" }, { v: "mat_tron_xoay", l: "Nón – Trụ – Cầu" },
    { v: "mat_phang", l: "Mặt phẳng" }, { v: "khoang_cach", l: "Khoảng cách" }, { v: "mat_cau", l: "Mặt cầu" },
    { v: "xac_suat", l: "Xác suất" }, { v: "bien_co_doi", l: "Biến cố đối" }, { v: "to_hop", l: "Tổ hợp – Chỉnh hợp" },
    { v: "gtln_gtnn", l: "GTLN – GTNN" }, { v: "logarit", l: "Tính biểu thức lôgarit" }, { v: "nhi_thuc", l: "Nhị thức Newton" },
    { v: "goc_khoang_cach", l: "Góc trong không gian" }, { v: "pt_mu_logarit", l: "Phương trình mũ nâng cao" },
    { v: "ham_so_mu_log", l: "Hàm số mũ – lôgarit" }, { v: "ung_dung_tich_phan", l: "Ứng dụng tích phân" },
    { v: "toa_do_hoa", l: "Toạ độ hoá hình không gian" }, { v: "thong_ke", l: "Thống kê" }
  ];

  function dangLabel(key) {
    var d = DANG.filter(function (x) { return x.v === key; })[0];
    return d ? d.l : key;
  }

  function renderStats() {
    var hard = db.questions.filter(function (q) { return q.difficulty === "hard"; }).length;
    var archived = db.questions.filter(function (q) { return q.status === "archived"; }).length;
    var items = [
      { label: "Tổng câu hỏi", value: db.questions.length, icon: "layers" },
      { label: "Câu nâng cao", value: hard, icon: "flame" },
      { label: "Dạng bài", value: new Set(db.questions.map(function (q) { return q.dangBai; })).size, icon: "grid" },
      { label: "Đã lưu trữ", value: archived, icon: "flag" }
    ];
    document.getElementById("qb-stats").innerHTML = items.map(function (it) {
      return '<div class="stat"><span class="label">' + it.label + '</span><span class="value">' + it.value + '</span>' +
        '<span class="stat-icon">' + MV.icon(it.icon) + "</span></div>";
    }).join("");
  }

  function fillSelects() {
    var tSel = document.getElementById("qb-topic");
    var cur = tSel.value || "all";
    tSel.innerHTML = '<option value="all">Mọi chuyên đề</option>' + db.topics.map(function (t) {
      return '<option value="' + t.id + '">' + MV.esc(t.name) + "</option>";
    }).join("");
    tSel.value = cur;

    var dSel = document.getElementById("qb-dang");
    var curD = dSel.value || "all";
    var used = {};
    db.questions.forEach(function (q) { used[q.dangBai] = true; });
    dSel.innerHTML = '<option value="all">Mọi dạng bài</option>' + Object.keys(used).map(function (k) {
      return '<option value="' + k + '">' + MV.esc(dangLabel(k)) + "</option>";
    }).join("");
    dSel.value = curD;
  }

  function render() {
    renderStats();
    fillSelects();
    var q = (document.getElementById("qb-search").value || "").toLowerCase();
    var topic = document.getElementById("qb-topic").value;
    var diff = document.getElementById("qb-diff").value;
    var dang = document.getElementById("qb-dang").value;

    var rows = db.questions.filter(function (x) {
      if (topic !== "all" && String(x.topicId) !== topic) return false;
      if (diff !== "all" && x.difficulty !== diff) return false;
      if (dang !== "all" && x.dangBai !== dang) return false;
      if (q && (x.text + " " + (x.explanation || "")).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });

    document.getElementById("qb-count").textContent = rows.length + " câu";
    var host = document.getElementById("qb-table");
    if (!rows.length) {
      host.innerHTML = MV.state({ icon: "layers", title: "Không có câu hỏi phù hợp", text: "Thử bỏ bộ lọc hoặc thêm câu hỏi mới.",
        action: '<button class="btn btn-primary btn-sm" onclick="document.getElementById(\'new-question\').click()">+ Câu hỏi mới</button>' });
      return;
    }

    host.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
      "<th style=\"width:44px\">#</th><th>Nội dung</th><th>Dạng bài</th><th>Độ khó</th><th>Chuyên đề</th><th>Trạng thái</th><th></th></tr></thead><tbody>" +
      rows.map(function (x) {
        var t = db.topics.filter(function (tt) { return tt.id === x.topicId; })[0];
        return "<tr><td class=\"mono xs muted\">" + x.id + "</td>" +
          '<td><div class="table-title clamp-2">' + MV.esc(x.text) + "</div></td>" +
          "<td>" + MV.esc(x.dangBaiLabel || dangLabel(x.dangBai)) + "</td>" +
          '<td><span class="tag-diff ' + x.difficulty + '">' + MV.diffLabel(x.difficulty) + "</span></td>" +
          "<td class=\"small muted\">" + MV.esc(t ? t.name : "—") + "</td>" +
          '<td><span class="badge ' + (x.status === "archived" ? "warn" : "ok") + '">' + (x.status === "archived" ? "Lưu trữ" : "Đang dùng") + "</span></td>" +
          '<td><div class="actions-cell">' +
            '<button class="btn btn-ghost btn-sm" data-edit="' + x.id + '">Sửa</button>' +
            '<button class="btn btn-ghost btn-sm" data-arch="' + x.id + '">' + (x.status === "archived" ? "Khôi phục" : "Lưu trữ") + "</button>" +
            '<button class="btn btn-quiet btn-sm" data-del="' + x.id + '" aria-label="Xoá">' + MV.icon("trash") + "</button>" +
          "</div></td></tr>";
      }).join("") + "</tbody></table></div>";

    host.querySelectorAll("[data-edit]").forEach(function (b) {
      b.addEventListener("click", function () { openForm(Number(b.dataset.edit)); });
    });
    host.querySelectorAll("[data-arch]").forEach(function (b) {
      b.addEventListener("click", function () {
        var x = db.questions.filter(function (qq) { return qq.id === Number(b.dataset.arch); })[0];
        API.update("questions", x.id, { status: x.status === "archived" ? "published" : "archived" }).then(function () {
          MV.toast(x.status === "archived" ? "Đã khôi phục câu hỏi" : "Đã chuyển vào lưu trữ", "ok");
          reload();
        });
      });
    });
    host.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        MV.confirm({ title: "Xoá câu hỏi?", message: "Câu hỏi sẽ bị xoá khỏi ngân hàng và khỏi các đề đang dùng.", okText: "Xoá", danger: true })
          .then(function (yes) {
            if (!yes) return;
            API.remove("questions", Number(b.dataset.del)).then(function () { MV.toast("Đã xoá câu hỏi", "ok"); reload(); });
          });
      });
    });
  }

  function openForm(id, preset) {
    var x = id ? db.questions.filter(function (q) { return q.id === id; })[0] : null;
    var src = x || preset || {};
    var opts = (src.options || ["", "", "", ""]).slice();
    while (opts.length < 4) opts.push("");

    var body =
      '<div class="form-row">' +
        '<div class="field"><label for="q-topic">Chuyên đề *</label><select class="select" id="q-topic">' +
          db.topics.map(function (t) { return '<option value="' + t.id + '"' + (src.topicId === t.id ? " selected" : "") + ">" + MV.esc(t.name) + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label for="q-dang">Dạng bài *</label><select class="select" id="q-dang">' +
          DANG.map(function (d) { return '<option value="' + d.v + '"' + (src.dangBai === d.v ? " selected" : "") + ">" + d.l + "</option>"; }).join("") +
        "</select></div>" +
        '<div class="field"><label for="q-diff">Độ khó</label><select class="select" id="q-diff">' +
          ["easy", "medium", "hard"].map(function (k) { return '<option value="' + k + '"' + (src.difficulty === k ? " selected" : "") + ">" + MV.diffLabel(k) + "</option>"; }).join("") +
        "</select></div>" +
      "</div>" +
      '<div class="field"><label for="q-text">Nội dung câu hỏi *</label><textarea class="textarea" id="q-text" style="min-height:80px">' + MV.esc(src.text || "") + "</textarea></div>" +
      '<div class="field"><label>Bốn phương án (chọn ô tròn ở đáp án đúng)</label>' +
        [0, 1, 2, 3].map(function (i) {
          return '<div class="row" style="margin-bottom:6px;flex-wrap:nowrap">' +
            '<input type="radio" name="q-correct" value="' + i + '"' + ((src.correctIndex == null ? 0 : src.correctIndex) === i ? " checked" : "") + ' aria-label="Đáp án đúng ' + "ABCD".charAt(i) + '" />' +
            '<span class="mono xs muted">' + "ABCD".charAt(i) + "</span>" +
            '<input class="input" id="q-opt-' + i + '" placeholder="Phương án ' + "ABCD".charAt(i) + '" value="' + MV.esc(opts[i]) + '" /></div>';
        }).join("") +
      "</div>" +
      '<div class="field"><label for="q-expl">Lời giải</label><textarea class="textarea" id="q-expl" style="min-height:80px">' + MV.esc(src.explanation || "") + "</textarea></div>" +
      '<div class="field"><label for="q-pit">Bẫy thường gặp</label><input class="input" id="q-pit" value="' + MV.esc(src.pitfall || "") + '" placeholder="VD: quên đổi chiều khi cơ số nhỏ hơn 1" /></div>' +
      '<div class="callout info small">' + MV.icon("info") + " Câu hỏi lưu vào mock API và dùng được ngay trong mục Quản lý đề &amp; chấm.</div>";

    var m = MV.modal({
      title: x ? "Sửa câu hỏi #" + x.id : "Câu hỏi mới", wide: true, body: body,
      footer: '<button class="btn btn-ghost" data-close>Huỷ</button>' +
        '<button class="btn btn-primary" id="save-q">' + MV.icon("save") + " Lưu câu hỏi</button>"
    });

    document.getElementById("save-q").addEventListener("click", function () {
      var text = document.getElementById("q-text").value.trim();
      var options = [0, 1, 2, 3].map(function (i) { return document.getElementById("q-opt-" + i).value.trim(); });
      if (text.length < 8) { MV.toast("Nội dung câu hỏi quá ngắn", "err"); return; }
      if (options.some(function (o) { return !o; })) { MV.toast("Cần nhập đủ 4 phương án", "err"); return; }
      var correct = Number((document.querySelector('input[name="q-correct"]:checked') || {}).value || 0);
      var dangSel = document.getElementById("q-dang");
      var payload = {
        topicId: Number(document.getElementById("q-topic").value),
        dangBai: dangSel.value,
        dangBaiLabel: dangSel.options[dangSel.selectedIndex].text,
        difficulty: document.getElementById("q-diff").value,
        text: text, options: options, correctIndex: correct,
        explanation: document.getElementById("q-expl").value.trim(),
        pitfall: document.getElementById("q-pit").value.trim(),
        status: x ? x.status : "published"
      };
      (x ? API.update("questions", x.id, payload) : API.create("questions", payload)).then(function () {
        m.close();
        MV.toast(x ? "Đã cập nhật câu hỏi" : "Đã thêm câu hỏi mới", "ok");
        reload();
      }).catch(function (e) { MV.toast(e.message, "err"); });
    });
  }

  /* "Gợi ý câu hỏi" — mô phỏng AI-3 bằng quy tắc (không gọi LLM thật) */
  function aiSuggest() {
    var topicId = Number(document.getElementById("qb-topic").value) || 1;
    var dang = document.getElementById("qb-dang").value;
    var templates = {
      cuc_tri: { text: "Cho hàm số y = x³ − 3mx + 2. Với giá trị nào của m thì hàm số có hai điểm cực trị?", options: ["m > 0", "m < 0", "m = 0", "mọi m"], correctIndex: 0, explanation: "y′ = 3x² − 3m. Hàm có hai cực trị khi y′ = 0 có hai nghiệm phân biệt ⇔ 3m > 0 ⇔ m > 0.", pitfall: "Nhầm điều kiện Δ > 0 thành Δ ≥ 0." },
      tiem_can: { text: "Đồ thị hàm số y = (x + 2)/(x − 3) có tiệm cận ngang là:", options: ["y = 1", "y = 3", "x = 3", "y = −2"], correctIndex: 0, explanation: "Bậc tử bằng bậc mẫu nên tiệm cận ngang là tỉ số hệ số cao nhất: y = 1/1 = 1.", pitfall: "Chọn x = 3 vì đó là tiệm cận đứng." },
      phuong_trinh_mu: { text: "Nghiệm của phương trình 5^(2x−1) = 125 là:", options: ["x = 1", "x = 2", "x = 3", "x = 4"], correctIndex: 1, explanation: "125 = 5³ ⇒ 2x − 1 = 3 ⇒ x = 2.", pitfall: "Quên chia 2 sau khi giải 2x − 1 = 3." },
      nguyen_ham: { text: "Nguyên hàm của hàm số f(x) = cos x là:", options: ["sin x + C", "−sin x + C", "cos x + C", "−cos x + C"], correctIndex: 0, explanation: "(sin x)′ = cos x nên ∫cos x dx = sin x + C.", pitfall: "Nhầm dấu khi lấy nguyên hàm của cos." },
      tich_phan: { text: "Tích phân ∫₀¹ (3x² + 1) dx bằng:", options: ["1", "2", "3", "4"], correctIndex: 1, explanation: "Nguyên hàm x³ + x; thay cận: (1 + 1) − 0 = 2.", pitfall: "Quên chia cho số mũ mới." },
      the_tich: { text: "Thể tích khối lập phương cạnh a bằng:", options: ["a²", "a³", "3a²", "a³/3"], correctIndex: 1, explanation: "V = a·a·a = a³.", pitfall: "Nhầm với diện tích toàn phần 6a²." },
      xac_suat: { text: "Chọn ngẫu nhiên 1 học sinh từ 5 nam và 5 nữ. Xác suất chọn được học sinh nữ là:", options: ["1/5", "1/2", "2/5", "3/5"], correctIndex: 1, explanation: "Có 5 kết quả thuận lợi trên 10 kết quả đồng khả năng ⇒ 5/10 = 1/2.", pitfall: "Dùng chỉnh hợp khi bài không có thứ tự." }
    };

    var dangKey = (dang !== "all" && templates[dang]) ? dang : "cuc_tri";
    var tpl = templates[dangKey] || templates.cuc_tri;
    openForm(null, {
      topicId: topicId, dangBai: dangKey, dangBaiLabel: dangLabel(dangKey), difficulty: "medium",
      text: tpl.text, options: tpl.options, correctIndex: tpl.correctIndex,
      explanation: tpl.explanation, pitfall: tpl.pitfall
    });
    MV.toast("Đã sinh bản nháp từ mẫu quy tắc — hãy kiểm chứng trước khi lưu", "info", 2600);
  }

  function reload() {
    API.snapshot(["questions", "topics", "lessons"]).then(function (data) { db = data; render(); });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("qb-table").innerHTML = MV.skeletonRows(6);
    API.snapshot(["questions", "topics", "lessons"]).then(function (data) {
      db = data;
      render();
    }).catch(function () {
      document.getElementById("qb-table").innerHTML = MV.state({ kind: "error", title: "Không tải được ngân hàng câu hỏi" });
    });

    document.getElementById("new-question").addEventListener("click", function () { openForm(null); });
    document.getElementById("ai-suggest").addEventListener("click", aiSuggest);
    document.getElementById("qb-search").addEventListener("input", MV.debounce(render, 200));
    ["qb-topic", "qb-diff", "qb-dang"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", render);
    });
  });
})();
