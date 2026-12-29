# KarawangDev Journal: Author Guidelines

These guidelines define the writing, formatting, citation, and reproducibility standard for preprints published through **KarawangDev Journal** (`https://journal.karawangdev.com`).

> **Scope notice:** KarawangDev Journal is an open-access **preprint overlay archive** backed by Zenodo DOIs. It is not a peer-reviewed journal and not SINTA-accredited.

## 1. Document Layout & Typography

Use the official Typst template in [`templates/karawangdev-paper.typ`](templates/karawangdev-paper.typ):

| Element | Standard |
| :--- | :--- |
| Paper size | `A4` (default; `us-letter` allowed when targeting ACM/IEEE workshops) |
| Margins | `0.9in` on all four sides |
| Typeface | `New Computer Modern` (body), system monospace for code/identifiers |
| Body font size | `10pt`, justified (`leading: 0.65em`, `spacing: 0.85em`) |
| Headings | Numbered (`1.`, `1.1.`, ...) |
| Branding | Official KarawangDev logo header and footer with `halo@karawangdev.com` |

Compile locally with Typst:

```sh
typst compile --root . your-paper.typ your-paper.pdf
```

## 2. Required Sections

Every submitted preprint must include:

1. **Title & Author Block:** Specific, non-clickbait title; real author name(s); affiliation; optional author email and website; date; version tag; public repository URL; DOI; and license.
2. **Abstract (`120 to 220` words):** Problem, method, key real measurements, and at least one honest limitation.
3. **Keywords (`3 to 6` terms):** Placed directly below the abstract separated by commas.
4. **Notice / Disclaimer:** Required for experimental prototypes, cryptography labs, or un-audited software.
5. **Introduction:** Concrete problem statement, gap in existing work, and measurable contributions.
6. **Related Work:** Honest comparison against real prior papers, standards, or tools.
7. **System Design / Method:** Parameters, assumptions, versions, and architecture clear enough to reimplement.
8. **Evaluation & Results:** Real measurements produced by committed scripts in the repository. No invented or estimated metrics.
9. **Threat Model & Honest Limitations:** Explicit assumptions, failure modes, and any bugs discovered during testing (with fixes).
10. **Reproducibility:** Minimal commands to rebuild the artifact and regenerate every table/figure from a clean checkout.
11. **References:** Numbered IEEE-style bibliography ordered by first appearance.

## 3. Citations & References (IEEE Numeric Style)

- **In-text citations:** Use square brackets in order of first appearance: `[1]`, `[1, 2]`, or `[1-3]`.
- **Journal / conference paper:**
  `[1] First I. Last and Second I. Last. Title of Paper (italic). Venue Name, Year. DOI or URL if available.`
- **Preprint (arXiv / ePrint / Zenodo):**
  `[2] First I. Last. Title of Preprint (italic). arXiv/ePrint/Zenodo ID, Year.`
- **Software / repository:**
  `[3] Project Name. Repository URL. Accessed YYYY-MM-DD.`
- **Accuracy rule:** Never guess author initials, page numbers, DOIs, or venues. Omit fields you have not verified.

Use the `#kd_bib((...))` helper in `karawangdev-paper.typ` for aligned hanging-indent output.

## 4. Tables & Figures

- **Tables:** Place numbered captions **above** the table (`Table 1: ...`) via `#kd_table(..., caption: [...])`. Keep tables unsplit across pages.
- **Figures:** Place numbered captions **below** the figure (`Figure 1: ...`). Export vector graphics (SVG/PDF) or high-DPI PNG (`>= 300 DPI`).
- **Cross-referencing:** Mention every table and figure in body text (for example, "As shown in Table 1...").
- **Color & legibility:** Maintain strong contrast so charts and tables remain readable when printed in grayscale.

## 5. Honesty, Licensing & Ethics

- **No fabricated claims:** Zero invented statistics, fake benchmarks, fake reviewers, or unverified security/compliance claims.
- **Open artifacts:** Source code and evaluation scripts must live in a public repository with an open license (`MIT`, `Apache-2.0`, `BSD-3-Clause`, or `CC-BY-4.0`).
- **Safety disclosures:** Experimental cryptography or security tools must clearly warn readers not to use them in production.
- **Corrections:** Never overwrite history silently. Publish a revised version (`v0.3.2`, etc.) on Zenodo so the prior DOI remains archived and inspectable.

## 6. Submission Checklist

1. Build your PDF using `templates/karawangdev-paper.typ` and visually inspect every page for overflow or split tables.
2. Fill metadata using `templates/zenodo.template.json` (Resource type: `Preprint`, Journal: `KarawangDev Journal`, and a `related_identifiers` link to your repo).
3. Upload the PDF to [zenodo.org/communities/karawangdev](https://zenodo.org/communities/karawangdev/) and publish to mint a permanent DataCite DOI. Once accepted, it appears **automatically** on `journal.karawangdev.com`.
4. **Optional:** Open a pull request in [github.com/karawangdev/journal](https://github.com/karawangdev/journal) to enrich the record in `data/papers.json` (highlights, mirrored PDF, raw benchmark JSON) or add a static Google Scholar page under `p/<slug>/`.

## Contact

Editorial questions, corrections, or takedown requests: [`halo@karawangdev.com`](mailto:halo@karawangdev.com).
