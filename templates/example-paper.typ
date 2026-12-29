#import "karawangdev-paper.typ": karawangdev_paper, kd_table

#show: karawangdev_paper.with(
  title: "Short, Specific Title Describing Your System or Experiment",
  authors: ("Author One", "Author Two"),
  affiliation: "Independent Researcher (KarawangDev)",
  date: "2026-12-29",
  version: "Preprint v0.1.0",
  repo_url: "https://github.com/karawangdev/your-repo",
  doi: "Pending Zenodo upload",
  license: "MIT",
  abstract: [
    Summarize the problem, your approach, how you evaluated it with real measurements,
    and one key limitation in 120 to 220 words. Avoid hype or unverified claims.
  ],
  disclaimer: [
    This template is for KarawangDev open preprint and artifact submissions.
    It is not a peer-reviewed journal and not SINTA-accredited.
  ],
)

= Introduction

State the concrete problem your work addresses, why existing tools or methods leave a gap,
and summarize 2 to 3 measurable contributions:
- *Design / Artifact:* Describe what you built and link its open-source repository.
- *Evaluation:* Explain the independent benchmark or reproducible script used.
- *Limitations:* State clearly what the work does not solve or prove.

= Background & Related Work

Cite real prior papers, tools, or standards accurately. Compare your prototype honestly
against existing baselines so readers understand where your contribution sits.

= Design & Method

Describe your architecture, parameters, and assumptions clearly enough that another
developer can reimplement or audit it. Include exact versions, flags, and hardware details.

= Evaluation & Results

Report exact measured data produced by scripts committed in your repository.

#kd_table(
  (1.8fr, 1fr, 1fr, 1fr),
  align: (left, right, right, right),
  ([Method / Build], [Metric A], [Metric B], [Artifact Size]),
  [Baseline], [0.00], [0.00], [0 KB],
  [Proposed], [0.00], [0.00], [0 KB],
)

*Replace placeholder values above with real measurements before publishing.*

= Threat Model & Honest Limitations

List exact failure modes, edge cases, and assumptions. If testing uncovered bugs in an
earlier version, document both the bug and the fix.

= Reproducibility

Provide the minimal commands needed to rebuild the artifact and regenerate every table
in this paper from a clean checkout.

= References

#set text(size: 8.8pt)
#list(marker: none, indent: 0pt,
  [ `[1]` Author(s). _Title of Reference Paper._ Venue, Year. ],
  [ `[2]` Project Name. _Repository URL._ Accessed YYYY-MM-DD. ],
)
