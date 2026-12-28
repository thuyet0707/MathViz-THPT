/* Thống kê lớp (Giáo viên) */
(function () {
  "use strict";

  var db = { classes: [], users: [], attempts: [], exams: [] };

  var DANG_LABEL = {
    cuc_tri: "Cực trị", tiem_can: "Tiệm cận", tuong_giao: "Tương giao",
    phuong_trinh_mu: "Phương trình mũ", bat_phuong_trinh_log: "BPT logarit",
    nguyen_ham: "Nguyên hàm", tich_phan: "Tích phân", dien_tich: "Diện tích",
    the_tich: "Thể tích", mat_tron_xoay: "Nón – Trụ – Cầu", mat_phang: "Mặt phẳng",
    khoang_cach: "Khoảng cách", mat_cau: "Mặt cầu", xac_suat: "Xác suất",
    bien_co_doi: "Biến cố đối", to_hop: "Tổ hợp",
    gtln_gtnn: "GTLN – GTNN", logarit: "Biểu thức lôgarit", nhi_thuc: "Nhị thức Newton",
    goc_khoang_cach: "Góc trong không gian", pt_mu_logarit: "Phương trình mũ nâng cao",
    ham_so_mu_log: "Hàm số mũ – lôgarit", ung_dung_tich_phan: "Ứng dụng tích phân",
    toa_do_hoa: "Toạ độ hoá hình không gian", thong_ke: "Thống kê"
  };

  function currentClass() {
    var id = document.getElementById("class-select").value;
    return db.classes.filter(function (c) { return String(c.id) === String(id); })[0];
  }

  function render() {
    var cls = currentClass();
    if (!cls) return;

    var students = db.users.filter(function (u) { return cls.studentIds.indexOf(u.id) >= 0; });
    var ids = students.map(function (s) { return s.id; });
    var atts = db.attempts.filter(function (a) { return ids.indexOf(a.userId) >= 0; });

    var avg = atts.length ? atts.reduce(function (s, a) { return s + a.score; }, 0) / atts.length : 0;
    var activeIds = {};
    atts.forEach(function (a) { activeIds[a.userId] = true; });
    var doneRate = students.length ? Math.round(Object.keys(activeIds).length / students.length * 100) : 0;

    var kpi = [
      { label: "Sĩ số", value: students.length, icon: "users" },
      { label: "Số bài đã nộp", value: atts.length, icon: "clipboard" },
      { label: "Điểm trung bình", value: atts.length ? avg.toFixed(1).replace(".", ",") : "—", icon: "award" },
      { label: "Tỉ lệ đã làm bài", value: doneRate + "%", icon: "activity" }
    ];
    document.getElementById("class-kpi").innerHTML = kpi.map(function (k) {
      return '<div class="stat"><span class="label">' + k.label + '</span><span class="value">' + k.value + '</span>' +
        '<span class="stat-icon">' + MV.icon(k.icon) + "</span></div>";
    }).join("");

    /* Phổ điểm: chia 4 khoảng */
    var bands = [
      { label: "0 – 4,9", min: 0, max: 4.999, n: 0 },
      { label: "5 – 6,5", min: 5, max: 6.5, n: 0 },
      { label: "6,6 – 8", min: 6.51, max: 8, n: 0 },
      { label: "8,1 – 10", min: 8.01, max: 10, n: 0 }
    ];
    atts.forEach(function (a) {
      var b = bands.filter(function (x) { return a.score >= x.min && a.score <= x.max; })[0];
      if (b) b.n++;
    });
    var maxBand = Math.max.apply(null, bands.map(function (b) { return b.n; }).concat([1]));
    document.getElementById("score-dist").innerHTML = bands.map(function (b) {
      return '<div class="bar-item"><span>' + b.label + '</span><span class="bar"><i style="width:' +
        Math.max(3, Math.round(b.n / maxBand * 100)) + '%"></i></span><span class="val">' + b.n + "</span></div>";
    }).join("");

    /* Theo dạng bài */
    var map = {};
    atts.forEach(function (a) {
      Object.keys(a.byDang || {}).forEach(function (k) {
        if (!map[k]) map[k] = { sum: 0, n: 0 };
        map[k].sum += a.byDang[k]; map[k].n++;
      });
    });
    var dangs = Object.keys(map).map(function (k) {
      var v = Math.round(map[k].sum / map[k].n * 100);
      return { key: k, label: DANG_LABEL[k] || k, value: v, n: map[k].n };
    }).sort(function (a, b) { return a.value - b.value; });

    document.getElementById("weak-count").textContent = dangs.filter(function (d) { return d.value < 60; }).length + " dạng dưới 60%";
    document.getElementById("dang-weak").innerHTML = dangs.length ? dangs.slice(0, 6).map(function (d) {
      return '<div class="bar-item"><span class="ellipsis">' + MV.esc(d.label) + '</span><span class="bar"><i style="width:' + d.value +
        "%;background:" + (d.value < 50 ? "var(--danger)" : d.value < 80 ? "var(--warn)" : "") +
        '"></i></span><span class="val">' + d.value + "%</span></div>";
    }).join("") : '<p class="small muted">Chưa đủ dữ liệu bài nộp.</p>';

    /* Học sinh cần hỗ trợ */
    var perStudent = students.map(function (s) {
      var list = atts.filter(function (a) { return a.userId === s.id; });
      var avgS = list.length ? list.reduce(function (t, a) { return t + a.score; }, 0) / list.length : null;
      var last = list.slice().sort(function (a, b) { return new Date(b.submittedAt) - new Date(a.submittedAt); })[0];
      return { user: s, count: list.length, avg: avgS, last: last };
    }).sort(function (a, b) { return (a.avg == null ? -1 : a.avg) - (b.avg == null ? -1 : b.avg); });

    var weak = perStudent.filter(function (p) { return p.avg == null || p.avg < 6.5; }).slice(0, 5);
    document.getElementById("weak-students").innerHTML = weak.length
      ? weak.map(function (p) {
          return '<div class="row between" style="padding:9px 0;border-bottom:1px solid var(--line)">' +
            '<div class="row tight"><span class="avatar sm" style="background:' + p.user.avatarColor + '">' + MV.esc(MV.init(p.user.name)) + "</span>" +
            '<span><div class="small">' + MV.esc(p.user.name) + '</div><div class="xs muted">' + (p.avg == null ? "chưa làm bài nào" : p.count + " bài · TB " + p.avg.toFixed(1).replace(".", ",")) + "</div></span></div>" +
            '<span class="badge ' + (p.avg == null ? "warn" : p.avg < 5 ? "err" : "warn") + '">' + (p.avg == null ? "Cần nhắc" : p.avg < 5 ? "Yếu" : "Trung bình") + "</span></div>";
        }).join("")
      : '<p class="small muted">Không có học sinh nào dưới mức trung bình.</p>';

    /* Bảng toàn lớp */
    document.getElementById("student-table").innerHTML = '<div class="table-wrap"><table class="table" style="min-width:420px"><thead><tr>' +
      "<th>Học sinh</th><th class=\"num\">Bài</th><th class=\"num\">TB</th><th>Gần nhất</th></tr></thead><tbody>" +
      perStudent.slice().reverse().map(function (p) {
        return '<tr><td><div class="row tight"><span class="avatar sm" style="background:' + p.user.avatarColor + '">' + MV.esc(MV.init(p.user.name)) + "</span>" +
          '<span class="small">' + MV.esc(p.user.name) + "</span></div></td>" +
          '<td class="num">' + p.count + "</td>" +
          '<td class="num">' + (p.avg == null ? "—" : p.avg.toFixed(1).replace(".", ",")) + "</td>" +
          '<td class="num xs">' + (p.last ? String(p.last.score).replace(".", ",") + " · " + MV.fmt.date(p.last.submittedAt) : "—") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("class-kpi").innerHTML = MV.skeletonRows(1);
    API.snapshot(["classes", "users", "attempts", "exams"]).then(function (data) {
      db = data;
      var sel = document.getElementById("class-select");
      sel.innerHTML = db.classes.map(function (c) { return '<option value="' + c.id + '">' + MV.esc(c.name) + "</option>"; }).join("");
      render();
    }).catch(function () {
      document.getElementById("class-kpi").innerHTML = MV.state({ kind: "error", title: "Không tải được dữ liệu lớp" });
    });
    document.getElementById("class-select").addEventListener("change", render);
  });
})();
