# Layout and dashboard patterns

Built 2026-12-06 from data/structure. AUC: chance the AI page scores higher than an established one (0.5 = no difference; bold = 0.7+ or 0.3-).

## Landing pages: layout

Pages: claude 60, builders 260, ref 140, era-2021 0.

| Measure | claude median | builders median | ref median | era-2021 median | AUC claude | AUC builders | AUC era-2021 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Share of sections whose heading is centred | 0.00 | 0.09 | 0.14 | - | **0.23** | 0.52 | NaN |
| Share of sections opening with a centred heading + quieter centred paragraph | 0.00 | 0.00 | 0.00 | - | 0.44 | 0.66 | NaN |
| Hero heading is centred | 0.00 | 0.00 | 0.00 | - | 0.35 | 0.54 | NaN |
| Sections that are a row of equal boxed cards | 0.00 | 0.00 | 0.00 | - | 0.55 | 0.60 | NaN |
| Card rows where every card starts with a small icon | 0.00 | 0.00 | 0.00 | - | 0.52 | 0.63 | NaN |
| Rows of exactly 3 or 4 equal items | 1.00 | 1.00 | 1.00 | - | 0.51 | 0.47 | NaN |
| Share of rows whose items are all the same width | 0.57 | 0.75 | 0.67 | - | 0.38 | 0.50 | NaN |
| Text + media splits that are 50/50 | 0.00 | 0.50 | 1.00 | - | **0.22** | 0.48 | NaN |
| Alternating media-left / media-right splits | 0.00 | 0.00 | 0.00 | - | 0.48 | 0.49 | NaN |
| A short call-to-action band right before the footer | 1.00 | 0.00 | 0.00 | - | 0.67 | 0.51 | NaN |
| Canonical skeleton parts present (hero, grid, stats/quotes, pricing/faq, cta) | 3.00 | 3.00 | 3.00 | - | 0.68 | 0.46 | NaN |
| Nothing breaks out of its band (no overlap, rotation, offset) | 1.00 | 1.00 | 0.00 | - | **0.70** | 0.67 | NaN |
| Median distinct left edges per section | 4.00 | 2.00 | 1.00 | - | **0.78** | 0.52 | NaN |
| Variation in section heights (low = uniform bands) | 0.28 | 0.32 | 0.48 | - | **0.29** | 0.35 | NaN |
| Variation in content width across sections (low = one column width) | 0.31 | 0.23 | 0.34 | - | 0.43 | 0.34 | NaN |
| Average share of each section covered by images/video | 0.00 | 0.02 | 0.23 | - | **0.10** | **0.28** | NaN |
| Share of section boundaries where the background colour flips | 0.67 | 0.17 | 0.22 | - | **0.84** | 0.47 | NaN |
| Number of sections | 9.00 | 7.00 | 11 | - | 0.36 | 0.31 | NaN |
| Words per 900px of page | 118 | 81 | 90 | - | 0.67 | 0.42 | NaN |
| Distinct section types used | 6.00 | 5.00 | 6.00 | - | 0.56 | 0.36 | NaN |

| Pattern | claude | builders | ref | era-2021 |
|---|---:|---:|---:|---:|
| 3 in 4 sections or more centred | 0% | 24% | 4% | - |
| half or more of sections open this way | 0% | 24% | 2% | - |
| centred hero | 0% | 39% | 30% | - |
| 2 or more equal card rows | 7% | 18% | 4% | - |
| at least one icon-card row | 8% | 31% | 5% | - |
| 3 or more such rows | 18% | 25% | 21% | - |
| every row symmetric | 7% | 31% | 24% | - |
| every split 50/50 | 0% | 46% | 52% | - |
| zig-zag of 3+ splits | 0% | 0% | 0% | - |
| CTA band before footer | 62% | 30% | 29% | - |
| 4 or 5 of the 5 parts | 45% | 22% | 24% | - |
| no grid-breaking element | 77% | 70% | 36% | - |
| 2 or fewer alignment edges | 12% | 57% | 68% | - |
| uniform section heights | 78% | 59% | 35% | - |
| one content width everywhere | 8% | 37% | 16% | - |
| almost no imagery | 100% | 60% | 23% | - |
| alternating backgrounds | 82% | 27% | 26% | - |
| under 90 words per screen | 5% | 58% | 50% | - |

## Most common section sequences

**claude**

