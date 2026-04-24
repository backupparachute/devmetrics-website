(function () {
  const KEY = "lead-time";
  const dm = window.devmetrics;

  const form = document.getElementById("calc-form");
  const ids = ["idea", "started", "opened", "merged", "deployed"];
  const els = {};
  ids.forEach(id => els[id] = document.getElementById(id));

  const resultCard = document.getElementById("result-card");
  const rTotal = document.getElementById("r-total");
  const rInsight = document.getElementById("r-insight");
  const rStageBar = document.getElementById("r-stage-bar");
  const rStageLegend = document.getElementById("r-stage-legend");
  const rStageTable = document.getElementById("r-stage-table");

  const STAGES = [
    { name: "Backlog dwell", from: "idea", to: "started", color: "#F87171" },
    { name: "Dev time",      from: "started", to: "opened", color: "#7DD3FC" },
    { name: "Review dwell",  from: "opened", to: "merged", color: "#FBBF24" },
    { name: "Deploy dwell",  from: "merged", to: "deployed", color: "#5EEAD4" }
  ];

  function getTime(id) {
    const v = els[id].value;
    if (!v) return null;
    const t = new Date(v).getTime();
    return isNaN(t) ? null : t;
  }

  function calc() {
    const times = {};
    ids.forEach(id => times[id] = getTime(id));

    const stages = STAGES.map(s => {
      const a = times[s.from], b = times[s.to];
      if (a == null || b == null || b < a) return Object.assign({}, s, { ms: null });
      return Object.assign({}, s, { ms: b - a });
    });

    const valid = stages.filter(s => s.ms != null);
    if (!valid.length) {
      rTotal.textContent = "—";
      rInsight.innerHTML = '<div class="alert alert-warning mb-0">Fill at least two consecutive stages to see results.</div>';
      rStageBar.innerHTML = "";
      rStageLegend.textContent = "";
      rStageTable.innerHTML = "";
      resultCard.classList.remove("d-none");
      return;
    }

    const total = valid.reduce((a, s) => a + s.ms, 0);
    rTotal.textContent = dm.formatDuration(total);

    rStageBar.innerHTML = "";
    rStageLegend.innerHTML = "";
    rStageTable.innerHTML = "";

    let biggest = null;
    stages.forEach(s => {
      if (s.ms == null) return;
      const share = s.ms / total;
      if (!biggest || share > biggest.share) biggest = { name: s.name, share: share };

      const seg = document.createElement("div");
      seg.className = "stage-bar-segment";
      seg.style.width = (share * 100) + "%";
      seg.style.background = s.color;
      seg.title = s.name + ": " + dm.formatDuration(s.ms);
      rStageBar.appendChild(seg);

      const tr = document.createElement("tr");
      tr.innerHTML = '<td><span style="display:inline-block;width:10px;height:10px;background:' + s.color + ';margin-right:6px;border-radius:2px;"></span>' + s.name +
        '</td><td class="text-end font-monospace">' + dm.formatDuration(s.ms) +
        '</td><td class="text-end font-monospace">' + (share * 100).toFixed(0) + '%</td>';
      rStageTable.appendChild(tr);
    });

    const skipped = stages.filter(s => s.ms == null).map(s => s.name);
    if (skipped.length) {
      rStageLegend.innerHTML = "Skipped: " + skipped.join(", ") + ".";
    }

    if (biggest && biggest.share >= 0.4) {
      rInsight.innerHTML = '<div class="alert alert-info mb-0">' + biggest.name + ' is ' + (biggest.share * 100).toFixed(0) + '% of your lead time. Start there.</div>';
    } else {
      rInsight.innerHTML = '<div class="alert alert-info mb-0">No single stage dominates. Look for the p75 across your last 10 changes.</div>';
    }

    resultCard.classList.remove("d-none");

    dm.saveRun(KEY, { totalHours: Math.round(total / 3600000), biggest: biggest ? biggest.name : null });
    dm.saveInputs(KEY, ids.reduce((acc, id) => (acc[id] = els[id].value, acc), {}));
  }

  function reset() {
    ids.forEach(id => els[id].value = "");
    resultCard.classList.add("d-none");
  }

  function copy() {
    if (resultCard.classList.contains("d-none")) return;
    let text = "Lead time: " + rTotal.textContent + ". ";
    const rows = rStageTable.querySelectorAll("tr");
    rows.forEach(r => {
      const cells = r.querySelectorAll("td");
      if (cells.length === 3) {
        text += cells[0].textContent.trim() + " " + cells[1].textContent + " (" + cells[2].textContent + "). ";
      }
    });
    dm.copyResultToClipboard(text);
  }

  function restore() {
    const s = dm.loadInputs(KEY);
    if (!s) return;
    ids.forEach(id => { if (s[id]) els[id].value = s[id]; });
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
