# devmetrics.io

Browser-based calculators and essays on dev team metrics that actually matter.
Jekyll, stock Bootstrap 5, vanilla JS, deployed to GitHub Pages.

## Run locally

With Ruby installed:

```bash
bundle install
bundle exec jekyll serve
```

Open http://localhost:4000.

With Docker (no local Ruby):

```bash
docker run --rm -it \
  -v "$PWD":/srv/jekyll \
  -p 4000:4000 \
  jekyll/jekyll:4 \
  jekyll serve --host 0.0.0.0 --livereload
```

## Add a calculator

1. Drop a markdown file in `_calculators/`, e.g. `_calculators/my-calc.md`.
   Frontmatter needs at least:

   ```yaml
   ---
   title: "My Calculator"
   slug: my-calc
   claim: "One-line pain or claim."
   order: 5
   related_essay: "an-essay-slug"   # optional
   ---
   ```

2. Write the form HTML, result card, and the "How / Why / What to do next"
   sections in the markdown body. See existing calculators for the pattern.

3. Add `assets/js/calculators/my-calc.js`. It has access to
   `window.devmetrics` (see `assets/js/base.js` for the shared helpers:
   `saveRun`, `loadRuns`, `saveInputs`, `loadInputs`, `renderBarChart`,
   `renderHistoryChart`, `copyResultToClipboard`, `toast`, `formatDuration`,
   `bindKeys`).

4. The layout auto-loads `/assets/js/calculators/<slug>.js`. No wiring needed.

## Publish an essay

1. Create `_essays/some-slug.md` with:

   ```yaml
   ---
   title: "Essay Title"
   slug: some-slug
   summary: "One-sentence hook."
   date: 2026-05-01
   order: 5
   published: true
   related_calculator: "some-calculator-slug"   # optional
   ---
   ```

2. Write the essay in the body. Drafts (`published: false`) still render at
   their URL but appear under "In progress" on `/writing/`.

## Deploy

Pushes to `main` trigger `.github/workflows/deploy.yml` which builds with Jekyll
and deploys to GitHub Pages. `CNAME` points the site at `devmetrics.io`.

## Layout

```
_layouts/         default, calculator, essay
_includes/        head, header, footer, cta-ctoconnect
_calculators/     calculator pages (collection)
_essays/          essays (collection)
assets/css/       custom.css (Signal palette + a few overrides)
assets/js/        base.js + calculators/*.js
```

Everything stays under the v1 constraints. No npm, no bundler, no framework.
