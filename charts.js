/* ==========================================================================
   MathViz THPT — Module đồ thị (Canvas 2D, không thư viện ngoài)
   ========================================================================== */
(function () {
  "use strict";

  function cssVar(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }
  function palette() {
    return {
      grid: cssVar("--line", "rgba(148,176,214,.14)"),
      axis: cssVar("--line-strong", "rgba(148,176,214,.3)"),
      text: cssVar("--muted", "#8296b3"),
      curve: cssVar("--primary", "#34d3a6"),
      curve2: cssVar("--accent", "#7c6bff"),
      warn: cssVar("--warn", "#f5a524"),
      bg: cssVar("--surface-2", "#152138")
    };
  }

  function sizeCanvas(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(240, rect.width || canvas.parentElement.clientWidth || 320);
    var h = Math.max(180, rect.height || 260);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  /* Hàm số theo bộ tham số */
  function makeFn(kind, p) {
    p = p || {};
    var a = num(p.a, 1), b = num(p.b, 0), c = num(p.c, 0), d = num(p.d, 0);
    switch (kind) {
      case "cubic": return function (x) { return a * x * x * x + b * x * x + c * x + d; };
      case "quadratic": return function (x) { return a * x * x + b * x + c; };
      case "rational": return function (x) { return (a * x + b) / (c * x + d || 1e-9); };
      case "exp": return function (x) { return a * Math.pow(Math.abs(b) > 1 ? Math.abs(b) : 2, x) + d; };
      case "log": return function (x) { return x <= 0 ? NaN : a * Math.log(x) / Math.log(Math.abs(b) > 1 ? Math.abs(b) : 2) + d; };
      case "area": return function (x) { return a * x * x; };
      default: return function (x) { return a * x * x * x + b * x * x + c * x + d; };
    }
  }
  function num(v, def) { return (v === "" || v == null || isNaN(Number(v))) ? def : Number(v); }

  function niceTicks(min, max) {
    var span = max - min;
    var step = Math.pow(10, Math.floor(Math.log10(span / 6)));
    var err = (span / 6) / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var ticks = [];
    for (var t = Math.ceil(min / step) * step; t <= max + step * 0.001; t += step) ticks.push(+t.toFixed(10));
    return ticks;
  }

  /* ------------------------------------------------------------------ */
  /* Đồ thị hàm số                                                      */
  /* ------------------------------------------------------------------ */
  function plot(canvas, cfg) {
    cfg = cfg || {};
    var kind = cfg.kind || "cubic";
    var p = cfg.params || {};
    var f = makeFn(kind, p);
    var pal = palette();
    var s = sizeCanvas(canvas);
    var ctx = s.ctx, W = s.w, H = s.h;

    var xMin = cfg.xMin == null ? -6 : cfg.xMin;
    var xMax = cfg.xMax == null ? 6 : cfg.xMax;
    var yMin = cfg.yMin, yMax = cfg.yMax;

    /* Tự động co trục y theo mẫu giá trị */
    if (yMin == null || yMax == null) {
      var ys = [];
      for (var i = 0; i <= 240; i++) {
        var xv = xMin + (xMax - xMin) * i / 240;
        var yv = f(xv);
        if (isFinite(yv) && Math.abs(yv) < 1e5) ys.push(yv);
      }
      ys.sort(function (a, b) { return a - b; });
      var lo = ys[Math.floor(ys.length * 0.03)] || -5;
      var hi = ys[Math.floor(ys.length * 0.97)] || 5;
      var pad = Math.max(1, (hi - lo) * 0.18);
      yMin = Math.floor(lo - pad); yMax = Math.ceil(hi + pad);
      if (yMax - yMin > 60) { yMin = -10; yMax = 20; }
    }

    function X(x) { return (x - xMin) / (xMax - xMin) * (W - 46) + 34; }
    function Y(y) { return H - 26 - (y - yMin) / (yMax - yMin) * (H - 46); }

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);

    /* Lưới */
    var xt = niceTicks(xMin, xMax), yt = niceTicks(yMin, yMax);
    ctx.strokeStyle = pal.grid; ctx.lineWidth = 1;
    xt.forEach(function (t) {
      ctx.beginPath(); ctx.moveTo(X(t), 18); ctx.lineTo(X(t), H - 26); ctx.stroke();
    });
    yt.forEach(function (t) {
      ctx.beginPath(); ctx.moveTo(34, Y(t)); ctx.lineTo(W - 12, Y(t)); ctx.stroke();
    });

    /* Trục */
    ctx.strokeStyle = pal.axis; ctx.lineWidth = 1.4;
    var y0 = Math.min(Math.max(Y(0), 18), H - 26);
    var x0 = Math.min(Math.max(X(0), 34), W - 12);
    ctx.beginPath(); ctx.moveTo(34, y0); ctx.lineTo(W - 12, y0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x0, 18); ctx.lineTo(x0, H - 26); ctx.stroke();

    ctx.fillStyle = pal.text;
    ctx.font = "11px ui-monospace, monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    xt.forEach(function (t) {
      if (Math.abs(t) < 1e-9) return;
      ctx.fillText(String(t).replace(".", ","), X(t), y0 + 4);
    });
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    yt.forEach(function (t) {
      if (Math.abs(t) < 1e-9) return;
      ctx.fillText(String(t).replace(".", ","), x0 - 5, Y(t));
    });
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText("x", W - 24, y0 + 5);
    ctx.fillText("y", x0 + 6, 20);

    /* Tiệm cận */
    if (cfg.showAsymptote) {
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = pal.warn; ctx.lineWidth = 1.2;
      var asymX = null, asymY = null;
      if (kind === "rational") {
        asymX = -num(p.d, 0) / (num(p.c, 1) || 1);
        asymY = num(p.a, 1) / (num(p.c, 1) || 1);
      }
      if (asymX != null && asymX > xMin && asymX < xMax) {
        ctx.beginPath(); ctx.moveTo(X(asymX), 18); ctx.lineTo(X(asymX), H - 26); ctx.stroke();
      }
      if (asymY != null && asymY > yMin && asymY < yMax) {
        ctx.beginPath(); ctx.moveTo(34, Y(asymY)); ctx.lineTo(W - 12, Y(asymY)); ctx.stroke();
      }
      ctx.restore();
    }

    /* Vùng diện tích (dạng area) */
    if (kind === "area") {
      var g = function (x) { return x; };
      ctx.beginPath();
      var started = false;
      for (var k = 0; k <= 200; k++) {
        var xx = -1 + 2 * k / 200;
        if (xx < 0 || xx > 1) continue;
        var yy = f(xx);
        if (!started) { ctx.moveTo(X(xx), Y(yy)); started = true; } else ctx.lineTo(X(xx), Y(yy));
      }
      for (var k2 = 200; k2 >= 0; k2--) {
        var xx2 = -1 + 2 * k2 / 200;
        if (xx2 < 0 || xx2 > 1) continue;
        ctx.lineTo(X(xx2), Y(g(xx2)));
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(52,211,166,.18)"; ctx.fill();
    }

    /* Đường cong chính */
    ctx.strokeStyle = pal.curve; ctx.lineWidth = 2.4; ctx.lineJoin = "round";
    ctx.beginPath();
    var pen = false, prevY = null;
    for (var j = 0; j <= 520; j++) {
      var x = xMin + (xMax - xMin) * j / 520;
      var y = f(x);
      if (!isFinite(y) || Math.abs(y) > 1e5) { pen = false; prevY = null; continue; }
      if (prevY !== null && Math.abs(y - prevY) > (yMax - yMin) * 0.75) pen = false; /* nhảy qua tiệm cận */
      if (!pen) { ctx.moveTo(X(x), Y(y)); pen = true; } else ctx.lineTo(X(x), Y(y));
      prevY = y;
    }
    ctx.stroke();

    /* Đường phụ cho dạng area */
    if (kind === "area") {
      ctx.strokeStyle = pal.curve2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(X(-1), Y(-1)); ctx.lineTo(X(1), Y(1)); ctx.stroke();
    }

    /* Điểm cực trị (bậc ba / trùng phương) */
    if (cfg.showExtrema && (kind === "cubic" || kind === "quadratic")) {
      var pts = [];
      if (kind === "cubic") {
        var A = 3 * num(p.a, 1), B = 2 * num(p.b, 0), C = num(p.c, 0);
        var disc = B * B - 4 * A * C;
        if (disc > 0 && Math.abs(A) > 1e-9) {
          pts.push((-B + Math.sqrt(disc)) / (2 * A));
          pts.push((-B - Math.sqrt(disc)) / (2 * A));
        }
      } else if (kind === "quadratic") {
        var aa = 2 * num(p.a, 1);
        if (Math.abs(aa) > 1e-9) pts.push(-num(p.b, 0) / aa);
      }
      ctx.fillStyle = pal.warn;
      pts.forEach(function (x) {
        if (x < xMin || x > xMax) return;
        var y = f(x);
        if (!isFinite(y)) return;
        ctx.beginPath(); ctx.arc(X(x), Y(y), 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.text; ctx.font = "10px ui-monospace, monospace";
        ctx.textAlign = "left"; ctx.textBaseline = "bottom";
        ctx.fillText("(" + x.toFixed(1).replace(".", ",") + "; " + y.toFixed(1).replace(".", ",") + ")", X(x) + 7, Y(y) - 4);
        ctx.fillStyle = pal.warn;
      });
    }
    return { f: f, xMin: xMin, xMax: xMax, yMin: yMin, yMax: yMax };
  }

  /* ------------------------------------------------------------------ */
  /* Biểu đồ cột                                                        */
  /* ------------------------------------------------------------------ */
  function bars(el, data, opts) {
    opts = opts || {};
    el.innerHTML = "";
    var max = opts.max || Math.max.apply(null, data.map(function (d) { return d.value; }).concat([1]));
    data.forEach(function (d) {
      var row = document.createElement("div");
      row.className = "bar-item";
      var pct = Math.max(2, Math.round(d.value / max * 100));
      row.innerHTML = '<span class="ellipsis" title="' + (d.label || "") + '">' + (d.label || "") + "</span>" +
        '<span class="bar"><i style="width:' + pct + '%;background:' + (d.color || "") + '"></i></span>' +
        '<span class="val">' + (d.display != null ? d.display : d.value) + "</span>";
      el.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Vòng điểm                                                          */
  /* ------------------------------------------------------------------ */
  function ring(el, value, max) {
    max = max || 10;
    var pct = Math.max(0, Math.min(1, value / max));
    var r = 56, c = 2 * Math.PI * r;
    var pal = palette();
    el.innerHTML =
      '<svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="' + r + '" fill="none" stroke="' + pal.grid + '" stroke-width="10"/>' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="' + pal.curve + '" stroke-width="10" stroke-linecap="round" ' +
      'stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - pct)) + '"/></svg>' +
      '<span class="val">' + (Math.round(value * 10) / 10).toString().replace(".", ",") + '<small>/' + max + "</small></span>";
  }

  /* ------------------------------------------------------------------ */
  /* Biểu đồ đường (tiến độ theo thời gian)                             */
  /* ------------------------------------------------------------------ */
  function line(canvas, series, labels) {
    var s = sizeCanvas(canvas);
    var ctx = s.ctx, W = s.w, H = s.h;
    var pal = palette();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);

    var max = Math.max.apply(null, series.map(function (v) { return v; }).concat([10]));
    var padL = 34, padB = 26, padT = 14, padR = 20;
    var stepX = (W - padL - padR) / Math.max(1, series.length - 1);
    ctx.strokeStyle = pal.grid;
    for (var g = 0; g <= 4; g++) {
      var y = padT + (H - padT - padB) * g / 4;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }
    ctx.strokeStyle = pal.curve; ctx.lineWidth = 2.4; ctx.lineJoin = "round";
    ctx.beginPath();
    series.forEach(function (v, i) {
      var x = padL + stepX * i;
      var y = H - padB - (v / max) * (H - padT - padB);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    series.forEach(function (v, i) {
      var x = padL + stepX * i;
      var y = H - padB - (v / max) * (H - padT - padB);
      ctx.fillStyle = pal.curve;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
      if (labels && labels[i]) {
        ctx.fillStyle = pal.text; ctx.font = "10px ui-monospace, monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "top";
        ctx.fillText(labels[i], x, H - padB + 5);
      }
    });
  }

  window.MVCharts = { plot: plot, bars: bars, ring: ring, line: line, palette: palette, sizeCanvas: sizeCanvas };
})();
