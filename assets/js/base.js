(function () {
  const ns = window.devmetrics = window.devmetrics || {};
  const MAX_RUNS = 10;

  ns.saveRun = function (key, payload) {
    const runs = ns.loadRuns(key);
    runs.unshift(Object.assign({ at: Date.now() }, payload));
    if (runs.length > MAX_RUNS) runs.length = MAX_RUNS;
    try { localStorage.setItem("runs:" + key, JSON.stringify(runs)); } catch (e) {}
    return runs;
  };

  ns.loadRuns = function (key) {
    try {
      const raw = localStorage.getItem("runs:" + key);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  };

  ns.clearRuns = function (key) {
    try { localStorage.removeItem("runs:" + key); } catch (e) {}
  };

  ns.saveInputs = function (key, payload) {
    try { localStorage.setItem("inputs:" + key, JSON.stringify(payload)); } catch (e) {}
  };

  ns.loadInputs = function (key) {
    try {
      const raw = localStorage.getItem("inputs:" + key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  };

  function svgEl(name, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    if (attrs) for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  ns.renderBarChart = function (container, values, options) {
    options = options || {};
    container.innerHTML = "";
    if (!values || values.length === 0) {
      container.innerHTML = '<p class="text-body-secondary small mb-0">No data yet.</p>';
      return;
    }
    const w = options.width || 600;
    const h = options.height || 180;
    const pad = { l: 32, r: 12, t: 12, b: 24 };
    const max = Math.max.apply(null, values.concat([options.min || 0]));
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const barW = innerW / values.length;

    const svg = svgEl("svg", {
      class: "chart-svg",
      viewBox: "0 0 " + w + " " + h,
      preserveAspectRatio: "xMidYMid meet",
      role: "img"
    });

    svg.appendChild(svgEl("line", {
      class: "axis-line",
      x1: pad.l, y1: h - pad.b, x2: w - pad.r, y2: h - pad.b
    }));

    values.forEach(function (v, i) {
      const bh = max > 0 ? (v / max) * innerH : 0;
      svg.appendChild(svgEl("rect", {
        class: "bar",
        x: pad.l + i * barW + 2,
        y: h - pad.b - bh,
        width: Math.max(1, barW - 4),
        height: bh,
        rx: 2
      }));
    });

    if (options.labelMax) {
      const t = svgEl("text", {
        class: "label",
        x: pad.l, y: pad.t + 10
      });
      t.textContent = "max " + options.formatValue ? options.formatValue(max) : String(max);
      svg.appendChild(t);
    }

    if (options.xLabel) {
      const t = svgEl("text", {
        class: "label",
        x: w / 2, y: h - 4,
        "text-anchor": "middle"
      });
      t.textContent = options.xLabel;
      svg.appendChild(t);
    }

    container.appendChild(svg);
  };

  ns.renderHistoryChart = function (container, runs, valueKey, label) {
    container.innerHTML = "";
    if (!runs || runs.length === 0) {
      container.innerHTML = '<p class="text-body-secondary small mb-0">No history yet. Runs you calculate will show up here.</p>';
      return;
    }
    const vals = runs.slice().reverse().map(function (r) { return Number(r[valueKey]); });
    const w = 600, h = 160;
    const pad = { l: 32, r: 12, t: 12, b: 24 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const max = Math.max.apply(null, vals.concat([1]));
    const min = 0;
    const step = vals.length > 1 ? innerW / (vals.length - 1) : 0;

    const svg = svgEl("svg", {
      class: "chart-svg",
      viewBox: "0 0 " + w + " " + h,
      preserveAspectRatio: "xMidYMid meet",
      role: "img"
    });

    svg.appendChild(svgEl("line", {
      class: "axis-line",
      x1: pad.l, y1: h - pad.b, x2: w - pad.r, y2: h - pad.b
    }));

    const pts = vals.map(function (v, i) {
      const x = pad.l + (vals.length === 1 ? innerW / 2 : i * step);
      const y = pad.t + innerH - ((v - min) / (max - min || 1)) * innerH;
      return [x, y];
    });

    if (pts.length > 1) {
      const d = pts.map(function (p, i) {
        return (i === 0 ? "M" : "L") + p[0] + " " + p[1];
      }).join(" ");
      svg.appendChild(svgEl("path", { class: "line", d: d }));
    }

    pts.forEach(function (p) {
      svg.appendChild(svgEl("circle", { class: "point", cx: p[0], cy: p[1], r: 3 }));
    });

    const labelEl = svgEl("text", {
      class: "label",
      x: pad.l, y: pad.t + 4
    });
    labelEl.textContent = label + " (last " + vals.length + ")";
    svg.appendChild(labelEl);

    container.appendChild(svg);
  };

  ns.copyResultToClipboard = function (text) {
    const done = function () { ns.toast("Copied to clipboard"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { ns.toast("Copy failed"); });
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { ns.toast("Copy failed"); }
      document.body.removeChild(ta);
    }
  };

  ns.toast = function (message) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast align-items-center text-bg-dark border";
    el.setAttribute("role", "status");
    el.innerHTML =
      '<div class="d-flex"><div class="toast-body">' + message +
      '</div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>';
    container.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 2000 });
    t.show();
    el.addEventListener("hidden.bs.toast", function () { el.remove(); });
  };

  ns.formatDuration = function (ms) {
    if (!isFinite(ms) || ms < 0) return "—";
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (d > 0) return d + "d " + h + "h";
    if (h > 0) return h + "h " + m + "m";
    if (m > 0) return m + "m";
    return s + "s";
  };

  ns.bindKeys = function (form, onCalc, onReset) {
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
        e.preventDefault();
        onCalc && onCalc();
      } else if (e.key === "Escape") {
        onReset && onReset();
      }
    });
  };
})();
