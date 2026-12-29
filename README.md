# KarawangDev Journal

Static overlay journal website for **`journal.karawangdev.com`**, pairing community preprints and reproducible artifacts with official DOIs minted on [Zenodo](https://zenodo.org).

> **Note:** This is an open-access preprint overlay archive, not a peer-reviewed or SINTA-accredited journal.

## How It Works (Single Source of Truth)

1. **Zenodo (`karawangdev` community) is the automatic publishing source.** Upload a PDF preprint to Zenodo, accept it into the `karawangdev` community, and it appears automatically on `journal.karawangdev.com` with its minted DOI and citation tools.
2. **`data/papers.json` is optional enrichment + offline fallback.** Entries matching a Zenodo DOI merge automatically to add highlight bullets, mirrored PDF links, source repo URLs, or benchmark JSON links without duplicating records.
3. **No duplicate cards:** The newest paper displays in **Latest Preprint**. Additional papers appear below in **More Preprints** with search and topic filters.

## Structure

- `index.html`: Semantic editorial layout with KarawangTheme (`Pakisjaya` light / `Sanggabuana` dark), automatic Zenodo display, and citation dialog.
- `assets/styles.css`: Official KarawangTheme palette (WCAG AA contrast verified).
- `assets/app.js`: Automatic Zenodo community loader, DOI-based optional enrichment merge, deduplication, search/filter, and BibTeX/plain-text citation modal.
- `data/config.json`: Zenodo community slug (`karawangdev`).
- `data/papers.json`: Optional enrichment metadata & offline fallback.
- `papers/`: Mirrored PDF preprints and reproducible benchmark JSON files.
- `templates/`: Standardized Typst paper template (`karawangdev-paper.typ`), example source, compiled preview PDF, and `zenodo.template.json`.

## Deploy to Cloudflare Pages (`journal.karawangdev.com`)

```sh
CLOUDFLARE_ACCOUNT_ID=a585089e10cc46d6095f8aaec2cdfb45 \
  wrangler pages deploy . --project-name=karawangdev-journal --branch=main
```

## License

MIT
