/* Utilities ai4sciEscapeHtml, ai4sciFetchJson, and ai4sciFormatScore are provided by site-data.js */

function ai4sciLeaderboardHref(path) {
  if (window.location.pathname.includes("/leaderboard/")) {
    return String(path).replace(/^leaderboard\//, "");
  }
  return path;
}

function ai4sciRenderPendingSnapshot() {
  return `
    <div class="ai4sci-leaderboard-shell">
      <div class="ai4sci-shell-toolbar">
        <span class="ai4sci-tag ai4sci-tag-status">Official</span>
        <span class="ai4sci-tag">B1-B4</span>
        <span class="ai4sci-tag">public-test</span>
      </div>
      <div class="ai4sci-table-wrap">
        <table class="ai4sci-table ai4sci-table-compact">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Agent / Harness</th>
              <th>Model</th>
              <th>Overall</th>
              <th>B1</th>
              <th>B2</th>
              <th>B3</th>
              <th>B4</th>
              <th>Trust</th>
            </tr>
          </thead>
          <tbody>
            <tr class="ai4sci-shell-row">
              <td>—</td>
              <td colspan="8">
                Baseline snapshot pending. First reviewed runs should include 3-5 systems, run counts, benchmark version, and source/trace metadata.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <a class="ai4sci-inline-link" href="${ai4sciLeaderboardHref("leaderboard/")}">Back to leaderboard</a>
    </div>
  `;
}

function ai4sciScoreColor(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "rgba(82,109,126,0.62)";
  if (n >= 40) return "#526d7e";
  if (n >= 25) return "#7d9bb5";
  if (n >= 15) return "#f59e0b";
  return "#ef4444";
}

function ai4sciLeaderboardDataNote(rows, mode) {
  const first = Array.isArray(rows) ? rows[0] : null;
  const trust = first?.trust_label || "";
  if (trust === "repo-verified") {
    const message = mode === "task"
      ? "Task-level rows are generated from verified review records in this repo, not hand-written placeholders."
      : mode === "level"
        ? "Prompt-level means are computed from repo-verified review rows, not final official baseline coverage."
        : "Rows are generated from repo-verified review records for website display; they are not the final official baseline leaderboard.";
    return `
      <div class="ai4sci-leaderboard-note">
        <strong>Repo-verified review data.</strong>
        <span>${message}</span>
      </div>
    `;
  }
  if (trust === "sample") {
    return `
      <div class="ai4sci-leaderboard-note">
        <strong>Sample preview data.</strong>
        <span>These rows are local UI fixtures for layout review, not official benchmark results.</span>
      </div>
    `;
  }
  return `
    <div class="ai4sci-leaderboard-note">
      <strong>Official leaderboard data.</strong>
      <span>Rows are generated from accepted benchmark reporting artifacts.</span>
    </div>
  `;
}

function ai4sciIsReviewSnapshot(rows) {
  return Array.isArray(rows)
    && rows.length === 1
    && rows[0]?.source_kind === "task-review";
}

function ai4sciRenderReviewSnapshot(row) {
  const overall = ai4sciFormatScore(row.overall_mean_score);
  const overallNumber = Number(row.overall_mean_score);
  const taskCount = Number(row.task_count ?? row.n_tasks ?? 0);
  const runCount = Number(row.run_count ?? 0);
  const sampleName = String(row.agent_label ?? row.agent_name ?? "Reviewed baseline")
    .replace(/\s+review snapshot$/i, " reviewed sample");
  const levels = [
    { key: "B1", value: row.b1, label: "Strong guidance" },
    { key: "B2", value: row.b2, label: "Partial guidance" },
    { key: "B3", value: row.b3, label: "Minimal guidance" },
    { key: "B4", value: row.b4, label: "B3 + distractors" },
  ];

  return `
    <div class="ai4sci-lb-grid ai4sci-lb-grid-snapshot">
      <article class="ai4sci-lb-snapshot ai4sci-lb-card-animated" style="--i:0">
        <header class="ai4sci-lb-snapshot-header">
          <div class="ai4sci-lb-snapshot-identity">
            <span class="ai4sci-lb-snapshot-status">
              <span class="ai4sci-lb-snapshot-status-dot" aria-hidden="true"></span>
              Interim <span aria-hidden="true">&middot;</span> Repo-reviewed
            </span>
            <strong>${ai4sciEscapeHtml(sampleName)}</strong>
            <span>${ai4sciEscapeHtml(row.model_name ?? "Reviewed benchmark runs")}</span>
          </div>
          <div class="ai4sci-lb-snapshot-overall">
            <span>Reviewed mean</span>
            <strong ${Number.isFinite(overallNumber) ? `data-ai4sci-count="${overallNumber}"` : ""}>${ai4sciEscapeHtml(overall)}</strong>
            <small>Across ${ai4sciEscapeHtml(taskCount)} reviewed physics ${taskCount === 1 ? "task" : "tasks"}</small>
          </div>
        </header>

        <div class="ai4sci-lb-snapshot-scores" aria-label="B1 to B4 reviewed score breakdown">
          ${levels.map((level, levelIndex) => {
            const score = ai4sciFormatScore(level.value);
            const scoreNumber = Number(level.value);
            const barWidth = Number.isFinite(scoreNumber)
              ? Math.max(0, Math.min(100, scoreNumber))
              : 0;
            const color = ai4sciScoreColor(level.value);
            return `
              <div class="ai4sci-lb-snapshot-score-row" style="--j:${levelIndex}">
                <div class="ai4sci-lb-snapshot-score-label">
                  <strong>${level.key}</strong>
                  <span>${level.label}</span>
                </div>
                <div
                  class="ai4sci-lb-score-bar-track"
                  role="progressbar"
                  aria-label="${level.key} ${level.label}"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow="${barWidth.toFixed(1)}"
                >
                  <div class="ai4sci-lb-score-bar" style="--bar-width:${barWidth.toFixed(1)}%;--bar-color:${color};width:${barWidth.toFixed(1)}%;background:${color}"></div>
                </div>
                <span class="ai4sci-lb-score-value">${ai4sciEscapeHtml(score)}</span>
              </div>
            `;
          }).join("")}
        </div>

        <footer class="ai4sci-lb-snapshot-footer">
          <div class="ai4sci-lb-snapshot-meta" aria-label="Review sample coverage">
            <span><strong>${ai4sciEscapeHtml(taskCount)}</strong> reviewed physics ${taskCount === 1 ? "task" : "tasks"}</span>
            <span><strong>${ai4sciEscapeHtml(runCount)}</strong> prompt-level runs</span>
          </div>
          <nav class="ai4sci-lb-snapshot-actions" aria-label="Evaluation evidence">
            <a class="ai4sci-lb-snapshot-link is-primary" href="${ai4sciLeaderboardHref("leaderboard/")}">View leaderboard <span aria-hidden="true">&rarr;</span></a>
          </nav>
        </footer>
      </article>
    </div>
  `;
}

function ai4sciRenderHomepageCurrentSnapshot(payload, publicStats = null) {
  const complete = ai4sciCompletedEntries(payload);

  if (!complete.length) return ai4sciRenderPendingSnapshot();

  return `
    ${ai4sciRenderStaticScoreChart(complete, true)}
    <footer class="ai4sci-home-compact-board-footer">
      <span>0–100 · higher is better · supplied aggregate results</span>
      <a href="${ai4sciLeaderboardHref("leaderboard/")}">View all ${ai4sciEscapeHtml(payload?.result_count_display || complete.length)} results <span aria-hidden="true">&rarr;</span></a>
    </footer>
  `;
}

function ai4sciUpdateHomepageLeaderboardMeta(payload) {
  const updatedTimestamp = Date.parse(`${payload?.website_snapshot_updated || ""}T00:00:00Z`);
  const updatedLabel = Number.isFinite(updatedTimestamp)
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(updatedTimestamp))
    : "—";
  const values = {
    "homepage-leaderboard-task-count": ai4sciPreviewTaskCountLabel(payload),
    "homepage-leaderboard-round-count": ai4sciPreviewRoundsLabel(payload),
    "homepage-leaderboard-result-count": payload?.result_count_display || ai4sciCompletedEntries(payload).length,
    "homepage-leaderboard-updated": updatedLabel,
  };
  Object.entries(values).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element && value !== undefined && value !== null) {
      element.textContent = String(value);
    }
  });
}

