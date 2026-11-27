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
