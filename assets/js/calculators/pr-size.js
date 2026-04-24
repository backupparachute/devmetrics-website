(function () {
  const KEY = "pr-size";
  const dm = window.devmetrics;

  const form = document.getElementById("calc-form");
  const locEl = document.getElementById("loc");
  const locErr = document.getElementById("loc-error");
  const resultCard = document.getElementById("result-card");
  const rP50 = document.getElementById("r-p50");
  const rP75 = document.getElementById("r-p75");
  const rP90 = document.getElementById("r-p90");
  const rOver400 = document.getElementById("r-over-400");
  const rHistogram = document.getElementById("r-histogram");

  const BUCKETS = [
    { label: "0–50", min: 0, max: 50 },
    { label: "50–200", min: 50, max: 200 },
    { label: "200–400", min: 200, max: 400 },
    { label: "400–1000", min: 400, max: 1000 },
    { label: "1000+", min: 1000, max: Infinity }
  ];

  function parseLine(line) {
    // Prefer signed numbers (GitHub "+374 -147" format), fall back to plain number.
    const signed = line.match(/[+-]\d+/g);
    if (signed && signed.length > 0) {
      return signed.reduce((sum, n) => sum + Math.abs(parseInt(n, 10)), 0);
    }
    const plain = line.match(/\d+/);
    return plain ? parseInt(plain[0], 10) : NaN;
  }

  function parseLoc(raw) {
    const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const nums = [], bad = [];
    lines.forEach((line, i) => {
      const n = parseLine(line);
      if (!isFinite(n) || n < 0) bad.push(i + 1);
      else nums.push(n);
    });
    return { nums, bad };
  }

  function percentile(sorted, p) {
    if (!sorted.length) return 0;
    const rank = Math.ceil((p / 100) * sorted.length);
    return sorted[Math.max(0, Math.min(sorted.length - 1, rank - 1))];
  }

  function calc() {
    locEl.classList.remove("is-invalid");
    locErr.textContent = "";

    const { nums, bad } = parseLoc(locEl.value || "");
    if (bad.length) {
      locEl.classList.add("is-invalid");
      locErr.textContent = "Not a number on line(s): " + bad.join(", ");
      return;
    }
    if (nums.length < 3) {
      locEl.classList.add("is-invalid");
      locErr.textContent = "Need at least 3 PRs.";
      return;
    }

    const sorted = nums.slice().sort((a, b) => a - b);
    const p50 = percentile(sorted, 50);
    const p75 = percentile(sorted, 75);
    const p90 = percentile(sorted, 90);

    rP50.textContent = String(p50);
    rP75.textContent = String(p75);
    rP90.textContent = String(p90);

    const over400 = nums.filter(n => n > 400).length;
    const pctOver = (over400 / nums.length) * 100;
    if (pctOver > 0) {
      rOver400.classList.remove("d-none");
      rOver400.textContent = pctOver.toFixed(0) + "% of PRs (" + over400 + " of " + nums.length + ") are over 400 lines. PRs over ~400 lines rarely get a meaningful review.";
    } else {
      rOver400.classList.add("d-none");
    }

    const counts = BUCKETS.map(b => nums.filter(n => n >= b.min && n < b.max).length);
    dm.renderBarChart(rHistogram, counts, {
      height: 200,
      showValues: true,
      xEdgeLabels: ["0", "50", "200", "400", "1000", "1000+"]
    });

    resultCard.classList.remove("d-none");

    dm.saveRun(KEY, { p50: p50, p75: p75, p90: p90, n: nums.length });
    dm.saveInputs(KEY, { loc: locEl.value });
  }

  function reset() {
    form.reset();
    locEl.classList.remove("is-invalid");
    locErr.textContent = "";
    resultCard.classList.add("d-none");
  }

  function copy() {
    if (resultCard.classList.contains("d-none")) return;
    dm.copyResultToClipboard("PR size: median " + rP50.textContent + ", p75 " + rP75.textContent + ", p90 " + rP90.textContent + ".");
  }

  function restore() {
    const s = dm.loadInputs(KEY);
    if (s && s.loc) locEl.value = s.loc;
  }

  document.getElementById("btn-calc").addEventListener("click", calc);
  document.getElementById("btn-reset").addEventListener("click", reset);
  document.getElementById("btn-copy").addEventListener("click", copy);
  document.getElementById("btn-copy-card").addEventListener("click", function () {
    dm.copyCardAsImage(resultCard);
  });
  dm.bindKeys(form, calc, reset);

  restore();
})();
