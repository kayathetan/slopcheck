# slopcheck

Find what makes a site look AI-generated, then undo it with what well-made
sites in the same industry actually do.

Every AI site builder leaves its own fingerprint. Lovable, v0 and Bolt share
one (Lucide icons, Tailwind default type sizes, untouched letter-spacing,
content widths on the max-w steps). Claude Code has a different one (headlines
that end in a full stop, long loose grey subheadings, small labels above every
section heading, oversized section padding, the same few fonts). So slopcheck
asks which tool built the page and judges it against that tool's habits.

## The app

    npm run app        # http://localhost:4321

Paste a URL, pick the tool that built it and its industry (SaaS, beauty and
wellness, fintech). slopcheck:

1. finds that tool's tells on the page, from the measured rates below;
2. patches them with CSS **sampled** from what good sites in that industry do,
   never one fixed "tasteful" answer, and never the tool's own favourite fonts,
   so the fix doesn't become the next default;
3. previews copy changes (full stops, long subheadings) separately, since those
   belong in the source, and lists what CSS can't honestly fix (a missing
   product photo) as advice;
4. re-renders, re-measures and shows before/after with the CSS patch.

The score is how much of the chosen tool's fingerprint is on the page, each
tell weighted by how strongly it separates that tool from good sites.

## The data

About 390 homepages, measured in a real browser:

| Group | Source |
|---|---|
| Lovable (~190) | madewithlovable.com showcase |
| v0 (~50) | v0.app community templates with a live demo |
| Bolt (~17) | madewithbolt.com showcase |
| Claude Code (60) | generated here from 15 fixed briefs (`gen/briefs.tsv`): plain CSS and Vite + React + Tailwind, each with and without the frontend-design skill |
| References (~62) | hand-picked, well-made SaaS, beauty and wellness, and fintech sites |

    npm run collect -- <cohort> data/cohorts/<cohort>.txt   # measure a list
    npm run patterns                                        # data/patterns.md
    npm run discover                                        # data/discover.md

`patterns` reports every feature per tool and per industry, with intervals. A
feature is a tell only if it is common in generated work **and** rare in good
work: glass blur, three-column grids and gradients turn out to be just as
common on good sites, so they are not tells. `discover` is the open-ended
version: it ranks ~45 measurements by how well they separate each tool from
the references (AUC), which is how the rhythm and copy tells were found.

The raw datasets (`data/datasets*/`) stay local because they contain text
copied from the measured sites; the derived tables are committed.
`gen/recollect.sh` rebuilds them from the cohort lists.

References are curated examples of well-made sites, not proven high-converters.
Scores measure defaults, not authorship.


## Tested on 15 more models (Kombai's Design Creativity Bench)

300 pages from 15 frontier models (MIT data from Kombai), measured offline with
`npm run kombai`. Full results in `data/kombai.md`.

- **Before:** slopcheck called 223 of the 300 AI pages human or leaning human.
  None use Tailwind, and the scale tests read every plain-CSS value as
  "off the default scale", i.e. hand-tuned.
- **Now:** on plain-CSS pages those tests are skipped and the verdict is
  "unclear" with no score. Tailwind pages (Lovable, v0, Bolt) score exactly as
  before.
- **Controlled edits:** on Kombai's edit ladders, layout-only changes moved the
  old score by up to 24 points, more than design changes did. So on plain CSS
  the old number was not measuring design choices. Catching AI pages written in
  plain CSS needs new tests; these ladders are the check for them.

## The idea

The first version asked "does this value vary?" — which was wrong, because
Tailwind ships tracking, radius and size utilities. A page using them varies
plenty while having chosen nothing. `ui.shadcn.com` scored as hand-tuned on
exactly that mistake.

The right question is **"is this value on the default scale, or off it?"**

`-0.025em` is `tracking-tight`, straight from the box. `-0.038em` is someone
looking at a headline and nudging it. `font-weight: 600` is a default;
`590` is a variable font and a person. 14px is on the scale; 13.5px is not.

Off-scale values are the fingerprint of a human eye, because generators
produce almost exactly none.

## What it does not measure

**Whether the design is good.** A well-executed, highly systematic design
system scores as "generated" because that is what it is — derived from a
scale rather than nudged per element. The score is provenance, not quality.

## Single-page check

    npm run check -- linear.app
    npm run batch -- site-a.com site-b.com   # writes results.jsonl

## The research half

The detector is a measurement. The open question is whether it predicts what
a person with an eye actually says — and that needs labels that were produced
by looking, not by reading a number.

    npm run batch -- data/corpus.txt   # analyse + screenshot every site
    npm run label                      # pairwise judging at localhost:4321 (stop the app first)
    npm run rank                       # Bradley-Terry + correlation

**Pairwise, not 1–10.** People are unreliable at absolute aesthetic scores —
the scale drifts within a session — and reliable at "which of these two".
The ranking is reconstructed from the comparisons afterwards, which is the
same reason preference models are trained on pairs.

**Scores are hidden while labelling**, on purpose. If the number is visible
the label is contaminated by it and the correlation measures nothing.

**The question is "which looks more hand-made", not "which is better".**
Those come apart, and the gap is the interesting result: a beautiful page
built strictly from a design system should read as *less* hand-made while
being the better design. `npm run rank` also reports which single signal
tracks the human read best, which is the finding worth writing up.