function ai4sciRenderHomepageBenchmarkFacts(payload, publicStats = null) {
  const completedEntries = ai4sciCompletedEntries(payload);
  const adoptedRoundCounts = completedEntries
    .map((entry) => Array.isArray(entry?.rounds_used) ? entry.rounds_used.length : 0)
    .filter((count) => count > 0);
  const minimumRounds = adoptedRoundCounts.length ? Math.min(...adoptedRoundCounts) : null;
  const maximumRounds = adoptedRoundCounts.length ? Math.max(...adoptedRoundCounts) : null;
  const adoptedRounds = minimumRounds && maximumRounds
    ? minimumRounds === maximumRounds ? String(minimumRounds) : `${minimumRounds}–${maximumRounds}`
    : String(ai4sciPreviewRoundsLabel(payload)).replace(/\s+adopted$/i, "");
  const hasEvaluationTaskCount = Number(payload?.task_count) > 0;
  const catalogFacts = [
    {
      value: publicStats?.public_task_count,
      label: "Benchmark tasks",
      detail: "Pinned seed42 set",
    },
    {
      value: publicStats?.public_domain_count ?? publicStats?.domain_count,
      label: "Scientific domains",
      detail: "Public catalog breadth",
    },
    {
      value: "B1–B4",
      label: "Prompt levels",
      detail: "Full procedure to autonomous method selection and distractor robustness",
    },
  ];
  const snapshotFacts = [
    {
      value: completedEntries.length,
      label: "Ranked results",
      detail: "Supplied aggregate rows",
    },
    {
      value: adoptedRounds,
      label: "Adopted rounds",
      detail: "Per result",
    },
  ];
  const renderFacts = (facts) => `
    <dl class="ai4sci-benchmark-facts-grid">
      ${facts
        .filter((fact) => fact.value !== null && fact.value !== undefined && fact.value !== "")
        .map((fact) => `
          <div class="ai4sci-benchmark-fact">
            <dt>${ai4sciEscapeHtml(fact.label)}</dt>
            <dd class="ai4sci-benchmark-fact-value">${ai4sciEscapeHtml(fact.value)}</dd>
            <dd class="ai4sci-benchmark-fact-detail">${ai4sciEscapeHtml(fact.detail)}</dd>
          </div>
        `).join("")}
    </dl>
  `;
  const scopeNote = hasEvaluationTaskCount
    ? `The score snapshot reports ${ai4sciEscapeHtml(payload?.task_count_display || payload.task_count)} evaluation tasks; catalog and snapshot versions are tracked separately.`
    : "Evaluation task count is not included in the supplied score snapshot, so catalog and snapshot scopes are not assumed to match.";

  return `
    <div class="ai4sci-benchmark-scope-groups">
      <section class="ai4sci-benchmark-scope-group is-catalog" aria-labelledby="homepage-catalog-scope-title">
        <header class="ai4sci-benchmark-scope-group-head">
          <h2 id="homepage-catalog-scope-title">Benchmark Task Set</h2>
          <span>Pinned seed42 membership</span>
        </header>
        ${renderFacts(catalogFacts)}
      </section>
      <section class="ai4sci-benchmark-scope-group is-snapshot" aria-labelledby="homepage-snapshot-scope-title">
        <header class="ai4sci-benchmark-scope-group-head">
          <h2 id="homepage-snapshot-scope-title">Current Evaluation Snapshot</h2>
          <span>Supplied aggregate scores</span>
        </header>
        ${renderFacts(snapshotFacts)}
      </section>
    </div>
    <p class="ai4sci-benchmark-scope-note">${scopeNote}</p>
  `;
}

function ai4sciRenderLeaderboardCard(row, index) {
  const rank = row.rank ?? index + 1;
  const overall = ai4sciFormatScore(row.overall_mean_score);
  const overallNumber = Number(row.overall_mean_score);
  const levels = [
    { key: "B1", value: row.b1, label: "Execution-focused" },
    { key: "B2", value: row.b2, label: "Partial guidance" },
    { key: "B3", value: row.b3, label: "Minimal guidance" },
    { key: "B4", value: row.b4, label: "B3 + distractors" },
  ];
  const maxScore = Math.max(...levels.map(l => Number(l.value) || 0), 1);

  return `
    <div class="ai4sci-lb-card ai4sci-lb-card-animated" style="--i:${index}">
      <div class="ai4sci-lb-card-header">
        <div class="ai4sci-lb-rank">#${ai4sciEscapeHtml(rank)}</div>
        <div class="ai4sci-lb-agent-info">
          <strong class="ai4sci-lb-agent-name">${ai4sciEscapeHtml(row.agent_label ?? row.agent_name ?? "-")}</strong>
          <span class="ai4sci-lb-model">${ai4sciEscapeHtml(row.model_name ?? "-")}</span>
        </div>
        <div class="ai4sci-lb-overall">
          <span class="ai4sci-lb-overall-label">Overall</span>
          <strong class="ai4sci-lb-overall-value" ${Number.isFinite(overallNumber) ? `data-ai4sci-count="${overallNumber}"` : ""}>${ai4sciEscapeHtml(overall)}</strong>
        </div>
      </div>
      <div class="ai4sci-lb-scores">
        ${levels.map((l, levelIndex) => {
          const score = ai4sciFormatScore(l.value);
          const barWidth = (Number(l.value) / maxScore * 100) || 0;
          const color = ai4sciScoreColor(l.value);
          return `
            <div class="ai4sci-lb-score-row" style="--j:${levelIndex}">
              <span class="ai4sci-lb-score-key">${l.key}</span>
              <div class="ai4sci-lb-score-bar-track">
                <div class="ai4sci-lb-score-bar" style="--bar-width:${barWidth.toFixed(1)}%;--bar-color:${color};width:${barWidth.toFixed(1)}%;background:${color}"></div>
              </div>
              <span class="ai4sci-lb-score-value">${ai4sciEscapeHtml(score)}</span>
            </div>
          `;
        }).join("")}
      </div>
      <div class="ai4sci-lb-card-footer">
        <span class="ai4sci-tag">${ai4sciEscapeHtml(row.task_count ?? row.n_tasks ?? "-")} tasks</span>
        <span class="ai4sci-tag">${ai4sciEscapeHtml(row.run_count ?? "-")} runs</span>
        <span class="ai4sci-tag ai4sci-tag-trust">${ai4sciEscapeHtml(row.trust_label ?? "repo-verified")}</span>
      </div>
    </div>
  `;
}

function ai4sciAnimateLeaderboard(container) {
  if (!container) return;

  container.querySelectorAll(".ai4sci-lb-grid").forEach((grid) => {
    const reveal = typeof ai4sciRevealOnView === "function"
      ? ai4sciRevealOnView
      : (el, cb) => {
          el.classList.add("is-visible");
          if (typeof cb === "function") cb(el);
        };

    reveal(grid, () => {
      grid.querySelectorAll("[data-ai4sci-count]").forEach((el) => {
        if (el.dataset.ai4sciAnimated === "true") return;
        el.dataset.ai4sciAnimated = "true";
        if (typeof ai4sciCountUp === "function") {
          el.textContent = "0";
          ai4sciCountUp(el, Number(el.dataset.ai4sciCount));
        } else {
          el.textContent = ai4sciFormatScore(Number(el.dataset.ai4sciCount));
        }
      });
    });
  });
}

function ai4sciRenderLeaderboardTable(rows) {
  if (ai4sciIsReviewSnapshot(rows)) {
    return ai4sciRenderReviewSnapshot(rows[0]);
  }

  return `
    ${ai4sciLeaderboardDataNote(rows, "overview")}
    <div class="ai4sci-lb-grid">
      ${rows.map((row, i) => ai4sciRenderLeaderboardCard(row, i)).join("")}
    </div>
  `;
}

