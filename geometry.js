/* ==========================================================================
   MathViz THPT — Module hình học không gian (mô phỏng 3D trên Canvas 2D)
   Xoay khối đa diện / nón / trụ / cầu bằng phép chiếu trực giao + sắp xếp lớp.
   ========================================================================== */
(function () {
  "use strict";

  function cssVar(n, f) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim() || f; }

  var V = {
    cube: function () {
      var v = [];
      [-1, 1].forEach(function (x) { [-1, 1].forEach(function (y) { [-1, 1].forEach(function (z) { v.push([x, y, z]); }); }); });
      var e = [[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]];
      return { verts: v, edges: e, faces: [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]] };
    },
    tetra: function () {
      var k = 1 / Math.sqrt(3);
      var v = [[k, k, k], [k, -k, -k], [-k, k, -k], [-k, -k, k]];
      return { verts: v, edges: [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]], faces: [[0,1,2],[0,1,3],[0,2,3],[1,2,3]] };
    },
    pyramid: function () {
      var v = [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [0, 1, 0]];
      return {
        verts: v,
        edges: [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]],
        faces: [[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]
      };
    }
  };

  function rot(p, ay, ax) {
    var x = p[0], y = p[1], z = p[2];
    var cy = Math.cos(ay), sy = Math.sin(ay);
    var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    var cx = Math.cos(ax), sx = Math.sin(ax);
    var y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    return [x1, y1, z2];
  }

  function project(p, W, H, scale) {
    var persp = 4.2;
    var d = persp / (persp + p[2] * 0.55);
    return {
      x: W / 2 + p[0] * scale * d,
      y: H / 2 - p[1] * scale * d,
      d: d,
      z: p[2]
    };
  }

  function drawSolid(canvas, opts) {
    opts = opts || {};
    var solid = opts.solid || "cube";
    var angle = opts.angle == null ? 0.6 : opts.angle;
    var tilt = opts.tilt == null ? 0.42 : opts.tilt;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    var W = Math.max(220, rect.width || 300);
    var H = Math.max(200, rect.height || 260);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var bg = cssVar("--surface-2", "#152138");
    var line = cssVar("--line-strong", "rgba(148,176,214,.26)");
    var primary = cssVar("--primary", "#34d3a6");
    var accent = cssVar("--accent", "#7c6bff");
    var muted = cssVar("--muted", "#8296b3");
    var warn = cssVar("--warn", "#f5a524");

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* Lưới sàn tạo cảm giác không gian */
    ctx.strokeStyle = cssVar("--line", "rgba(148,176,214,.12)");
    ctx.lineWidth = 1;
    for (var i = -3; i <= 3; i++) {
      var a = rot([i, -1.25, -3], angle, tilt), b = rot([i, -1.25, 3], angle, tilt);
      var pa = project(a, W, H, Math.min(W, H) * 0.22), pb = project(b, W, H, Math.min(W, H) * 0.22);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      var c = rot([-3, -1.25, i], angle, tilt), d = rot([3, -1.25, i], angle, tilt);
      var pc = project(c, W, H, Math.min(W, H) * 0.22), pd = project(d, W, H, Math.min(W, H) * 0.22);
      ctx.beginPath(); ctx.moveTo(pc.x, pc.y); ctx.lineTo(pd.x, pd.y); ctx.stroke();
    }

    var scale = Math.min(W, H) * 0.22;

    if (solid === "cone" || solid === "cylinder" || solid === "sphere") {
      var r = opts.r || 1, h = opts.h || 1.6;
      var N = 48;
      var circle = [];
      for (var t = 0; t < N; t++) {
        var th = t / N * Math.PI * 2;
        circle.push([Math.cos(th) * r, -h / 2, Math.sin(th) * r]);
      }
      var projected = circle.map(function (p) { return project(rot(p, angle, tilt), W, H, scale); });

      if (solid === "sphere") {
        /* Kinh tuyến + vĩ tuyến */
        var R = r * 1.05;
        for (var m = 0; m < 6; m++) {
          ctx.beginPath();
          for (var t2 = 0; t2 <= 64; t2++) {
            var ph = t2 / 64 * Math.PI * 2;
            var pt = rot([Math.cos(ph) * R, Math.sin(ph) * R, 0], angle + m * Math.PI / 6, tilt);
            var pj = project(pt, W, H, scale);
            if (t2 === 0) ctx.moveTo(pj.x, pj.y); else ctx.lineTo(pj.x, pj.y);
          }
          ctx.strokeStyle = m % 2 ? primary : line; ctx.lineWidth = m % 2 ? 1.4 : 1; ctx.stroke();
        }
        for (var k = 1; k <= 3; k++) {
          var yv = -R + (2 * R) * k / 4;
          var rr = Math.sqrt(Math.max(0, R * R - yv * yv));
          ctx.beginPath();
          for (var t3 = 0; t3 <= 64; t3++) {
            var ph2 = t3 / 64 * Math.PI * 2;
            var pt2 = rot([Math.cos(ph2) * rr, yv, Math.sin(ph2) * rr], angle, tilt);
            var pj2 = project(pt2, W, H, scale);
            if (t3 === 0) ctx.moveTo(pj2.x, pj2.y); else ctx.lineTo(pj2.x, pj2.y);
          }
          ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke();
        }
        /* Bán kính minh hoạ */
        var c0 = project(rot([0, 0, 0], angle, tilt), W, H, scale);
        var c1 = project(rot([R, 0, 0], angle, tilt), W, H, scale);
        ctx.strokeStyle = warn; ctx.lineWidth = 1.6; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = warn; ctx.font = "12px ui-monospace, monospace";
        ctx.fillText("R", (c0.x + c1.x) / 2 + 4, (c0.y + c1.y) / 2 - 4);
      } else {
        /* Đáy */
        ctx.beginPath();
        projected.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
        ctx.closePath();
        ctx.fillStyle = "rgba(52,211,166,.12)";
        ctx.fill();
        ctx.strokeStyle = primary; ctx.lineWidth = 1.8; ctx.stroke();

        if (solid === "cylinder") {
          var top = circle.map(function (p) { return project(rot([p[0], h / 2, p[2]], angle, tilt), W, H, scale); });
          ctx.beginPath();
          top.forEach(function (p, idx) { if (idx === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
          ctx.closePath();
          ctx.fillStyle = "rgba(124,107,255,.1)"; ctx.fill();
          ctx.strokeStyle = accent; ctx.lineWidth = 1.8; ctx.stroke();
          [0, Math.floor(N / 4), Math.floor(N / 2), Math.floor(3 * N / 4)].forEach(function (idx) {
            ctx.beginPath(); ctx.moveTo(projected[idx].x, projected[idx].y); ctx.lineTo(top[idx].x, top[idx].y);
            ctx.strokeStyle = line; ctx.lineWidth = 1.2; ctx.stroke();
          });
          /* Chiều cao + bán kính */
          var baseC = project(rot([0, -h / 2, 0], angle, tilt), W, H, scale);
          var topC = project(rot([0, h / 2, 0], angle, tilt), W, H, scale);
          ctx.strokeStyle = warn; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(baseC.x, baseC.y); ctx.lineTo(topC.x, topC.y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = warn; ctx.font = "12px ui-monospace, monospace";
          ctx.fillText("h", baseC.x + 6, (baseC.y + topC.y) / 2);

          var pr = project(rot([r, -h / 2, 0], angle, tilt), W, H, scale);
          ctx.strokeStyle = primary; ctx.beginPath(); ctx.moveTo(baseC.x, baseC.y); ctx.lineTo(pr.x, pr.y); ctx.stroke();
          ctx.fillStyle = primary; ctx.fillText("r", (baseC.x + pr.x) / 2, baseC.y + 14);
        } else {
          var apex = project(rot([0, h / 2 + 0.2, 0], angle, tilt), W, H, scale);
          ctx.strokeStyle = accent; ctx.lineWidth = 1.8;
          for (var q = 0; q < N; q += Math.max(1, Math.floor(N / 24))) {
            ctx.beginPath(); ctx.moveTo(projected[q].x, projected[q].y); ctx.lineTo(apex.x, apex.y); ctx.stroke();
          }
          ctx.fillStyle = accent;
          ctx.beginPath(); ctx.arc(apex.x, apex.y, 3, 0, Math.PI * 2); ctx.fill();

          var baseC2 = project(rot([0, -h / 2, 0], angle, tilt), W, H, scale);
          ctx.strokeStyle = warn; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(baseC2.x, baseC2.y); ctx.lineTo(apex.x, apex.y); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = warn; ctx.font = "12px ui-monospace, monospace";
          ctx.fillText("h", (baseC2.x + apex.x) / 2 + 4, (baseC2.y + apex.y) / 2);

          var pr2 = project(rot([r, -h / 2, 0], angle, tilt), W, H, scale);
          ctx.strokeStyle = primary;
          ctx.beginPath(); ctx.moveTo(baseC2.x, baseC2.y); ctx.lineTo(pr2.x, pr2.y); ctx.stroke();
          ctx.fillStyle = primary; ctx.fillText("r", (baseC2.x + pr2.x) / 2, baseC2.y + 14);
        }
      }
    } else {
      var shape = (V[solid] || V.cube)();
      var pts = shape.verts.map(function (p) { return project(rot(p, angle, tilt), W, H, scale); });

      var faces = shape.faces.map(function (f, idx) {
        var depth = f.reduce(function (s2, vi) { return s2 + pts[vi].z; }, 0) / f.length;
        return { idx: idx, f: f, depth: depth };
      }).sort(function (a, b) { return b.depth - a.depth; });

      faces.forEach(function (face, i2) {
        ctx.beginPath();
        face.f.forEach(function (vi, j) {
          var p = pts[vi];
          if (j === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        var alpha = 0.06 + (i2 / Math.max(1, faces.length)) * 0.13;
        ctx.fillStyle = "rgba(52,211,166," + alpha.toFixed(3) + ")";
        ctx.fill();
        ctx.strokeStyle = i2 === faces.length - 1 ? primary : line;
        ctx.lineWidth = i2 === faces.length - 1 ? 2 : 1.1;
        ctx.stroke();
      });

      pts.forEach(function (p) {
        ctx.fillStyle = primary;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill();
      });

      /* Nhãn đỉnh theo yêu cầu môn học */
      if (opts.labels && opts.labels.length) {
        ctx.fillStyle = muted; ctx.font = "12px ui-monospace, monospace";
        pts.forEach(function (p, idx) {
          if (!opts.labels[idx]) return;
          ctx.fillText(opts.labels[idx], p.x + 5, p.y - 5);
        });
      }

      /* Đường cao minh hoạ cho chóp */
      if (solid === "pyramid") {
        var foot = project(rot([0, -1, 0], angle, tilt), W, H, scale);
        var apexP = pts[4];
        ctx.strokeStyle = warn; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(foot.x, foot.y); ctx.lineTo(apexP.x, apexP.y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = warn; ctx.font = "12px ui-monospace, monospace";
        ctx.fillText("h", (foot.x + apexP.x) / 2 + 5, (foot.y + apexP.y) / 2);
      }
    }

    /* Nhãn loại khối */
    var names = { cube: "Hình lập phương", tetra: "Tứ diện đều", pyramid: "Chóp tứ giác đều", cone: "Mặt nón", cylinder: "Mặt trụ", sphere: "Mặt cầu" };
    ctx.fillStyle = muted; ctx.font = "11px 'Be Vietnam Pro', sans-serif"; ctx.textAlign = "left";
    ctx.fillText(names[solid] || "", 12, 20);
    ctx.textAlign = "right";
    ctx.fillText("kéo để xoay", W - 12, 20);
    ctx.textAlign = "left";
  }

  function animate(canvas, opts) {
    if (canvas.__mvGeoCleanup) canvas.__mvGeoCleanup();
    var angle = opts.angle == null ? 0.6 : opts.angle;
    var stopped = false;
    var last = 0;
    function frame(ts) {
      if (stopped) return;
      if (!last || ts - last > 42) {
        angle += opts.speed || 0.012;
        drawSolid(canvas, Object.assign({}, opts, { angle: angle }));
        last = ts;
      }
      requestAnimationFrame(frame);
    }
    var raf = requestAnimationFrame(frame);
    return { stop: function () { stopped = true; cancelAnimationFrame(raf); } };
  }

  /* Tương tác kéo xoay */
  function interactive(canvas, opts) {
    /* Gỡ bộ xử lý của lần gắn trước (đổi khối / đổi tab nhiều lần không bị cộng dồn) */
    if (canvas.__mvGeoCleanup) canvas.__mvGeoCleanup();
    var angle = opts.angle == null ? 0.6 : opts.angle;
    var dragging = false, lastX = 0;
    drawSolid(canvas, Object.assign({}, opts, { angle: angle }));
    canvas.style.cursor = "grab";
    function onDown(e) {
      dragging = true; lastX = e.clientX; canvas.style.cursor = "grabbing";
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    }
    function onMove(e) {
      if (!dragging) return;
      angle += (e.clientX - lastX) * 0.012;
      lastX = e.clientX;
      drawSolid(canvas, Object.assign({}, opts, { angle: angle }));
    }
    function onUp() { dragging = false; canvas.style.cursor = "grab"; }
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
      canvas.addEventListener(ev, onUp);
    });
    var cleanup = function () {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) {
        canvas.removeEventListener(ev, onUp);
      });
      canvas.__mvGeoCleanup = null;
    };
    canvas.__mvGeoCleanup = cleanup;
    return {
      redraw: function (patch) { Object.assign(opts, patch || {}); drawSolid(canvas, Object.assign({}, opts, { angle: angle })); },
      stop: function () { cleanup(); }
    };
  }

  window.MVGeo = { draw: drawSolid, animate: animate, interactive: interactive, names: { cube: "Hình lập phương", tetra: "Tứ diện đều", pyramid: "Chóp tứ giác đều", cone: "Mặt nón", cylinder: "Mặt trụ", sphere: "Mặt cầu" } };
})();
