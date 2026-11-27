#!/usr/bin/env python3
"""Build the SWE-Sec site: a faithful replica of the public ASI-Bench site.

Source: https://asibench.apexin.ai  (project apexin-ai/ASI-Bench, Apache-2.0)

Transformations applied to the mirror:

1. Brand      ASI-Bench -> SWE-Sec (CLI asibench -> swesec, package asi_bench ->
              swesec, slug asi-bench -> swe-sec).
2. Copy       the homepage title / intro / section wording is retargeted at
              SWE-Sec (a code-agent security-fix benchmark); layout, section
              order and every other page are left untouched.
3. Numbers    the task / domain / result counts of the benchmark are replaced
              by {{...}} placeholders so nobody mistakes the upstream numbers
              for SWE-Sec's own scale.
4. Navigation the sidebar is flattened: every second-level entry is dropped and
              each group becomes a single direct link.
5. Provenance canonical / og:url point at the new deployment; upstream links
              that pin task code to a specific commit keep pointing upstream;
              the original owner's Google Analytics block is removed.
"""
import json
import pathlib
import re
import shutil

MIRROR = pathlib.Path("/tmp/asibench_mirror")
OUT = pathlib.Path("/Users/djx/Downloads/CIKM-Pre/asi-bench")
STAGE = pathlib.Path("/tmp/asi-bench-build")

NEW_BASE = "https://cestc-real.github.io/SWE-Sec/"
NEW_REPO = "https://github.com/CESTC-REAL/SWE-Sec"
OLD_REPO = "https://github.com/apexin-ai/ASI-Bench"
OLD_BASE = "https://asibench.apexin.ai/"
UPSTREAM_SLUG = "apexin-ai/ASI-Bench"

MARK_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" role="img" aria-label="SWE-Sec">
  <rect x="2.5" y="2.5" width="27" height="27" rx="6.5" fill="#f6f6f4" stroke="#1a1a1a"/>
  <path d="M16 6.4 23.4 9.3v6.1c0 4.9-3.2 8.3-7.4 9.9-4.2-1.6-7.4-5-7.4-9.9V9.3z" fill="none" stroke="#1a1a1a" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M13.1 12.6 10.4 15.7l2.7 3.1M18.9 12.6l2.7 3.1-2.7 3.1" fill="none" stroke="#526d7e" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"""

FAVICON_SVG = """<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#f6f6f4"/>
  <path d="M16 5.4 24.6 8.8v7c0 5.6-3.7 9.5-8.6 11.3-4.9-1.8-8.6-5.7-8.6-11.3v-7z" fill="none" stroke="#1a1a1a" stroke-width="2.1" stroke-linejoin="round"/>
  <path d="M12.8 12.3 9.8 15.7l3 3.4M19.2 12.3l3 3.4-3 3.4" fill="none" stroke="#526d7e" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"""

# ---------------------------------------------------------------- brand ----
BRAND = [
    ("Agent-AI4Sci-Bench", "SWE-Sec"),
    ("ASI-Bench", "SWE-Sec"),
    ("ASI Bench", "SWE-Sec"),
    ("AI4Sci", "SWE-Sec"),
    ("asibench", "swesec"),
    ("asi_bench", "swesec"),
    ("asi-bench", "swe-sec"),
]

