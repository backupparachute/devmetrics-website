---
title: "Lead Time for Changes"
slug: lead-time
claim: "The time from idea to prod is where you win or lose."
order: 2
related_essay: "idea-to-prod-is-the-only-timeline-that-matters"
---

<form id="calc-form" novalidate>
  <div class="row g-3">
    <div class="col-md-6">
      <label for="idea" class="form-label">Idea captured</label>
      <input type="datetime-local" class="form-control font-monospace" id="idea">
    </div>
    <div class="col-md-6">
      <label for="started" class="form-label">Work started</label>
      <input type="datetime-local" class="form-control font-monospace" id="started">
    </div>
    <div class="col-md-6">
      <label for="opened" class="form-label">PR opened</label>
      <input type="datetime-local" class="form-control font-monospace" id="opened">
    </div>
    <div class="col-md-6">
      <label for="merged" class="form-label">PR merged</label>
      <input type="datetime-local" class="form-control font-monospace" id="merged">
    </div>
    <div class="col-md-6">
      <label for="deployed" class="form-label">Deployed to prod</label>
      <input type="datetime-local" class="form-control font-monospace" id="deployed">
    </div>
  </div>

  <div class="d-flex gap-2 mt-4 mb-5">
    <button type="button" class="btn btn-primary" id="btn-calc">Calculate</button>
    <button type="button" class="btn btn-outline-secondary" id="btn-reset">Reset</button>
    <button type="button" class="btn btn-outline-secondary ms-auto" id="btn-copy">Copy result</button>
  </div>

  <div class="form-text mt-2">Leave any field blank to skip that stage.</div>
</form>

<div class="card bg-body-tertiary border-0 mt-4 d-none" id="result-card">
  <div class="card-body p-4">
    <div class="d-flex justify-content-end mb-3 no-capture">
      <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-copy-card">
        <i class="bi bi-clipboard"></i> Copy card
      </button>
    </div>

    <p class="text-uppercase small text-body-secondary mb-1">Total lead time</p>
    <p class="metric-value font-monospace mb-0" id="r-total">—</p>

    <div class="mt-4" id="r-insight"></div>

    <div class="mt-4">
      <p class="text-uppercase small text-body-secondary mb-2">Stages as proportion of lead time</p>
      <div id="r-stage-bar" class="d-flex rounded overflow-hidden" style="height: 32px;"></div>
      <div class="small text-body-secondary mt-2" id="r-stage-legend"></div>
    </div>

    <div class="table-responsive mt-4">
      <table class="table table-sm mb-0 align-middle">
        <thead><tr><th>Stage</th><th class="text-end">Duration</th><th class="text-end">Share</th></tr></thead>
        <tbody id="r-stage-table"></tbody>
      </table>
    </div>
  </div>
</div>

## How this is calculated

The calculator subtracts each stage from the next.

- **Backlog dwell:** idea captured to work started
- **Dev time:** work started to PR opened
- **Review dwell:** PR opened to PR merged
- **Deploy dwell:** PR merged to deployed

Total lead time is idea to deploy. Stages without both endpoints filled in are
skipped. Shares are each stage divided by total lead time.

## Why this matters

Teams that only measure cycle time (dev start to merge) are looking at the
middle of the pipe. The ends usually hurt more. A ticket that sits in the
backlog for six weeks, then gets coded in a day, is not a fast team. It is a
team with an expensive dwell problem that never shows up in the sprint
retrospective.

Review dwell is the most common surprise. When a PR sits open for three days
waiting on a review, every minute of that is lead time. Nothing is
improving, and context is decaying.

## What to do next

- Run this on your five most recent shipped changes, including the sleepers.
  Averages lie. The p75 tells the truth.
- If review dwell is the biggest stage, look at reviewer load and PR size
  before process. Reviewers drown in giant PRs.
- If backlog dwell is the biggest stage, the real problem is upstream of
  engineering. Product and leadership are sitting on decisions.
- If deploy dwell is significant, that is the cheapest thing here to fix.
  Automate the last mile.
