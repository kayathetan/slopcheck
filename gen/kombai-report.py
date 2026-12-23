"""Builds data/kombai.md from data/kombai/results.jsonl (scores from the version
before plain-CSS pages were made neutral) and the local reference datasets."""
import json, glob, statistics as st, collections
load = lambda p: [json.loads(l) for l in open(p) if l.strip()]
K = load("data/kombai/results.jsonl")
refs = [r["slopScore"] for f in glob.glob("data/datasets/ref-*.jsonl") for r in load(f)]
auc = lambda a, b: sum((x > y) + 0.5 * (x == y) for x in a for y in b) / (len(a) * len(b))
pages = [r for r in K if r["file"].startswith("pages/")]
bym = collections.defaultdict(list)
for r in pages: bym[r["file"][6:].split("__")[0]].append(r["slopScore"])
v = collections.Counter(r["verdict"] for r in pages)
out = ["# Kombai Design Creativity Bench, measured by slopcheck", "",
 "Data: [Kombai/design-creativity-bench](https://huggingface.co/datasets/Kombai/design-creativity-bench) (MIT), 300 pages from 15 models on 20 briefs, plus 63 controlled-edit ladder pages. Measured offline (no network) with `npm run kombai`. Built by `gen/kombai-report.py`.", "",
 "## 1. Scores before the plain-CSS fix", "",
 f"None of the 300 pages use Tailwind. Median slop score {st.median([r['slopScore'] for r in pages])}/100, against {st.median(refs)} for the {len(refs)} reference sites. "
 f"AUC vs references {auc([r['slopScore'] for r in pages], refs):.2f}: the AI pages scored as *more* hand-made than the references. "
 f"Verdicts: {v['human']} human, {v['leaning-human']} leaning human, {v['unclear']} unclear, {v['leaning-generated']} leaning generated, {v['generated']} generated.", "",
 "| Model | Median score | AUC vs references |", "|---|---:|---:|"]
for m, s in sorted(bym.items(), key=lambda x: -st.median(x[1])): out.append(f"| {m} | {st.median(s)} | {auc(s, refs):.2f} |")
out += ["", "Why: the size, tracking, radius and colour tests ask whether a value sits on Tailwind's default scale. On plain CSS nothing does, so every value counts as hand-tuned. The same happened to the Claude Code plain-CSS cohort (AUC 0.27).", "",
 "**Fix:** on pages where Tailwind utilities are 20% of class names or fewer, those tests are skipped and the page gets a neutral 50 / unclear. The remaining tests (round weights, typeface) don't separate AI pages from good plain-CSS sites either. Tailwind pages score exactly as before (Lovable 0.80, v0 0.76, Bolt 0.93 AUC against Tailwind references).", "",
 "## 2. Controlled edits: does the score follow the design or the layout?", "",
 "Each ladder starts from one page (score at level 0) and applies three increasing levels of edits: `ds` changes the design system (colour, type, spacing), `ia` changes the information architecture (layout and structure), `ds+ia` both. A score that measures design choices should move with `ds` and stay put under `ia`.", "",
 "| Study | Start | ds L1-L3 | ia L1-L3 | ds+ia L1-L3 |", "|---|---:|---|---|---|"]
studies = collections.defaultdict(dict)
for r in K:
    if r["file"].startswith("ladders/"):
        s, var = r["file"][8:-5].split("__"); studies[s][var] = r["slopScore"]
for s, vs in sorted(studies.items()):
    row = lambda f: ", ".join(str(vs.get(f"{f}_L{i}", "-")) for i in (1, 2, 3))
    out.append(f"| {s} | {vs.get('anchor', vs.get('seed'))} | {row('ds')} | {row('ia')} | {row('ds+ia')} |")
out += ["", "Layout-only edits moved the old score by up to 24 points (convergence_schedule 23 to 47), more than design-system edits did, and the ladders are not monotone. On plain CSS the old score mostly tracked which elements were on the page, not design choices. With the fix these pages are all unclear, so the swing is gone; a plain-CSS detector would need its own tests, checked against these ladders.", "",
 "## Caveats", "", "- Kombai's pages are app screens and single sections (pricing, forms, dashboards, landing sections), while the references are marketing homepages, so the page types differ.", "- Pages were rendered with network blocked, so 30 of 363 lost an external font or script."]
open("data/kombai.md", "w").write("\n".join(out) + "\n")
print("\n".join(out[:12]))