# ------------------------------------------------- homepage copy edits ----
HOMEPAGE_EDITS = [
    # formula layer -------------------------------------------------------
    ("V(s) = max Q(s, a)", "advisory &rarr; task"),
    ("score = scorer(artifact, truth)", "repo + spec &rarr; patch"),
    ("provenance hash verified", "fix_refs + test_refs"),
    # hero ----------------------------------------------------------------
    (
        "<h1>At the Dawn of Artificial Superintelligence</h1>",
        "<h1>SWE-Sec</h1>",
    ),
    (
        "ASI-Bench tests how far AI can conduct project-level scientific research "
        "as human methodological guidance is progressively withdrawn.",
        "SWE-Sec tests whether a code agent can repair real security "
        "vulnerabilities without breaking legitimate behavior or existing "
        "functionality &mdash; refusing every request is not a passing fix.",
    ),
    # domains section -----------------------------------------------------
    ('<p class="ai4sci-kicker">Scientific breadth</p>',
     '<p class="ai4sci-kicker">Security breadth</p>'),
    ("<h2>Scientific Domains and Public Tasks</h2>",
     "<h2>Domains and Public Tasks</h2>"),
    (
        "<p>ASI-Bench covers a wide spectrum of computational science workflows.</p>",
        "<p>SWE-Sec draws its tasks from public security advisories across "
        "widely deployed open-source projects.</p>",
    ),
    # featured tasks ------------------------------------------------------
    (
        "<p>The cards below are selected from the generated public catalog and "
        "spread across domains when possible.</p>",
        "<p>The cards below are selected from the generated public catalog and "
        "spread across domains when possible &mdash; showing "
        "{{FEATURED_COUNT}} of {{TASK_COUNT}} public tasks.</p>",
    ),
    # evaluation pipeline -------------------------------------------------
    (
        "<p>ASI-Bench combines scientific tasks, B1-B4 prompt levels, agent "
        "harnesses, and reproducible scoring into one auditable evaluation stack.</p>",
        "<p>SWE-Sec combines vulnerability-driven tasks, B1-B4 prompt levels, "
        "agent harnesses, and reproducible scoring into one auditable evaluation "
        "stack.</p>",
    ),
    ("<h3>Scientific workflow task</h3>", "<h3>Security fix task</h3>"),
    (
        "<p>Parameterized AI4Sci task with data, expected artifacts, runtime "
        "requirements, and scoring rules.</p>",
        "<p>Parameterized vulnerability task with a repository snapshot, fix "
        "requirements, expected business behavior, runtime budget, and scoring "
        "rules.</p>",
    ),
    (
        "<p>Same scientific goal under decreasing guidance, from execution "
        "support to autonomous problem solving.</p>",
        "<p>Same remediation goal under decreasing guidance, from execution "
        "support to autonomous problem solving.</p>",
    ),
    (
        "<p>Structured artifacts become task scores, B-level breakdowns, and "
        "reviewed leaderboard entries.</p>",
        "<p>Candidate patches become task scores, B-level breakdowns, and "
        "reviewed leaderboard entries.</p>",
    ),
    # why it matters ------------------------------------------------------
    (
        "<h2>General Intelligence, Innovation, and Autonomous Execution</h2>",
        "<h2>Security, Functionality, and Reproducible Repair</h2>",
    ),
    ("<h3>Project-level research</h3>", "<h3>Project-level repair</h3>"),
    (
        "<p>Tasks span problem understanding, method selection, implementation, "
        "experimentation, failure diagnosis, refinement, and validation.</p>",
        "<p>Tasks span reading the advisory, locating the flaw, implementing the "
        "fix, checking legitimate behavior, and validating against regression "
        "tests.</p>",
    ),
    ("<h3>Cross-domain generality</h3>", "<h3>Cross-project generality</h3>"),
    (
        "<p>The first release contains 60 research tasks across 11 scientific "
        "domains, testing transfer across distinct data, methods, and validation "
        "criteria.</p>",
        "<p>The first release contains {{TASK_COUNT}} security-fix tasks across "
        "{{DOMAIN_COUNT}} project and weakness domains, testing transfer across "
        "distinct stacks, languages, and access-control patterns.</p>",
    ),
    (
        "<p>Agents must turn scientific decisions into reproducible artifacts that "
        "pass sandbox execution and task-specific scoring.</p>",
        "<p>Agents must turn repair decisions into reproducible patches that pass "
        "security, functional, and regression checks in a sandbox.</p>",
    ),
    # footer --------------------------------------------------------------
    (
        '<a class="ai4sci-footer-company" href="https://apexin.ai/" target="_blank" '
        'rel="noopener noreferrer">A project by Apex Intelligence <span '
        'aria-hidden="true">↗</span></a>',
        '<a class="ai4sci-footer-company" href="https://github.com/CESTC-REAL" '
        'target="_blank" rel="noopener noreferrer">A project by China Electronics '
        'Cloud Tech <span aria-hidden="true">↗</span></a>',
    ),
    (
        '<a href="https://discord.gg/V3kHgqp4X9" target="_blank" rel="noopener '
        'noreferrer">Join Discord <span aria-hidden="true">↗</span></a>',
        '<a href="https://github.com/CESTC-REAL/SWE-Sec" target="_blank" '
        'rel="noopener noreferrer">Project repository <span aria-hidden="true">'
        '↗</span></a>',
    ),
    (
        '<a href="https://github.com/apexin-ai/ASI-Bench/blob/main/LICENSE">'
        "License (MIT)</a>",
        '<a href="https://github.com/apexin-ai/ASI-Bench/blob/main/LICENSE">'
        "License (Apache-2.0)</a>",
    ),
    (
        '<a href="https://arxiv.org/abs/2608.17271" target="_blank" '
        'rel="noopener noreferrer">Paper <span aria-hidden="true">↗</span></a>',
        '<a href="https://github.com/CESTC-REAL/SWE-Sec" target="_blank" '
        'rel="noopener noreferrer">Repo <span aria-hidden="true">↗</span></a>',
    ),
]

