# KarawangDev Journal

Static overlay journal website for **`journal.karawangdev.com`**, pairing community preprints and reproducible artifacts with official DOIs minted on [Zenodo](https://zenodo.org).

> **Note:** This is an open-access preprint overlay archive, not a peer-reviewed or SINTA-accredited journal.

## Structure

- `index.html`: Semantic editorial layout with light/dark reading toggle, search/topic filters, Zenodo sync form, and citation dialog.
- `assets/styles.css`: Warm archival-paper light palette (`#FAF7F2` / `#7A1F2B`) and dark reading-room palette (`#151311` / `#E28A95`), WCAG AA verified.
- `assets/app.js`: Local index loader, Zenodo public API sync, search/filter, and BibTeX/plain-text citation modal.
- `data/config.json`: Set `zenodoCommunity` to your Zenodo community slug once created.
- `data/papers.json`: Curated paper index (currently contains `SEMU v0.3.1`).
- `papers/`: Mirrored PDF preprints and reproducible benchmark JSON files.

## Deploy to Cloudflare Pages (`journal.karawangdev.com`)

1. Push this repo to `karawangdev/journal`.
2. In Cloudflare Pages, connect `karawangdev/journal` with:
   - **Build command:** *(empty)*
   - **Output directory:** `.`
3. Add custom domain **`journal.karawangdev.com`**.

## Connect Zenodo

1. Create a Zenodo Community (for example, slug `karawangdev`).
2. Upload your PDF preprint and assign it to that community to mint a permanent DOI.
3. Update `data/config.json` with `"zenodoCommunity": "karawangdev"` and paste the minted DOI into `data/papers.json`.

## License

MIT