function ai4sciRenderTaskTable(rows) {
  if (!Array.isArray(rows) || !rows.length) {
    return ai4sciRenderPendingSnapshot();
  }

  return `
    ${ai4sciLeaderboardDataNote(rows, "task")}
    <div class="ai4sci-table-wrap">
      <table class="ai4sci-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Domain</th>
            <th>Best Agent</th>
            <th>Mean</th>
            <th>B1</th>
            <th>B2</th>
            <th>B3</th>
            <th>B4</th>
            <th>Runs</th>
            <th>Trust</th>
          </tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (row) => `
                <tr>
                  <td>
                    <strong>${ai4sciEscapeHtml(row.task_name ?? row.task_id ?? "-")}</strong>
                    <br /><span class="ai4sci-table-subtext">${ai4sciEscapeHtml(row.task_id ?? "-")}</span>
                  </td>
                  <td>${ai4sciEscapeHtml(row.domain ?? "-")}</td>
                  <td>${ai4sciEscapeHtml(row.best_agent ?? "-")}</td>
                  <td><strong>${ai4sciEscapeHtml(ai4sciFormatScore(row.mean_score))}</strong></td>
                  <td>${ai4sciEscapeHtml(ai4sciFormatScore(row.b1))}</td>
                  <td>${ai4sciEscapeHtml(ai4sciFormatScore(row.b2))}</td>
                  <td>${ai4sciEscapeHtml(ai4sciFormatScore(row.b3))}</td>
                  <td>${ai4sciEscapeHtml(ai4sciFormatScore(row.b4))}</td>
                  <td>${ai4sciEscapeHtml(row.scored_runs ?? row.n_instances ?? "-")}</td>
                  <td><span class="ai4sci-tag ai4sci-tag-trust">${ai4sciEscapeHtml(row.trust_label ?? "repo-verified")}</span></td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function ai4sciRenderLevelCards(rows) {
  if (!Array.isArray(rows) || !rows.length) {
    return ai4sciRenderPendingSnapshot();
  }

  return `
    ${ai4sciLeaderboardDataNote(rows, "level")}
    <div class="ai4sci-level-card-grid">
      ${rows
        .map(
          (row) => `
            <div class="ai4sci-level-card">
              <div class="ai4sci-level-card-topline">
                <span>${ai4sciEscapeHtml(row.level ?? "-")}</span>
                <span class="ai4sci-tag ai4sci-tag-trust">${ai4sciEscapeHtml(row.trust_label ?? "repo-verified")}</span>
              </div>
              <strong>${ai4sciEscapeHtml(ai4sciFormatScore(row.mean_score))}</strong>
              <p>${ai4sciEscapeHtml(row.description ?? "")}</p>
              <div class="ai4sci-level-card-meta">
                <span>Leader: ${ai4sciEscapeHtml(row.leader ?? "-")}</span>
                <span>${ai4sciEscapeHtml(row.task_count ?? "-")} tasks</span>
              </div>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function ai4sciPreviewMetric(label, value, suffix = "", detail = "") {
  return `
    <div class="ai4sci-preview-metric">
      <span>${ai4sciEscapeHtml(label)}</span>
      <strong>${ai4sciEscapeHtml(value)}${ai4sciEscapeHtml(suffix)}</strong>
      ${detail ? `<small>${ai4sciEscapeHtml(detail)}</small>` : ""}
    </div>
  `;
}

function ai4sciPreviewScore(value, precision = 2) {
  if (value === null || value === undefined || value === "") return "—";
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(precision) : "—";
}

function ai4sciPreviewRoundsLabel(payload) {
  return payload?.rounds_label || payload?.rounds || "—";
}

function ai4sciPreviewTaskCountLabel(payload) {
  const display = payload?.task_count_display;
  if (display) return String(display);
  const count = Number(payload?.task_count);
  return Number.isFinite(count) && count > 0
    ? String(count)
    : String(payload?.task_count_label || "—");
}

function ai4sciEntryRoundsLabel(entry) {
  const rounds = Array.isArray(entry?.rounds_used) ? entry.rounds_used : [];
  if (!rounds.length) return "—";
  return rounds.length === 1 ? "1 round" : `${rounds.length} rounds`;
}

function ai4sciPreviewCellRange(payload) {
  const expected = ai4sciCompletedEntries(payload)
    .map((entry) => Number(entry.coverage?.expected) || 0)
    .filter((value) => value > 0);
  if (!expected.length) return String(payload?.score_cell_range_label || "—");
  const minimum = Math.min(...expected);
  const maximum = Math.max(...expected);
  return minimum === maximum ? String(maximum) : `${minimum}–${maximum}`;
}

function ai4sciPreviewStatus(entry) {
  if (entry?.aggregate_status === "supplied") return "aggregate";
  const valid = Number(entry.coverage?.valid) || 0;
  const expected = Number(entry.coverage?.expected) || 0;
  if (expected > 0 && valid === expected) return "complete";
  return valid > 0 ? "in-progress" : "pending";
}

function ai4sciPreviewStatusLabel(status) {
  return {
    complete: "Complete",
    aggregate: "Aggregate supplied",
    "in-progress": "In progress",
    pending: "Pending",
  }[status] || status;
}

function ai4sciPreviewCoverage(entry) {
  const valid = Number(entry.coverage?.valid) || 0;
  const expected = Number(entry.coverage?.expected) || 0;
  const percentage = expected ? (valid / expected) * 100 : 0;
  return { valid, expected, percentage, known: expected > 0 };
}

function ai4sciPreviewSystemLabel(entry) {
  return entry.configuration
    ? `${entry.model_name} · ${entry.configuration}`
    : entry.model_name;
}

function ai4sciPreviewRankingSubtitle(entry) {
  return [entry?.system_name, entry?.configuration]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .join(" · ");
}

function ai4sciPreviewEffortLabel(entry) {
  const configuration = String(entry?.configuration || "").trim();
  if (!configuration) return "Default";
  return configuration.replace(/^effort\s*:\s*/i, "").trim() || "Default";
}

function ai4sciPreviewEffortBadge(entry) {
  const effort = ai4sciPreviewEffortLabel(entry);
  const badges = {
    ultra: { name: "Ultra", short: "U", color: "#7C3AED" },
    xhigh: { name: "Xhigh", short: "X", color: "#2563EB" },
    max: { name: "Max", short: "M", color: "#DB2777" },
    default: { name: "Default", short: "D", color: "#64748B" },
  };
  return badges[effort.toLowerCase()] || {
    name: effort,
    short: effort.slice(0, 1).toUpperCase() || "D",
    color: "#64748B",
  };
}

function ai4sciPreviewBrand(entry) {
  const identity = String(entry?.model_name || "").toLowerCase();
  const brands = [
    { matches: ["gpt", "openai"], name: "OpenAI", family: "GPT", color: "#10A37F", logo: "openai.svg" },
    { matches: ["gemini"], name: "Google", family: "Gemini", color: "#3186FF", logo: "gemini.svg" },
    { matches: ["claude", "anthropic"], name: "Claude", family: "Claude", color: "#D97757", logo: "claude.svg" },
    { matches: ["glm", "zhipu", "z.ai"], name: "Zhipu AI", family: "GLM", color: "#3859FF", logo: "zhipu.svg" },
    { matches: ["qwen"], name: "Qwen", family: "Qwen", color: "#615CED", logo: "qwen.svg" },
    { matches: ["minimax"], name: "MiniMax", family: "MiniMax", color: "#E2167E", logo: "minimax.svg" },
    { matches: ["deepseek"], name: "DeepSeek", family: "DeepSeek", color: "#4D6BFE", logo: "deepseek.svg" },
    { matches: ["kimi", "moonshot"], name: "Kimi", family: "Kimi", color: "#1783FF", logo: "kimi.svg" },
    { matches: ["mimo"], name: "Xiaomi MiMo", family: "MiMo", color: "#FF6900", logo: "xiaomi.svg" },
    { matches: ["qwen"], name: "Qwen", family: "Qwen", color: "#615CED", logo: "qwen.svg" },
  ];
  return brands.find((brand) => brand.matches.some((name) => identity.includes(name))) || {
    name: "Model provider",
    family: "Other",
    color: "#64748B",
    logo: "",
  };
}

function ai4sciProviderLogoHref(filename) {
  if (!filename) return "";
  const script = Array.from(document.scripts).find((item) => item.src.includes("/assets/javascripts/leaderboard.js"));
  return script
    ? new URL(`../images/providers/${filename}`, script.src).href
    : `assets/images/providers/${filename}`;
}

function ai4sciPreviewHarness(systemName) {
  const normalized = String(systemName || "").trim().toLowerCase();
  const harnesses = [
    { matches: ["codex"], name: "Codex", color: "#7C3AED", dasharray: "0" },
    { matches: ["claude code"], name: "Claude Code", color: "#C05A32", dasharray: "7 3" },
    { matches: ["openhands"], name: "OpenHands", color: "#2563EB", dasharray: "3 2" },
    { matches: ["kimi code"], name: "Kimi Code", color: "#0891B2", dasharray: "1.5 2" },
    { matches: ["mimo code"], name: "MiMo Code", color: "#EA580C", dasharray: "8 2 2 2" },
  ];
  return harnesses.find((harness) => harness.matches.includes(normalized)) || {
    name: systemName || "Other harness",
    color: "#64748B",
    dasharray: "0",
  };
}

function ai4sciPreviewHarnessDasharray(systemName) {
  return ai4sciPreviewHarness(systemName).dasharray;
}

function ai4sciRenderTimelineResultKey(entries) {
  const modelGroups = new Map();
  const harnessGroups = new Map();
  const effortGroups = new Map();
  entries.forEach((entry) => {
    const brand = ai4sciPreviewBrand(entry);
    const harness = ai4sciPreviewHarness(entry.system_name);
    const effort = ai4sciPreviewEffortBadge(entry);
    if (!modelGroups.has(brand.family)) modelGroups.set(brand.family, brand);
    if (!harnessGroups.has(harness.name)) harnessGroups.set(harness.name, harness);
    if (!effortGroups.has(effort.name)) effortGroups.set(effort.name, effort);
  });
  return `
    <div class="ai4sci-timeline-result-key" aria-label="Model icon, harness ring, and effort badge key">
      <div class="ai4sci-timeline-key-row">
        <span class="ai4sci-timeline-key-label">Model</span>
        ${Array.from(modelGroups.values()).map((brand) => {
          const logoHref = ai4sciProviderLogoHref(brand.logo);
          return `
            <span class="ai4sci-timeline-result-group" style="--model-color:${brand.color}">
              <span class="ai4sci-timeline-result-group-heading">
                <span class="ai4sci-timeline-result-logo">
                  ${logoHref ? `<img src="${ai4sciEscapeHtml(logoHref)}" alt="" aria-hidden="true" />` : ""}
                </span>
                <strong>${ai4sciEscapeHtml(brand.family)}</strong>
              </span>
            </span>
          `;
        }).join("")}
      </div>
      <div class="ai4sci-timeline-key-row">
        <span class="ai4sci-timeline-key-label">Outer ring</span>
        ${Array.from(harnessGroups.values()).map((harness) => `
          <span class="ai4sci-timeline-harness-key" style="--harness-color:${harness.color}">
            <i aria-hidden="true"></i>
            <strong>${ai4sciEscapeHtml(harness.name)}</strong>
          </span>
        `).join("")}
      </div>
      <div class="ai4sci-timeline-key-row">
        <span class="ai4sci-timeline-key-label">Effort badge</span>
        ${Array.from(effortGroups.values()).map((effort) => `
          <span class="ai4sci-timeline-effort-key" style="--effort-color:${effort.color}">
            <i aria-hidden="true">${ai4sciEscapeHtml(effort.short)}</i>
            <strong>${ai4sciEscapeHtml(effort.name)}</strong>
          </span>
        `).join("")}
      </div>
    </div>
  `;
}

function ai4sciCompletedEntries(payload) {
  const expected = Number(payload?.expected_score_cells) || 0;
  return (Array.isArray(payload?.entries) ? payload.entries : [])
    .filter((entry) => {
      if (entry?.aggregate_status === "supplied") return true;
      const valid = Number(entry.coverage?.valid) || 0;
      const entryExpected = Number(entry.coverage?.expected) || expected;
      return entryExpected > 0 && valid === entryExpected;
    })
    .sort((a, b) => Number(b.scores?.overall) - Number(a.scores?.overall));
}

function ai4sciRenderStaticScoreChart(entries, compact = false) {
  const chartEntries = entries;
  const rankingEntries = compact ? entries.slice(0, 5) : entries;
  const rankingColumnLength = Math.ceil(rankingEntries.length / 2);
  const brands = rankingEntries.map((entry) => ai4sciPreviewBrand(entry));
  const colors = brands.map((brand) => brand.color);
  const datedEntries = chartEntries
    .map((entry) => ({
      entry,
      brand: ai4sciPreviewBrand(entry),
      timestamp: Date.parse(`${entry.model_release_date || ""}T00:00:00Z`),
      score: Number(entry.scores?.overall) || 0,
    }))
    .filter((point) => Number.isFinite(point.timestamp))
    .sort((a, b) => a.timestamp - b.timestamp);
  const missingReleaseMetadataCount = chartEntries.length - datedEntries.length;
  const maxValue = Math.max(...datedEntries.map((point) => point.score), 0);
  const yMax = Math.min(100, Math.max(40, Math.ceil((maxValue + 2) / 10) * 10));

  const releaseDateLabel = (entry) => {
    const timestamp = Date.parse(`${entry.model_release_date || ""}T00:00:00Z`);
    if (!Number.isFinite(timestamp)) return "Release date unavailable";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(timestamp));
  };

  const renderSvg = (mobile = false) => {
    const plottedEntries = datedEntries;
    const width = mobile ? 640 : compact ? 1160 : 1000;
    const height = mobile ? (compact ? 310 : 430) : compact ? 382 : 470;
    const margin = { top: 52, right: mobile ? 28 : 34, bottom: 58, left: mobile ? 48 : 52 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const firstPoint = plottedEntries[0];
    const lastPoint = plottedEntries[plottedEntries.length - 1];
    const firstDate = firstPoint ? new Date(firstPoint.timestamp) : new Date();
    const lastDate = lastPoint ? new Date(lastPoint.timestamp) : firstDate;
    const minTimestamp = Date.UTC(firstDate.getUTCFullYear(), firstDate.getUTCMonth(), 1);
    const maxTimestamp = Date.UTC(lastDate.getUTCFullYear(), lastDate.getUTCMonth() + 1, 1);
    const dateSpan = Math.max(1, maxTimestamp - minTimestamp);
    const x = (timestamp) => margin.left + ((timestamp - minTimestamp) / dateSpan) * plotWidth;
    const y = (value) => margin.top + plotHeight - (Math.max(0, Math.min(yMax, Number(value) || 0)) / yMax) * plotHeight;
    const scoreTicks = Array.from({ length: yMax / 10 + 1 }, (_, index) => index * 10);
    const horizontalGrid = scoreTicks.map((tick) => {
      const py = y(tick);
      return `
        <line x1="${margin.left}" y1="${py}" x2="${width - margin.right}" y2="${py}" class="ai4sci-static-chart-grid" />
        <text x="${margin.left - 12}" y="${py + 4}" text-anchor="end" class="ai4sci-static-chart-axis-label">${tick}</text>
      `;
    }).join("");
    const monthTicks = [];
    for (let timestamp = minTimestamp; timestamp <= maxTimestamp; ) {
      const date = new Date(timestamp);
      monthTicks.push({ timestamp, date });
      timestamp = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
    }
    const monthGrid = monthTicks.map(({ timestamp, date }, index) => {
      const px = x(timestamp);
      return `
        <line x1="${px}" y1="${margin.top}" x2="${px}" y2="${height - margin.bottom}" class="ai4sci-static-chart-grid ai4sci-static-chart-month-grid" />
        <text x="${px}" y="${height - 34}" text-anchor="middle" class="ai4sci-static-chart-level-label">${new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(date)}</text>
        ${index === 0 ? `<text x="${px}" y="${height - 18}" text-anchor="middle" class="ai4sci-static-chart-level-description">${date.getUTCFullYear()}</text>` : ""}
      `;
    }).join("");

    let bestScore = -Infinity;
    const frontier = [];
    plottedEntries.forEach((point) => {
      if (point.score > bestScore) {
        frontier.push(point);
        bestScore = point.score;
      }
    });
    const positionedNodes = [];
    const nodeOffsets = compact
      ? [0, -30, 30, -60, 60, -90, 90]
      : [0, -22, 22, -44, 44, -66, 66];
    const minimumNodeDistance = compact ? 34 : 30;
    const displayXByResult = new Map();
    plottedEntries.forEach((point) => {
      const trueX = x(point.timestamp);
      const pointY = y(point.score);
      const placement = nodeOffsets
        .map((offset) => {
          const candidateX = trueX + offset;
          const outside = Math.max(0, margin.left - candidateX)
            + Math.max(0, candidateX - (width - margin.right));
          const nearest = positionedNodes.reduce((distance, node) => Math.min(
            distance,
            Math.hypot(candidateX - node.x, pointY - node.y),
          ), Infinity);
          const collision = Math.max(0, minimumNodeDistance - nearest);
          return { candidateX, offset, penalty: outside * 1000 + collision * 100 + Math.abs(offset) };
        })
        .sort((a, b) => a.penalty - b.penalty)[0];
      displayXByResult.set(point.entry.result_id, placement.candidateX);
      positionedNodes.push({ x: placement.candidateX, y: pointY });
    });
    const displayX = (point) => displayXByResult.get(point.entry.result_id) ?? x(point.timestamp);
    const frontierPath = frontier.length
      ? `${frontier.map((point, index) => `${index ? "L" : "M"} ${displayX(point).toFixed(1)} ${y(point.score).toFixed(1)}`).join(" ")} L ${x(maxTimestamp).toFixed(1)} ${y(frontier[frontier.length - 1].score).toFixed(1)}`
      : "";
    const occupiedLabels = [];
    const nodeObstacles = positionedNodes.map((node) => ({
      left: node.x - 20,
      right: node.x + 20,
      top: node.y - 20,
      bottom: node.y + 20,
    }));
    const labelCandidates = [
      { dx: 22, dy: -24, anchor: "start" },
      { dx: 22, dy: 38, anchor: "start" },
      { dx: -22, dy: -24, anchor: "end" },
      { dx: -22, dy: 38, anchor: "end" },
      { dx: 48, dy: -24, anchor: "start" },
      { dx: 48, dy: 38, anchor: "start" },
      { dx: -48, dy: -24, anchor: "end" },
      { dx: -48, dy: 38, anchor: "end" },
      { dx: 28, dy: -54, anchor: "start" },
      { dx: -28, dy: -54, anchor: "end" },
      { dx: 28, dy: 68, anchor: "start" },
      { dx: -28, dy: 68, anchor: "end" },
      { dx: 52, dy: -58, anchor: "start" },
      { dx: -52, dy: -58, anchor: "end" },
      { dx: 52, dy: 72, anchor: "start" },
      { dx: -52, dy: 72, anchor: "end" },
      { dx: 30, dy: -84, anchor: "start" },
      { dx: -30, dy: -84, anchor: "end" },
      { dx: 30, dy: 96, anchor: "start" },
      { dx: -30, dy: 96, anchor: "end" },
    ];
    const overlapArea = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
      * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const occupiedConnectors = [];
    const connectorsCross = (a, b) => {
      const orientation = (p, q, r) => ((q.y - p.y) * (r.x - q.x))
        - ((q.x - p.x) * (r.y - q.y));
      const o1 = orientation({ x: a.x1, y: a.y1 }, { x: a.x2, y: a.y2 }, { x: b.x1, y: b.y1 });
      const o2 = orientation({ x: a.x1, y: a.y1 }, { x: a.x2, y: a.y2 }, { x: b.x2, y: b.y2 });
      const o3 = orientation({ x: b.x1, y: b.y1 }, { x: b.x2, y: b.y2 }, { x: a.x1, y: a.y1 });
      const o4 = orientation({ x: b.x1, y: b.y1 }, { x: b.x2, y: b.y2 }, { x: a.x2, y: a.y2 });
      return ((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0))
        && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0));
    };
    const points = plottedEntries.map((point) => {
      const trueX = x(point.timestamp);
      const cx = displayX(point);
      const cy = y(point.score);
      const labelText = point.entry.model_name;
      const estimatedWidth = Math.max(46, labelText.length * (mobile ? 5.3 : 5.7));
      const placement = labelCandidates
        .map((candidate) => {
          const labelX = cx + candidate.dx;
          const labelY = cy + candidate.dy;
          const box = {
            left: (candidate.anchor === "end" ? labelX - estimatedWidth : labelX) - 4,
            right: (candidate.anchor === "end" ? labelX : labelX + estimatedWidth) + 4,
            top: labelY - 12,
            bottom: labelY + 5,
          };
          const connector = {
            x1: cx,
            y1: cy,
            x2: labelX,
            y2: labelY - 4,
          };
          const outside = Math.max(0, margin.left - box.left)
            + Math.max(0, box.right - (width - margin.right))
            + Math.max(0, margin.top - box.top)
            + Math.max(0, box.bottom - (height - margin.bottom));
          const labelCollisions = occupiedLabels.reduce(
            (total, occupied) => total + overlapArea(box, occupied),
            0,
          );
          const nodeCollisions = nodeObstacles.reduce(
            (total, obstacle) => total + overlapArea(box, obstacle),
            0,
          );
          const connectorCrossings = occupiedConnectors.reduce(
            (total, occupied) => total + (connectorsCross(connector, occupied) ? 1 : 0),
            0,
          );
          return {
            candidate,
            box,
            connector,
            penalty: outside * 2000
              + nodeCollisions * 260
              + labelCollisions * 120
              + connectorCrossings * 100000
              + Math.abs(candidate.dx) * 0.2
              + Math.abs(candidate.dy) * 0.35,
          };
        })
        .sort((a, b) => a.penalty - b.penalty)[0];
      occupiedLabels.push(placement.box);
      occupiedConnectors.push(placement.connector);
      const labelX = cx + placement.candidate.dx;
      const labelY = cy + placement.candidate.dy;
      const anchor = placement.candidate.anchor;
      const logoHref = ai4sciProviderLogoHref(point.brand.logo);
      const sourceHref = point.entry.model_release_source || "";
      const harness = ai4sciPreviewHarness(point.entry.system_name);
      const harnessDasharray = ai4sciPreviewHarnessDasharray(point.entry.system_name);
      const effort = ai4sciPreviewEffortLabel(point.entry);
      const effortBadge = ai4sciPreviewEffortBadge(point.entry);
      const rounds = ai4sciEntryRoundsLabel(point.entry);
      const tooltipLabel = [
        point.entry.model_name,
        point.entry.system_name,
        `${effort} effort`,
        `${ai4sciPreviewScore(point.score)} overall`,
        `released ${releaseDateLabel(point.entry)}`,
        `adopted rounds ${rounds}`,
      ].filter(Boolean).join(", ");
      const tooltipAttributes = `
        class="ai4sci-timeline-result-hit"
        style="--model-color:${ai4sciEscapeHtml(point.brand.color)};--harness-color:${ai4sciEscapeHtml(harness.color)}"
        data-tooltip-model="${ai4sciEscapeHtml(point.entry.model_name)}"
        data-tooltip-system="${ai4sciEscapeHtml(point.entry.system_name)}"
        data-tooltip-effort="${ai4sciEscapeHtml(effort)}"
        data-tooltip-score="${ai4sciEscapeHtml(ai4sciPreviewScore(point.score))}"
        data-tooltip-release="${ai4sciEscapeHtml(releaseDateLabel(point.entry))}"
        data-tooltip-rounds="${ai4sciEscapeHtml(rounds)}"
        data-tooltip-color="${ai4sciEscapeHtml(point.brand.color)}"
        data-tooltip-harness-color="${ai4sciEscapeHtml(harness.color)}"
        data-tooltip-logo="${ai4sciEscapeHtml(logoHref)}"
        aria-label="${ai4sciEscapeHtml(tooltipLabel)}"
      `;
      const pointContent = `
        <g class="ai4sci-timeline-point">
          ${Math.abs(cx - trueX) > 1 ? `<line x1="${trueX}" y1="${cy}" x2="${cx}" y2="${cy}" class="ai4sci-timeline-date-tether" />` : ""}
          <line x1="${cx}" y1="${cy}" x2="${labelX}" y2="${labelY - 4}" class="ai4sci-timeline-label-line" style="--harness-color:${harness.color}" />
          <circle cx="${cx}" cy="${cy}" r="15" class="ai4sci-timeline-node-ring" style="--harness-color:${harness.color}" stroke-dasharray="${harnessDasharray}" />
          <circle cx="${cx}" cy="${cy}" r="11.5" class="ai4sci-timeline-node" />
          ${logoHref ? `<image href="${ai4sciEscapeHtml(logoHref)}" x="${cx - 7.5}" y="${cy - 7.5}" width="15" height="15" preserveAspectRatio="xMidYMid meet" />` : ""}
          <g class="ai4sci-timeline-effort-badge" transform="translate(${cx + 10.5} ${cy - 10.5})" style="--effort-color:${effortBadge.color}" aria-hidden="true">
            <circle r="5.6" />
            <text y="2.1" text-anchor="middle">${ai4sciEscapeHtml(effortBadge.short)}</text>
          </g>
          <text x="${labelX}" y="${labelY}" text-anchor="${anchor}" class="ai4sci-timeline-model-label">${ai4sciEscapeHtml(labelText)}</text>
        </g>
      `;
      return sourceHref
        ? `<a ${tooltipAttributes} href="${ai4sciEscapeHtml(sourceHref)}" target="_blank" rel="noopener">${pointContent}</a>`
        : `<g ${tooltipAttributes} tabindex="0" role="img">${pointContent}</g>`;
    }).join("");

    const suffix = mobile ? "mobile" : "desktop";
    return `
      <svg class="ai4sci-static-chart-svg is-${suffix}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="completed-score-chart-title-${suffix} completed-score-chart-desc-${suffix}">
        <title id="completed-score-chart-title-${suffix}">SWE-Sec aggregate results by model release date</title>
        <desc id="completed-score-chart-desc-${suffix}">A timeline chart positioning ${plottedEntries.length} supplied aggregate model evaluations by public model release date and overall score.</desc>
        <text x="${margin.left}" y="18" class="ai4sci-static-chart-axis-title">Overall score (0–100)</text>
        <g class="ai4sci-timeline-frontier-key">
          <line x1="${width - margin.right - 166}" y1="16" x2="${width - margin.right - 134}" y2="16" />
          <text x="${width - margin.right - 126}" y="19">Best score over time</text>
        </g>
        ${horizontalGrid}
        ${monthGrid}
        <line x1="${margin.left}" y1="${height - margin.bottom}" x2="${width - margin.right}" y2="${height - margin.bottom}" class="ai4sci-static-chart-axis" />
        ${frontierPath ? `<path d="${frontierPath}" class="ai4sci-timeline-frontier" />` : ""}
        ${points}
      </svg>
    `;
  };

  return `
    <figure class="ai4sci-static-chart${compact ? " is-compact" : ""}">
      <div class="ai4sci-static-chart-layout">
        <div class="ai4sci-static-chart-canvas">
          ${renderSvg(false)}
          ${renderSvg(true)}
          <div class="ai4sci-chart-tooltip" role="tooltip" hidden>
            <div class="ai4sci-chart-tooltip-heading">
              <span class="ai4sci-chart-tooltip-logo"><img alt="" aria-hidden="true" /></span>
              <span class="ai4sci-chart-tooltip-primary-fields">
                <span class="ai4sci-chart-tooltip-primary-field ai4sci-chart-tooltip-model">
                  <small>Model</small>
                  <strong data-tooltip-model></strong>
                </span>
                <span class="ai4sci-chart-tooltip-primary-field ai4sci-chart-tooltip-harness">
                  <small>Harness</small>
                  <b data-tooltip-system></b>
                </span>
                <span class="ai4sci-chart-tooltip-primary-field ai4sci-chart-tooltip-effort">
                  <small>Effort</small>
                  <b data-tooltip-effort></b>
                </span>
              </span>
              <span class="ai4sci-chart-tooltip-score-block">
                <small>Overall</small>
                <strong class="ai4sci-chart-tooltip-score" data-tooltip-score></strong>
              </span>
            </div>
            <dl class="ai4sci-chart-tooltip-details">
              <div><dt>Released</dt><dd data-tooltip-release></dd></div>
              <div><dt>Adopted rounds</dt><dd data-tooltip-rounds></dd></div>
            </dl>
            <span class="ai4sci-chart-tooltip-hint">Click the point for the model release source</span>
          </div>
          ${ai4sciRenderTimelineResultKey(chartEntries)}
        </div>
        <figcaption class="ai4sci-chart-ranking">
          <div class="ai4sci-chart-ranking-heading"><strong>Overall</strong><span>Mean score</span></div>
          ${rankingEntries.map((entry, index) => `
            <div class="ai4sci-chart-ranking-row" style="--ranking-column:${index < rankingColumnLength ? 1 : 2};--ranking-row:${(index % rankingColumnLength) + 2}">
              <span class="ai4sci-chart-ranking-rank">${index + 1}</span>
              <span class="ai4sci-chart-brand" style="--series-color:${colors[index % colors.length]}" title="${ai4sciEscapeHtml(brands[index].name)}">
                ${brands[index].logo ? `<img src="${ai4sciEscapeHtml(ai4sciProviderLogoHref(brands[index].logo))}" alt="" aria-hidden="true" />` : `<i aria-hidden="true"></i>`}
              </span>
              <span class="ai4sci-chart-ranking-name">
                <strong title="${ai4sciEscapeHtml(entry.model_name)}">${ai4sciEscapeHtml(entry.model_name)}</strong>
                <small title="${ai4sciEscapeHtml(ai4sciPreviewRankingSubtitle(entry))}">${ai4sciEscapeHtml(ai4sciPreviewRankingSubtitle(entry))}</small>
              </span>
              <strong class="ai4sci-chart-ranking-score">${ai4sciEscapeHtml(ai4sciPreviewScore(entry.scores?.overall))}</strong>
            </div>
          `).join("")}
          ${compact && entries.length > rankingEntries.length ? `<div class="ai4sci-chart-ranking-more">Top ${rankingEntries.length} shown · {{RESULT_COUNT}} ranked aggregate results total</div>` : ""}
        </figcaption>
      </div>
      <div class="ai4sci-chart-timeline-note">
        <span><strong>Horizontal axis:</strong> public model release date for {{RESULT_COUNT}} results.</span>
        <span>Scores are from the current supplied SWE-Sec aggregate snapshot, not the model release day.</span>
        ${missingReleaseMetadataCount ? `<span>${missingReleaseMetadataCount} ranked result${missingReleaseMetadataCount === 1 ? " is" : "s are"} omitted from the timeline because public release metadata was not supplied.</span>` : ""}
        ${compact && entries.length > 5 ? `<span>${datedEntries.length} of ${entries.length} results are plotted; hover or focus a point for its exact model, harness, and effort.</span>` : ""}
        ${!compact && entries.length > 5 ? `<span class="ai4sci-chart-mobile-note">${datedEntries.length} of ${entries.length} supplied aggregate results are plotted; all are ranked below.</span>` : ""}
      </div>
    </figure>
  `;
}