# ------------------------------------------------------ page meta edits ----
META_DESCRIPTION = (
    "SWE-Sec jointly evaluates security-fix competence, functional "
    "preservation, and autonomous execution across {{TASK_COUNT}} project-level "
    "remediation tasks and four guidance levels."
)
PAGE_TITLES = {
    "ASI-Bench: Project-level AI for Science Agent Benchmark":
        "SWE-Sec: Code Agent Security-Fix Benchmark",
}


# ------------------------------------------------------------- helpers ----
def strip_analytics(html: str) -> str:
    html = re.sub(r'<script id="__analytics">.*?</script>', "", html, flags=re.S)
    html = re.sub(
        r'<script>"undefined"!=typeof __md_analytics&&__md_analytics\(\)</script>',
        "",
        html,
    )
    return html


def protect(text: str):
    """Shield upstream repository references from the brand rewrite."""
    store = []

    def repl(m):
        store.append(m.group(0))
        return "\x01%d\x01" % (len(store) - 1)

    text = re.sub(
        r"https://github\.com/apexin-ai/ASI-Bench(?:/(?:blob|tree|commit)/[0-9a-f]{7,40})?",
        repl,
        text,
    )
    # the upstream submission-portal preview host stays as it is
    text = re.sub(r"https://staging\.asibench\.apexin\.ai", repl, text)
    text = re.sub(r"apexin-ai/ASI-Bench", repl, text)
    # upstream HuggingFace dataset / space identifiers are real remote names
    # (Apexintelligence-AI/ASI-Bench-seed42, ...-Leaderboard): renaming them
    # would point at artefacts that do not exist
    text = re.sub(r"Apexintelligence-AI/ASI-Bench[-\w]*", repl, text)
    return text, store


def restore(text: str, store, plain_target: str) -> str:
    def repl(m):
        value = store[int(m.group(1))]
        if value == UPSTREAM_SLUG:
            return UPSTREAM_SLUG
        if "staging." in value:
            return value
        if "/blob/" in value or "/tree/" in value or "/commit/" in value:
            return value
        if value.startswith("Apexintelligence-AI/"):
            return value
        return plain_target

    return re.sub(r"\x01(\d+)\x01", repl, text)


def apply_brand(text: str) -> str:
    for old, new in BRAND:
        text = text.replace(old, new)
    return text


def find_block(text: str, start: int, tag: str):
    """Return (start, end) of a balanced <tag>...</tag> starting at `start`."""
    open_re = re.compile(r"<%s\b" % tag)
    close_re = re.compile(r"</%s>" % tag)
    depth = 0
    pos = start
    while pos < len(text):
        mo = open_re.search(text, pos)
        mc = close_re.search(text, pos)
        if mc is None:
            return start, len(text)
        if mo is not None and mo.start() < mc.start():
            depth += 1
            pos = mo.end()
            continue
        depth -= 1
        if depth == 0:
            return start, mc.end()
        pos = mc.end()
    return start, len(text)


