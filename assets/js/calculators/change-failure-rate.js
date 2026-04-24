(function () {
  const KEY = "change-failure-rate";
  const dm = window.devmetrics;

  const form = document.getElementById("calc-form");
  const totalEl = document.getElementById("total");
  const failedEl = document.getElementById("failed");
  const daysEl = document.getElementById("days");
  const totalErr = document.getElementById("total-error");
  const failedErr = document.getElementById("failed-error");

  const resultCard = document.getElementById("result-card");
  const rCfr = document.getElementById("r-cfr");
  const rTier = document.getElementById("r-tier");
  const rTierLabel = document.getElementById("r-tier-label");
  const rNote = document.getElementById("r-note");
  const rHistoryChart = document.getElementById("r-history-chart");

  const TIERS = [
    { max: 15.00001, badge: "bg-success", label: "Elite / High." },
    { max: 30.00001, badge: "bg-primary", label: "Medium." },
    { max: 45.00001, badge: "bg-warning text-dark", label: "Low." },
    { max: Infinity, badge: "bg-danger", label: "Reassess." }
  ];

  function tierFor(pct) {
    for (let i = 0; i < TIERS.length; i++) if (pct < TIERS[i].max) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }

  function clearErrors() {
    totalEl.classList.remove("is-invalid");
    failedEl.classList.remove("is-invalid");
    totalErr.textContent = "";
    failedErr.textContent = "";
  }

  function calc() {
    clearErrors();
    const total = Number(totalEl.value);
    const failed = Number(failedEl.value);
    const days = daysEl.value ? Number(daysEl.value) : null;

    let bad = false;
    if (!(total >= 1)) { totalEl.classList.add("is-invalid"); totalErr.textContent = "At least 1 deploy."; bad = true; }
    if (!(failed >= 0)) { failedEl.classList.add("is-invalid"); failedErr.textContent = "0 or more."; bad = true; }
    if (failed > total) { failedEl.classList.add("is-invalid"); failedErr.textContent = "Failed can't exceed total."; bad = true; }
    if (bad) return;

    const pct = (failed / total) * 100;
    rCfr.textContent = pct.toFixed(1) + "%";
    const tier = tierFor(pct);
    rTier.className = "badge " + tier.badge;
    rTier.textContent = tier.label.replace(".", "");
    rTierLabel.textContent = failed + " of " + total + " deploys" + (days ? " over " + days + " days" : "") + ".";
    rNote.textContent = pct < 15
      ? "You are keeping pace without breaking things. Whether that means you are also shipping enough is a separate question."
      : pct < 30
        ? "Within normal range. Room to improve."
        : "Every deploy with problems costs more than the feature it shipped. Worth a root cause pass.";

    resultCard.classList.remove("d-none");

    const runs = dm.saveRun(KEY, { pct: Number(pct.toFixed(2)), total: total, failed: failed });
    dm.saveInputs(KEY, { total: totalEl.value, failed: failedEl.value, days: daysEl.value });
    dm.renderHistoryChart(rHistoryChart, runs, "pct", "Change failure %");
  }

  function reset() {
    form.reset();
    clearErrors();
    resultCard.classList.add("d-none");
  }

  function copy() {
    if (resultCard.classList.contains("d-none")) return;
    dm.copyResultToClipboard("Change failure rate: " + rCfr.textContent + ". " + rTier.textContent + ". " + rTierLabel.textContent);
  }

  function restore() {
    const s = dm.loadInputs(KEY);
    if (s) {
      if (s.total) totalEl.value = s.total;
      if (s.failed) failedEl.value = s.failed;
      if (s.days) daysEl.value = s.days;
    }
    const runs = dm.loadRuns(KEY);
    if (runs.length) dm.renderHistoryChart(rHistoryChart, runs, "pct", "Change failure %");
  }

  document.getElementById("btn-calc").addEventListener("click", calc);
  document.getElementById("btn-reset").addEventListener("click", reset);
  document.getElementById("btn-copy").addEventListener("click", copy);
  document.getElementById("btn-clear-history").addEventListener("click", function () {
    dm.clearRuns(KEY);
    dm.renderHistoryChart(rHistoryChart, [], "pct", "Change failure %");
  });
  document.getElementById("btn-copy-card").addEventListener("click", function () {
    dm.copyCardAsImage(resultCard);
  });
  dm.bindKeys(form, calc, reset);

  restore();
})();