function ai4sciBindChartTooltips(root) {
  root.querySelectorAll(".ai4sci-static-chart-canvas").forEach((canvas, chartIndex) => {
    const tooltip = canvas.querySelector(".ai4sci-chart-tooltip");
    if (!tooltip) return;

    tooltip.id = `ai4sci-chart-tooltip-${chartIndex}`;
    const tooltipModel = tooltip.querySelector("[data-tooltip-model]");
    const tooltipSystem = tooltip.querySelector("[data-tooltip-system]");
    const tooltipEffort = tooltip.querySelector("[data-tooltip-effort]");
    const tooltipScore = tooltip.querySelector("[data-tooltip-score]");
    const tooltipRelease = tooltip.querySelector("[data-tooltip-release]");
    const tooltipRounds = tooltip.querySelector("[data-tooltip-rounds]");
    const tooltipLogo = tooltip.querySelector(".ai4sci-chart-tooltip-logo");
    const tooltipLogoImage = tooltipLogo?.querySelector("img");
    const tooltipHint = tooltip.querySelector(".ai4sci-chart-tooltip-hint");

    const hideTooltip = () => {
      tooltip.hidden = true;
      tooltip.removeAttribute("data-visible");
    };

    const positionTooltip = (target, event = null) => {
      const canvasRect = canvas.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const anchorX = event?.clientX ?? (targetRect.left + targetRect.width / 2);
      const anchorY = event?.clientY ?? (targetRect.top + targetRect.height / 2);
      const gap = 14;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      const visibleLeft = canvas.scrollLeft + Math.max(0, -canvasRect.left) + 8;
      const visibleTop = canvas.scrollTop + Math.max(0, -canvasRect.top) + 8;
      const visibleRight = canvas.scrollLeft
        + Math.min(canvas.clientWidth, viewportWidth - canvasRect.left) - 8;
      const visibleBottom = canvas.scrollTop
        + Math.min(canvas.clientHeight, viewportHeight - canvasRect.top) - 8;
      let left = anchorX - canvasRect.left + canvas.scrollLeft + gap;
      let top = anchorY - canvasRect.top + canvas.scrollTop + gap;

      if (left + tooltip.offsetWidth > visibleRight) {
        left = anchorX - canvasRect.left + canvas.scrollLeft - tooltip.offsetWidth - gap;
      }
      if (top + tooltip.offsetHeight > visibleBottom) {
        top = anchorY - canvasRect.top + canvas.scrollTop - tooltip.offsetHeight - gap;
      }

      const maximumLeft = Math.max(visibleLeft, visibleRight - tooltip.offsetWidth);
      const maximumTop = Math.max(visibleTop, visibleBottom - tooltip.offsetHeight);
      tooltip.style.left = `${Math.max(visibleLeft, Math.min(left, maximumLeft))}px`;
      tooltip.style.top = `${Math.max(visibleTop, Math.min(top, maximumTop))}px`;
    };

    const showTooltip = (target, event = null) => {
      tooltipModel.textContent = target.dataset.tooltipModel || "Unknown model";
      tooltipSystem.textContent = target.dataset.tooltipSystem || "—";
      tooltipEffort.textContent = target.dataset.tooltipEffort || "Default";
      tooltipScore.textContent = target.dataset.tooltipScore || "—";
      tooltipRelease.textContent = target.dataset.tooltipRelease || "—";
      tooltipRounds.textContent = target.dataset.tooltipRounds || "—";
      tooltip.style.setProperty("--tooltip-brand", target.dataset.tooltipColor || "#5d7686");
      tooltip.style.setProperty("--tooltip-harness", target.dataset.tooltipHarnessColor || "#64748b");

      if (tooltipLogo && tooltipLogoImage) {
        const logo = target.dataset.tooltipLogo || "";
        tooltipLogo.hidden = !logo;
        if (logo) tooltipLogoImage.src = logo;
      }
      if (tooltipHint) tooltipHint.hidden = target.tagName.toLowerCase() !== "a";

      target.setAttribute("aria-describedby", tooltip.id);
      tooltip.hidden = false;
      tooltip.dataset.visible = "true";
      positionTooltip(target, event);
    };

    canvas.querySelectorAll(".ai4sci-timeline-result-hit").forEach((target) => {
      target.addEventListener("pointerenter", (event) => showTooltip(target, event));
      target.addEventListener("pointermove", (event) => positionTooltip(target, event));
      target.addEventListener("pointerleave", hideTooltip);
      target.addEventListener("focus", () => showTooltip(target));
      target.addEventListener("blur", hideTooltip);
      target.addEventListener("keydown", (event) => {
        if (event.key === "Escape") hideTooltip();
      });
    });

    canvas.addEventListener("scroll", hideTooltip, { passive: true });
  });
}

