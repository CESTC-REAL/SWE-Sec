# SWE-Sec — project site

Static GitHub Pages deployment of **SWE-Sec**, the code-agent security-fix benchmark site.

Live: **https://cestc-real.github.io/SWE-Sec/**

## What this site is

A faithful replica of the public ASI-Bench website
(<https://asibench.apexin.ai>), rebranded for SWE-Sec and wired to this
repository. Every page, stylesheet, script and data file that renders the site
is kept identical to the original, so the behaviour matches the reference
deployment.

| path | what it is |
|---|---|
| `index.html` … | the complete page tree (79 pages): home, tasks + catalog + 60 task pages, leaderboard, docs, getting-started, overview, paper, faq, news, contribute |
| `assets/stylesheets/` | `main.484c7ddc.min.css`, `palette.ab4e12ef.min.css`, `extra.css` (Material for MkDocs + the ASI-Bench theme layer) |
| `assets/javascripts/` | `bundle.79ae519e.min.js`, `site-data.js`, `leaderboard.js`, search worker |
| `data/` | `homepage_stats.json`, `leaderboard_preview.json`, `task_catalog.json` — the benchmark datasets the pages fetch at runtime |
| `search/search_index.json` | the generated search index (605 documents) |
| `assets/images/` | SWE-Sec mark + favicon, social card, provider marks, `figures/workflow_overview.svg` |

## SWE-Sec changes against the reference site

1. **Brand** — ASI-Bench → SWE-Sec everywhere (title, nav, footer, metadata,
   search index, CLI name `asibench` → `swesec`).
2. **Copy** — the homepage title, hero statement, section headings and the
   “why it matters” cards now describe SWE-Sec: a benchmark that scores a
   security fix on *the security constraint, legitimate behavior and existing
   functionality* — refusing every request is not a passing fix. Layout and
   section order are untouched.
3. **Visual redesign (China Electronics Cloud)** — the homepage is a new
   design: the 中国电子云 brand lockup in the header and footer, a
   cobalt-and-porcelain light mode with an obsidian cyber-slate dark mode,
   an 11-domain ecosystem grid with category filters (Paperless-ngx,
   Nextcloud, BookStack, Wiki.js, Gitea, Grafana, OpenProject, Zulip, Ghost,
   Immich, Jellyfin), and an **Evaluation Metrics** section with 12 metrics
   in 4 filterable clusters. The theme layer lives in
   `assets/stylesheets/swesec-cc-theme.css` and the interactive layer in
   `assets/javascripts/swesec-cc-ui.js`; both are also merged into the shared
   `extra.css` / `site-data.js` so the inner pages inherit the look.
4. **Placeholders** — every benchmark scale number is a placeholder, because
   SWE-Sec's own task set does not exist yet:

   | token | meaning |
   |---|---|
   | `{{TASK_COUNT}}` | number of public tasks |
   | `{{DOMAIN_COUNT}}` | number of task domains |
   | `{{N}}` | tasks in one domain / status row (one entry per key in `public_domain_counts_display` and `public_status_counts_display`) |
   | `{{FEATURED_COUNT}}` | featured cards on the homepage |
   | `{{RESULT_COUNT}}` | ranked leaderboard results |
   | `{{ADAPTER_COUNT}}` | built-in adapters |
   | `{{REVIEW_TASK_COUNT}}`, `{{REVIEW_RUN_COUNT}}` | review-snapshot scope |

   The numeric data behind the charts stays intact so the leaderboard and the
   domain chart still render; only the visible counts are placeholders. Each
   `*_display` map in `data/homepage_stats.json` carries the value that is
   actually printed, so a per-row number can be filled in without touching
   the numeric map that drives the bar geometry.
5. **Navigation** — the sidebar is flattened to one level: every second-level
   entry is gone and each group (Tasks, Run SWE-Sec, Contribute, About) is a
   single direct link.
6. **Upstream fixes** — two defects inherited from the reference site are
   repaired: the task-status page pointed one directory too high at its
   data file (so the section never rendered), and the per-domain/per-status
   counters are now read from a display map instead of a hardcoded token.
7. **Provenance** — canonical / `og:url` point at this deployment, the site
   chrome links to this repository, and links that pin *task code* to a
   specific upstream commit still point at `apexin-ai/ASI-Bench`, where that
   code actually lives. The original owner's Google Analytics block was
   dropped.

   Two kinds of upstream reference are deliberately kept:

   | reference | kept as | why |
   |---|---|---|
   | `github.com/apexin-ai/ASI-Bench/...` | upstream | the pinned task code really is there |
   | `huggingface.co/datasets/Apexintelligence-AI/ASI-Bench-seed42` | upstream | the pinned dataset / leaderboard space really is there |
   | `github.com/CESTC-REAL/SWE-Sec` | this repo | site chrome, license, "project repository" |
   | the *prose* name “SWE-Sec-seed42” | rebranded | it names SWE-Sec's own benchmark set, not the upstream artefact it is currently pinned to |

## Known placeholders in the content

The task catalog and the leaderboard rows still carry the upstream ASI-Bench
dataset (60 scientific tasks, 26 model combinations). They are the template
payload — replace `data/task_catalog.json` and
`data/leaderboard_preview.json` when SWE-Sec's real tasks and runs land.
The redesigned **Featured Public Tasks** block therefore still lists upstream
scientific tasks next to the new security domains; it fills itself in once
`task_catalog.json` carries the SWE-Sec task set.

## Rebuilding

`build_site.py` (also `build_asi_bench_replica.py` in the parent folder)
regenerates the site from the upstream mirror: branding, navigation flattening,
placeholders, upstream-link protection. The visual redesign is kept as an
overlay in `_redesign/` and re-applied on top of every rebuild, so running the
script never drops the new homepage or the CC theme layer.

```bash
python3 build_site.py
```

It reads the upstream mirror from `/tmp/asibench_mirror` and the upstream
sitemap from `/tmp/asibench_sitemap.xml`; re-download those two before
running it on a fresh machine.

## Local preview

```bash
python3 -m http.server 8000
# open http://127.0.0.1:8000/
```

## Attribution

The site content, theme and benchmark data come from the **ASI-Bench** project
by `apexin-ai` — <https://github.com/apexin-ai/ASI-Bench>, licensed under the
Apache License 2.0 (see [`LICENSE`](LICENSE)). The upstream paper is
[arXiv:2608.17271](https://arxiv.org/abs/2608.17271).

This repository hosts the SWE-Sec deployment copy; it does not fork the
benchmark implementation.
