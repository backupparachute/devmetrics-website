---
title: "PR Size Distribution"
slug: pr-size
claim: "Big PRs get rubber-stamped. Small PRs get read."
order: 4
related_essay: "idea-to-prod-is-the-only-timeline-that-matters"
---

<form id="calc-form" novalidate>
  <div class="mb-3">
    <label for="loc" class="form-label">Lines of code per PR, one number per line</label>
    <textarea class="form-control font-monospace" id="loc" rows="10" placeholder="47&#10;280&#10;15&#10;612&#10;92&#10;..."></textarea>
    <div class="form-text">Paste the diff line counts from GitHub, GitLab, or your CLI. Added + removed.</div>
    <div class="invalid-feedback" id="loc-error"></div>
  </div>

  <div class="d-flex gap-2">
    <button type="button" class="btn btn-primary" id="btn-calc">Calculate</button>
    <button type="button" class="btn btn-outline-secondary" id="btn-reset">Reset</button>
    <button type="button" class="btn btn-outline-secondary ms-auto" id="btn-copy">Copy result</button>
  </div>
</form>

<div class="card bg-body-tertiary border-0 mt-4 d-none" id="result-card">
  <div class="card-body p-4">
    <div class="row g-4">
      <div class="col-sm-4">
        <p class="text-uppercase small text-body-secondary mb-1">Median</p>
        <p class="metric-value font-monospace mb-0" id="r-p50">—</p>
      </div>
      <div class="col-sm-4">
        <p class="text-uppercase small text-body-secondary mb-1">p75</p>
        <p class="metric-value font-monospace mb-0" id="r-p75">—</p>
      </div>
      <div class="col-sm-4">
        <p class="text-uppercase small text-body-secondary mb-1">p90</p>
        <p class="metric-value font-monospace mb-0" id="r-p90">—</p>
      </div>
    </div>

    <div id="r-over-400" class="alert alert-warning mt-4 mb-0 d-none"></div>

    <div class="mt-4">
      <p class="text-uppercase small text-body-secondary mb-2">Distribution</p>
      <div id="r-histogram"></div>
      <div class="d-flex justify-content-between small text-body-secondary mt-1 font-monospace">
        <span>0</span><span>50</span><span>200</span><span>400</span><span>1000</span><span>1000+</span>
      </div>
    </div>
  </div>
</div>

## How this is calculated

Percentiles use nearest-rank. Buckets are `0 to 50`, `50 to 200`, `200 to 400`,
`400 to 1000`, and `1000+`. Lines are added plus removed, whichever your
source gives you. Consistency matters more than which one you pick.

## Why this matters

PR size is the single best predictor of review quality. Reviewers skim PRs
over a few hundred lines. They read smaller ones. A team that normalized
50-line PRs has a review culture that actually catches things. A team where
everything lands as a 1,200-line monolith has a review culture where nothing
is caught until production finds it.

A p75 over 400 is the warning sign. A p90 over 1,000 means most of your
risky changes are landing with effectively no review. The medians hide that,
which is why all three percentiles matter.

## What to do next

- If p90 is over 1,000, start breaking your next feature into a stack of
  PRs that each merge behind a flag. Get the pattern in muscle memory
  before trying to change the average.
- If reviewers are drowning, hard-cap PR size by team agreement. 400 is a
  common ceiling.
- If most of your large PRs are generated code, that is fine. Exclude them
  from the number. Measure what you want people to read.
