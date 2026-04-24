(function () {
  const KEY = "deployment-frequency";
  const dm = window.devmetrics;

  const form = document.getElementById("calc-form");
  const timestampsEl = document.getElementById("timestamps");
  const windowEl = document.getElementById("window");
  const countDeploysEl = document.getElementById("count-deploys");
  const countDaysEl = document.getElementById("count-days");
  const yearBuildsEl = document.getElementById("year-builds");
  const yearDayEl = document.getElementById("year-day");
  const todoyEl = document.getElementById("today-doy");
  const tsErr = document.getElementById("timestamps-error");
  const resultCard = document.getElementById("result-card");
  const rAvg = document.getElementById("r-avg");
  const rPerWeek = document.getElementById("r-per-week");
  const rTier = document.getElementById("r-tier");
  const rTierLabel = document.getElementById("r-tier-label");
  const rIntervalWrap = document.getElementById("r-interval-wrap");
  const rIntervalChart = document.getElementById("r-interval-chart");
  const rHistoryChart = document.getElementById("r-history-chart");

  const TIERS = [
    { max: 0.5, badge: "bg-success", label: "Elite. Deploy on merge." },
    { max: 2,   badge: "bg-success", label: "High. Daily cadence." },
    { max: 4,   badge: "bg-primary", label: "Healthy. Multiple per week." },
    { max: 7,   badge: "bg-info text-dark", label: "Weekly rhythm." },
    { max: 14,  badge: "bg-warning text-dark", label: "Batch. Manual gates." },
    { max: Infinity, badge: "bg-danger", label: "Traditional." }
  ];

  function tierFor(avgDays) {
    for (let i = 0; i < TIERS.length; i++) if (avgDays < TIERS[i].max) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }

  function daysIntoYear(date) {
    const start = Date.UTC(date.getFullYear(), 0, 0);
    const now = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.floor((now - start) / 86400000);
  }

  function parseTimestamps(raw) {
    const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const parsed = [];
    const bad = [];
    lines.forEach((line, i) => {
      const d = new Date(line.length === 10 ? line + "T00:00:00Z" : line);
      if (isNaN(d.getTime())) bad.push(i + 1);
      else parsed.push(d.getTime());
    });
    return { parsed: parsed.sort((a, b) => a - b), bad };
  }

  function filterWindow(tsList, windowDays) {
    if (windowDays === "all" || !tsList.length) return tsList;
    const now = Date.now();
    const cutoff = now - (Number(windowDays) * 86400000);
    return tsList.filter(t => t >= cutoff);
  }

  function activeTab() {
    const el = document.querySelector(".tab-pane.active");
    return el ? el.id : "tab-year";
  }

  function clearErrors() {
    timestampsEl.classList.remove("is-invalid");
    tsErr.textContent = "";
    countDeploysEl.classList.remove("is-invalid");
    countDaysEl.classList.remove("is-invalid");
    yearBuildsEl.classList.remove("is-invalid");
    yearDayEl.classList.remove("is-invalid");
  }

  function computeFromTimestamps() {
    clearErrors();
    const { parsed, bad } = parseTimestamps(timestampsEl.value || "");
    if (bad.length) {
      timestampsEl.classList.add("is-invalid");
      tsErr.textContent = "Could not parse line(s): " + bad.join(", ");
      return null;
    }
    const windowVal = windowEl.value;
    const within = filterWindow(parsed, windowVal);
    if (within.length < 2) {
      timestampsEl.classList.add("is-invalid");
      tsErr.textContent = "Need at least 2 deploys in the selected window.";
      return null;
    }
    const intervals = [];
    for (let i = 1; i < within.length; i++) {
      intervals.push((within[i] - within[i - 1]) / 86400000);
    }
    const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    return { avgDays: avg, deploys: within.length, intervals: intervals, mode: "timestamps", windowVal: windowVal };
  }

  function computeFromCount() {
    clearErrors();
    const deploys = Number(countDeploysEl.value);
    const days = Number(countDaysEl.value);
    if (!(deploys >= 1)) { countDeploysEl.classList.add("is-invalid"); return null; }
    if (!(days >= 1)) { countDaysEl.classList.add("is-invalid"); return null; }
    return { avgDays: days / deploys, deploys: deploys, intervals: null, mode: "count", days: days };
  }

  function computeFromYear() {
    clearErrors();
    const builds = Number(yearBuildsEl.value);
    const day = Number(yearDayEl.value);
    if (!(builds >= 1)) { yearBuildsEl.classList.add("is-invalid"); return null; }
    if (!(day >= 1)) { yearDayEl.classList.add("is-invalid"); return null; }
    return { avgDays: day / builds, deploys: builds, intervals: null, mode: "year", days: day };
  }

  function renderResult(r) {
    resultCard.classList.remove("d-none");
    rAvg.textContent = r.avgDays.toFixed(2) + "d";
    const perWeek = 7 / r.avgDays;
    rPerWeek.textContent = perWeek.toFixed(2);

    const tier = tierFor(r.avgDays);
    rTier.className = "badge " + tier.badge;
    rTier.textContent = tier.label.split(".")[0];
    rTierLabel.textContent = tier.label.split(".").slice(1).join(".").trim();

    if (r.intervals && r.intervals.length) {
      rIntervalWrap.classList.remove("d-none");
      dm.renderBarChart(rIntervalChart, r.intervals, { height: 160, showValues: true });
    } else {
      rIntervalWrap.classList.add("d-none");
    }

    const runs = dm.saveRun(KEY, { avgDays: Number(r.avgDays.toFixed(3)), deploys: r.deploys });
    dm.renderHistoryChart(rHistoryChart, runs, "avgDays", "Avg days between deploys");
  }

  function calc() {
    const tab = activeTab();
    let r;
    if (tab === "tab-year") r = computeFromYear();
    else if (tab === "tab-count") r = computeFromCount();
    else r = computeFromTimestamps();
    if (!r) return;
    dm.saveInputs(KEY, {
      mode: r.mode,
      timestamps: timestampsEl.value,
      window: windowEl.value,
      deploys: countDeploysEl.value,
      days: countDaysEl.value,
      yearBuilds: yearBuildsEl.value,
      yearDay: yearDayEl.value,
      tab: tab
    });
    renderResult(r);
  }

  function reset() {
    form.reset();
    clearErrors();
    resultCard.classList.add("d-none");
    yearDayEl.value = daysIntoYear(new Date());
  }

  function copy() {
    if (resultCard.classList.contains("d-none")) return;
    const text = "Deployment frequency: " + rAvg.textContent + " avg between deploys, " + rPerWeek.textContent + "/week. " + rTier.textContent + " " + rTierLabel.textContent;
    dm.copyResultToClipboard(text);
  }

  function init() {
    const today = daysIntoYear(new Date());
    if (todoyEl) todoyEl.textContent = String(today);
    if (!yearDayEl.value) yearDayEl.value = today;

    const s = dm.loadInputs(KEY);
    if (s) {
      if (s.timestamps) timestampsEl.value = s.timestamps;
      if (s.window) windowEl.value = s.window;
      if (s.deploys) countDeploysEl.value = s.deploys;
      if (s.days) countDaysEl.value = s.days;
      if (s.yearBuilds) yearBuildsEl.value = s.yearBuilds;
      if (s.yearDay) yearDayEl.value = s.yearDay;
      if (s.tab === "tab-count") {
        const t = document.getElementById("tab-count-btn");
        if (t) bootstrap.Tab.getOrCreateInstance(t).show();
      } else if (s.tab === "tab-paste") {
        const t = document.getElementById("tab-paste-btn");
        if (t) bootstrap.Tab.getOrCreateInstance(t).show();
      }
    }

    const runs = dm.loadRuns(KEY);
    if (runs.length) dm.renderHistoryChart(rHistoryChart, runs, "avgDays", "Avg days between deploys");
  }

  document.getElementById("btn-calc").addEventListener("click", calc);
  document.getElementById("btn-reset").addEventListener("click", reset);
  document.getElementById("btn-copy").addEventListener("click", copy);
  document.getElementById("btn-clear-history").addEventListener("click", function () {
    dm.clearRuns(KEY);
    dm.renderHistoryChart(rHistoryChart, [], "avgDays", "Avg days between deploys");
  });
  document.getElementById("btn-copy-card").addEventListener("click", function () {
    dm.copyCardAsImage(resultCard);
  });
  dm.bindKeys(form, calc, reset);

  init();
})();
