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
    const pad = { l: 8, r: 8, t: 18, b: 24 };
    const max = Math.max.apply(null, values);
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const barW = innerW / values.length;
    const formatValue = options.formatValue || function (v) {
      return Number.isInteger(v) ? String(v) : Number(v).toFixed(1);
    };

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

      if (options.showValues && v > 0) {
        const label = svgEl("text", {
          class: "label",
          x: pad.l + i * barW + barW / 2,
          y: h - pad.b - bh - 5,
          "text-anchor": "middle"
        });
        label.textContent = formatValue(v);
        svg.appendChild(label);
      }
    });

    if (options.xLabel) {
      const t = svgEl("text", {
        class: "label",
        x: w / 2, y: h - 4,
        "text-anchor": "middle"
      });
      t.textContent = options.xLabel;
      svg.appendChild(t);
    }

    if (options.xEdgeLabels && options.xEdgeLabels.length) {
      options.xEdgeLabels.forEach(function (text, i) {
        const x = pad.l + i * barW;
        const anchor = i === 0 ? "start" :
          (i === options.xEdgeLabels.length - 1 ? "end" : "middle");
        const lab = svgEl("text", {
          class: "label",
          x: x, y: h - 6,
          "text-anchor": anchor
        });
        lab.textContent = text;
        svg.appendChild(lab);
      });
    }

    container.appendChild(svg);
  };

  function blobToBase64(blob) {
    return new Promise(function (resolve) {
      const reader = new FileReader();
      reader.onloadend = function () {
        const s = String(reader.result);
        resolve(s.slice(s.indexOf(",") + 1));
      };
      reader.readAsDataURL(blob);
    });
  }

  function downloadBlob(blob, filename) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = filename || "devmetrics-chart.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
  }

  function writeImageToClipboard(pngBlob, linkUrl) {
    if (navigator.clipboard && window.ClipboardItem) {
      blobToBase64(pngBlob).then(function (b64) {
        const html = '<a href="' + linkUrl + '"><img src="data:image/png;base64,' + b64 + '" alt="devmetrics.io"></a>';
        navigator.clipboard.write([
          new ClipboardItem({
            "image/png": pngBlob,
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([linkUrl], { type: "text/plain" })
          })
        ]).then(
          function () { ns.toast("Copied to clipboard"); },
          function () { downloadBlob(pngBlob); ns.toast("Clipboard blocked. Downloaded instead."); }
        );
      });
    } else {
      downloadBlob(pngBlob);
      ns.toast("Downloaded");
    }
  }

  ns.copyCardAsImage = function (cardEl, options) {
    options = options || {};
    const linkUrl = options.url || (location.origin + location.pathname);
    const displayUrl = linkUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
    const scale = options.scale || 2;
    const bgColor = "#161C22";
    const footerH = 54;

    if (!window.html2canvas) {
      ns.toast("Image library still loading. Try again in a second.");
      return;
    }

    window.html2canvas(cardEl, {
      backgroundColor: bgColor,
      scale: scale,
      logging: false,
      useCORS: true,
      ignoreElements: function (el) {
        return el.classList && el.classList.contains("no-capture");
      }
    }).then(function (cardCanvas) {
      const finalCanvas = document.createElement("canvas");
      finalCanvas.width = cardCanvas.width;
      finalCanvas.height = cardCanvas.height + footerH * scale;
      const ctx = finalCanvas.getContext("2d");
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
      ctx.drawImage(cardCanvas, 0, 0);

      const pad = 20 * scale;
      ctx.textBaseline = "top";
      ctx.fillStyle = "#5EEAD4";
      ctx.font = "600 " + (13 * scale) + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillText("devmetrics.io", pad, cardCanvas.height + 14 * scale);

      ctx.fillStyle = "#8A95A1";
      ctx.font = (11 * scale) + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      ctx.fillText(displayUrl, pad, cardCanvas.height + 32 * scale);

      finalCanvas.toBlob(function (pngBlob) {
        if (!pngBlob) { ns.toast("Could not generate image"); return; }
        writeImageToClipboard(pngBlob, linkUrl);
      }, "image/png");
    }).catch(function (err) {
      console.error("html2canvas error", err);
      ns.toast("Could not capture card");
    });
  };

  ns.renderHistoryChart = function (container, runs, valueKey, label) {
    container.innerHTML = "";
    if (!runs || runs.length === 0) {
      container.innerHTML = '<p class="text-body-secondary small mb-0">No history yet. Runs you calculate will show up here.</p>';
      return;
    }
    const vals = runs.slice().reverse().map(function (r) { return Number(r[valueKey]); });
    const w = 600, h = 160;
    const pad = { l: 18, r: 18, t: 20, b: 24 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const max = Math.max.apply(null, vals.concat([1]));
    const min = 0;
    const step = vals.length > 1 ? innerW / (vals.length - 1) : 0;
    const formatValue = function (v) {
      return Number.isInteger(v) ? String(v) : Number(v).toFixed(1);
    };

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

    pts.forEach(function (p, i) {
      svg.appendChild(svgEl("circle", { class: "point", cx: p[0], cy: p[1], r: 3 }));
      const lab = svgEl("text", {
        class: "label",
        x: p[0], y: p[1] - 8,
        "text-anchor": "middle"
      });
      lab.textContent = formatValue(vals[i]);
      svg.appendChild(lab);
    });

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