- 4x nav > hero > grid > text > cta > footer
- 3x nav > hero > text > faq > cta > footer
- 3x nav > hero > grid > text > footer
- 3x nav > hero > grid > text > faq > cta > footer
- 2x nav > hero > text > grid > text > cta > footer
- 2x nav > hero > text > grid > text > grid > faq > cta > footer

**builders**

- 38x hero
- 10x nav > hero > footer
- 10x hero > text
- 7x hero > footer
- 6x nav > hero
- 5x nav > hero > text > grid > cta > footer

**ref**

- 7x footer
- 3x hero > footer
- 3x hero > text
- 2x nav > footer
- 2x nav > text
- 2x hero


## Dashboards

Pages: dash-claude 0, dash-builders 14, dash-ref 27.

| Measure | dash-claude median | dash-builders median | dash-ref median | AUC dash-claude | AUC dash-builders |
|---|---:|---:|---:|---:|---:|
| Left sidebar navigation | - | 0.00 | 0.00 | NaN | 0.37 |
| Sidebar width (px) | - | 260 | 228 | NaN | **0.73** |
| Stat cards in a row | - | 0.00 | 0.00 | NaN | 0.58 |
| Stat cards with a small icon top-right | - | 0.00 | 0.00 | NaN | 0.61 |
| "+12% from last month" lines | - | 0.00 | 0.00 | NaN | 0.57 |
| Green/red percentage changes | - | 0.00 | 0.00 | NaN | 0.40 |
| "Welcome back" greeting | - | 0.00 | 0.00 | NaN | 0.54 |
| Charts drawn with Recharts | - | 0.00 | 0.00 | NaN | 0.64 |
| Charts of any kind | - | 0.00 | 2.00 | NaN | 0.31 |
| Pill-shaped status badges in tables | - | 0.00 | 0.00 | NaN | 0.39 |
| Stock demo data (shadcn example values, "John Doe", "Acme") | - | 0.00 | 0.00 | NaN | 0.50 |
| Share of the first screen inside boxed cards | - | 0.00 | 0.58 | NaN | **0.29** |
| Distinct corner radii among cards | - | 0.00 | 2.00 | NaN | **0.17** |
| Numbers set in tabular figures | - | 0.00 | 0.00 | NaN | 0.39 |
| Big numbers on the first screen | - | 0.00 | 0.00 | NaN | 0.46 |
| Top bar with a search box and avatar | - | 0.00 | 0.00 | NaN | 0.50 |

| Pattern | dash-claude | dash-builders | dash-ref |
|---|---:|---:|---:|
| sidebar | - | 14% | 41% |
| sidebar 240-288px (w-64/w-72) | - | 100% | 18% |
| row of 4+ stat cards | - | 29% | 0% |
| icon in stat-card corner | - | 21% | 0% |
| 2+ "from last month" lines | - | 14% | 0% |
| 3+ coloured % changes | - | 14% | 37% |
| "Welcome back" | - | 7% | 0% |
| Recharts | - | 29% | 0% |
| 3+ table badges | - | 0% | 19% |
| any stock demo data | - | 0% | 0% |
| half the screen in cards | - | 36% | 59% |
| one radius on every card | - | 36% | 30% |
| no tabular figures | - | 100% | 78% |
| 6 or fewer numbers on screen | - | 100% | 96% |
| search + avatar top bar | - | 0% | 0% |

## Dashboards: page structure

Pages: dash-claude 0, dash-builders 14, dash-ref 27.

| Measure | dash-claude median | dash-builders median | dash-ref median | AUC dash-claude | AUC dash-builders |
|---|---:|---:|---:|---:|---:|
| Sections that are a row of equal boxed cards | - | 0.00 | 0.00 | NaN | 0.48 |
| Card rows where every card starts with a small icon | - | 0.00 | 0.00 | NaN | 0.50 |
| Rows of exactly 3 or 4 equal items | - | 0.00 | 0.00 | NaN | 0.31 |
| Share of rows whose items are all the same width | - | 0.00 | 0.60 | NaN | 0.33 |
| Nothing breaks out of its band (no overlap, rotation, offset) | - | 1.00 | 1.00 | NaN | 0.63 |
| Average share of each section covered by images/video | - | 0.00 | 0.20 | NaN | 0.30 |

| Pattern | dash-claude | dash-builders | dash-ref |
|---|---:|---:|---:|
| 2 or more equal card rows | - | 0% | 0% |
| at least one icon-card row | - | 7% | 7% |
| 3 or more such rows | - | 0% | 4% |
| every row symmetric | - | 29% | 26% |
| no grid-breaking element | - | 100% | 74% |
| almost no imagery | - | 64% | 41% |
