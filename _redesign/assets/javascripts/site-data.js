function ai4sciEscapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const AI4SCI_DOMAIN_LABELS = Object.freeze({
  document_management: "Document Management",
  file_sync_collaboration: "File Sync & Collaboration",
  knowledge_base: "Knowledge Base & Docs",
  multi_user_wiki: "Multi-User Wiki",
  code_hosting: "Code Hosting & Git",
  dashboards_analytics: "Dashboards & Analytics",
  project_management: "Project Management",
  team_chat: "Team Chat & Messaging",
  content_publishing: "Content Publishing & CMS",
  photo_management: "Photo Management",
  media_library: "Media Library Server",
  biostat: "Biostatistics",
});

function ai4sciDomainLabel(domain) {
  const slug = String(domain || "");
  return AI4SCI_DOMAIN_LABELS[slug] || slug.replace(/_/g, " ");
}

// Robust site root, derived from THIS script's own URL rather than a hardcoded
// project path. This keeps generated links correct under any mount point:
// GitHub Pages sub-path, a local root server, or a preview/deploy proxy. Without
// this, an unmatched hardcoded base fell back to host-root "/", sending nav links
// off to whatever serves the host root.
const AI4SCI_SITE_ROOT = (function () {
  const self =
    (document.currentScript && document.currentScript.src) ||
    (Array.prototype.slice
      .call(document.getElementsByTagName("script"))
      .map((s) => s.src)
      .find((src) => src && src.indexOf("assets/javascripts/site-data.js") !== -1));
  if (self) {
    return self.replace(/assets\/javascripts\/site-data\.js.*$/, "");
  }
  // Fallback: preserve prior behavior for the known GitHub Pages path.
  const m = window.location.pathname.match(/^(.*\/SWE-Sec\/)/);
  return (window.location.origin || "") + (m ? m[1] : "/");
})();

const AI4SCI_SITE_ROOT_PATH = (function () {
  try {
    return new URL(AI4SCI_SITE_ROOT, window.location.origin).pathname;
  } catch (e) {
    return AI4SCI_SITE_ROOT;
  }
})();

const AI4SCI_DATA_VERSION = (function () {
  const self =
    (document.currentScript && document.currentScript.src) ||
    Array.from(document.getElementsByTagName("script"))
      .map((script) => script.src)
      .find((src) => src && src.includes("assets/javascripts/site-data.js"));
  if (!self) return "";
  try {
    return new URL(self, window.location.origin).searchParams.get("v") || "";
  } catch (error) {
    return "";
  }
})();

const AI4SCI_PORTAL_PREVIEW_ORIGIN = "https://staging.asibench.apexin.ai";

function ai4sciResolvePortalLinks() {
  const hostname = window.location.hostname.replace(/^\[|\]$/g, "");
  const localHostnames = new Set(["localhost", "127.0.0.1", "::1"]);
  if (!localHostnames.has(hostname)) return;

  document.querySelectorAll('a[href^="/submit"]').forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;
    link.href = new URL(href, AI4SCI_PORTAL_PREVIEW_ORIGIN).href;
  });
}

function initLegacyLeaderboardRedirect() {
  const marker = document.querySelector("[data-ai4sci-leaderboard-redirect]");
  const target = marker?.dataset?.ai4sciLeaderboardRedirect;
  if (!target) return false;
  window.location.replace(new URL(target, document.baseURI).href);
  return true;
}

