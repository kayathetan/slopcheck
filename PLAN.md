# slopcheck plan

Started 1 Dec 2026, from *Adaptive creative intelligence* and *Startup execution roadmap* (Kaya's working docs, 25 Nov 2026).

## The product in one line

Take a vibecoded site, find the patterns it shares with thousands of other generated sites, and undo them, replacing each with what credible, trusted sites **in the same industry** actually do.

## What carried over from the docs

- **Optimise for distinctive and appropriate, not "looks human".** Human work can be generic and AI work can be excellent, so the score is never sold as authorship detection.
- **Three datasets.** A: current AI output. B: industry references. C: our own transformations and their outcomes. C exists so we notice when slopcheck itself creates a new default.
- **Sample, don't swap.** Replacements are drawn from the reference *distribution* for that industry, as a coherent set (face, scale, colour together), never a fixed "tasteful" answer.
- **The critical experiment is against strong prompting.** "AI given good industry references" (group C in the roadmap) is the baseline to beat. If the engine can't beat it, simplify.
- **Website UI first.** Copy, ads and slides come later.

## What I left out, for now

- Investor and accelerator prep, and platform sales (Lovable, Bolt, v0 as customers). Those come after there's a result to show.
- Embeddings, open-weight models and Next.js previews. Plain CSS and DOM features answer the first questions.
- Conversion claims. References are "curated quality examples", never "high-converting", until there's real A/B data.

## Build order

1. **Find patterns** (now). `npm run collect` builds cohorts in `data/datasets/`. `npm run patterns` writes `data/patterns.md`: each feature's rate on vibecoded vs reference sites, per industry, with intervals. A feature counts as a "tell" only if it's common in generated work *and* rare in good work.
2. **Undo map.** For each confirmed tell, the reference alternatives per industry (already started in `patterns.json → alternatives`).
3. **Transformer.** URL plus source in, then candidate CSS/code patches sampled from the undo map, rendered and checked (layout, contrast, links), shown as before/after.
4. **Benchmark.** Four arms: (A) default generation, (B) prompted to avoid generic, (C) given industry references, (D) slopcheck. Blind pairwise judging with the existing `npm run label`.

## Data sources

- `vibe-lovable`: sites listed on madewithlovable.com (a public showcase), tagged by its categories, with `lovable-app` (still on the generator's subdomain, the purest sample) vs `custom-domain` (may have been hand-edited since).
- `ref-saas`, `ref-beauty-wellness`, `ref-fintech`: hand-picked lists in `data/cohorts/`.
- Still to add: Bolt and v0 output, and controlled generations from fixed prompts (dataset A proper). That's what lets us see patterns *move* across model versions.

## Known limits

- The showcase is self-selected: people list the sites they're proud of, so the sample probably skews to the better generated work. That makes it a conservative test.
- The reference lists are my picks and the sample is small (about 70 sites). Patterns there need the intervals taken seriously.
- One homepage per site, desktop width only, so far.
