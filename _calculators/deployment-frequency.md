---
title: "Deployment Frequency"
slug: deployment-frequency
claim: "How often you ship is the first number to fix."
order: 1
related_essay: "raise-your-deploy-cadence"
---

<form id="calc-form" novalidate>
  <ul class="nav nav-tabs mb-3" role="tablist">
    <li class="nav-item" role="presentation">
      <button class="nav-link active" id="tab-year-btn" data-bs-toggle="tab" data-bs-target="#tab-year" type="button" role="tab">Releases per year</button>
    </li>
    <li class="nav-item" role="presentation">
      <button class="nav-link" id="tab-paste-btn" data-bs-toggle="tab" data-bs-target="#tab-paste" type="button" role="tab">Paste timestamps</button>
    </li>
    <li class="nav-item" role="presentation">
      <button class="nav-link" id="tab-count-btn" data-bs-toggle="tab" data-bs-target="#tab-count" type="button" role="tab">Count in window</button>
    </li>
  </ul>

  <div class="tab-content">
    <div class="tab-pane fade show active" id="tab-year" role="tabpanel">
      <div class="row g-3">
        <div class="col-sm-6">
          <label for="year-day" class="form-label">Current day of year</label>
          <input type="number" min="1" max="366" step="1" class="form-control font-monospace" id="year-day" value="{{ site.time | date: '%j' | plus: 0 }}">
          <div class="form-text">Defaults to today (day <span id="today-doy">—</span>).</div>
        </div>
        <div class="col-sm-6">
          <label for="year-builds" class="form-label">Current build number</label>
          <input type="number" min="1" step="1" class="form-control font-monospace" id="year-builds" placeholder="e.g. 47">
          <div class="form-text">Total deploys so far this year.</div>
        </div>
      </div>
    </div>

    <div class="tab-pane fade" id="tab-paste" role="tabpanel">
      <div class="mb-3">
        <label for="timestamps" class="form-label">Deploy timestamps, one per line</label>
        <textarea class="form-control font-monospace" id="timestamps" rows="8" placeholder="2026-04-22T14:31:00Z&#10;2026-04-21T09:14:00Z&#10;2026-04-19&#10;..."></textarea>
        <div class="form-text">Accepts ISO 8601 or <code>YYYY-MM-DD</code>. One deploy per line.</div>
        <div class="invalid-feedback" id="timestamps-error"></div>
      </div>
      <div class="mb-3">
        <label for="window" class="form-label">Window to analyze</label>
        <select class="form-select" id="window">
          <option value="7">Last 7 days</option>
          <option value="30" selected>Last 30 days</option>
          <option value="60">Last 60 days</option>
          <option value="90">Last 90 days</option>
          <option value="all">All data</option>
        </select>
      </div>
    </div>

    <div class="tab-pane fade" id="tab-count" role="tabpanel">
      <div class="row g-3">
        <div class="col-sm-6">
          <label for="count-deploys" class="form-label">Deploys</label>
          <input type="number" min="0" step="1" class="form-control font-monospace" id="count-deploys" placeholder="e.g. 12">
        </div>
        <div class="col-sm-6">
          <label for="count-days" class="form-label">In the last N days</label>
          <input type="number" min="1" step="1" class="form-control font-monospace" id="count-days" placeholder="e.g. 30">
        </div>
      </div>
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

    <div class="row g-4 align-items-end">
      <div class="col-md-6">
        <p class="text-uppercase small text-body-secondary mb-1">Average days between deploys</p>
        <p class="metric-value font-monospace mb-0" id="r-avg">—</p>
      </div>
      <div class="col-md-6">
        <p class="text-uppercase small text-body-secondary mb-1">Deploys per week</p>
        <p class="metric-value font-monospace mb-0" id="r-per-week">—</p>
      </div>
    </div>
    <div class="mt-4">
      <span class="badge" id="r-tier">—</span>
      <span class="ms-2 text-body-secondary" id="r-tier-label"></span>
    </div>

    <div class="mt-4 mb-3" id="r-interval-wrap">
      <p class="text-uppercase small text-body-secondary mb-2">Intervals between consecutive deploys (days)</p>
      <div id="r-interval-chart"></div>
    </div>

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

From a list of deploys in your selected window, the calculator sorts timestamps,
computes the gap between each consecutive pair, and averages them. Deploys per
week is `7 / avg_days_between_deploys`.

In "Count in window" mode, average days between deploys is `days / deploys`.

You need at least two deploys in the window to get a meaningful number.

## Tiers

<table class="table table-sm mt-3">
  <thead>
    <tr><th>Avg days between deploys</th><th>Tier</th></tr>
  </thead>
  <tbody>
    <tr><td><code>&lt; 0.5</code></td><td><span class="badge bg-success">Elite</span> Deploy on merge</td></tr>
    <tr><td><code>0.5 to 2</code></td><td><span class="badge bg-success">High</span> Daily cadence</td></tr>
    <tr><td><code>2 to 4</code></td><td><span class="badge bg-primary">Healthy</span> Multiple per week</td></tr>
    <tr><td><code>4 to 7</code></td><td><span class="badge bg-info text-dark">Weekly</span> Steady weekly rhythm</td></tr>
    <tr><td><code>7 to 14</code></td><td><span class="badge bg-warning text-dark">Batch</span> Manual gates or heavy QA</td></tr>
    <tr><td><code>&gt; 14</code></td><td><span class="badge bg-danger">Traditional</span> Waterfall-style release windows</td></tr>
  </tbody>
</table>

## Why this matters

Deploy frequency is a proxy for batch size. A team shipping every three
days cannot be carrying a branch that is a month old. They have already
broken the work down and merged it behind [feature flippers]({{ '/writing/feature-flippers/' | relative_url }}).
A team that ships every three weeks is carrying that same batch around for
three weeks, and every bug in it costs more to find.

Raising deploy frequency surfaces every upstream problem. Flaky tests stop
being a nuisance and become a blocker. Manual QA steps stop being
acceptable. What the number buys you is the pressure to make everything
behind it better.

## What to do next

- If your average is over 7 days, look at your last ten merged PRs and count
  the ones over 400 lines. Big PRs are usually the reason batches stay big.
- If CI takes more than ten minutes, fix that before anything else. Slow CI
  is a rate limiter on everything downstream.
- If your deploy step is manual, automate it to run on green main. You can
  still gate what reaches customers with feature flags.
- If you ship frequently but half your deploys cause problems, deploy
  frequency is misleading you. Run the [Change Failure Rate]({{ '/calculators/change-failure-rate/' | relative_url }}) calculator.
