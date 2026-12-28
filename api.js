/* ==========================================================================
   MathViz THPT — Mock API
   Mô phỏng backend bằng db.json + localStorage.
   - Lần đầu: nạp db.json (JSON Server style) vào localStorage
   - Mọi thao tác đều async + có độ trễ để UI hiển thị trạng thái tải/lỗi
   - Có thể thay bằng JSON Server thật: json-server --watch db.json --port 3000
   ========================================================================== */
(function () {
  "use strict";

  var DB_KEY = "mv_db_v1";
  var SESSION_KEY = "mv_session_v1";
  var PREFS_KEY = "mv_prefs_v1";

  /* Đường dẫn gốc: suy ra từ vị trí file api.js (…/js/api.js) */
  var script = document.currentScript;
  var ROOT = script && script.src ? script.src.replace(/js\/api\.js.*$/, "") : "./";

  var EE = {
    listeners: {},
    on: function (evt, fn) { (this.listeners[evt] || (this.listeners[evt] = [])).push(fn); },
    emit: function (evt, data) { (this.listeners[evt] || []).forEach(function (f) { try { f(data); } catch (e) { console.error(e); } }); }
  };

  function readDB() {
    try { return JSON.parse(localStorage.getItem(DB_KEY) || "null"); } catch (e) { return null; }
  }
  function writeDB(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    EE.emit("change", db);
  }

  var readyPromise = null;

  /* Cập nhật nội dung bài giảng khi giáo trình lên phiên bản mới,
     vẫn giữ dữ liệu người dùng đã tạo trong localStorage */
  function mergeContent(cached, fresh) {
    if (!fresh || !fresh.lessons) return cached;
    ["topics", "lessons", "questions", "formulas"].forEach(function (k) {
      if (fresh[k] && fresh[k].length) cached[k] = fresh[k];
    });
    cached.meta = Object.assign({}, cached.meta || {}, fresh.meta || {});
    return cached;
  }

  function seed() {
    if (readyPromise) return readyPromise;
    readyPromise = (function () {
      var cached = readDB();
      var fetchFresh = fetch(ROOT + "db.json", { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .catch(function () {
          return fetch(ROOT + "assets/data/db.fallback.json", { cache: "no-store" })
            .then(function (r) { return r.json(); })
            .catch(function () { return null; });
        });

      if (cached && cached.topics) {
        return fetchFresh.then(function (fresh) {
          var oldV = (cached.meta || {}).contentVersion;
          var newV = fresh && fresh.meta ? fresh.meta.contentVersion : null;
          if (fresh && newV && newV !== oldV) {
            var merged = mergeContent(cached, fresh);
            writeDB(merged);
            return merged;
          }
          return cached;
        }).catch(function () { return cached; });
      }

      return fetchFresh.then(function (db) {
        if (!db) {
          db = { meta: {}, topics: [], lessons: [], questions: [], exams: [], users: [], classes: [], attempts: [], formulas: [], notifications: [], moderation: [], logs: [], assignments: [] };
        }
        writeDB(db);
        return db;
      });
    })();
    return readyPromise;
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms == null ? 200 : ms); }); }

  function withDB(fn, delayMs) {
    return seed().then(function () { return wait(delayMs); }).then(function () {
      var db = readDB();
      if (!db) throw new Error("Không đọc được dữ liệu giả lập");
      return fn(db);
    });
  }

  function nextId(rows) {
    return rows.reduce(function (m, r) { return Math.max(m, Number(r.id) || 0); }, 0) + 1;
  }

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")   // bỏ dấu tiếng Việt
      .replace(/đ/g, "d");
  }

  function matches(row, query) {
    if (!query) return true;
    var hay = norm(Object.keys(row).map(function (k) {
      var v = row[k];
      return typeof v === "object" && v !== null ? JSON.stringify(v) : v;
    }).join(" "));
    return norm(query).split(/\s+/).filter(Boolean).every(function (t) { return hay.indexOf(t) >= 0; });
  }

  var API = {
    ROOT: ROOT,
    on: EE.on.bind(EE),
    init: seed,

    /* ------------------------------------------------------------------ */
    list: function (entity, opts) {
      opts = opts || {};
      return withDB(function (db) {
        var rows = (db[entity] || []).slice();
        if (opts.q) rows = rows.filter(function (r) { return matches(r, opts.q); });
        Object.keys(opts.where || {}).forEach(function (k) {
          var want = opts.where[k];
          rows = rows.filter(function (r) {
            if (want === null) return r[k] === null || r[k] === undefined;
            if (Array.isArray(want)) return want.indexOf(r[k]) >= 0;
            return String(r[k]) === String(want);
          });
        });
        if (opts.filter) rows = rows.filter(opts.filter);
        if (opts.sort) {
          var key = opts.sort.replace(/^-/, ""), desc = opts.sort.charAt(0) === "-";
          rows.sort(function (a, b) {
            var x = a[key], y = b[key];
            if (typeof x === "number" && typeof y === "number") return desc ? y - x : x - y;
            return desc ? String(y).localeCompare(String(x), "vi") : String(x).localeCompare(String(y), "vi");
          });
        }
        var total = rows.length;
        if (opts.page && opts.pageSize) {
          var start = (opts.page - 1) * opts.pageSize;
          rows = rows.slice(start, start + opts.pageSize);
        }
        return { items: rows, total: total };
      }, opts.delay);
    },

    get: function (entity, id) {
      return withDB(function (db) {
        var row = (db[entity] || []).filter(function (r) { return String(r.id) === String(id); })[0];
        if (!row) throw new Error("Không tìm thấy dữ liệu #" + id);
        return row;
      });
    },

    create: function (entity, data) {
      return withDB(function (db) {
        var rows = db[entity] || (db[entity] = []);
        var row = Object.assign({}, data);
        row.id = nextId(rows);
        row.createdAt = row.createdAt || new Date().toISOString();
        rows.push(row);
        writeDB(db);
        return row;
      });
    },

    update: function (entity, id, patch) {
      return withDB(function (db) {
        var rows = db[entity] || [];
        var i = rows.findIndex(function (r) { return String(r.id) === String(id); });
        if (i < 0) throw new Error("Không tìm thấy dữ liệu #" + id);
        rows[i] = Object.assign({}, rows[i], patch, { updatedAt: new Date().toISOString() });
        writeDB(db);
        return rows[i];
      });
    },

    remove: function (entity, id) {
      return withDB(function (db) {
        var rows = db[entity] || [];
        var i = rows.findIndex(function (r) { return String(r.id) === String(id); });
        if (i < 0) throw new Error("Không tìm thấy dữ liệu #" + id);
        var removed = rows.splice(i, 1)[0];
        writeDB(db);
        return removed;
      });
    },

    /* Gộp nhiều entity trong một lần đọc (trang cần dữ liệu liên quan) */
    snapshot: function (entities) {
      return withDB(function (db) {
        var out = {};
        (entities || Object.keys(db)).forEach(function (k) { out[k] = db[k] || []; });
        return out;
      });
    },

    /* ------------------------------------------------------------------ */
    login: function (email, password) {
      return withDB(function (db) {
        var u = (db.users || []).filter(function (x) { return norm(x.email) === norm(email); })[0];
        if (!u) throw new Error("Email chưa được đăng ký trong hệ thống");
        if (u.password !== password) throw new Error("Mật khẩu không đúng");
        if (u.status === "pending") throw new Error("Tài khoản đang chờ quản trị viên duyệt");
        if (u.status === "blocked") throw new Error("Tài khoản đã bị khoá. Liên hệ quản trị viên.");
        if (u.status === "rejected") throw new Error("Đăng ký của bạn đã bị từ chối");
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          userId: u.id, name: u.name, email: u.email, role: u.role, at: Date.now()
        }));
        return u;
      }, 260);
    },

    register: function (data) {
      return withDB(function (db) {
        var dup = (db.users || []).some(function (u) { return norm(u.email) === norm(data.email); });
        if (dup) throw new Error("Email này đã được sử dụng");
        var row = Object.assign({
          role: "student", status: "pending", grade: null, classId: null,
          avatarColor: "#34d3a6", createdAt: new Date().toISOString(), password: data.password
        }, data);
        row.id = nextId(db.users || []);
        db.users.push(row);
        writeDB(db);
        return row;
      }, 320);
    },

    logout: function () {
      localStorage.removeItem(SESSION_KEY);
      EE.emit("session", null);
    },

    session: function () {
      try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { return null; }
    },

    currentUser: function () {
      var s = API.session();
      if (!s) return Promise.resolve(null);
      return API.get("users", s.userId).catch(function () { return null; });
    },

    prefs: function () {
      var def = { theme: "dark", mailExam: true, mailResult: true, mailWeekly: false, sound: false, reduceMotion: false };
      try { return Object.assign(def, JSON.parse(localStorage.getItem(PREFS_KEY) || "{}")); } catch (e) { return def; }
    },
    savePrefs: function (p) {
      localStorage.setItem(PREFS_KEY, JSON.stringify(API.prefs() && Object.assign(API.prefs(), p)));
      EE.emit("prefs", API.prefs());
    },

    reset: function () {
      localStorage.removeItem(DB_KEY);
      localStorage.removeItem(SESSION_KEY);
      readyPromise = null;
      return seed();
    }
  };

  window.API = API;
})();