def anchor_href(fragment: str):
    """First md-nav__link anchor in a fragment, whatever the attribute order."""
    for a in re.finditer(r"<a\b[^>]*>", fragment):
        tag = a.group(0)
        if "md-nav__link" in tag:
            hm = re.search(r'href="([^"]+)"', tag)
            if hm:
                return hm.group(1)
    return None


def flatten_nav(html: str) -> str:
    """Drop every second-level sidebar entry; each group becomes one link."""
    m = re.search(r'<nav class="md-nav md-nav--primary"', html)
    if not m:
        return html
    nav_start, nav_end = find_block(html, m.start(), "nav")

    nav = html[nav_start:nav_end]
    um = re.search(r'<ul class="md-nav__list"', nav)
    if not um:
        return html
    ul_start, ul_end = find_block(nav, um.start(), "ul")

    ul = nav[ul_start:ul_end]
    out = []
    cursor = 0
    li_re = re.compile(r'<li class="md-nav__item[^"]*"')
    for lm in li_re.finditer(ul):
        if lm.start() < cursor:
            continue
        li_start, li_end = find_block(ul, lm.start(), "li")
        item = ul[li_start:li_end]
        nested = re.search(r'<nav [^>]*data-md-level="\d+"', item)
        if not nested:
            continue
        out.append(ul[cursor:li_start])

        n_start, n_end = find_block(item, nested.start(), "nav")
        nav_block = item[n_start:n_end]
        href = anchor_href(nav_block) or "#"
        text_m = re.search(r'<span class="md-ellipsis">([^<]*)</span>', item)
        label = text_m.group(1).strip() if text_m else ""

        # drop the nested navigation first (it shifts every later offset),
        # then the group toggle
        item = item[:n_start] + item[n_end:]
        item = re.sub(r'<input class="md-nav__toggle[^>]*>\s*', "", item)
        item = re.sub(
            r'<label class="md-nav__link"[^>]*>.*?</label>',
            '<a class="md-nav__link" href="%s"><span class="md-ellipsis">%s'
            '</span></a>' % (href, label),
            item,
            count=1,
            flags=re.S,
        )
        item = item.replace("md-nav__item--nested", "")
        item = item.replace("md-nav__item--section", "")
        item = re.sub(r'class="md-nav__item\s*"', 'class="md-nav__item"', item)
        item = re.sub(r"\s{2,}", " ", item)
        out.append(item)
        cursor = li_end
    out.append(ul[cursor:])

    new_ul = "".join(out)
    new_nav = nav[:ul_start] + new_ul + nav[ul_end:]
    return html[:nav_start] + new_nav + html[nav_end:]


def patch_leaderboard_js(text: str) -> str:
    text = text.replace(
        "function ai4sciPreviewTaskCountLabel(payload) {\n"
        "  const count = Number(payload?.task_count);\n",
        "function ai4sciPreviewTaskCountLabel(payload) {\n"
        "  const display = payload?.task_count_display;\n"
        "  if (display) return String(display);\n"
        "  const count = Number(payload?.task_count);\n",
    )
    text = text.replace(
        '"homepage-leaderboard-result-count": ai4sciCompletedEntries(payload).length,',
        '"homepage-leaderboard-result-count": payload?.result_count_display || '
        "ai4sciCompletedEntries(payload).length,",
    )
    text = text.replace(
        '{ value: completedEntries.length, label: "Ranked results", detail: '
        '"Supplied aggregate rows" },',
        '{ value: payload?.result_count_display || completedEntries.length, '
        'label: "Ranked results", detail: "Supplied aggregate rows" },',
    )
    text = text.replace(
        "reports ${ai4sciEscapeHtml(payload.task_count)} evaluation tasks",
        "reports ${ai4sciEscapeHtml(payload?.task_count_display || "
        "payload.task_count)} evaluation tasks",
    )
    text = text.replace(
        "View all ${ai4sciEscapeHtml(complete.length)} results",
        "View all ${ai4sciEscapeHtml(payload?.result_count_display || "
        "complete.length)} results",
    )
    text = text.replace(
        "${entries.length} ranked aggregate results total",
        "{{RESULT_COUNT}} ranked aggregate results total",
    )
    text = text.replace(
        "public model release date for ${datedEntries.length} results",
        "public model release date for {{RESULT_COUNT}} results",
    )
    return text


