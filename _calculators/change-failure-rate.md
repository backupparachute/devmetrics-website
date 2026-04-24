---
title: "Change Failure Rate"
slug: change-failure-rate
claim: "Frequency only counts if you are not breaking things."
order: 3
related_essay: "raise-your-deploy-cadence"
---

<form id="calc-form" novalidate>
  <div class="row g-3">
    <div class="col-md-4">
      <label for="total" class="form-label">Deploys in window</label>
      <input type="number" min="0" step="1" class="form-control font-monospace" id="total" placeholder="e.g. 40">
      <div class="invalid-feedback" id="total-error"></div>
    </div>
    <div class="col-md-4">
      <label for="failed" class="form-label">Deploys that caused incident, hotfix, or rollback</label>
      <input type="number" min="0" step="1" class="form-control font-monospace" id="failed" placeholder="e.g. 6">
      <div class="invalid-feedback" id="failed-error"></div>
    </div>
    <div class="col-md-4">
      <label for="days" class="form-label">Window length in days (optional)</label>
      <input type="number" min="1" step="1" class="form-control font-monospace" id="days" placeholder="e.g. 30">
    </div>
  </div>

  <div class="d-flex gap-2 mt-4 mb-5">
    <button type="button" class="btn btn-primary" id="btn-calc">Calculate</button>
    <button type="button" class="btn btn-outline-secondary" id="btn-reset">Reset</button>
    <button type="button" class="btn btn-outline-secondary ms-auto" id="btn-copy">Copy result</button>
  </div>
</form>

<div class="card bg-body-tertiary border-0 mt-4 d-none" id="result-card">
  <div class="card-body p-4">
    <div class="d-flex justify-content-end mb-3 no-capture">
      <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-copy-card">
        <i class="bi bi-clipboard"></i> Copy card
      </button>
    </div>

    <p class="text-uppercase small text-body-secondary mb-1">Change failure rate</p>
    <p class="metric-value font-monospace mb-0" id="r-cfr">—</p>
    <div class="mt-3">
      <span class="badge" id="r-tier">—</span>
      <span class="ms-2 text-body-secondary" id="r-tier-label"></span>
    </div>
    <p class="text-body-secondary mt-3 mb-0" id="r-note"></p>

    <div class="mt-4 mb-3">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <p class="text-uppercase small text-body-secondary mb-0">Your history</p>
        <button type="button" class="btn btn-sm btn-link link-secondary p-0 no-capture" id="btn-clear-history">Clear history</button>
      </div>
      <div id="r-history-chart"></div>
    </div>
  </div>
</div>

## How this is calculated

`failed_deploys / total_deploys`, shown as a percentage.

Count a deploy as failed if it required any of the following inside the same
window: a rollback, a hotfix within 24 hours, or a user-facing incident
attributed to the change.

## Tiers

<table class="table table-sm mt-3">
  <thead><tr><th>Rate</th><th>Tier</th></tr></thead>
  <tbody>
    <tr><td><code>0 to 15%</code></td><td><span class="badge bg-success">Elite / High</span></td></tr>
    <tr><td><code>16 to 30%</code></td><td><span class="badge bg-primary">Medium</span></td></tr>
    <tr><td><code>31 to 45%</code></td><td><span class="badge bg-warning text-dark">Low</span></td></tr>
    <tr><td><code>&gt; 45%</code></td><td><span class="badge bg-danger">Reassess</span></td></tr>
  </tbody>
</table>

## Why this matters

Deploy frequency without change failure rate is half a picture. A team that
ships 50 times a week but breaks production on 30 of them is not a high
performer. It is a team taking on risk that will eventually take the site down
at the wrong moment.

The two numbers work together. Frequency says how fast your team learns.
Failure rate says whether the learning is working. Drive one without watching
the other and you end up with either a slow team that never breaks anything,
or a fast team that always does.

## What to do next

- If your rate is above 30%, look at the last five failed deploys. Most
  teams find the same cause repeats. Fix the cause, not the symptom.
- If your rate is very low and your deploy frequency is also low, you are
  probably being careful because you cannot recover fast. Invest in rollback
  and observability, then raise frequency.
- Define "failed deploy" in writing before running this next month. Without
  a shared definition, the number drifts.
