# Discovered separators

Pages: 943 (refs 614; Lovable/v0/Bolt 234, Claude Code 30, Claude + design skill 30).

AUC = chance a generated page scores higher than a reference page on that measure. 0.5 = no signal. ≥0.75 or ≤0.25 = strong.

## Lovable/v0/Bolt vs references

| Measure | AUC | Lovable/v0/Bolt median | Reference median |
|---|---|---|---|
| Images / video on the page | 0.14 | 4 | 39 |
| Distinct spacing values used | 0.14 | 13 | 26 |
| Share of container max-widths on the Tailwind scale | 0.85 | 0.9 | 0.06 |
| Share of spacing values that are odd px (e.g. 13, 27) | 0.15 | 0 | 0.06 |
| Page elements (complexity) | 0.16 | 435 | 1245 |
| Large images (>200x200) | 0.2 | 1 | 11 |
| Distinct corner radii | 0.23 | 5 | 9 |
| Share of spacing values NOT a multiple of 4px | 0.23 | 0.06 | 0.25 |
| Links in the footer | 0.26 | 5 | 28 |
| Elements on the first screen | 0.29 | 82 | 156 |
| Share of spacing values NOT a multiple of 8px | 0.3 | 0.33 | 0.52 |
| Links in the header/nav | 0.32 | 4 | 6 |
| Distinct font sizes | 0.32 | 9 | 12 |
| Has a customer-logo strip | 0.33 | 0 | 1 |
| Distinct typefaces | 0.34 | 2 | 3 |
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.34 | 0.38 | 0.59 |
| Share of text in neutral grey (not ink, not colour) | 0.36 | 0 | 0.04 |
| Characters of text on the first screen | 0.37 | 460 | 640 |

## Claude Code vs references

| Measure | AUC | Claude Code median | Reference median |
|---|---|---|---|
| Images / video on the page | 0.01 | 0 | 39 |
| Large images (>200x200) | 0.04 | 0 | 11 |
| Page elements (complexity) | 0.05 | 307 | 1245 |
| Small label lines above section headings | 0.9 | 4 | 0 |
| Headline ends with a full stop | 0.89 | 1 | 0 |
| Subheading line-height | 0.88 | 1.63 | 1.45 |
| Subheading length (words) | 0.87 | 31 | 16 |
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.16 | 0.18 | 0.59 |
| Has a customer-logo strip | 0.16 | 0 | 1 |
| Share of section headings ending in a full stop | 0.83 | 0.83 | 0.04 |
| Links in the footer | 0.19 | 5 | 28 |
| Distinct corner radii | 0.19 | 5 | 9 |
| Elements on the first screen | 0.2 | 75 | 156 |
| Share of section headings centred | 0.22 | 0 | 0.25 |
| Em-dashes per 1,000 characters of copy | 0.78 | 1.09 | 0 |
| Distinct shadows | 0.23 | 2 | 4 |
| Subheading centred | 0.26 | 0 | 0 |
| Distinct font sizes | 0.73 | 17 | 12 |

## Claude + design skill vs references

| Measure | AUC | Claude + design skill median | Reference median |
|---|---|---|---|
| Images / video on the page | 0.01 | 0 | 39 |
| Page elements (complexity) | 0.04 | 230 | 1245 |
| Large images (>200x200) | 0.04 | 0 | 11 |
| Share of section headings centred | 0.13 | 0 | 0.25 |
| Headline ends with a full stop | 0.87 | 1 | 0 |
| Distinct corner radii | 0.15 | 4 | 9 |
| Has a customer-logo strip | 0.16 | 0 | 1 |
| Links in the footer | 0.18 | 3 | 28 |
| Distinct shadows | 0.19 | 1 | 4 |
| Subheading length (words) | 0.81 | 30 | 16 |
| Elements on the first screen | 0.19 | 63 | 156 |
| Share of text in neutral grey (not ink, not colour) | 0.21 | 0 | 0.04 |
| Distinct typefaces | 0.21 | 2 | 3 |
| Headline line-height | 0.22 | 0.98 | 1.08 |
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.23 | 0.3 | 0.59 |
| Headline size ÷ subheading size | 0.75 | 4.55 | 3.43 |
| Subheading centred | 0.26 | 0 | 0 |
| Distinct text colours | 0.27 | 7 | 10 |

## Era check

Gallery picks from 2025-26 (n=179) vs 2020-22 (n=188), and builders vs the same kind of sites archived in 2021 (n=35). If a "tell" also rises in recent human picks, it may be a 2025 trend rather than an AI fingerprint.

| Measure | New vs old gallery AUC | 2020-22 median | 2025-26 median | 2021 archive median | Builders vs 2021 AUC |
|---|---|---|---|---|---|
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.66 | 0.49 | 0.69 | 0.25 | 0.57 |
| Share of spacing values that are odd px (e.g. 13, 27) | 0.36 | 0.1 | 0.04 | 0.15 | 0.14 |
| Subheading line-height | 0.37 | 1.5 | 1.4 | 1.44 | 0.66 |
| Median button side padding (px) | 0.37 | 16 | 12 | 14 | 0.49 |
| Distinct typefaces | 0.62 | 2 | 3 | 2 | 0.5 |
| Filled buttons on the first screen | 0.39 | 2 | 1 | 1 | 0.67 |
| Median button height (px) | 0.39 | 44 | 40 | 46 | 0.44 |
| Median unevenness of stacked gaps (CV) | 0.4 | 0.11 | 0 | 0.3 | 0.4 |
| Distinct section background colours | 0.41 | 2 | 2 | 1 | 0.57 |
| Links in the header/nav | 0.42 | 7 | 6 | 5 | 0.36 |
| Share of text in neutral grey (not ink, not colour) | 0.58 | 0.01 | 0.05 | 0 | 0.55 |
| Headline line-height | 0.42 | 1.1 | 1.05 | 1.13 | 0.32 |
| Share of spacing values NOT a multiple of 4px | 0.43 | 0.3 | 0.23 | 0.41 | 0.22 |
| Share of section headings ending in a full stop | 0.57 | 0 | 0.07 | 0 | 0.45 |
