/* Sổ tay công thức */
(function () {
  "use strict";

  var db = { formulas: [], topics: [] };
  var filter = { topic: "all", q: "", onlySaved: false };
  var savedKey = "mv_saved_formulas_" + ((API.session() || {}).userId || "guest");
  var saved = [];
  try { saved = JSON.parse(localStorage.getItem(savedKey) || "[]"); } catch (e) { saved = []; }

  function pushSaved() { localStorage.setItem(savedKey, JSON.stringify(saved)); }

  function card(f) {
    var on = saved.indexOf(f.id) >= 0;
    return '<article class="formula-card">' +
      "<h4>" + MV.esc(f.name) +
        '<button class="bookmark' + (on ? " is-on" : "") + '" data-save="' + f.id + '" aria-label="Lưu công thức">' + MV.icon("bookmark") + "</button></h4>" +
      '<div class="expr">' + MV.esc(f.expression) + "</div>" +
      '<div class="note">' + MV.esc(f.note || "") + "</div>" +
      '<div class="row between mt-1"><div class="row tight">' +
        (f.tags || []).map(function (t) { return '<span class="chip">' + MV.esc(t) + "</span>"; }).join("") +
      '</div><button class="btn btn-quiet btn-sm" data-copy="' + f.id + '">' + MV.icon("link") + " Chép</button></div>" +
    "</article>";
  }

  function render() {
    var host = document.getElementById("formula-host");
    var rows = db.formulas.filter(function (f) {
      if (filter.topic !== "all" && String(f.topicId) !== filter.topic) return false;
      if (filter.onlySaved && saved.indexOf(f.id) < 0) return false;
      if (filter.q) {
        var hay = (f.name + " " + f.expression + " " + (f.note || "") + " " + (f.tags || []).join(" ")).toLowerCase();
        if (hay.indexOf(filter.q.toLowerCase()) < 0) return false;
      }
      return true;
    });

    document.getElementById("formula-count").textContent = rows.length + "/" + db.formulas.length + " công thức";

    if (!rows.length) {
      host.innerHTML = MV.state({
        title: filter.onlySaved ? "Chưa lưu công thức nào" : "Không tìm thấy công thức",
        text: filter.onlySaved ? "Bấm biểu tượng đánh dấu trên thẻ công thức để lưu lại." : "Thử từ khoá khác hoặc bỏ lọc chuyên đề.",
        action: '<button class="btn btn-ghost btn-sm" id="clear-filter">Xoá bộ lọc</button>'
      });
      var cf = document.getElementById("clear-filter");
      if (cf) cf.addEventListener("click", function () {
        filter = { topic: "all", q: "", onlySaved: false };
        document.getElementById("formula-search").value = "";
        document.getElementById("only-saved").checked = false;
        document.querySelectorAll("#topic-chips .chip").forEach(function (c) { c.classList.toggle("is-active", c.dataset.topic === "all"); });
        render();
      });
      return;
    }

    host.innerHTML = '<div class="grid grid-auto">' + rows.map(card).join("") + "</div>";

    host.querySelectorAll("[data-save]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = Number(b.dataset.save);
        var i = saved.indexOf(id);
        if (i >= 0) { saved.splice(i, 1); MV.toast("Đã bỏ lưu công thức", "info", 1400); }
        else { saved.push(id); MV.toast("Đã lưu vào sổ tay", "ok", 1400); }
        pushSaved();
        render();
      });
    });

    host.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = db.formulas.filter(function (x) { return String(x.id) === b.dataset.copy; })[0];
        if (!f) return;
        var text = f.name + ": " + f.expression;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { MV.toast("Đã chép công thức", "ok", 1400); })
            .catch(function () { MV.toast("Trình duyệt không cho phép chép", "err"); });
        } else {
          MV.toast("Trình duyệt không hỗ trợ chép tự động", "info");
        }
      });
    });
  }

  window.addEventListener("mv:ready", function () {
    document.getElementById("formula-host").innerHTML = MV.skeletonCards(6);

    API.snapshot(["formulas", "topics"]).then(function (data) {
      db = data;
      var chips = document.getElementById("topic-chips");
      chips.innerHTML = '<button class="chip is-active" data-topic="all">Tất cả</button>' +
        db.topics.map(function (t) { return '<button class="chip" data-topic="' + t.id + '">' + MV.esc(t.name) + "</button>"; }).join("");
      chips.addEventListener("click", function (ev) {
        var c = ev.target.closest("[data-topic]");
        if (!c) return;
        filter.topic = c.dataset.topic;
        chips.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("is-active", x === c); });
        render();
      });
      render();
    }).catch(function () {
      document.getElementById("formula-host").innerHTML = MV.state({ kind: "error", title: "Không tải được sổ tay công thức" });
    });

    document.getElementById("formula-search").addEventListener("input", MV.debounce(function (ev) {
      filter.q = ev.target.value.trim();
      render();
    }, 200));
    document.getElementById("only-saved").addEventListener("change", function (ev) {
      filter.onlySaved = ev.target.checked;
      render();
    });
  });
})();