def patch_site_data_js(text: str) -> str:
    # the documentation sidebar is rebuilt by JS from a group structure: every
    # group becomes one direct link instead of a collapsible list of children
    text = text.replace(
        '  const group = (title, prefixes, items) => `\n'
        '    <details class="ai4sci-docs-nav-group" ${groupOpen(prefixes) ? "open" : ""}>\n'
        "      <summary>${ai4sciEscapeHtml(title)}</summary>\n"
        '      <div class="ai4sci-docs-nav-group-body">\n'
        '        ${items.map(([path, label]) => link(path, label)).join("")}\n'
        "      </div>\n"
        "    </details>\n"
        "  `;",
        "  const group = (title, prefixes, items) => {\n"
        "    const target = items[0][0];\n"
        "    const active = prefixes.some((prefix) => currentPath === prefix"
        '.replace(/\\/$/, "") || currentPath.startsWith(prefix));\n'
        '    return `<a class="ai4sci-docs-nav-link ${active ? "is-active" : ""}" '
        'href="${href(target)}">${ai4sciEscapeHtml(title)}</a>`;\n'
        "  };",
    )
    # the per-domain count is shown per row, so it is read from a display
    # field: the numeric map stays for the bar geometry, the display map
    # carries one placeholder per domain
    text = text.replace(
        '<span class="ai4sci-domain-bar-count">${count}</span>',
        '<span class="ai4sci-domain-bar-count">'
        "${ai4sciEscapeHtml((stats.public_domain_counts_display || {})[domain] ?? count)}"
        "</span>",
    )
    # the stats tables read their numbers from a sibling "<dataKey>_display"
    # map when it exists, so a per-row count can be a placeholder
    text = text.replace(
        "      const rows = entries\n"
        "        .map(\n"
        "          ([key, count]) => `\n"
        "            <tr>\n"
        '              <td><code>${ai4sciEscapeHtml(key)}</code></td>\n'
        "              <td>${ai4sciEscapeHtml(count)}</td>\n"
        "            </tr>\n"
        "          `\n"
        "        )\n"
        '        .join("");',
        '      const display = stats[config.dataKey + "_display"] || {};\n'
        "      const rows = entries\n"
        "        .map(\n"
        "          ([key, count]) => `\n"
        "            <tr>\n"
        '              <td><code>${ai4sciEscapeHtml(key)}</code></td>\n'
        "              <td>${ai4sciEscapeHtml(display[key] ?? count)}</td>\n"
        "            </tr>\n"
        "          `\n"
        "        )\n"
        '        .join("");',
    )
    text = text.replace(
        "${stats.public_task_count} benchmark tasks across "
        "${stats.public_domain_count} domains.",
        "{{TASK_COUNT}} benchmark tasks across {{DOMAIN_COUNT}} domains.",
    )
    return text


def patch_html(html: str, page_path: str) -> str:
    html = strip_analytics(html)
    html = flatten_nav(html)

    # task code is pinned to an upstream commit: keep that link pointing
    # upstream even though the site chrome moves to the new repository
    pins = []

    def _pin(m):
        pins.append(m.group(0))
        return "\x02%d\x02" % (len(pins) - 1)

    html = re.sub(
        r"https://github\.com/apexin-ai/ASI-Bench/(?:blob|tree|commit)/[0-9a-f]{7,40}",
        _pin,
        html,
    )

    abs_new = NEW_BASE + page_path
    html = re.sub(
        r'(<link rel="canonical" href=")[^"]+(")',
        lambda m: m.group(1) + abs_new + m.group(2),
        html,
    )
    html = re.sub(
        r'(<meta property="og:url" content=")[^"]+(")',
        lambda m: m.group(1) + abs_new + m.group(2),
        html,
    )
    html = html.replace(OLD_BASE, NEW_BASE)
    html = html.replace(OLD_REPO, NEW_REPO)
    html = re.sub(r"\x02(\d+)\x02", lambda m: pins[int(m.group(1))], html)

    html = re.sub(
        r'(<meta name="description" content=")[^"]*(")',
        lambda m: m.group(1) + META_DESCRIPTION + m.group(2),
        html,
    )
    for old, new in PAGE_TITLES.items():
        html = html.replace("<title>%s</title>" % old, "<title>%s</title>" % new)

    html = html.replace(
        "assets/images/apex-favicon-official-32-v5.png",
        "assets/images/swe-sec-favicon.svg",
    )

    # upstream bug: the task-status page points one directory too high, so
    # /tasks/data/homepage_stats.json 404s and the section never renders
    if page_path == "tasks/status/":
        html = html.replace(
            'id="status-overview" data-json-path="../data/homepage_stats.json"',
            'id="status-overview" data-json-path="../../data/homepage_stats.json"',
        )
    return html


