# Discovered separators

Pages: 355 (refs 62; Lovable/v0/Bolt 233, Claude Code 30, Claude + design skill 30).

AUC = chance a generated page scores higher than a reference page on that measure. 0.5 = no signal. ≥0.75 or ≤0.25 = strong.

## Lovable/v0/Bolt vs references

| Measure | AUC | Lovable/v0/Bolt median | Reference median |
|---|---|---|---|
| Page elements (complexity) | 0.06 | 423 | 2088 |
| Distinct spacing values used | 0.11 | 13 | 26 |
| Share of container max-widths on the Tailwind scale | 0.89 | 0.9 | 0.05 |
| Share of spacing values that are odd px (e.g. 13, 27) | 0.14 | 0 | 0.08 |
| Distinct corner radii | 0.17 | 5 | 12 |
| Share of spacing values NOT a multiple of 4px | 0.23 | 0.07 | 0.26 |
| Distinct font sizes | 0.25 | 9 | 13 |
| Subheading line-height | 0.73 | 1.5 | 1.35 |
| Distinct typefaces | 0.27 | 2 | 3 |
| Number of sections | 0.29 | 6 | 10 |
| Share of spacing values NOT a multiple of 8px | 0.31 | 0.33 | 0.49 |
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.31 | 0.38 | 0.63 |
| Share of shadows that are faint (alpha ≤ .1) | 0.69 | 0.88 | 0.5 |
| Share of text in neutral grey (not ink, not colour) | 0.33 | 0 | 0.06 |
| Subheading line length (ch) | 0.65 | 64 | 56 |
| Distinct shadows | 0.35 | 3 | 5 |
| Share of section headings ending in a full stop | 0.36 | 0 | 0.1 |
| Median unevenness of stacked gaps (CV) | 0.63 | 0.2 | 0 |

## Claude Code vs references

| Measure | AUC | Claude Code median | Reference median |
|---|---|---|---|
| Page elements (complexity) | 0 | 307 | 2088 |
| Subheading line-height | 0.96 | 1.63 | 1.35 |
| Headline ends with a full stop | 0.92 | 1 | 0 |
| Subheading length (words) | 0.91 | 31 | 14 |
| Small label lines above section headings | 0.91 | 4 | 0 |
| Distinct corner radii | 0.13 | 5 | 12 |
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.14 | 0.18 | 0.63 |
| Share of section headings centred | 0.15 | 0 | 0.33 |
| Distinct shadows | 0.16 | 2 | 5 |
| Share of section headings ending in a full stop | 0.82 | 0.83 | 0.1 |
| Median section heading length (words) | 0.77 | 6 | 4 |
| Em-dashes per 1,000 characters of copy | 0.75 | 1.09 | 0.25 |
| Subheading centred | 0.26 | 0 | 0 |
| Median unevenness of stacked gaps (CV) | 0.74 | 0.27 | 0 |
| Share of container max-widths on the Tailwind scale | 0.73 | 0.95 | 0.05 |
| Subheading greyed vs headline (luminance gap) | 0.72 | 0.19 | 0 |
| Median button side padding (px) | 0.71 | 16.9 | 12 |
| Median section top padding (px) | 0.71 | 104 | 80 |

## Claude + design skill vs references

| Measure | AUC | Claude + design skill median | Reference median |
|---|---|---|---|
| Page elements (complexity) | 0 | 235 | 2088 |
| Share of section headings centred | 0.07 | 0 | 0.33 |
| Headline ends with a full stop | 0.9 | 1 | 0 |
| Distinct corner radii | 0.11 | 4 | 12 |
| Distinct shadows | 0.12 | 1 | 5 |
| Subheading length (words) | 0.86 | 30 | 14 |
| Distinct typefaces | 0.14 | 2 | 3 |
| Subheading line-height | 0.85 | 1.55 | 1.35 |
| Share of text in neutral grey (not ink, not colour) | 0.17 | 0 | 0.06 |
| Share of stacks spaced perfectly evenly (gap CV < 0.03) | 0.19 | 0.33 | 0.63 |
| Distinct text colours | 0.21 | 7 | 11 |
| Headline line-height | 0.22 | 0.98 | 1.08 |
| Em-dashes per 1,000 characters of copy | 0.24 | 0 | 0.25 |
| Subheading centred | 0.26 | 0 | 0 |
| Headline size ÷ subheading size | 0.73 | 4.55 | 3.29 |
| Median button height (px) | 0.73 | 48 | 40 |
| Median unevenness of stacked gaps (CV) | 0.71 | 0.2 | 0 |
| Distinct font sizes | 0.3 | 11 | 13 |

