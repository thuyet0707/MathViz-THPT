/* Tiến độ của tôi */
(function () {
  "use strict";

  var db = { attempts: [], questions: [], exams: [], lessons: [], topics: [] };
  var mine = [];
  var session = null;

  var DANG_LESSON = {
    cuc_tri: { topicId: 1, label: "Cực trị" },
    tiem_can: { topicId: 1, label: "Tiệm cận" },
    tuong_giao: { topicId: 1, label: "Tương giao" },
    phuong_trinh_mu: { topicId: 2, label: "Phương trình mũ" },
    bat_phuong_trinh_log: { topicId: 2, label: "Bất phương trình logarit" },
    nguyen_ham: { topicId: 3, label: "Nguyên hàm" },
    tich_phan: { topicId: 3, label: "Tích phân" },
    dien_tich: { topicId: 3, label: "Diện tích hình phẳng" },
    the_tich: { topicId: 4, label: "Thể tích khối đa diện" },
    mat_tron_xoay: { topicId: 4, label: "Nón – Trụ – Cầu" },
    mat_phang: { topicId: 5, label: "Mặt phẳng" },
    khoang_cach: { topicId: 5, label: "Khoảng cách" },
    mat_cau: { topicId: 5, label: "Mặt cầu" },
    xac_suat: { topicId: 6, label: "Xác suất" },
    bien_co_doi: { topicId: 6, label: "Biến cố đối" },
    to_hop: { topicId: 6, label: "Tổ hợp – Chỉnh hợp" },
    ham_so_mu_log: { topicId: 2, label: "Hàm số mũ – lôgarit" },
    ung_dung_tich_phan: { topicId: 3, label: "Ứng dụng tích phân" },
    toa_do_hoa: { topicId: 4, label: "Toạ độ hoá hình không gian" },
    thong_ke: { topicId: 6, label: "Thống kê" },
    gtln_gtnn: { topicId: 1, label: "GTLN – GTNN" },
    logarit: { topicId: 2, label: "Biểu thức lôgarit" },
    pt_mu_logarit: { topicId: 2, label: "Phương trình mũ – lôgarit" },
    nhi_thuc: { topicId: 6, label: "Nhị thức Newton" },
    goc_khoang_cach: { topicId: 5, label: "Góc – khoảng cách Oxyz" }
  };

  function aggregate() {
    var map = {};
    mine.forEach(function (a) {
      Object.keys(a.byDang || {}).forEach(function (k) {
        if (!map[k]) map[k] = { key: k, label: (DANG_LESSON[k] && DANG_LESSON[k].label) || k, sum: 0, n: 0 };
        map[k].sum += a.byDang[k];
        map[k].n += 1;
      });
    });
    return Object.keys(map).map(function (k) {
      var m = map[k];
      var pct = Math.round(m.sum / m.n * 100);
      return { key: k, label: m.label, value: pct, display: pct + "%", topicId: (DANG_LESSON[k] || {}).topicId };
    }).sort(function (a, b) { return a.value - b.value; });
  }

  function renderKPI() {
    var avg = mine.length ? mine.reduce(function (s, a) { return s + a.score; }, 0) / mine.length : 0;
    var totalQ = mine.reduce(function (s, a) { return s + (a.total || 0); }, 0);
    var correctQ = mine.reduce(function (s, a) { return s + (a.correct || 0); }, 0);
    var minutes = Math.round(mine.reduce(function (s, a) { return s + (a.durationSec || 0); }, 0) / 60);
    var learned = 0;
    try { learned = (JSON.parse(localStorage.getItem("mv_learned_" + (session ? session.userId : "guest")) || "[]")).length; } catch (e) { learned = 0; }

    var items = [
      { label: "Lượt đã làm", value: mine.length, icon: "activity", delta: mine.length ? "gần nhất " + MV.fmt.date(mine[0].submittedAt) : "chưa có" },
      { label: "Điểm trung bình", value: String(avg.toFixed(1)).replace(".", ",") + "/10", icon: "award", delta: avg >= 8 ? "mức tốt" : avg >= 5 ? "cần cố thêm" : "cần ôn lại" },
      { label: "Câu đúng", value: correctQ + "/" + totalQ, icon: "target", delta: totalQ ? Math.round(correctQ / totalQ * 100) + "% chính xác" : "—" },
      { label: "Thời gian học", value: minutes + "′", icon: "clock", delta: learned + " bài đã đánh dấu" }
    ];
    document.getElementById("kpi-row").innerHTML = items.map(function (it) {
      return '<div class="stat"><span class="label">' + it.label + '</span><span class="value">' + it.value + "</span>" +
        '<span class="delta">' + it.delta + '</span><span class="stat-icon">' + MV.icon(it.icon) + "</span></div>";
    }).join("");
  }

  function renderCharts() {
    var recent = mine.slice(0, 8).reverse();
    var canvas = document.getElementById("score-chart");
    if (canvas && recent.length) {
      MVCharts.line(canvas, recent.map(function (a) { return a.score; }),
        recent.map(function (a) { return MV.fmt.date(a.submittedAt).slice(0, 5); }));
    } else if (canvas) {
      canvas.parentElement.innerHTML = MV.state({ icon: "chart", title: "Chưa có dữ liệu", text: "Làm một lượt luyện hoặc thi thử để thấy biểu đồ điểm." });
    }
  }

  function renderDang() {
    var bars = aggregate();
    var host = document.getElementById("dang-bars");
    if (!bars.length) {
      host.innerHTML = '<p class="small muted">Chưa có dữ liệu theo dạng bài.</p>';
      document.getElementById("weak-badge").textContent = "—";
      return;
    }
    host.innerHTML = bars.map(function (b) {
      return '<div class="bar-item"><span class="ellipsis">' + MV.esc(b.label) + '</span><span class="bar"><i style="width:' + b.value +
        "%;background:" + (b.value < 50 ? "var(--danger)" : b.value < 80 ? "var(--warn)" : "") +
        '"></i></span><span class="val">' + b.display + "</span></div>";
    }).join("");
    var weak = bars[0];
    document.getElementById("weak-badge").textContent = weak.value < 80 ? "Yếu nhất: " + weak.label : "Đều ổn";

    var roadmap = document.getElementById("roadmap");
    var items = bars.filter(function (b) { return b.value < 80; }).slice(0, 3);
    roadmap.innerHTML = items.length ? items.map(function (b, i) {
      var topic = db.topics.filter(function (t) { return t.id === b.topicId; })[0];
      var lesson = db.lessons.filter(function (l) { return l.topicId === b.topicId; })[0];
      return '<div class="callout ' + (i === 0 ? "warn" : "info") + ' small">' +
        '<strong>Bước ' + (i + 1) + ": " + MV.esc(b.label) + "</strong> — hiện đúng " + b.display + ".<br />" +
        "Mở bài <em>" + MV.esc(lesson ? lesson.title : (topic ? topic.name : "chuyên đề")) + "</em> rồi luyện nhóm câu này." +
        '<div class="row mt-1"><a class="btn btn-ghost btn-sm" href="lesson-view.html?topic=' + (b.topicId || 1) + '">Xem bài giảng</a>' +
        '<a class="btn btn-ghost btn-sm" href="quiz-taking.html?topic=' + (b.topicId || 1) + '">Luyện ngay</a></div>' +
      "</div>";
    }).join("") : '<div class="callout small">' + MV.icon("check") + " Các dạng bài đã luyện đều trên 80%. Chuyển sang đề thi thử để kiểm tra tổng hợp.</div>";
  }

  function renderHistory() {
    var mode = document.getElementById("mode-filter").value;
    var rows = mine.filter(function (a) { return mode === "all" || a.mode === mode; });
    var host = document.getElementById("history-host");
    if (!rows.length) {
      host.innerHTML = MV.state({ title: "Chưa có lượt làm bài nào", text: "Bắt đầu bằng một đề luyện 5 câu.", action: '<a class="btn btn-primary btn-sm" href="quiz-taking.html">Luyện 5 câu</a>' });
      return;
    }
    host.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
      "<th>Thời điểm</th><th>Hình thức</th><th>Nội dung</th><th class=\"num\">Điểm</th><th class=\"num\">Đúng/Tổng</th><th class=\"num\">Thời gian</th><th></th>" +
      "</tr></thead><tbody>" + rows.map(function (a) {
        var exam = db.exams.filter(function (e) { return e.id === a.examId; })[0];
        var topic = db.topics.filter(function (t) { return t.id === a.topicId; })[0];
        var title = exam ? exam.title : topic ? "Luyện: " + topic.name : "Luyện chuyên đề";
        var cls = a.score >= 8 ? "ok" : a.score >= 5 ? "warn" : "err";
        return "<tr><td class=\"num xs\">" + MV.fmt.datetime(a.submittedAt) + "</td>" +
          "<td><span class=\"badge " + (a.mode === "mock" ? "warn" : "info") + "\">" + (a.mode === "mock" ? "Thi thử" : "Luyện") + "</span></td>" +
          '<td class="table-title">' + MV.esc(title) + "</td>" +
          '<td class="num"><span class="badge ' + cls + '">' + String(a.score).replace(".", ",") + "</span></td>" +
          '<td class="num">' + a.correct + "/" + a.total + "</td>" +
          '<td class="num">' + MV.fmt.clock(a.durationSec || 0) + "</td>" +
          '<td><button class="btn btn-quiet btn-sm" data-detail="' + a.id + '">Chi tiết</button></td></tr>';
      }).join("") + "</tbody></table></div>";

    host.querySelectorAll("[data-detail]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = mine.filter(function (x) { return String(x.id) === b.dataset.detail; })[0];
        if (!a) return;
        var byDang = Object.keys(a.byDang || {}).map(function (k) {
          return '<div class="bar-item"><span>' + MV.esc((DANG_LESSON[k] || {}).label || k) + '</span><span class="bar"><i style="width:' +
            Math.round(a.byDang[k] * 100) + '%"></i></span><span class="val">' + Math.round(a.byDang[k] * 100) + "%</span></div>";
        }).join("");
        MV.modal({
          title: "Chi tiết lượt làm bài",
          body: '<div class="row tight mb-2"><span class="badge plain">' + MV.fmt.datetime(a.submittedAt) + "</span>" +
            '<span class="badge ' + (a.score >= 8 ? "ok" : a.score >= 5 ? "warn" : "err") + '">Điểm ' + String(a.score).replace(".", ",") + "</span></div>" +
            '<p class="small muted">Đúng ' + a.correct + "/" + a.total + " câu · " + MV.fmt.clock(a.durationSec || 0) + "</p>" +
            '<div class="bar-list">' + (byDang || '<p class="small muted">Không có dữ liệu dạng bài.</p>') + "</div>" +
            ((a.wrongIds && a.wrongIds.length)
              ? '<div class="mt-2"><a class="btn btn-primary btn-sm" href="quiz-taking.html?wrong=' + a.id + '">' +
                MV.icon("refresh") + " Luyện lại " + a.wrongIds.length + " câu sai</a></div>"
              : "")
        });
      });
    });
  }

  window.addEventListener("mv:ready", function (e) {
    session = e.detail.session;
    document.getElementById("kpi-row").innerHTML = MV.skeletonRows(1).replace(/class="skeleton h-24 mb-1"/g, 'class="skeleton h-80"');

    API.snapshot(["attempts", "exams", "topics", "lessons", "questions"]).then(function (data) {
      db = data;
      mine = db.attempts.filter(function (a) { return String(a.userId) === String(session.userId); })
        .sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); });
      renderKPI();
      renderCharts();
      renderDang();
      renderHistory();
    }).catch(function () {
      document.getElementById("kpi-row").innerHTML = MV.state({ kind: "error", title: "Không tải được dữ liệu tiến độ" });
    });

    document.getElementById("mode-filter").addEventListener("change", renderHistory);
    window.addEventListener("resize", MV.debounce(renderCharts, 260));
  });
})();