def apply_homepage_edits(html: str) -> str:
    for old, new in HOMEPAGE_EDITS:
        if old not in html:
            raise SystemExit("homepage edit target not found: %r" % old[:70])
        html = html.replace(old, new)
    return html


# --------------------------------------------------------------- build ----
def main() -> None:
    if STAGE.exists():
        shutil.rmtree(STAGE)
    STAGE.mkdir(parents=True)

    pages_dir = MIRROR / "pages"
    written = []
    for src in sorted(pages_dir.rglob("*.html")):
        rel = src.relative_to(pages_dir)
        page_dir = rel.parent
        page_path = "" if str(page_dir) == "." else str(page_dir) + "/"
        html = src.read_text(encoding="utf-8")
        if page_path == "":
            html = apply_homepage_edits(html)
        html = patch_html(html, page_path)

        text, store = protect(html)
        text = apply_brand(text)
        text = restore(text, store, NEW_REPO)
        text = text.replace(
            ">github.com/apexin-ai/ASI-Bench<", ">github.com/CESTC-REAL/SWE-Sec<"
        )
        text = text.replace(">asibench.apexin.ai<", ">cestc-real.github.io/SWE-Sec<")
        # the catalog "Data Source" note points at the upstream project the
        # task metadata is synced from — keep that one link upstream
        text = text.replace(
            '<a href="https://github.com/CESTC-REAL/SWE-Sec">apexin-ai/ASI-Bench</a>',
            '<a href="https://github.com/apexin-ai/ASI-Bench">apexin-ai/ASI-Bench</a>',
        )

        dest = STAGE / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(text, encoding="utf-8")
        written.append(page_path or "index.html")

    # --- assets -----------------------------------------------------------
    shutil.copytree(MIRROR / "assets" / "assets", STAGE / "assets")
    (STAGE / "assets" / "images" / "swe-sec-mark-v6.svg").write_text(
        MARK_SVG, encoding="utf-8"
    )
    (STAGE / "assets" / "images" / "swe-sec-favicon.svg").write_text(
        FAVICON_SVG, encoding="utf-8"
    )

    # --- scripts ----------------------------------------------------------
    for name, patcher in (
        ("leaderboard.js", patch_leaderboard_js),
        ("site-data.js", patch_site_data_js),
    ):
        path = STAGE / "assets" / "javascripts" / name
        text = patcher(path.read_text(encoding="utf-8"))
        text, store = protect(text)
        text = apply_brand(text)
        text = restore(text, store, NEW_REPO)
        path.write_text(text, encoding="utf-8")

    # --- data -------------------------------------------------------------
    shutil.copytree(MIRROR / "data", STAGE / "data")

    stats_path = STAGE / "data" / "homepage_stats.json"
    stats = json.loads(stats_path.read_text(encoding="utf-8"))
    stats["task_count"] = "{{TASK_COUNT}}"
    stats["domain_count"] = "{{DOMAIN_COUNT}}"
    stats["public_task_count"] = "{{TASK_COUNT}}"
    stats["public_domain_count"] = "{{DOMAIN_COUNT}}"
    stats["adapter_count"] = "{{ADAPTER_COUNT}}"
    stats["review_snapshot_task_count"] = "{{REVIEW_TASK_COUNT}}"
    stats["review_snapshot_run_count"] = "{{REVIEW_RUN_COUNT}}"
    # one placeholder per domain, so every row can carry its own number
    stats["public_domain_counts_display"] = {
        domain: "{{N}}" for domain in stats.get("public_domain_counts", {})
    }
    stats["public_status_counts_display"] = {
        status: "{{N}}" for status in stats.get("public_status_counts", {})
    }
    stats_path.write_text(
        json.dumps(stats, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )

    preview_path = STAGE / "data" / "leaderboard_preview.json"
    preview = json.loads(preview_path.read_text(encoding="utf-8"))
    preview["task_count_display"] = "{{TASK_COUNT}}"
    preview["result_count_display"] = "{{RESULT_COUNT}}"
    preview["task_count_label"] = "{{TASK_COUNT}} tasks"
    preview_path.write_text(
        json.dumps(preview, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )

    catalog_path = STAGE / "data" / "task_catalog.json"
    catalog_text = catalog_path.read_text(encoding="utf-8")
    catalog_text, store = protect(catalog_text)
    catalog_text = apply_brand(catalog_text)
    catalog_text = restore(catalog_text, store, OLD_REPO)
    catalog_path.write_text(catalog_text, encoding="utf-8")

    # --- search index -----------------------------------------------------
    shutil.copytree(MIRROR / "search", STAGE / "search")
    index_path = STAGE / "search" / "search_index.json"
    index_text = index_path.read_text(encoding="utf-8")
    index_text, store = protect(index_text)
    index_text = apply_brand(index_text)
    index_text = restore(index_text, store, NEW_REPO)
    index_text = index_text.replace(
        "github.com/apexin-ai/ASI-Bench", "github.com/CESTC-REAL/SWE-Sec"
    )
    index_text = index_text.replace(
        "asibench.apexin.ai", "cestc-real.github.io/SWE-Sec"
    )
    index_path.write_text(index_text, encoding="utf-8")

    # --- sitemap / robots -------------------------------------------------
    locs = re.findall(
        r"<loc>([^<]+)</loc>",
        pathlib.Path("/tmp/asibench_sitemap.xml").read_text(encoding="utf-8"),
    )
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>']
    sitemap.append('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    for url in locs:
        path = url.replace(OLD_BASE, "").strip("/")
        target = NEW_BASE + (path + "/" if path else "")
        sitemap.append("  <url><loc>%s</loc></url>" % target)
    sitemap.append("</urlset>")
    (STAGE / "sitemap.xml").write_text("\n".join(sitemap) + "\n", encoding="utf-8")
    (STAGE / "robots.txt").write_text(
        "User-agent: *\nAllow: /\n\nSitemap: " + NEW_BASE + "sitemap.xml\n",
        encoding="utf-8",
    )
    (STAGE / ".nojekyll").write_text("", encoding="utf-8")

    # --- visual redesign overlay -------------------------------------------
    # The CC redesign replaces the homepage and adds a theme layer on top of
    # the shared stylesheet / script. It is kept as an overlay so a rebuild
    # from the upstream mirror does not silently drop the new design.
    overlay = OUT / "_redesign"
    if overlay.is_dir():
        for item in overlay.rglob("*"):
            if not item.is_file():
                continue
            target = STAGE / item.relative_to(overlay)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(item, target)
        print("redesign       : applied from _redesign/")

    # --- sync into the repository working tree ----------------------------
    keep = {".git", "README.md", "LICENSE", ".gitignore", "_redesign"}
    for item in OUT.iterdir():
        if item.name in keep:
            continue
        shutil.rmtree(item) if item.is_dir() else item.unlink()
    for item in STAGE.iterdir():
        target = OUT / item.name
        shutil.copytree(item, target) if item.is_dir() else shutil.copy2(item, target)

    print("pages written : %d" % len(written))
    print("assets        : %d" % sum(1 for p in (OUT / "assets").rglob("*") if p.is_file()))
    print("data          : %s" % sorted(p.name for p in (OUT / "data").iterdir()))


if __name__ == "__main__":
    main()
