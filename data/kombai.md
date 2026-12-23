# Kombai Design Creativity Bench, measured by slopcheck

Data: [Kombai/design-creativity-bench](https://huggingface.co/datasets/Kombai/design-creativity-bench) (MIT), 300 pages from 15 models on 20 briefs, plus 63 controlled-edit ladder pages. Measured offline (no network) with `npm run kombai`. Built by `gen/kombai-report.py`.

## 1. Scores before the plain-CSS fix

None of the 300 pages use Tailwind. Median slop score 29.5/100, against 49 for the 631 reference sites. AUC vs references 0.22: the AI pages scored as *more* hand-made than the references. Verdicts: 133 human, 90 leaning human, 62 unclear, 15 leaning generated, 0 generated.

| Model | Median score | AUC vs references |
|---|---:|---:|
| gemini_3_8_flash_high | 54.5 | 0.64 |
| minimax_m3_high | 47.0 | 0.49 |
| muse_spark_1_3_xhigh | 45.5 | 0.45 |
| fable_5_1_max | 41.0 | 0.32 |
| glm_5_3_max | 35.5 | 0.20 |
| qwen_3_8_max_max | 31.5 | 0.17 |
| glm_5_3_flash_max | 28.5 | 0.16 |
| deepseek_v4_1_flash_max | 26.0 | 0.12 |
| gpt_6_1_sol_max | 26.0 | 0.08 |
| gpt_6_astra_max | 24.5 | 0.07 |
| opus_5_5_xhigh | 24.5 | 0.18 |
| grok_4_6_xhigh | 24.0 | 0.09 |
| grok_4_7_xhigh | 22.0 | 0.10 |
| kimi_k3_max | 21.5 | 0.12 |
| gpt_5_6_sol_max | 17.0 | 0.05 |

Why: the size, tracking, radius and colour tests ask whether a value sits on Tailwind's default scale. On plain CSS nothing does, so every value counts as hand-tuned. The same happened to the Claude Code plain-CSS cohort (AUC 0.27).

**Fix:** on pages where Tailwind utilities are 20% of class names or fewer, those tests are skipped and the page gets a neutral 50 / unclear. The remaining tests (round weights, typeface) don't separate AI pages from good plain-CSS sites either. Tailwind pages score exactly as before (Lovable 0.80, v0 0.76, Bolt 0.93 AUC against Tailwind references).

## 2. Controlled edits: does the score follow the design or the layout?

Each ladder starts from one page (score at level 0) and applies three increasing levels of edits: `ds` changes the design system (colour, type, spacing), `ia` changes the information architecture (layout and structure), `ds+ia` both. A score that measures design choices should move with `ds` and stay put under `ia`.

| Study | Start | ds L1-L3 | ia L1-L3 | ds+ia L1-L3 |
|---|---:|---|---|---|
| convergence_incidents | 23 | 35, 35, 23 | 38, 38, 38 | 35, 35, 23 |
| convergence_schedule | 23 | 36, 36, 32 | 44, 46, 47 | 23, 26, 30 |
| convergence_storefront | 52 | 53, 53, 53 | 38, 38, 38 | 53, 53, 53 |
| perturbation | 60 | 60, 60, 60 | 60, 60, 61 | 60, 60, 60 |
| perturbation62 | 51 | 51, 60, 60 | 51, 52, 53 | 51, 60, 60 |
| perturbation_landing | 26 | 26, 26, 26 | 26, 26, 26 | 26, 26, 26 |

Layout-only edits moved the old score by up to 24 points (convergence_schedule 23 to 47), more than design-system edits did, and the ladders are not monotone. On plain CSS the old score mostly tracked which elements were on the page, not design choices. With the fix these pages are all unclear, so the swing is gone; a plain-CSS detector would need its own tests, checked against these ladders.

## Caveats

- Kombai's pages are app screens and single sections (pricing, forms, dashboards, landing sections), while the references are marketing homepages, so the page types differ.
- Pages were rendered with network blocked, so 30 of 363 lost an external font or script.
