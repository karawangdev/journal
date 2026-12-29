(() => {
  const state = {
    config: { zenodoCommunity: "", zenodoApiBase: "https://zenodo.org/api/records" },
    papers: [],
    activeCitePaper: null,
    activeCiteTab: "bibtex",
    lastFocused: null,
  };

  const el = (id) => document.getElementById(id);

  function escapeHtml(s) {
    return String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // Theme toggle (persisted, respects system preference on first visit)
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const btn = el("theme-toggle");
    if (btn) {
      const isDark = theme === "dark";
      btn.textContent = isDark ? "Pakisjaya (Light)" : "Sanggabuana (Dark)";
      btn.setAttribute("aria-pressed", String(isDark));
    }
    try {
      localStorage.setItem("kwj-theme", theme);
    } catch (_) {}
  }

  function initTheme() {
    let saved = "";
    try {
      saved = localStorage.getItem("kwj-theme") || "";
    } catch (_) {}
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light");
    el("theme-toggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      applyTheme(cur === "dark" ? "light" : "dark");
    });
  }

  function doiLabel(paper) {
    if (paper.doi) return `DOI: ${paper.doi}`;
    return `DOI: ${paper.doiStatus || "Pending Zenodo upload"}`;
  }

  function buildBibtex(paper) {
    const key = (paper.authors?.[0] || "author").split(" ").pop().toLowerCase().replace(/[^a-z0-9]/g, "") + (paper.year || "2026") + (paper.id || "paper").replace(/[^a-z0-9]/g, "");
    const lines = [
      `@misc{${key},`,
      `  title        = {${paper.title}},`,
      `  author       = {${(paper.authors || ["Unknown"]).join(" and ")}},`,
      `  year         = {${paper.year || "2026"}},`,
      `  howpublished = {KarawangDev Journal},`,
    ];
    if (paper.doi) lines.push(`  doi          = {${paper.doi}},`);
    if (paper.repoUrl) lines.push(`  url          = {${paper.repoUrl}},`);
    lines.push(`  note         = {${paper.type || "Preprint"}, ${paper.license || "MIT"} license}`);
    lines.push(`}`);
    return lines.join("\n");
  }

  function buildPlainCite(paper) {
    const authors = (paper.authors || ["Unknown"]).join(", ");
    const doiPart = paper.doi ? ` https://doi.org/${paper.doi}` : paper.repoUrl ? ` ${paper.repoUrl}` : "";
    return `${authors} (${paper.year || "2026"}). ${paper.title}. KarawangDev Journal.${doiPart}`;
  }

  function openCiteDialog(paper, triggerEl) {
    state.activeCitePaper = paper;
    state.activeCiteTab = "bibtex";
    state.lastFocused = triggerEl || document.activeElement;
    updateCiteView();
    const dlg = el("cite-dialog");
    el("cite-feedback").textContent = "";
    dlg.showModal();
    el("cite-copy").focus();
  }

  function updateCiteView() {
    if (!state.activeCitePaper) return;
    const isBib = state.activeCiteTab === "bibtex";
    el("tab-bibtex").classList.toggle("active", isBib);
    el("tab-bibtex").setAttribute("aria-selected", String(isBib));
    el("tab-plain").classList.toggle("active", !isBib);
    el("tab-plain").setAttribute("aria-selected", String(!isBib));
    el("cite-output").textContent = isBib ? buildBibtex(state.activeCitePaper) : buildPlainCite(state.activeCitePaper);
  }

  function renderFeatured(paper) {
    const slot = el("featured-slot");
    if (!paper) {
      slot.innerHTML = `<div class="state-box">No lead preprint is listed yet. Add an entry in <code>data/papers.json</code> or sync a Zenodo community below.</div>`;
      return;
    }
    const highlights = (paper.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    const pdfBtn = paper.pdfUrl
      ? `<a class="btn-primary" href="${escapeHtml(paper.pdfUrl)}" target="_blank" rel="noopener noreferrer">Open PDF</a>`
      : "";
    const repoBtn = paper.repoUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.repoUrl)}" target="_blank" rel="noopener noreferrer">View source repo</a>`
      : "";
    const dataBtn = paper.resultsUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.resultsUrl)}" target="_blank" rel="noopener noreferrer">Raw results JSON</a>`
      : "";

    slot.innerHTML = `
      <article class="lead-paper">
        <div class="paper-meta">
          <span class="meta-tag">${escapeHtml(paper.type || "Preprint")}</span>
          <span>${escapeHtml(paper.topic || "General")}</span>
          <span>${escapeHtml(paper.date || String(paper.year || ""))}</span>
          ${paper.releaseTag ? `<span>Release ${escapeHtml(paper.releaseTag)}</span>` : ""}
        </div>
        <h3>${escapeHtml(paper.title)}</h3>
        <p class="paper-authors">${escapeHtml((paper.authors || []).join(", "))}</p>
        <p class="paper-abstract">${escapeHtml(paper.abstract)}</p>
        ${highlights ? `<ul class="highlight-list">${highlights}</ul>` : ""}
        <div class="paper-actions">
          ${pdfBtn}
          <button type="button" class="btn-outline" data-cite-id="${escapeHtml(paper.id)}">Cite</button>
          ${repoBtn}
          ${dataBtn}
        </div>
        <p class="doi-text">${escapeHtml(doiLabel(paper))}</p>
      </article>
    `;
  }

  function populateTopics() {
    const sel = el("topic-filter");
    const current = sel.value;
    const topics = Array.from(new Set(state.papers.map((p) => p.topic).filter(Boolean))).sort();
    sel.innerHTML = `<option value="">All topics</option>` + topics.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
    if (topics.includes(current)) sel.value = current;
  }

  function renderList() {
    const q = el("search-input").value.trim().toLowerCase();
    const topic = el("topic-filter").value;
    const list = el("papers-list");
    const status = el("papers-status");

    const filtered = state.papers.filter((p) => {
      if (topic && p.topic !== topic) return false;
      if (!q) return true;
      const hay = [p.title, ...(p.authors || []), p.topic, ...(p.keywords || []), p.doi].join(" ").toLowerCase();
      return hay.includes(q);
    });

    el("catalog-count").textContent = `${filtered.length} of ${state.papers.length} record${state.papers.length === 1 ? "" : "s"}`;

    if (state.papers.length === 0) {
      status.hidden = false;
      status.classList.remove("is-error");
      status.textContent = "No papers are indexed yet. Connect a Zenodo community or add an entry to data/papers.json.";
      list.innerHTML = "";
      return;
    }

    if (filtered.length === 0) {
      status.hidden = false;
      status.classList.remove("is-error");
      status.innerHTML = `No matching papers for your current filter. <button type="button" id="reset-filter" class="btn-outline">Reset filters</button>`;
      el("reset-filter").addEventListener("click", () => {
        el("search-input").value = "";
        el("topic-filter").value = "";
        renderList();
        el("search-input").focus();
      });
      list.innerHTML = "";
      return;
    }

    status.hidden = true;
    list.innerHTML = filtered
      .map((p) => {
        const pdfLink = p.pdfUrl
          ? `<a class="btn-outline" href="${escapeHtml(p.pdfUrl)}" target="_blank" rel="noopener noreferrer">PDF</a>`
          : "";
        return `
          <article class="paper-row">
            <div>
              <div class="paper-meta">
                <span class="meta-tag">${escapeHtml(p.type || "Preprint")}</span>
                <span>${escapeHtml(p.topic || "General")}</span>
                <span>${escapeHtml(p.date || String(p.year || ""))}</span>
              </div>
              <h3>${escapeHtml(p.title)}</h3>
              <p><strong>${escapeHtml((p.authors || []).join(", "))}</strong></p>
              <p>${escapeHtml(doiLabel(p))}</p>
            </div>
            <div class="row-actions">
              ${pdfLink}
              <button type="button" class="btn-outline" data-cite-id="${escapeHtml(p.id)}">Cite</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function mapZenodoRecord(rec) {
    const md = rec.metadata || {};
    const pdfFile = (rec.files || []).find((f) => String(f.key || "").toLowerCase().endsWith(".pdf"));
    const stripTags = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    return {
      id: `zenodo-${rec.id}`,
      year: md.publication_date ? Number(String(md.publication_date).slice(0, 4)) : new Date().getFullYear(),
      date: md.publication_date || "",
      type: md.resource_type?.title || "Preprint",
      topic: md.keywords?.[0] || "Zenodo",
      title: md.title || "Untitled record",
      authors: (md.creators || []).map((c) => c.name).filter(Boolean),
      abstract: stripTags(md.description),
      doi: rec.doi || md.doi || "",
      doiStatus: "",
      pdfUrl: pdfFile?.links?.self || rec.links?.latest_html || "",
      repoUrl: rec.links?.self_html || rec.links?.html || "",
      license: md.license?.id || "",
      keywords: md.keywords || [],
      highlights: [],
    };
  }

  async function fetchZenodoCommunity(slug) {
    const zStatus = el("zenodo-status");
    const clean = slug.trim();
    if (!clean) {
      zStatus.classList.add("is-error");
      zStatus.textContent = "Enter a Zenodo community slug first (for example: karawangdev).";
      return;
    }
    zStatus.classList.remove("is-error");
    zStatus.textContent = `Fetching records from Zenodo community "${clean}"...`;
    try {
      const url = `${state.config.zenodoApiBase}?communities=${encodeURIComponent(clean)}&sort=mostrecent&size=25`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`Zenodo returned HTTP ${res.status}`);
      const json = await res.json();
      const hits = json?.hits?.hits || [];
      if (hits.length === 0) {
        zStatus.classList.remove("is-error");
        zStatus.textContent = `Connected to Zenodo, but community "${clean}" has no published records yet. Showing local curated index.`;
        return;
      }
      const remote = hits.map(mapZenodoRecord);
      const seenDois = new Set(remote.map((r) => r.doi).filter(Boolean));
      const locals = state.papers.filter((p) => !p.id.startsWith("zenodo-") && (!p.doi || !seenDois.has(p.doi)));
      state.papers = [...remote, ...locals];
      populateTopics();
      renderFeatured(state.papers[0]);
      renderList();
      zStatus.classList.remove("is-error");
      zStatus.textContent = `Synced ${remote.length} record${remote.length === 1 ? "" : "s"} from Zenodo community "${clean}".`;
    } catch (err) {
      zStatus.classList.add("is-error");
      zStatus.textContent = `Could not reach Zenodo (${err.message}). Keeping the local curated index visible.`;
    }
  }

  function wireEvents() {
    document.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-cite-id]");
      if (!btn) return;
      const paper = state.papers.find((p) => p.id === btn.getAttribute("data-cite-id"));
      if (paper) openCiteDialog(paper, btn);
    });

    el("search-input").addEventListener("input", renderList);
    el("topic-filter").addEventListener("change", renderList);

    el("zenodo-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      fetchZenodoCommunity(el("zenodo-slug").value);
    });

    const dlg = el("cite-dialog");
    el("cite-close").addEventListener("click", () => dlg.close());
    dlg.addEventListener("close", () => {
      if (state.lastFocused && typeof state.lastFocused.focus === "function") {
        state.lastFocused.focus();
      }
    });
    el("tab-bibtex").addEventListener("click", () => {
      state.activeCiteTab = "bibtex";
      updateCiteView();
    });
    el("tab-plain").addEventListener("click", () => {
      state.activeCiteTab = "plain";
      updateCiteView();
    });
    el("cite-copy").addEventListener("click", async () => {
      const text = el("cite-output").textContent;
      try {
        await navigator.clipboard.writeText(text);
        el("cite-feedback").textContent = "Citation copied to clipboard.";
      } catch (_) {
        el("cite-feedback").textContent = "Select the text above and copy manually.";
      }
    });
  }

  async function boot() {
    initTheme();
    wireEvents();
    const status = el("papers-status");
    status.hidden = false;
    status.textContent = "Loading local paper index...";
    try {
      const [cfgRes, papersRes] = await Promise.all([
        fetch("data/config.json"),
        fetch("data/papers.json"),
      ]);
      if (cfgRes.ok) state.config = { ...state.config, ...(await cfgRes.json()) };
      if (!papersRes.ok) throw new Error(`HTTP ${papersRes.status}`);
      state.papers = await papersRes.json();
      populateTopics();
      renderFeatured(state.papers[0]);
      renderList();
      if (state.config.zenodoCommunity) {
        el("zenodo-slug").value = state.config.zenodoCommunity;
        fetchZenodoCommunity(state.config.zenodoCommunity);
      }
    } catch (err) {
      status.hidden = false;
      status.classList.add("is-error");
      status.textContent = `Failed to load paper index (${err.message}). Refresh the page or verify data/papers.json.`;
      el("catalog-count").textContent = "Index unavailable";
      renderFeatured(null);
    }
  }

  boot();
})();