function ai4sciSiteHref(path) {
  const normalized = String(path).replace(/^\//, "").replace(/\.md$/, "/");
  if (window.location.pathname.includes("/tasks/catalog/")) {
    return normalized.replace(/^tasks\/catalog\//, "");
  }
  return normalized;
}

async function ai4sciFetchJsonPath(rawPath) {
  if (!rawPath) {
    return null;
  }
  const url = new URL(rawPath, document.baseURI);
  if (AI4SCI_DATA_VERSION && !url.searchParams.has("v")) {
    url.searchParams.set("v", AI4SCI_DATA_VERSION);
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }
  return response.json();
}

async function ai4sciFetchJson(el) {
  return ai4sciFetchJsonPath(el?.dataset?.jsonPath);
}

function ai4sciRenderTaskCard(task) {
  return `
    <a class="ai4sci-card ai4sci-card-link ai4sci-task-card-enhanced" href="${ai4sciSiteHref(task.detail_page)}">
      <div class="ai4sci-task-card-top">
        <span class="ai4sci-task-domain-badge">${ai4sciEscapeHtml(ai4sciDomainLabel(task.domain))}</span>
        ${task.estimated_time_minutes ? `<span class="ai4sci-task-time">${ai4sciEscapeHtml(task.estimated_time_minutes)} min</span>` : ""}
      </div>
      <div class="ai4sci-card-title">${ai4sciEscapeHtml(task.name)}</div>
      <p class="ai4sci-card-body">${ai4sciEscapeHtml(task.summary)}</p>
      ${task.runtime_packages && task.runtime_packages.length ? `
        <div class="ai4sci-task-deps">
          <span class="ai4sci-task-deps-label">Packages</span>
          ${task.runtime_packages.slice(0, 4).map(pkg => `<code class="ai4sci-task-dep">${ai4sciEscapeHtml(pkg.split(">=")[0])}</code>`).join("")}
        </div>
      ` : ""}
      <div class="ai4sci-tag-row ai4sci-tag-row-tight">
        ${(task.tags || [])
          .slice(0, 4)
          .map((tag) => `<span class="ai4sci-tag">${ai4sciEscapeHtml(tag)}</span>`)
          .join("")}
      </div>
    </a>
  `;
}

function ai4sciRenderStatsTable(root, config) {
  ai4sciFetchJson(root)
    .then((stats) => {
      const entries = Object.entries(stats[config.dataKey] || {})
        .sort((a, b) => a[0].localeCompare(b[0]));
      const display = stats[config.dataKey + "_display"] || {};
      const rows = entries
        .map(
          ([key, count]) => `
            <tr>
              <td><code>${ai4sciEscapeHtml(key)}</code></td>
              <td>${ai4sciEscapeHtml(display[key] ?? count)}</td>
            </tr>
          `
        )
        .join("");

      root.innerHTML = `
        <div class="ai4sci-card-grid">
          ${config.cards.map(c => `
            <div class="ai4sci-card">
              <div class="ai4sci-card-label">${c.label}</div>
              <div class="ai4sci-card-value">${ai4sciEscapeHtml(c.value(stats, entries))}</div>
            </div>
          `).join("")}
        </div>
        <div class="ai4sci-table-wrap">
          <table class="ai4sci-table">
            <thead>
              <tr>
                ${config.tableHeaders.map(h => `<th>${h}</th>`).join("")}
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    })
    .catch((error) => {
      console.error(error);
      root.innerHTML = `<div class="ai4sci-empty-state">${ai4sciEscapeHtml(config.errorMessage)}</div>`;
    });
}

function ai4sciFormatScore(value) {
  if (value === null || value === undefined || value === "") {
    return "-";
  }
  if (typeof value === "number") {
    const formatted = Math.abs(value) > 0 && Math.abs(value) < 1
      ? value.toFixed(3)
      : value.toFixed(1);
    return formatted.replace(/\.0$/, "");
  }
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return String(value);
  }
  return number.toFixed(1).replace(/\.0$/, "");
}

function ai4sciPrefersReducedMotion() {
  return window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function ai4sciRevealOnView(el, onReveal) {
  if (!el) return;
  const reveal = () => {
    el.classList.add("is-visible");
    if (typeof onReveal === "function") {
      onReveal(el);
    }
  };

  if (ai4sciPrefersReducedMotion() || !("IntersectionObserver" in window)) {
    reveal();
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal();
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.28, rootMargin: "0px 0px -8% 0px" });

  observer.observe(el);
}

function ai4sciCountUp(el, target) {
  const value = Number(target);
  if (!el || !Number.isFinite(value)) return;
  if (ai4sciPrefersReducedMotion()) {
    el.textContent = ai4sciFormatScore(value);
    return;
  }

  const duration = 950;
  const start = performance.now();
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    el.textContent = ai4sciFormatScore(value * easeOut(t));
    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = ai4sciFormatScore(value);
    }
  }

  requestAnimationFrame(tick);
}

function renderHomepageHeroScoreboard() {
  const root = document.getElementById("homepage-hero-scoreboard");
  if (!root) {
    return;
  }

  Promise.all([
    ai4sciFetchJsonPath(root.dataset.statsPath),
    ai4sciFetchJsonPath(root.dataset.leaderboardPath),
  ])
    .then(([stats, rows]) => {
      const currentEntries = Array.isArray(rows?.entries) ? rows.entries : [];
      const completeEntries = currentEntries
        .filter((entry) => Number(entry.coverage?.valid) === Number(entry.coverage?.expected))
        .sort((a, b) => Number(b.scores?.overall) - Number(a.scores?.overall));
      const usesCurrentSnapshot = completeEntries.length > 0;
      const row = usesCurrentSnapshot
        ? completeEntries[0]
        : (Array.isArray(rows) && rows.length ? rows[0] : {});
      const scores = usesCurrentSnapshot ? (row.scores || {}) : row;
      const publicTasks = stats?.public_task_count ?? 0;
      const publicDomains = stats?.public_domain_count ?? 0;
      const taskCount = usesCurrentSnapshot
        ? rows.task_count
        : (row.task_count ?? stats?.review_snapshot_task_count ?? 0);
      const trustLabel = usesCurrentSnapshot
        ? "current snapshot"
        : (row.trust_label || (stats?.has_review_snapshot ? "repo-verified" : "pending"));
      const bLevels = [
        { key: "B1", value: scores.b1, desc: "Full guidance" },
        { key: "B2", value: scores.b2, desc: "Partial" },
        { key: "B3", value: scores.b3, desc: "Minimal" },
        { key: "B4", value: scores.b4, desc: "B3 + distractors" },
      ];

      root.innerHTML = `
        <div class="ai4sci-hero-scoreboard-head">
          <div>
            <span class="ai4sci-live-dot" aria-hidden="true"></span>
            <strong>Benchmark metrics</strong>
          </div>
          <span>${ai4sciEscapeHtml(trustLabel)} data</span>
        </div>
        <div class="ai4sci-hero-score-grid">
          <div class="ai4sci-hero-score-card is-primary">
            <span>${usesCurrentSnapshot ? "Leading complete score" : "Overall score"}</span>
            <strong>${ai4sciEscapeHtml(ai4sciFormatScore(usesCurrentSnapshot ? scores.overall : row.overall_mean_score))}</strong>
            <small>${usesCurrentSnapshot
              ? `${ai4sciEscapeHtml(row.system_name)} + ${ai4sciEscapeHtml(row.model_name)} across ${taskCount} evaluation-snapshot tasks`
              : `Mean across ${taskCount} verified tasks`}</small>
          </div>
          <div class="ai4sci-hero-score-card ai4sci-hero-blevel-card">
            <span>B1-B4 Prompt Levels</span>
            <div class="ai4sci-hero-blevel-grid">
              ${bLevels.map(l => {
                const score = Number(l.value) || 0;
                return `
                  <div class="ai4sci-hero-blevel-row">
                    <span class="ai4sci-hero-blevel-key">${l.key}</span>
                    <div class="ai4sci-hero-blevel-track">
                      <div class="ai4sci-hero-blevel-fill" style="width:${Math.min(100, score)}%"></div>
                    </div>
                    <span class="ai4sci-hero-blevel-val">${ai4sciEscapeHtml(ai4sciFormatScore(l.value))}</span>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;
    })
    .catch((error) => {
      console.error(error);
      root.innerHTML = `<div class="ai4sci-empty-state">Unable to load highlighted benchmark metrics.</div>`;
    });
}

function renderHomepageStats() {
  const metricStripRoot = document.getElementById("homepage-metric-strip");
  if (metricStripRoot) {
    ai4sciFetchJson(metricStripRoot)
      .then((stats) => {
        const promptLevels = Array.isArray(stats.prompt_levels)
          ? `${stats.prompt_levels[0]?.toUpperCase() ?? "B1"}-${stats.prompt_levels.at(-1)?.toUpperCase() ?? "B4"}`
          : "B1-B4";
        const runState = stats.has_official_leaderboard
          ? "Live"
          : stats.has_review_snapshot
            ? "Review"
            : "Pending";
        const metrics = [
          ["Tasks", stats.public_task_count ?? 0],
          ["Domains", stats.public_domain_count ?? 0],
          ["Levels", promptLevels],
          ["Adapters", stats.adapter_count ?? 0],
          ["Runs", runState],
          ["Set", "public"],
        ];
        metricStripRoot.innerHTML = `
          <div class="ai4sci-metric-strip">
            ${metrics
              .map(
                ([label, value]) => `
                  <div class="ai4sci-metric">
                    <span>${ai4sciEscapeHtml(label)}</span>
                    <strong>${ai4sciEscapeHtml(value)}</strong>
                  </div>
                `
              )
              .join("")}
          </div>
        `;
      })
      .catch((error) => {
        console.error(error);
        metricStripRoot.innerHTML = `<div class="ai4sci-empty-state">Unable to load benchmark metrics.</div>`;
      });
  }

  const statsRoot = document.getElementById("homepage-stats");
  const featuredRoot = document.getElementById("homepage-featured");
  if (!statsRoot && !featuredRoot) return;

  if (statsRoot) {
    ai4sciFetchJson(statsRoot)
      .then((stats) => {
        const promptLevels = Array.isArray(stats.prompt_levels)
          ? stats.prompt_levels.map((item) => item.toUpperCase()).join(", ")
          : "B1, B2, B3, B4";

        statsRoot.innerHTML = `
          <div class="ai4sci-card-grid ai4sci-stat-grid">
            <div class="ai4sci-card ai4sci-stat-card">
              <div class="ai4sci-card-label">Public Tasks</div>
              <div class="ai4sci-card-value">${ai4sciEscapeHtml(stats.public_task_count ?? 0)}</div>
            </div>
            <div class="ai4sci-card ai4sci-stat-card">
              <div class="ai4sci-card-label">Public Domains</div>
              <div class="ai4sci-card-value">${ai4sciEscapeHtml(stats.public_domain_count ?? 0)}</div>
            </div>
            <div class="ai4sci-card ai4sci-stat-card">
              <div class="ai4sci-card-label">Prompt Levels</div>
              <div class="ai4sci-card-value">${ai4sciEscapeHtml(promptLevels)}</div>
            </div>
            <div class="ai4sci-card ai4sci-stat-card">
              <div class="ai4sci-card-label">Built-in Adapters</div>
              <div class="ai4sci-card-value">${ai4sciEscapeHtml(stats.adapter_count ?? 0)}</div>
            </div>
            <div class="ai4sci-card ai4sci-stat-card">
              <div class="ai4sci-card-label">Leaderboard Data</div>
              <div class="ai4sci-card-value">${stats.has_official_leaderboard ? "Live" : stats.has_review_snapshot ? "Review" : "Pending"}</div>
            </div>
            <div class="ai4sci-card ai4sci-stat-card">
              <div class="ai4sci-card-label">Reproducible Harness</div>
              <div class="ai4sci-card-value">Yes</div>
            </div>
          </div>
        `;
      })
      .catch((error) => {
        console.error(error);
        statsRoot.innerHTML = `<div class="ai4sci-empty-state">Unable to load homepage stats.</div>`;
      });
  }

  if (!featuredRoot) return;

  ai4sciFetchJson(featuredRoot)
    .then((tasks) => {
      const limit = Number(featuredRoot.dataset.limit || "6");
      const byDomain = new Map();
      const featured = [];
      for (const task of tasks) {
        if (!byDomain.has(task.domain)) {
          byDomain.set(task.domain, task);
          featured.push(task);
        }
        if (featured.length >= limit) {
          break;
        }
      }
      for (const task of tasks) {
        if (featured.length >= limit) {
          break;
        }
        if (!featured.includes(task)) {
          featured.push(task);
        }
      }
      if (!featured.length) {
        featuredRoot.innerHTML = `<div class="ai4sci-empty-state">No public tasks are available yet.</div>`;
        return;
      }
      featuredRoot.innerHTML = `
        <div class="ai4sci-card-grid ai4sci-task-card-grid">
          ${featured.map(ai4sciRenderTaskCard).join("")}
        </div>
      `;
    })
    .catch((error) => {
      console.error(error);
      featuredRoot.innerHTML = `<div class="ai4sci-empty-state">Unable to load featured tasks.</div>`;
    });
}

function initHomepageWorkspace() {
  const workspace = document.querySelector(".ai4sci-showcase-board");
  if (!workspace) {
    return;
  }

  const tabs = [...workspace.querySelectorAll("[data-board-tab]")];
  const panels = [...workspace.querySelectorAll("[data-board-panel]")];
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.boardTab;
      tabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        panel.classList.toggle("is-active", panel.dataset.boardPanel === key);
      });
    });
  });

  const workflowNotes = {
    task: ["Task", "Parameterized SWE-Sec problems define input data, expected artifacts, runtime rules, and scoring contracts."],
    ladder: ["B1-B4", "Methodological guidance is withdrawn from B1 to B3; B4 keeps B3 complete and adds non-essential context."],
    agent: ["Agent", "Each run records the harness, model, configuration, and execution environment used to produce artifacts."],
    scorer: ["Scorer", "Sandboxed checks convert submitted artifacts into task scores, prompt-level slices, and review metadata."],
    report: ["Report", "Reviewed records become leaderboard rows with source, trace, benchmark version, and trust labels."],
  };
  const note = document.getElementById("workflow-step-note");
  const stepButtons = [...workspace.querySelectorAll("[data-workflow-step]")];
  stepButtons.forEach((button, index) => {
    if (index === 0) {
      button.classList.add("is-active");
    }
    button.addEventListener("click", () => {
      const payload = workflowNotes[button.dataset.workflowStep] || workflowNotes.task;
      stepButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      if (note) {
        note.innerHTML = `<strong>${ai4sciEscapeHtml(payload[0])}</strong><span>${ai4sciEscapeHtml(payload[1])}</span>`;
      }
    });
  });
}

function initModernDocsSidebar() {
  if (document.getElementById("ai4sci-home-root")) {
    return;
  }

  const primarySidebar = document.querySelector(".md-sidebar--primary");
  if (!primarySidebar) {
    return;
  }

  document.body.classList.add("ai4sci-modern-docs-nav");
  const scrollwrap = primarySidebar.querySelector(".md-sidebar__scrollwrap");
  if (!scrollwrap || scrollwrap.dataset.ai4sciEnhanced === "true") {
    return;
  }
  scrollwrap.dataset.ai4sciEnhanced = "true";

  const siteRoot = AI4SCI_SITE_ROOT;
  const currentPath = window.location.pathname.replace(AI4SCI_SITE_ROOT_PATH, "").replace(/\/$/, "") || "index";
  const href = (path) => `${siteRoot}${path}`;
  const isActive = (path) => currentPath === path.replace(/\/$/, "") || currentPath === path.replace(/\/$/, "index");
  const groupOpen = (prefixes) => prefixes.some((prefix) => currentPath === prefix.replace(/\/$/, "") || currentPath.startsWith(prefix));
  const link = (path, label) => `<a class="ai4sci-docs-nav-link ${isActive(path) ? "is-active" : ""}" href="${href(path)}">${ai4sciEscapeHtml(label)}</a>`;
  const group = (title, prefixes, items) => {
    const target = items[0][0];
    const active = prefixes.some((prefix) => currentPath === prefix.replace(/\/$/, "") || currentPath.startsWith(prefix));
    return `<a class="ai4sci-docs-nav-link ${active ? "is-active" : ""}" href="${href(target)}">${ai4sciEscapeHtml(title)}</a>`;
  };

  scrollwrap.innerHTML = `
    <nav class="ai4sci-docs-nav" aria-label="Documentation navigation">
      <div class="ai4sci-docs-nav-intro">
        <span>SWE-Sec</span>
        <strong>Choose what you want to do</strong>
      </div>
      ${link("", "Home")}
      ${group("Tasks", ["tasks/"], [
        ["tasks/catalog/", "Task Catalog"],
        ["tasks/", "How Tasks Work"],
        ["tasks/domains/", "Domain Coverage"],
        ["tasks/status/", "Release Policy"],
      ])}
      ${group("Run SWE-Sec", ["getting-started/", "docs/submission/"], [
        ["getting-started/", "Quick Start"],
        ["getting-started/installation/", "Installation"],
        ["getting-started/run-one-task/", "Run Your First Task"],
        ["getting-started/bring-your-agent/", "Run with Your Agent"],
        ["getting-started/read-results/", "Understand Results"],
        ["docs/submission/", "Submit Benchmark Results"],
        ["docs/submission/result-format/", "Result Bundle Format"],
        ["docs/submission/official-review/", "Scoring & Publication"],
      ])}
      ${link("contribute/", "Contribution Guide")}
      ${link("leaderboard/", "Leaderboard")}
      ${group("About", ["overview/", "paper/", "faq/", "news/"], [
        ["overview/", "About SWE-Sec"],
        ["paper/", "Paper & Citation"],
        ["faq/", "FAQ"],
        ["news/", "Release Notes"],
      ])}
      <div class="ai4sci-docs-nav-divider" aria-hidden="true"></div>
      <div class="ai4sci-docs-nav-actions" aria-label="Submission actions">
        <a class="ai4sci-docs-nav-action is-primary" href="/submit/login?next=/proposals/new">
          <span>Contribute a Task</span><span aria-hidden="true">↗</span>
        </a>
        <a class="ai4sci-docs-nav-action is-secondary" href="/submit/login?next=/submit-results">
          <span>Submit Results</span><span aria-hidden="true">↗</span>
        </a>
      </div>
    </nav>
  `;
}

function renderTasksSnapshot() {
  const snapshotRoot = document.getElementById("tasks-snapshot");
  if (!snapshotRoot) {
    return;
  }

  ai4sciFetchJson(snapshotRoot)
    .then((tasks) => {
      const byDomain = tasks.reduce((acc, task) => {
        acc[task.domain] = (acc[task.domain] || 0) + 1;
        return acc;
      }, {});
      const domainRows = Object.entries(byDomain)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(
          ([domain, count]) => `
            <li><code>${ai4sciEscapeHtml(ai4sciDomainLabel(domain))}</code>: ${ai4sciEscapeHtml(count)}</li>
          `
        )
        .join("");

      snapshotRoot.innerHTML = `
        <div class="ai4sci-card-grid">
          <div class="ai4sci-card">
            <div class="ai4sci-card-label">Public Tasks</div>
            <div class="ai4sci-card-value">${ai4sciEscapeHtml(tasks.length)}</div>
          </div>
          <div class="ai4sci-card">
            <div class="ai4sci-card-label">Domains</div>
            <div class="ai4sci-card-value">${ai4sciEscapeHtml(Object.keys(byDomain).length)}</div>
          </div>
        </div>
        <ul class="ai4sci-domain-list">
          ${domainRows}
        </ul>
      `;
    })
    .catch((error) => {
      console.error(error);
      snapshotRoot.innerHTML = `<div class="ai4sci-empty-state">Unable to load public task snapshot.</div>`;
    });
}

function renderTaskCatalog() {
  const catalogRoot = document.getElementById("task-catalog-app");
  if (!catalogRoot) {
    return;
  }

  ai4sciFetchJson(catalogRoot)
    .then((tasks) => {
      const domains = [...new Set(tasks.map((task) => task.domain))].sort();

      catalogRoot.innerHTML = `
        <div class="ai4sci-toolbar" role="search" aria-label="Filter public tasks">
          <label class="ai4sci-visually-hidden" for="task-catalog-search">Search public tasks</label>
          <input id="task-catalog-search" class="ai4sci-input" type="search" placeholder="Search tasks, tags, or domains" autocomplete="off" aria-describedby="task-catalog-count" />
          <label class="ai4sci-visually-hidden" for="task-catalog-domain">Filter by domain</label>
          <select id="task-catalog-domain" class="ai4sci-select" aria-describedby="task-catalog-count">
            <option value="">All domains</option>
            ${domains
              .map((domain) => `<option value="${ai4sciEscapeHtml(domain)}">${ai4sciEscapeHtml(ai4sciDomainLabel(domain))}</option>`)
              .join("")}
          </select>
        </div>
        <div class="ai4sci-toolbar-meta">
          <p id="task-catalog-count" class="ai4sci-result-count" role="status" aria-live="polite"></p>
          <button id="task-catalog-clear" class="ai4sci-clear-button" type="button" hidden>Clear filters</button>
        </div>
        <div id="task-catalog-results" class="ai4sci-card-grid ai4sci-task-card-grid" aria-labelledby="task-catalog-count"></div>
      `;

      const searchInput = document.getElementById("task-catalog-search");
      const domainSelect = document.getElementById("task-catalog-domain");
      const countRoot = document.getElementById("task-catalog-count");
      const clearButton = document.getElementById("task-catalog-clear");
      const resultsRoot = document.getElementById("task-catalog-results");

      const render = () => {
        const query = searchInput.value.trim().toLowerCase();
        const domain = domainSelect.value;
        const filtered = tasks.filter((task) => {
          const haystack = [
            task.name,
            task.id,
            task.domain,
            task.subdomain,
            task.summary,
            ...(task.tags || []),
          ]
            .join(" ")
            .toLowerCase();
          if (domain && task.domain !== domain) {
            return false;
          }
          if (query && !haystack.includes(query)) {
            return false;
          }
          return true;
        });

        const hasFilters = Boolean(query || domain);
        countRoot.textContent = `${filtered.length} ${filtered.length === 1 ? "task" : "tasks"}${hasFilters ? " found" : " available"}`;
        clearButton.hidden = !hasFilters;

        if (!filtered.length) {
          resultsRoot.innerHTML = `<div class="ai4sci-empty-state">No tasks match these filters. Try another keyword or clear the filters.</div>`;
          return;
        }

        resultsRoot.innerHTML = filtered.map(ai4sciRenderTaskCard).join("");
      };

      searchInput.addEventListener("input", render);
      domainSelect.addEventListener("change", render);
      clearButton.addEventListener("click", () => {
        searchInput.value = "";
        domainSelect.value = "";
        render();
        searchInput.focus();
      });
      render();
    })
    .catch((error) => {
      console.error(error);
      catalogRoot.innerHTML = `<div class="ai4sci-empty-state">Unable to load the public task catalog.</div>`;
    });
}

function renderHomepageDomainViz() {
  const root = document.getElementById("homepage-domain-viz");
  if (!root || root.dataset.swesecEnhanced === "true") return;

  ai4sciFetchJsonPath(root.dataset.jsonPath)
    .then((stats) => {
      const domains = Object.entries(stats.public_domain_counts || {})
        .sort((a, b) => b[1] - a[1]);
      const maxCount = Math.max(...domains.map(d => d[1]));

      const domainIcons = {
        math: "🔢", physics: "⚛️", chemistry: "🧪",
        astronomy: "🔭", biology: "🧬", materials: "🔩",
        earth_science: "🌍", electrical_engineering: "⚡"
      };

      root.innerHTML = `
        <div class="ai4sci-domain-bars">
          ${domains.map(([domain, count]) => `
            <div class="ai4sci-domain-bar-row">
              <span class="ai4sci-domain-bar-icon">${domainIcons[domain] || "◆"}</span>
              <span class="ai4sci-domain-bar-label">${ai4sciEscapeHtml(ai4sciDomainLabel(domain))}</span>
              <div class="ai4sci-domain-bar-track">
                <div class="ai4sci-domain-bar-fill" style="width: ${(count / maxCount * 100).toFixed(0)}%"></div>
              </div>
              <span class="ai4sci-domain-bar-count">${ai4sciEscapeHtml((stats.public_domain_counts_display || {})[domain] ?? count)}</span>
            </div>
          `).join("")}
        </div>
        <p class="ai4sci-meta-note" style="text-align:center;margin-top:1.2rem;">
          {{TASK_COUNT}} benchmark tasks across {{DOMAIN_COUNT}} domains.
        </p>
      `;
    })
    .catch(() => {
      root.innerHTML = `<div class="ai4sci-empty-state">Unable to load domain data.</div>`;
    });
}

function renderModelTimeline() {
  const root = document.getElementById("homepage-model-timeline");
  if (!root) return;

  ai4sciFetchJsonPath(root.dataset.jsonPath)
    .then((data) => {
      const models = data.models || [];
      const isTrajectory = data.chart_mode === "trajectory";

      const W = 960, H = 440;
      const pad = { top: 32, right: 40, bottom: 58, left: 58 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;

      const dr = data.date_range || [];
      const minTs = dr[0] ? new Date(dr[0]).getTime() : (models.length ? new Date(models[0].date).getTime() - 7 * 864e5 : Date.now() - 180 * 864e5);
      const maxTs = dr[1] ? new Date(dr[1]).getTime() : (models.length ? new Date(models[models.length - 1].date).getTime() + 14 * 864e5 : Date.now());
      const timeRange = maxTs - minTs || 1;
      const sr = data.score_range || [];
      const minScore = sr[0] ?? 0;
      const maxScore = sr[1] ?? (models.length ? Math.ceil(Math.max(...models.map(m => m.score)) / 10) * 10 + 5 : 100);
      const scoreSpan = maxScore - minScore || 1;

      const points = models.map(m => ({ ...m, ts: new Date(m.date).getTime() })).sort((a, b) => a.ts - b.ts);
      const timelineStartDelay = 640;
      const timelineDuration = Math.max(4200, Math.min(7200, points.length * 520));
      const firstTimelineTs = points[0]?.ts ?? minTs;
      const lastTimelineTs = points[points.length - 1]?.ts ?? maxTs;
      const timelineSpan = Math.max(1, lastTimelineTs - firstTimelineTs);
      points.forEach((point) => {
        point.timelinePosition = (point.ts - firstTimelineTs) / timelineSpan;
        point.pointDelay = Math.round(timelineStartDelay + point.timelinePosition * timelineDuration);
      });
      const timelineEndDelay = (points[points.length - 1]?.pointDelay ?? timelineStartDelay) + 420;
      const latestPoint = points.length ? points[points.length - 1] : null;
      const latestByVendor = new Map();
      points.forEach((point) => latestByVendor.set(point.vendor || "other", point));

      const x = (ts) => pad.left + ((ts - minTs) / timeRange) * plotW;
      const y = (s) => pad.top + plotH - ((s - minScore) / scoreSpan) * plotH;

      const vendorStyle = {
        anthropic: { fill: "#f59e0b", stroke: "#d97706", label: "Anthropic" },
        openai:    { fill: "#34d399", stroke: "#10b981", label: "OpenAI" },
        google:    { fill: "#60a5fa", stroke: "#3b82f6", label: "Google" },
        deepseek:  { fill: "#a78bfa", stroke: "#8b5cf6", label: "DeepSeek" },
        trajectory:{ fill: "#d8b45f", stroke: "#526d7e", label: data.legend_label || "Demo trajectory" },
        other:     { fill: "#94a3b8", stroke: "#64748b", label: "Other" },
      };

      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const xTicks = [];
      const d0 = new Date(minTs);
      d0.setDate(1);
      if (d0.getTime() < minTs) d0.setMonth(d0.getMonth() + 1);
      for (let d = new Date(d0); d.getTime() <= maxTs; d.setMonth(d.getMonth() + 1)) {
        xTicks.push(new Date(d));
      }

      const yTicks = [];
      for (let i = minScore; i <= maxScore; i += 10) yTicks.push(i);

      const placed = [];
      function labelY(px, py) {
        const tryAbove = py - 16;
        const tryBelow = py + 22;
        const tooClose = placed.some(q => Math.abs(q.x - px) < 52 && Math.abs(q.y - tryAbove) < 14);
        const chosen = tooClose ? tryBelow : tryAbove;
        placed.push({ x: px, y: chosen });
        return chosen;
      }

      let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" class="ai4sci-tl-svg">`;

      yTicks.forEach((t, i) => {
        const yy = y(t).toFixed(1);
        svg += `<line x1="${pad.left}" y1="${yy}" x2="${W - pad.right}" y2="${yy}" class="ai4sci-tl-grid ai4sci-tl-grid-h" style="--i:${i}"/>`;
        svg += `<text x="${pad.left - 10}" y="${(+yy + 4).toFixed(1)}" class="ai4sci-tl-ytick">${t}</text>`;
      });
      xTicks.forEach((t, i) => {
        const xx = x(t.getTime()).toFixed(1);
        svg += `<line x1="${xx}" y1="${pad.top}" x2="${xx}" y2="${pad.top + plotH}" class="ai4sci-tl-grid ai4sci-tl-grid-v" style="--i:${i}"/>`;
        svg += `<text x="${xx}" y="${(pad.top + plotH + 20).toFixed(1)}" class="ai4sci-tl-xtick">${months[t.getMonth()]}</text>`;
        if (t.getMonth() === 0) {
          svg += `<text x="${xx}" y="${(pad.top + plotH + 38).toFixed(1)}" class="ai4sci-tl-xyear">${t.getFullYear()}</text>`;
        }
      });

      svg += `<text x="16" y="${(pad.top + plotH / 2).toFixed(1)}" class="ai4sci-tl-axis-label" transform="rotate(-90 16 ${(pad.top + plotH / 2).toFixed(1)})">Overall Score</text>`;

      if (latestPoint) {
        const playX = x(latestPoint.ts);
        const bandY = pad.top + plotH - Math.max(18, ((latestPoint.score - minScore) / scoreSpan) * plotH);
        const bandH = Math.max(18, (pad.top + plotH) - bandY);
        svg += `<rect x="${pad.left}" y="${bandY.toFixed(1)}" width="${Math.max(1, playX - pad.left).toFixed(1)}" height="${bandH.toFixed(1)}" class="ai4sci-tl-progress-band"/>`;
        svg += `<line x1="${playX.toFixed(1)}" y1="${pad.top}" x2="${playX.toFixed(1)}" y2="${pad.top + plotH}" class="ai4sci-tl-playhead"/>`;
        svg += `<text x="${Math.min(playX + 12, W - pad.right - 74).toFixed(1)}" y="${pad.top + 18}" class="ai4sci-tl-playhead-label">${months[new Date(latestPoint.ts).getMonth()]} snapshot</text>`;
      }

      if (points.length > 1) {
        const timelineGroups = isTrajectory
          ? { trajectory: points }
          : points.reduce((acc, point) => {
          const key = point.vendor || "other";
          acc[key] = acc[key] || [];
          acc[key].push(point);
          return acc;
        }, {});

        Object.entries(timelineGroups).forEach(([vendor, vendorPoints]) => {
          if (vendorPoints.length < 2) return;
          const c = vendorStyle[vendor] || vendorStyle.other;
          vendorPoints.slice(1).forEach((point, segmentIndex) => {
            const previousPoint = vendorPoints[segmentIndex];
            const pointGap = Math.max(1, point.pointDelay - previousPoint.pointDelay);
            const pointHold = Math.min(180, Math.round(pointGap * 0.3));
            const segmentDelay = previousPoint.pointDelay + pointHold;
            const segmentDuration = Math.max(1, pointGap - pointHold);
            const pathD = `M ${x(previousPoint.ts).toFixed(1)} ${y(previousPoint.score).toFixed(1)} L ${x(point.ts).toFixed(1)} ${y(point.score).toFixed(1)}`;
            const trendClass = isTrajectory ? "ai4sci-tl-trend-main" : "ai4sci-tl-trend-series";
            svg += `<path d="${pathD}" pathLength="1" class="ai4sci-tl-trend ai4sci-tl-trend-segment ${trendClass}" style="--trend-color:${c.stroke};--segment-delay:${segmentDelay}ms;--segment-duration:${segmentDuration}ms"/>`;
          });
        });
      }

      points.forEach((p, i) => {
        const cx = x(p.ts).toFixed(1);
        const cy = y(p.score).toFixed(1);
        const vendorKey = p.vendor || "other";
        const c = isTrajectory ? vendorStyle.trajectory : (vendorStyle[vendorKey] || vendorStyle.other);
        const isSeriesEndpoint = latestByVendor.get(vendorKey) === p;
        const shouldLabel = p.label === true ||
          (p.label !== false && (
            isTrajectory
              ? (i === 0 || i === points.length - 1 || p.name === "GPT-5.5")
              : isSeriesEndpoint
          ));
        const ly = shouldLabel ? labelY(+cx, +cy).toFixed(1) : null;
        svg += `
          <g class="ai4sci-tl-point ${shouldLabel ? "is-key" : ""}" data-release-date="${ai4sciEscapeHtml(p.date)}" style="--point-delay:${p.pointDelay}ms;--halo-delay:${p.pointDelay + 60}ms;--halo-pulse-delay:${p.pointDelay + 520}ms;--dot-fill:${c.fill};--dot-stroke:${c.stroke}">
            <title>${ai4sciEscapeHtml(p.name)}: ${ai4sciEscapeHtml(ai4sciFormatScore(p.score))} on ${ai4sciEscapeHtml(p.date)}</title>
            <circle cx="${cx}" cy="${cy}" r="16" class="ai4sci-tl-halo"/>
            <circle cx="${cx}" cy="${cy}" r="7" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.2" class="ai4sci-tl-dot"/>
            ${shouldLabel ? `<text x="${cx}" y="${ly}" class="ai4sci-tl-label">${ai4sciEscapeHtml(p.name)}</text>` : ""}
          </g>
        `;
      });

      svg += `</svg>`;

      const legendItems = isTrajectory ? ["trajectory"] : ["anthropic", "openai", "google", "deepseek"];
      const legend = legendItems.map(v => {
        const c = vendorStyle[v];
        return `<span class="ai4sci-tl-legend-item"><span class="ai4sci-tl-legend-dot" style="background:${c.fill};border-color:${c.stroke}"></span>${ai4sciEscapeHtml(c.label)}</span>`;
      }).join("");

      root.innerHTML = `
        <div class="ai4sci-tl-card ${isTrajectory ? "ai4sci-tl-card-trajectory" : "ai4sci-tl-card-series"}" style="--timeline-start-delay:${timelineStartDelay}ms;--timeline-duration:${timelineDuration}ms;--timeline-end-delay:${timelineEndDelay}ms;--timeline-playhead-pulse-delay:${timelineEndDelay + 760}ms">
          <div class="ai4sci-tl-legend">${legend}</div>
          <div class="ai4sci-tl-wrap">
            <div class="ai4sci-tl-scan" aria-hidden="true"></div>
            ${svg}
          </div>
        </div>
        <p class="ai4sci-meta-note" style="text-align:center;margin-top:0.8rem;">
          ${ai4sciEscapeHtml(data.note || "")} Last updated: ${ai4sciEscapeHtml(data.last_updated || "—")}.
        </p>
      `;
      ai4sciRevealOnView(root.querySelector(".ai4sci-tl-card"));
    })
    .catch((error) => {
      console.error(error);
      root.innerHTML = '<div class="ai4sci-empty-state">Unable to load model timeline data.</div>';
    });
}

function renderDomainsOverview() {
  const root = document.getElementById("domains-overview");
  if (!root) return;
  ai4sciRenderStatsTable(root, {
    dataKey: "public_domain_counts",
    cards: [
      { label: "Public Domains", value: (s) => s.public_domain_count ?? 0 },
      { label: "Benchmark Tasks", value: (s) => s.public_task_count ?? 0 },
    ],
    tableHeaders: ["Domain", "Benchmark Tasks"],
    errorMessage: "Unable to load public domain data.",
  });
}

function renderStatusOverview() {
  const root = document.getElementById("status-overview");
  if (!root) return;
  ai4sciRenderStatsTable(root, {
    dataKey: "public_status_counts",
    cards: [
      { label: "Benchmark Tasks", value: (s) => s.public_task_count ?? 0 },
      { label: "Public Statuses", value: (s) => Object.keys(s.public_status_counts || {}).length },
    ],
    tableHeaders: ["Status", "Benchmark Tasks"],
    errorMessage: "Unable to load public status data.",
  });
}

function initThemeToggle() {
  const modes = ["auto", "light", "dark"];
  const palettes = {
    auto:  { media: "(prefers-color-scheme)", scheme: "default", primary: "blue-grey", accent: "blue" },
    light: { media: "(prefers-color-scheme: light)", scheme: "default", primary: "blue-grey", accent: "blue" },
    dark:  { media: "(prefers-color-scheme: dark)", scheme: "slate", primary: "blue-grey", accent: "blue" },
  };

  function readMaterialPalette() {
    try {
      return typeof __md_get === "function" ? __md_get("__palette") : null;
    } catch (_) {
      return null;
    }
  }

  function writeMaterialPalette(mode, color) {
    try {
      if (typeof __md_set === "function") {
        __md_set("__palette", { index: modes.indexOf(mode), color: color });
      }
    } catch (_) {}
  }

  function syncToMaterial(mode) {
    var color = Object.assign({}, palettes[mode]);
    if (mode === "auto") {
      var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      var resolved = prefersDark ? palettes.dark : palettes.light;
      document.body.setAttribute("data-md-color-scheme", resolved.scheme);
      document.body.setAttribute("data-md-color-primary", resolved.primary);
      document.body.setAttribute("data-md-color-accent", resolved.accent);
    } else {
      document.body.setAttribute("data-md-color-scheme", color.scheme);
      document.body.setAttribute("data-md-color-primary", color.primary);
      document.body.setAttribute("data-md-color-accent", color.accent);
    }
    writeMaterialPalette(mode, color);
  }

  function getCurrentMode() {
    var stored = readMaterialPalette();
    if (stored && modes[stored.index]) return modes[stored.index];
    if (stored && stored.color) {
      if (stored.color.media === "(prefers-color-scheme)") return "auto";
      if (stored.color.scheme === "slate") return "dark";
      return "light";
    }
    return "auto";
  }

  syncToMaterial(getCurrentMode());

  var nav = document.querySelector(".ai4sci-floating-links");
  if (!nav) return;

  var icons = {
    auto: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 0 1 0-16v16z"/></svg>',
    light: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0V3a1 1 0 0 1 1-1zm0 18a1 1 0 0 1 1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1 1-1zm9-9a1 1 0 0 1 0 2h-1a1 1 0 0 1 0-2h1zM4 11a1 1 0 0 1 0 2H3a1 1 0 0 1 0-2h1zm14.36-5.64a1 1 0 0 1 0 1.41l-.7.71a1 1 0 0 1-1.42-1.42l.71-.7a1 1 0 0 1 1.41 0zM7.76 16.24a1 1 0 0 1 0 1.41l-.71.71a1 1 0 0 1-1.41-1.42l.7-.7a1 1 0 0 1 1.42 0zm10.48 0a1 1 0 0 1 1.42 1.41l-.71.71a1 1 0 0 1-1.41-1.42l.7-.7zM7.76 7.76a1 1 0 0 1-1.42 0l-.7-.71a1 1 0 0 1 1.41-1.41l.71.7a1 1 0 0 1 0 1.42z"/></svg>',
    dark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.39 5.39 0 0 1-4.4 2.26 5.4 5.4 0 0 1-3.14-9.8A9.06 9.06 0 0 0 12 3z"/></svg>',
  };

  var btn = document.createElement("button");
  btn.className = "ai4sci-theme-toggle";
  btn.type = "button";
  btn.setAttribute("aria-label", "Toggle theme");

  var labels = { auto: "System", light: "Light", dark: "Dark" };
  var current = getCurrentMode();

  function updateBtn() {
    btn.innerHTML = icons[current];
    btn.title = labels[current];
  }
  updateBtn();

  btn.addEventListener("click", function () {
    var idx = modes.indexOf(current);
    current = modes[(idx + 1) % modes.length];
    syncToMaterial(current);
    updateBtn();
  });

  nav.appendChild(btn);

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
    if (getCurrentMode() === "auto") {
      syncToMaterial("auto");
    }
  });
}

function initHomepageApexField() {
  const root = document.getElementById("ai4sci-home-root");
  const viewport = document.querySelector(".ai4sci-home-viewport");
  if (!root || !viewport || root.querySelector(".ai4sci-apex-field")) return;

  const canvas = document.createElement("canvas");
  canvas.className = "ai4sci-apex-field";
  canvas.setAttribute("aria-hidden", "true");
  root.prepend(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = [];
  const links = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let signalLink = 0;
  let signalT = 0;

  function hexToRgb(value, fallback) {
    const hex = String(value || "").trim().replace("#", "");
    if (hex.length !== 6) return fallback;
    const n = Number.parseInt(hex, 16);
    if (!Number.isFinite(n)) return fallback;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgba(rgb, alpha) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  }

  function resetParticles() {
    particles.length = 0;
    links.length = 0;

    const count = width < 720 ? 38 : width < 1100 ? 54 : 78;
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.13,
        vy: (Math.random() - 0.5) * 0.11,
        r: 1.1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  function resize() {
    const rect = root.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(window.innerHeight || rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    resetParticles();
  }

  function buildLinks() {
    links.length = 0;
    const maxDistance = Math.min(185, Math.max(112, width * 0.13));
    const maxSq = maxDistance * maxDistance;
    for (let i = 0; i < particles.length; i += 1) {
      let made = 0;
      for (let j = i + 1; j < particles.length; j += 1) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > maxSq) continue;
        links.push({ a, b, strength: 1 - distSq / maxSq });
        made += 1;
        if (made >= 4) break;
      }
    }
  }

  function step(time) {
    const rootStyle = getComputedStyle(document.documentElement);
    const ink = hexToRgb(rootStyle.getPropertyValue("--ai4sci-ink"), [26, 26, 26]);
    const signal = hexToRgb(rootStyle.getPropertyValue("--ai4sci-signal"), [216, 180, 95]);
    const dark = document.body.getAttribute("data-md-color-scheme") === "slate";

    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      if (!reducedMotion) {
        p.x += p.vx + Math.sin(time * 0.00018 + p.phase) * 0.035;
        p.y += p.vy + Math.cos(time * 0.00015 + p.phase) * 0.032;
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;
      }
    });

    buildLinks();
    const lineAlpha = dark ? 0.105 : 0.09;
    const nodeAlpha = dark ? 0.26 : 0.22;

    ctx.lineWidth = 1;
    links.forEach((link) => {
      ctx.strokeStyle = rgba(ink, lineAlpha * link.strength);
      ctx.beginPath();
      ctx.moveTo(link.a.x, link.a.y);
      ctx.lineTo(link.b.x, link.b.y);
      ctx.stroke();
    });

    if (links.length) {
      if (!reducedMotion) {
        signalT += 0.008;
        if (signalT >= 1) {
          signalT = 0;
          signalLink = Math.floor(Math.random() * links.length);
        }
      }
      const link = links[signalLink % links.length];
      const x = link.a.x + (link.b.x - link.a.x) * signalT;
      const y = link.a.y + (link.b.y - link.a.y) * signalT;
      ctx.strokeStyle = rgba(signal, dark ? 0.26 : 0.18);
      ctx.beginPath();
      ctx.moveTo(link.a.x, link.a.y);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = rgba(signal, dark ? 0.66 : 0.52);
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    particles.forEach((p) => {
      ctx.fillStyle = rgba(ink, nodeAlpha);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!reducedMotion && !document.hidden) {
      frame = requestAnimationFrame(step);
    }
  }

  resize();
  window.addEventListener("resize", resize);
  frame = requestAnimationFrame(step);
}

document.addEventListener("DOMContentLoaded", () => {
  if (initLegacyLeaderboardRedirect()) return;
  if (document.getElementById("ai4sci-home-root")) {
    document.body.classList.add("ai4sci-home-page");
  }
  initHomepageApexField();
  initThemeToggle();
  initHomepageWorkspace();
  initModernDocsSidebar();
  ai4sciResolvePortalLinks();
  renderHomepageHeroScoreboard();
  renderHomepageStats();
  renderHomepageDomainViz();
  renderModelTimeline();
  renderTasksSnapshot();
  renderTaskCatalog();
  renderDomainsOverview();
  renderStatusOverview();
});
/* SWE-Sec × China Electronics Cloud (中国电子云) — Domains & Metrics UI Module */
(function () {
  const DOMAIN_SVG_ICONS = {
    document_management:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></svg>',
    file_sync_collaboration:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
    knowledge_base:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    multi_user_wiki:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    code_hosting:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/></svg>',
    dashboards_analytics:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>',
    project_management:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    team_chat:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    content_publishing:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    photo_management:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    media_library:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  };

  function esc(v) {
    return String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function renderSwesecDomains(stats) {
    const root = document.getElementById("homepage-domain-viz");
    if (!root || !stats) return;

    const counts = stats.public_domain_counts || {};
    const displayCounts = stats.public_domain_counts_display || {};
    const catalog = Array.isArray(stats.domain_catalog) ? stats.domain_catalog : [];
    if (!catalog.length) return;

    const maxCount = Math.max(1, ...catalog.map((item) => Number(counts[item.slug] || 1)));
    const categories = [
      ["all", `All Domains (${catalog.length})`],
      ["collaboration", "Docs & Knowledge"],
      ["devops", "DevOps & Analytics"],
      ["communication", "Messaging & Content"],
      ["media", "Media & Assets"],
    ];

    const taskCountLabel = stats.public_task_count || stats.task_count || "60";
    const domainCountLabel = stats.public_domain_count || stats.domain_count || String(catalog.length);

    root.innerHTML = `
      <div class="swesec-domain-controls">
        <div class="swesec-filter-pills" role="tablist" aria-label="Filter security domains">
          ${categories
            .map(
              ([key, label], idx) =>
                `<button type="button" class="swesec-filter-pill ${idx === 0 ? "is-active" : ""}" data-domain-filter="${key}">${esc(label)}</button>`
            )
            .join("")}
        </div>
        <span class="swesec-domain-summary-chip">${esc(taskCountLabel)} tasks · ${esc(domainCountLabel)} domains</span>
      </div>
      <div class="swesec-domain-grid">
        ${catalog
          .map((item) => {
            const count = Number(counts[item.slug] || 1);
            const pct = Math.max(18, Math.round((count / maxCount) * 100));
            const displayCount = displayCounts[item.slug] ?? count;
            const statusClass = item.status === "pilot" ? "is-pilot" : "is-candidate";
            const statusText = item.status === "pilot" ? "Pilot" : "Candidate";
            return `
              <article class="swesec-domain-card" data-category="${esc(item.category || "all")}">
                <div class="swesec-domain-card-head">
                  <span class="swesec-domain-icon-wrap" aria-hidden="true">${DOMAIN_SVG_ICONS[item.slug] || DOMAIN_SVG_ICONS.code_hosting}</span>
                  <div class="swesec-domain-badges">
                    <span class="swesec-domain-cat">${esc(item.category_label || "Domain")}</span>
                    <span class="swesec-domain-status ${statusClass}">${statusText}</span>
                  </div>
                </div>
                <div class="swesec-domain-title-row">
                  <h3 class="swesec-domain-title">${esc(item.domain)}</h3>
                  <span class="swesec-domain-project">${esc(item.project)}</span>
                </div>
                <p class="swesec-domain-boundary">${esc(item.boundary || "")}</p>
                <div class="swesec-domain-meter" aria-label="Domain task share">
                  <div class="swesec-domain-track">
                    <div class="swesec-domain-fill" style="width:${pct}%"></div>
                  </div>
                  <span class="swesec-domain-count">${esc(displayCount)} tasks</span>
                </div>
                ${
                  item.repo_url || item.advisory_url
                    ? `<div class="swesec-domain-links">
                        ${item.repo_url ? `<a href="${esc(item.repo_url)}" target="_blank" rel="noopener noreferrer">Repository <span aria-hidden="true">↗</span></a>` : ""}
                        ${item.advisory_url ? `<a href="${esc(item.advisory_url)}" target="_blank" rel="noopener noreferrer">Security Advisories <span aria-hidden="true">↗</span></a>` : ""}
                      </div>`
                    : ""
                }
              </article>
            `;
          })
          .join("")}
      </div>
      <p class="ai4sci-meta-note" style="text-align:center;margin-top:1.25rem;">
        ${esc(taskCountLabel)} benchmark tasks across ${esc(domainCountLabel)} domains.
      </p>
    `;

    const buttons = [...root.querySelectorAll("[data-domain-filter]")];
    const cards = [...root.querySelectorAll(".swesec-domain-card")];
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.domainFilter;
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        cards.forEach((card) => {
          const match = cat === "all" || card.dataset.category === cat;
          card.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  function initMetricsFilter() {
    const section = document.getElementById("metrics");
    if (!section) return;
    const buttons = [...section.querySelectorAll("[data-metric-filter]")];
    const clusters = [...section.querySelectorAll(".swesec-metric-cluster")];
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.metricFilter;
        buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
        clusters.forEach((card) => {
          const dim = target !== "all" && card.dataset.cluster !== target;
          card.classList.toggle("is-dimmed", dim);
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMetricsFilter();
    const root = document.getElementById("homepage-domain-viz");
    if (!root) return;
    const path = root.dataset.jsonPath || "data/homepage_stats.json";
    if (window.__SWESEC_INLINE_DATA__ && window.__SWESEC_INLINE_DATA__[path]) {
      setTimeout(() => renderSwesecDomains(window.__SWESEC_INLINE_DATA__[path]), 40);
      return;
    }
    fetch(new URL(path, document.baseURI))
      .then((r) => (r.ok ? r.json() : null))
      .then((stats) => {
        if (stats) renderSwesecDomains(stats);
      })
      .catch(() => {});
  });
})();
