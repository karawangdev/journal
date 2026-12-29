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

  function formatAuthorName(name) {
    const clean = String(name || "").trim();
    if (!clean.includes(",")) return clean;
    const parts = clean.split(",").map((p) => p.trim()).filter(Boolean);
    return parts.length === 2 ? `${parts[1]} ${parts[0]}` : clean;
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

  function doiHtml(paper) {
    if (paper.doi) {
      const href = `https://doi.org/${encodeURIComponent(paper.doi).replaceAll("%2F", "/")}`;
      return `DOI: <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(paper.doi)}</a>`;
    }
    return `DOI: ${escapeHtml(paper.doiStatus || "Pending Zenodo upload")}`;
  }

  function buildBibtex(paper) {
    const key =
      (paper.authors?.[0] || "author").split(" ").pop().toLowerCase().replace(/[^a-z0-9]/g, "") +
      (paper.year || "2026") +
      (paper.id || "paper").replace(/[^a-z0-9]/g, "");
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
      slot.innerHTML = `<div class="state-box">No published preprints yet. Upload a PDF to the karawangdev Zenodo community and it will appear here automatically.</div>`;
      return;
    }
    const highlights = (paper.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    const pdfBtn = paper.pdfUrl
      ? `<a class="btn-primary" href="${escapeHtml(paper.pdfUrl)}" target="_blank" rel="noopener noreferrer">Open PDF</a>`
      : "";
    const pageBtn = paper.pageUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.pageUrl)}">Paper page</a>`
      : "";
    const playBtn = paper.playgroundUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.playgroundUrl)}">Try WASM lab</a>`
      : "";
    const zenodoBtn = paper.zenodoUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.zenodoUrl)}" target="_blank" rel="noopener noreferrer">Zenodo record</a>`
      : "";
    const repoBtn = paper.repoUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.repoUrl)}" target="_blank" rel="noopener noreferrer">Source repo</a>`
      : "";
    const dataBtn = paper.resultsUrl
      ? `<a class="btn-outline" href="${escapeHtml(paper.resultsUrl)}" target="_blank" rel="noopener noreferrer">Raw results JSON</a>`
      : "";

    const titleHtml = paper.pageUrl
      ? `<a class="paper-title-link" href="${escapeHtml(paper.pageUrl)}">${escapeHtml(paper.title)}</a>`
      : escapeHtml(paper.title);

    slot.innerHTML = `
      <article class="lead-paper">
        <div class="paper-meta">
          <span class="meta-tag">${escapeHtml(paper.type || "Preprint")}</span>
          <span>${escapeHtml(paper.topic || "General")}</span>
          <span>${escapeHtml(paper.date || String(paper.year || ""))}</span>
          ${paper.releaseTag ? `<span>Release ${escapeHtml(paper.releaseTag)}</span>` : ""}
        </div>
        <h3>${titleHtml}</h3>
        <p class="paper-authors">${escapeHtml((paper.authors || []).join(", "))}</p>
        <p class="paper-abstract">${escapeHtml(paper.abstract)}</p>
        ${highlights ? `<ul class="highlight-list">${highlights}</ul>` : ""}
        <div class="paper-actions">
          ${pdfBtn}
          ${pageBtn}
          ${playBtn}
          <button type="button" class="btn-outline" data-cite-id="${escapeHtml(paper.id)}">Cite</button>
          ${zenodoBtn}
          ${repoBtn}
          ${dataBtn}
        </div>
        <p class="doi-text">${doiHtml(paper)}</p>
      </article>
    `;
  }

  function populateTopics(pool) {
    const sel = el("topic-filter");
    const current = sel.value;
    const topics = Array.from(new Set(pool.map((p) => p.topic).filter(Boolean))).sort();
    sel.innerHTML =
      `<option value="">All topics</option>` +
      topics.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");
    if (topics.includes(current)) sel.value = current;
  }

  function renderList() {
    const section = el("papers");
    const archive = state.papers.slice(1);
    if (archive.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    populateTopics(archive);

    const q = el("search-input").value.trim().toLowerCase();
    const topic = el("topic-filter").value;
    const list = el("papers-list");
    const status = el("papers-status");

    const filtered = archive.filter((p) => {
      if (topic && p.topic !== topic) return false;
      if (!q) return true;
      const hay = [p.title, ...(p.authors || []), p.topic, ...(p.keywords || []), p.doi].join(" ").toLowerCase();
      return hay.includes(q);
    });

    el("catalog-count").textContent = `${filtered.length} of ${archive.length} additional record${archive.length === 1 ? "" : "s"}`;

    if (filtered.length === 0) {
      status.hidden = false;
      status.classList.remove("is-error");
      status.innerHTML = `No matching preprints for your filter. <button type="button" id="reset-filter" class="btn-outline">Reset filters</button>`;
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
              <p>${doiHtml(p)}</p>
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
    const recordUrl = rec.links?.self_html || rec.links?.html || (rec.id ? `https://zenodo.org/records/${rec.id}` : "");
    return {
      id: `zenodo-${rec.id}`,
      year: md.publication_date ? Number(String(md.publication_date).slice(0, 4)) : new Date().getFullYear(),
      date: md.publication_date || "",
      type: md.resource_type?.title || "Preprint",
      topic: md.keywords?.[0] || "Preprint",
      title: md.title || "Untitled record",
      authors: (md.creators || []).map((c) => formatAuthorName(c.name)).filter(Boolean),
      abstract: stripTags(md.description),
      doi: rec.doi || md.doi || "",
      conceptDoi: rec.conceptdoi || "",
      zenodoUrl: recordUrl,
      doiStatus: "",
      pdfUrl: pdfFile?.links?.self || recordUrl,
      repoUrl: "",
      license: md.license?.id || "",
      keywords: md.keywords || [],
      highlights: [],
    };
  }

  function mergePaperLists(remote, locals) {
    const extrasByDoi = new Map();
    for (const local of locals) {
      if (local.doi) extrasByDoi.set(local.doi.toLowerCase(), local);
    }
    const merged = remote.map((r) => {
      const extra = r.doi ? extrasByDoi.get(r.doi.toLowerCase()) : null;
      if (!extra) return r;
      extrasByDoi.delete(r.doi.toLowerCase());
      return {
        ...r,
        id: extra.id || r.id,
        topic: extra.topic || r.topic,
        authors: extra.authors?.length ? extra.authors : r.authors,
        abstract: extra.abstract || r.abstract,
        pdfUrl: extra.pdfUrl || r.pdfUrl,
        pageUrl: extra.pageUrl || r.pageUrl || "",
        playgroundUrl: extra.playgroundUrl || r.playgroundUrl || "",
        resultsUrl: extra.resultsUrl || "",
        repoUrl: extra.repoUrl || r.repoUrl,
        releaseTag: extra.releaseTag || "",
        license: extra.license || r.license,
        keywords: extra.keywords?.length ? extra.keywords : r.keywords,
        highlights: extra.highlights?.length ? extra.highlights : r.highlights,
        zenodoUrl: r.zenodoUrl || extra.zenodoUrl || "",
        conceptDoi: r.conceptDoi || extra.conceptDoi || "",
      };
    });
    // Include any local-only entries not yet published on Zenodo
    const pendingLocals = locals.filter((l) => !l.doi || extrasByDoi.has(l.doi.toLowerCase()));
    return [...merged, ...pendingLocals].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  }

  async function syncFromZenodo(localPapers) {
    const status = el("sync-status");
    const slug = (state.config.zenodoCommunity || "").trim();
    if (!slug) {
      status.textContent = `${localPapers.length} local record${localPapers.length === 1 ? "" : "s"}`;
      return;
    }
    try {
      const url = `${state.config.zenodoApiBase}?communities=${encodeURIComponent(slug)}&sort=mostrecent&size=25`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const hits = json?.hits?.hits || [];
      if (hits.length === 0) {
        status.textContent = `Zenodo (${slug}): 0 published records`;
        return;
      }
      const remote = hits.map(mapZenodoRecord);
      state.papers = mergePaperLists(remote, localPapers);
      renderFeatured(state.papers[0]);
      renderList();
      status.innerHTML = `Auto-synced from <a href="https://zenodo.org/communities/${encodeURIComponent(slug)}/" target="_blank" rel="noopener noreferrer">Zenodo (${escapeHtml(slug)})</a> &middot; ${remote.length} published`;
    } catch (_) {
      status.textContent = `Showing local mirror (Zenodo unavailable)`;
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
    let localPapers = [];
    try {
      const [cfgRes, papersRes] = await Promise.all([
        fetch("data/config.json"),
        fetch("data/papers.json"),
      ]);
      if (cfgRes.ok) state.config = { ...state.config, ...(await cfgRes.json()) };
      if (papersRes.ok) localPapers = await papersRes.json();
    } catch (_) {
      localPapers = [];
    }

    state.papers = localPapers;
    renderFeatured(state.papers[0]);
    renderList();
    await syncFromZenodo(localPapers);
  }

  boot();
})();