function ai4sciRenderCompletedOverviewTable(entries) {
  return `
    <div class="ai4sci-preview-table-wrap">
      <table class="ai4sci-preview-table ai4sci-completed-overview-table">
        <colgroup>
          <col class="ai4sci-completed-col-rank" />
          <col class="ai4sci-completed-col-system" />
          <col class="ai4sci-completed-col-overall" />
          <col class="ai4sci-completed-col-level" />
          <col class="ai4sci-completed-col-level" />
          <col class="ai4sci-completed-col-level" />
          <col class="ai4sci-completed-col-level" />
          <col class="ai4sci-completed-col-coverage" />
        </colgroup>
        <thead><tr><th>Rank</th><th>Model + harness</th><th>Overall</th><th>B1</th><th>B2</th><th>B3</th><th>B4</th><th>Coverage</th></tr></thead>
        <tbody>
          ${entries.map((entry, index) => {
            const coverage = ai4sciPreviewCoverage(entry);
            const coverageLabel = coverage.known
              ? `${coverage.valid}/${coverage.expected}`
              : "—";
            const releaseDate = String(entry.model_release_date || "").trim();
            const releaseSource = String(entry.model_release_source || "").trim();
            const releaseLabel = releaseDate
              ? releaseSource
                ? `<a href="${ai4sciEscapeHtml(releaseSource)}" target="_blank" rel="noopener">${ai4sciEscapeHtml(releaseDate)}</a>`
                : ai4sciEscapeHtml(releaseDate)
              : "—";
            return `
            <tr>
              <td><strong class="ai4sci-preview-rank">#${index + 1}</strong></td>
              <td>
                <strong>${ai4sciEscapeHtml(entry.model_name)}</strong>
                <span>${ai4sciEscapeHtml(entry.system_name)}${entry.configuration ? ` · ${ai4sciEscapeHtml(entry.configuration)}` : ""}</span>
                <small class="ai4sci-preview-result-rounds">Adopted rounds ${ai4sciEscapeHtml(ai4sciEntryRoundsLabel(entry))}</small>
                <small class="ai4sci-preview-model-release">${releaseDate ? `Model released ${releaseLabel} <em>&middot; not evaluation date</em>` : "Model release metadata unavailable"}</small>
              </td>
              <td class="ai4sci-preview-score"><strong>${ai4sciEscapeHtml(ai4sciPreviewScore(entry.scores?.overall))}</strong></td>
              ${["b1", "b2", "b3", "b4"].map((level) => `<td>${ai4sciEscapeHtml(ai4sciPreviewScore(entry.scores?.[level]))}</td>`).join("")}
              <td><span class="ai4sci-complete-coverage">${ai4sciEscapeHtml(coverageLabel)}</span></td>
            </tr>
          `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function ai4sciRenderPreviewScoreGuide(payload) {
  const taskCount = ai4sciPreviewTaskCountLabel(payload);
  const hasTaskCount = Number(payload?.task_count) > 0;
  const levelCount = Array.isArray(payload?.prompt_levels) ? payload.prompt_levels.length : 0;
  const roundsLabel = ai4sciPreviewRoundsLabel(payload);
  const cellRange = ai4sciPreviewCellRange(payload);
  const hasCoverage = Number(payload?.task_count) > 0 && cellRange !== "Not supplied" && cellRange !== "—";

  return `
    <aside class="ai4sci-preview-score-guide${hasCoverage ? " is-with-coverage" : ""}" aria-labelledby="preview-score-guide-title">
      <div class="ai4sci-preview-score-guide-title">
        <strong id="preview-score-guide-title">How to read this table</strong>
        <span>Every row is one agent or harness paired with one model and configuration.</span>
      </div>
      <div>
        <strong>Scores</strong>
        <span>0–100; higher is better. Overall is the supplied combined mean across B1–B4 and the adopted rounds listed for that row.</span>
      </div>
      <div>
        <strong>B1 → B4</strong>
        <span>B1 full procedure · B2 method specified · B3 method autonomous · B4 B3 plus distractors.</span>
      </div>
      ${hasCoverage ? `<div>
        <strong>Run coverage</strong>
        <span>Complete means all ${ai4sciEscapeHtml(taskCount)} tasks × ${ai4sciEscapeHtml(levelCount)} levels are present for every adopted round on that row (${ai4sciEscapeHtml(cellRange)} cells across ${ai4sciEscapeHtml(roundsLabel)} rounds).</span>
      </div>` : ""}
    </aside>
  `;
}

function ai4sciRenderPreviewTable(entries, ranked = false) {
  return `
    <div class="ai4sci-preview-table-wrap">
      <table class="ai4sci-preview-table ai4sci-current-results-table">
        <colgroup>
          <col class="ai4sci-result-col-rank" />
          <col class="ai4sci-result-col-system" />
          <col class="ai4sci-result-col-overall" />
          <col class="ai4sci-result-col-level" />
          <col class="ai4sci-result-col-level" />
          <col class="ai4sci-result-col-level" />
          <col class="ai4sci-result-col-level" />
          <col class="ai4sci-result-col-coverage" />
          <col class="ai4sci-result-col-details" />
        </colgroup>
        <thead>
          <tr>
            <th>${ranked ? "Rank" : "Status"}</th>
            <th>Agent / harness + model</th>
            <th>${ranked ? "Overall score" : "Current mean"}</th>
            <th><abbr title="B1 — full method and procedure">B1</abbr></th>
            <th><abbr title="B2 — method specified, implementation open">B2</abbr></th>
            <th><abbr title="B3 — method selected autonomously">B3</abbr></th>
            <th><abbr title="B4 — B3 plus non-essential context">B4</abbr></th>
            <th>Run coverage</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          ${entries.map((entry, index) => {
            const scores = entry.scores || {};
            const status = ai4sciPreviewStatus(entry);
            const coverage = ai4sciPreviewCoverage(entry);
            return `
              <tr data-preview-row="${ai4sciEscapeHtml(entry.result_id)}">
                <td>${ranked
                  ? `<strong class="ai4sci-preview-rank">#${entry.rank || index + 1}</strong>`
                  : `<span class="ai4sci-preview-trust is-${status}">${ai4sciPreviewStatusLabel(status)}</span>`}
                </td>
                <td>
                  <strong>${ai4sciEscapeHtml(entry.system_name)}</strong>
                  <span>${ai4sciEscapeHtml(ai4sciPreviewSystemLabel(entry))}</span>
                </td>
                <td class="ai4sci-preview-score"><strong>${ai4sciEscapeHtml(ai4sciPreviewScore(scores.overall))}</strong></td>
                <td>${ai4sciEscapeHtml(ai4sciPreviewScore(scores.b1))}</td>
                <td>${ai4sciEscapeHtml(ai4sciPreviewScore(scores.b2))}</td>
                <td>${ai4sciEscapeHtml(ai4sciPreviewScore(scores.b3))}</td>
                <td>${ai4sciEscapeHtml(ai4sciPreviewScore(scores.b4))}</td>
                <td>${coverage.known
                  ? `<div class="ai4sci-preview-coverage" aria-label="${coverage.valid} of ${coverage.expected} score cells">
                      <div><span style="width:${Math.max(0, Math.min(100, coverage.percentage))}%"></span></div>
                      <small>${coverage.valid}/${coverage.expected} · ${coverage.percentage.toFixed(1)}%</small>
                    </div>`
                  : '<span class="ai4sci-complete-coverage">—</span>'}
                </td>
                <td><button class="ai4sci-preview-view" type="button" data-preview-result="${ai4sciEscapeHtml(entry.result_id)}">Inspect</button></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function ai4sciRenderPreviewSection(title, description, entries, status) {
  if (!entries.length) return "";
  const countLabel = status === "complete"
    ? "ranked results"
    : status === "in-progress"
      ? "partial results"
      : "pending results";
  return `
    <section class="ai4sci-preview-results-section is-${status}">
      <div class="ai4sci-preview-section-heading">
        <div>
          <span class="ai4sci-preview-eyebrow">${ai4sciEscapeHtml(ai4sciPreviewStatusLabel(status))}</span>
          <h2>${ai4sciEscapeHtml(title)}</h2>
          <p>${ai4sciEscapeHtml(description)}</p>
        </div>
        <div class="ai4sci-preview-section-count">
          <strong>${entries.length}</strong>
          <span>${countLabel}</span>
        </div>
      </div>
      ${ai4sciRenderPreviewTable(entries, status === "complete")}
    </section>
  `;
}

function ai4sciPreviewDefinitionList(items) {
  return `
    <dl class="ai4sci-preview-definition-list">
      ${items.map(([label, value]) => `
        <div><dt>${ai4sciEscapeHtml(label)}</dt><dd>${ai4sciEscapeHtml(value ?? "—")}</dd></div>
      `).join("")}
    </dl>
  `;
}

function ai4sciRenderPreviewDetail(entry) {
  const scores = entry.scores || {};
  const status = ai4sciPreviewStatus(entry);
  const coverage = ai4sciPreviewCoverage(entry);
  const levels = ["b1", "b2", "b3", "b4"];

  return `
    <section class="ai4sci-preview-detail" aria-labelledby="preview-detail-title">
      <header class="ai4sci-preview-detail-header">
        <div>
          <span class="ai4sci-preview-eyebrow">Score detail</span>
          <h2 id="preview-detail-title">${ai4sciEscapeHtml(entry.system_name)} + ${ai4sciEscapeHtml(entry.model_name)}</h2>
          <p>Configuration: ${entry.configuration ? ai4sciEscapeHtml(entry.configuration) : "Default"}</p>
        </div>
        <span class="ai4sci-preview-trust is-${status}">${ai4sciPreviewStatusLabel(status)}</span>
      </header>

      <div class="ai4sci-preview-score-summary is-five">
        ${ai4sciPreviewMetric(status === "complete" ? "Overall" : "Current mean", ai4sciPreviewScore(scores.overall, 4))}
        ${ai4sciPreviewMetric("B1", ai4sciPreviewScore(scores.b1, 4))}
        ${ai4sciPreviewMetric("B2", ai4sciPreviewScore(scores.b2, 4))}
        ${ai4sciPreviewMetric("B3", ai4sciPreviewScore(scores.b3, 4))}
        ${ai4sciPreviewMetric("B4", ai4sciPreviewScore(scores.b4, 4))}
      </div>

      <div class="ai4sci-preview-detail-grid">
        <article class="ai4sci-preview-panel ai4sci-preview-panel-levels">
          <h3>B1–B4 autonomy profile</h3>
          ${status === "pending" ? `<p class="ai4sci-meta-note">No valid score cells are available yet.</p>` : `<div class="ai4sci-preview-bars">
            ${levels.map((level) => {
              const value = Number(scores[level]) || 0;
              return `
                <div class="ai4sci-preview-bar-row">
                  <strong>${level.toUpperCase()}</strong>
                  <div role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}" aria-label="${level.toUpperCase()} score">
                    <span style="width:${Math.max(0, Math.min(100, value))}%"></span>
                  </div>
                  <span>${ai4sciEscapeHtml(ai4sciPreviewScore(value, 2))}</span>
                </div>
              `;
            }).join("")}
          </div>`}
        </article>

        ${coverage.known ? `<article class="ai4sci-preview-panel ai4sci-preview-panel-coverage">
          <h3>Evaluation coverage</h3>
          <div class="ai4sci-preview-detail-progress">
            <div><span style="width:${Math.max(0, Math.min(100, coverage.percentage))}%"></span></div>
            <strong>${coverage.valid} / ${coverage.expected}</strong>
            <span>${coverage.percentage.toFixed(1)}% of expected score cells</span>
          </div>
        </article>` : ""}

        <article class="ai4sci-preview-panel">
          <h3>What this snapshot includes</h3>
          ${ai4sciPreviewDefinitionList([
            ["Agent / harness", entry.system_name],
            ["Model", entry.model_name],
            ["Configuration", entry.configuration || "Default"],
            ["Adopted rounds", ai4sciEntryRoundsLabel(entry)],
            ["Valid score cells", coverage.known ? coverage.valid : "—"],
            ["Expected score cells", coverage.known ? coverage.expected : "—"],
            ["Result status", ai4sciPreviewStatusLabel(status)],
          ])}
        </article>

        <article class="ai4sci-preview-panel ai4sci-preview-panel-needed">
          <h3>Still needed for publication</h3>
          <ul>
            <li>Task- and domain-level scores</li>
            <li>Benchmark, scorer, and model versions</li>
            <li>Evaluation date and run status breakdown</li>
            <li>Runtime, token, cost, log, and trace metadata</li>
          </ul>
        </article>
      </div>
    </section>
  `;
}

function ai4sciInitLeaderboardDataPreview(root, payload, publicStats = null) {
  const complete = ai4sciCompletedEntries(payload);
  if (!payload?.preview || !complete.length) {
    root.innerHTML = `<div class="ai4sci-empty-state">Preview data is unavailable.</div>`;
    return;
  }

  const taskCount = ai4sciPreviewTaskCountLabel(payload);
  const cellRange = ai4sciPreviewCellRange(payload);
  const hasTaskCount = Number(payload?.task_count) > 0;
  const hasCellRange = cellRange !== "Not supplied" && cellRange !== "—";
  const standardRounds = Number(payload?.rounds) || 0;
  const roundExceptions = complete.filter((entry) => {
    const roundCount = Array.isArray(entry?.rounds_used) ? entry.rounds_used.length : 0;
    return standardRounds > 0 && roundCount > 0 && roundCount !== standardRounds;
  });
  const standardRoundEntries = complete.length - roundExceptions.length;
  const roundsDetail = [
    standardRoundEntries ? `${standardRoundEntries} results` : "",
    ...roundExceptions.map((entry) => {
      const roundCount = entry.rounds_used.length;
      return `${entry.model_name}: ${roundCount} ${roundCount === 1 ? "round" : "rounds"}`;
    }),
  ].filter(Boolean).join(" · ");

  root.innerHTML = `
    ${ai4sciRenderStaticScoreChart(complete)}
    <div class="ai4sci-preview-summary">
      ${ai4sciPreviewMetric("Ranked results", complete.length, "", "Agent and model configurations")}
      ${hasTaskCount ? ai4sciPreviewMetric("Evaluation tasks", taskCount, "", "Scored across B1–B4") : ""}
      ${ai4sciPreviewMetric("Standard rounds", standardRounds || ai4sciPreviewRoundsLabel(payload), "", roundsDetail)}
      ${hasCellRange ? ai4sciPreviewMetric("Cells per evaluation", cellRange) : ""}
    </div>
    ${ai4sciRenderPreviewScoreGuide(payload)}
    <section class="ai4sci-preview-results-section is-complete">
      <div class="ai4sci-preview-section-heading">
        <div><span class="ai4sci-preview-eyebrow">Overview</span><h2>Aggregate evaluation scores</h2><p>Ranked by the supplied overall mean. B1–B4 values use the same scale as the chart.</p></div>
        <div class="ai4sci-preview-section-count"><strong>${complete.length}</strong><span>ranked aggregate rows</span></div>
      </div>
      ${ai4sciRenderCompletedOverviewTable(complete)}
    </section>
  `;
  ai4sciBindChartTooltips(root);
}

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  root.dataset.ai4sciLeaderboard = "ready";

  const preview = document.getElementById("homepage-leaderboard-preview");
  const benchmarkFacts = document.getElementById("homepage-benchmark-facts");
  if (preview) {
    Promise.all([
      ai4sciFetchJson(preview),
      preview.dataset.publicStatsPath
        ? ai4sciFetchJsonPath(preview.dataset.publicStatsPath)
        : Promise.resolve(null),
    ])
      .then(([data, publicStats]) => {
        if (benchmarkFacts) {
          benchmarkFacts.innerHTML = ai4sciRenderHomepageBenchmarkFacts(data, publicStats);
        }
        if (data?.preview && Array.isArray(data.entries)) {
          ai4sciUpdateHomepageLeaderboardMeta(data);
          preview.innerHTML = ai4sciRenderHomepageCurrentSnapshot(data, publicStats);
          ai4sciBindChartTooltips(preview);
          return;
        }
        if (!Array.isArray(data) || !data.length) {
          preview.innerHTML = ai4sciRenderPendingSnapshot();
          return;
        }
        preview.innerHTML = ai4sciIsReviewSnapshot(data)
          ? ai4sciRenderReviewSnapshot(data[0])
          : `
              ${ai4sciRenderLeaderboardTable(data.slice(0, 5))}
              <a class="ai4sci-inline-link" href="leaderboard/">View full leaderboard</a>
            `;
        ai4sciAnimateLeaderboard(preview);
      })
      .catch((error) => {
        console.error(error);
        preview.innerHTML = `<div class="ai4sci-empty-state">Unable to load leaderboard preview.</div>`;
        if (benchmarkFacts) {
          benchmarkFacts.innerHTML = `<p class="ai4sci-benchmark-scope-note">Benchmark scope is available in the task catalog and methodology documentation.</p>`;
        }
      });
  }

  const app = document.getElementById("leaderboard-overview-app");
  if (app) {
    ai4sciFetchJson(app)
      .then((rows) => {
        if (!Array.isArray(rows) || !rows.length) {
          app.innerHTML = ai4sciRenderPendingSnapshot();
          return;
        }

        app.innerHTML = ai4sciRenderLeaderboardTable(rows);
        ai4sciAnimateLeaderboard(app);
      })
      .catch((error) => {
        console.error(error);
        app.innerHTML = `<div class="ai4sci-empty-state">Unable to load leaderboard data.</div>`;
      });
  }

  const taskApp = document.getElementById("leaderboard-task-app");
  if (taskApp) {
    ai4sciFetchJson(taskApp)
      .then((rows) => {
        taskApp.innerHTML = ai4sciRenderTaskTable(rows);
      })
      .catch((error) => {
        console.error(error);
        taskApp.innerHTML = `<div class="ai4sci-empty-state">Unable to load task leaderboard data.</div>`;
      });
  }

  const levelApp = document.getElementById("leaderboard-level-app");
  if (levelApp) {
    ai4sciFetchJson(levelApp)
      .then((rows) => {
        levelApp.innerHTML = ai4sciRenderLevelCards(rows);
      })
      .catch((error) => {
        console.error(error);
        levelApp.innerHTML = `<div class="ai4sci-empty-state">Unable to load prompt-level leaderboard data.</div>`;
      });
  }

  const dataPreview = document.getElementById("leaderboard-data-preview-app");
  if (dataPreview) {
    Promise.all([
      ai4sciFetchJson(dataPreview),
      dataPreview.dataset.publicStatsPath
        ? ai4sciFetchJsonPath(dataPreview.dataset.publicStatsPath)
        : Promise.resolve(null),
    ])
      .then(([payload, publicStats]) => ai4sciInitLeaderboardDataPreview(dataPreview, payload, publicStats))
      .catch((error) => {
        console.error(error);
        dataPreview.innerHTML = `<div class="ai4sci-empty-state">Unable to load leaderboard preview data.</div>`;
      });
  }
});
