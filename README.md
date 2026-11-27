# ASI-Bench — site replica

Static GitHub Pages deployment of the **ASI-Bench** project site.

Live: **https://cestc-real.github.io/asi-bench/**

## What this is

A faithful, self-contained mirror of the public ASI-Bench website
(<https://asibench.apexin.ai>), served as a static site with no build step.

Everything that renders the site is kept byte-identical to the original:

| path | what it is |
|---|---|
| `index.html` … | the complete page tree (79 pages): home, tasks + catalog + 60 task pages, leaderboard, docs, getting-started, overview, paper, faq, news, contribute |
| `assets/stylesheets/` | `main.484c7ddc.min.css`, `palette.ab4e12ef.min.css`, `extra.css` (Material for MkDocs + the ASI-Bench theme layer) |
| `assets/javascripts/` | `bundle.79ae519e.min.js`, `site-data.js`, `leaderboard.js`, `search` worker |
| `data/` | `homepage_stats.json`, `leaderboard_preview.json`, `task_catalog.json` — the benchmark datasets the pages fetch at runtime |
| `search/search_index.json` | the generated search index (605 documents) |
| `assets/images/` | logo, social card, provider marks, `figures/workflow_overview.svg` |

## Changes relative to the original deployment

Only three, all mechanical:

1. **Analytics removed** — the original Google Analytics tag belongs to the
   upstream project owner and was not carried over.
2. **Canonical / `og:url`** point at this deployment.
3. **Repository links** — the site chrome (header, footer, “edit this page”)
   points at `CESTC-REAL/ASI-Bench`; links that pin a *task’s* source code to a
   specific upstream commit still point at `apexin-ai/ASI-Bench`, where that
   code actually lives.

Paper (arXiv:2608.17271), Discord and community links are unchanged.

## Layout

Pages are directory-indexed, so the site works at the repository root or under
any sub-path. Local preview:

```bash
python3 -m http.server 8000
# open http://127.0.0.1:8000/
```

## Attribution

The site content, theme and benchmark data come from the **ASI-Bench** project by
`apexin-ai` — <https://github.com/apexin-ai/ASI-Bench>, licensed under the
Apache License 2.0 (see [`LICENSE`](LICENSE)). The upstream paper is
[arXiv:2608.17271](https://arxiv.org/abs/2608.17271).

This repository hosts the deployment copy only; it does not fork the benchmark
implementation.
