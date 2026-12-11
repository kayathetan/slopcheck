import type { Report } from './types.js';

/**
 * Feature tests shared by the pattern miner (bin/patterns.ts) and the app.
 * Each one is a yes/no question about a rendered page. Whether a feature is a
 * TELL is decided by the data, per tool and per industry, never here.
 */
export type Row = Report & { cohort: string; tags: string[] };

// ---- Industry mapping ------------------------------------------------------
// Showcase categories -> the three reference industries. Unmapped vibecoded
// sites still count in the overall comparison, just not the per-industry one.
export const INDUSTRY: Record<string, string> = {
  'artificial-intelligence': 'saas', development: 'saas', business: 'saas',
  'tools-utilities': 'saas', marketing: 'saas', design: 'saas', communication: 'saas',
  education: 'saas', websites: 'saas',
  lifestyle: 'beauty-wellness', 'personal-life': 'beauty-wellness',
  finance: 'fintech', 'crypto-web3': 'fintech',
};
export const industryOf = (r: Row): string | null => {
  if (r.cohort.startsWith('ref-saas')) return 'saas';
  if (r.cohort.startsWith('ref-')) return r.cohort.slice(4);
  for (const t of r.tags) if (INDUSTRY[t]) return INDUSTRY[t];
  return null;
};

// ---- Feature definitions -------------------------------------------------
export const total = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
export const topFamily = (r: Row) => Object.entries(r.facts.fontFamilies).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
export const firstFace = (stack: string) => stack.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
export const sig = (r: Row, id: string) => r.signals.find((s) => s.id === id)?.score ?? 0;
export const lum = (rgb: string) => {
  const m = rgb.match(/([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?/);
  if (!m || m[4] === '0') return 1; // transparent body = browser white
  const [r, g, b] = [m[1], m[2], m[3]].map(Number);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
// Small text (15px or less) letter-spaced 0.12em or wider: the spaced-out
// capitals of labels, buttons and nav. Counted from trackingBySize.
export const trackedSmall = (r: Row) => Object.entries(r.facts.trackingBySize ?? {}).reduce((n, [size, vals]) =>
  +size > 15 ? n : n + (vals as string[]).filter((v) => /px$/.test(v) && parseFloat(v) / +size >= 0.12).length, 0);
export const medianHue = (h: number[]) => (h.length ? [...h].sort((a, b) => a - b)[Math.floor(h.length / 2)] : -1);
// Monospace or pixel faces used for interface text: the "terminal" costume
// generated sites put on labels, counters and buttons (IBM Plex Mono, Space
// Mono, JetBrains, VT323, Press Start...). Counts text elements set in one.
const MONO = /mono|courier|consolas|menlo|vt323|press start|pixel|silkscreen|code\b|fira code|ocr/i;
export const monoText = (r: Row) => Object.entries(r.facts.fontFamilies ?? {})
  .filter(([f]) => MONO.test(f.split(',')[0])).reduce((n, [, c]) => n + (c as number), 0);
// Middle-dot separators between short facts: "DIVE #149 · STREAK 0".
export const dotSeps = (r: Row) => ((r.facts.layout?.text || '').match(/\S ?[·•] ?\S/g) || []).length;
// Zero-padded step or section numbers: 01, 02, 03 standing on their own.
export const zeroPadded = (r: Row) => new Set((r.facts.layout?.text || '').match(/(?<![\d.,:/$#])0[1-9](?![\d.,:%/])/g) || []).size;


// ---- Copy helpers ----------------------------------------------------------
const wordCount = (t: string) => (t.match(/\S+/g) || []).length;
export const per1k = (t: string, re: RegExp) => 1000 * (t.match(re) || []).length / Math.max(1, wordCount(t));
export const isTitleCase = (h: string) => {
  const w = h.split(/\s+/).filter((x) => /^[A-Za-z]/.test(x) && x.length > 3);
  return w.length >= 2 && w.filter((x) => /^[A-Z]/.test(x)).length / w.length >= 0.8 && h !== h.toUpperCase();
};
export const headTitleShare = (r: Row) => {
  const h = (r.facts.headingText || []).map((x: string) => x.replace(/\s+/g, ' ').trim()).filter((x: string) => x && !/cookie/i.test(x));
  return h.length >= 3 ? h.filter(isTitleCase).length / h.length : 0;
};
export const GLOSS = ['crafted', 'curated', 'thoughtfully', 'meticulously', 'stunning', 'gorgeous', 'beautifully', 'elegant', 'ai-powered', 'ai-driven', 'cutting-edge', 'next-generation', 'state-of-the-art', 'unleash', 'supercharge', 'elevate', 'seamless', 'seamlessly', 'effortless', 'effortlessly'];
export const glossWords = (t: string) => [...new Set((t.toLowerCase().match(/\b[a-z][a-z-]+\b/g) || []).filter((w) => GLOSS.includes(w)))];

export const COPY: [string, RegExp][] = [
  ['transform', /\btransform(s|ing)? (your|how)\b/i],
  ['revolutionise', /\brevolutioni[sz]/i],
  ['unlock', /\bunlock\b/i],
  ['elevate', /\belevate\b/i],
  ['seamless', /\bseamless(ly)?\b/i],
  ['effortless', /\beffortless(ly)?\b/i],
  ['supercharge', /\bsupercharge/i],
  ['empower', /\bempower/i],
  ['in seconds', /\bin (seconds|minutes)\b/i],
  ['ai-powered', /\bAI[- ]powered\b/i],
  ['all-in-one', /\ball[- ]in[- ]one\b/i],
  ['journey', /\bjourney\b/i],
  ['next level', /\bnext[- ]level\b/i],
];

export const FEATURES: { id: string; label: string; test: (r: Row) => boolean }[] = [
  // Typography
  { id: 'font-generic-sans', label: 'Body face is Inter, Geist or system-ui',
    test: (r) => /^(inter|geist|system-ui|-apple-system|ui-sans-serif)/i.test(firstFace(topFamily(r))) },
  { id: 'font-single', label: 'One typeface on the whole page',
    test: (r) => Object.keys(r.facts.fontFamilies).map(firstFace).filter((v, i, a) => a.indexOf(v) === i).length === 1 },
  { id: 'weights-round', label: 'Every font weight is a round default (400/500/600/700)',
    test: (r) => sig(r, 'font-weight') >= 0.85 },
  { id: 'tracking-default', label: 'All letter-spacing is normal or a stock utility value',
    test: (r) => sig(r, 'tracking') >= 0.9 },
  { id: 'sizes-on-scale', label: 'Almost every font size is on the Tailwind scale',
    test: (r) => sig(r, 'font-size') >= 0.85 },
  { id: 'radii-on-scale', label: 'Corner radii are on the Tailwind scale',
    test: (r) => sig(r, 'radius') >= 0.6 },
  // Hero composition
  { id: 'h1-centered', label: 'Hero headline is centred', test: (r) => r.facts.layout.h1Centered },
  { id: 'h1-gradient', label: 'Gradient-filled headline text',
    test: (r) => r.facts.layout.h1Gradient || r.facts.gradientTextCount >= 1 },
  { id: 'pill-above-h1', label: 'Pill badge directly above the headline', test: (r) => r.facts.layout.pillAboveH1 },
  { id: 'no-hero-image', label: 'No image above the fold', test: (r) => r.facts.layout.imgInFold === 0 },
  // Surfaces
  { id: 'gradient-bgs', label: 'Three or more gradient backgrounds', test: (r) => r.facts.layout.gradientBgCount >= 3 },
  { id: 'glass', label: 'Glassmorphism (backdrop blur)', test: (r) => r.facts.layout.blurCount >= 1 },
  { id: 'dark-page', label: 'Dark page background', test: (r) => lum(r.facts.layout.bodyBg) < 0.2 },
  { id: 'accent-purple', label: 'Accent colour is violet/purple (hue 245-300)',
    test: (r) => { const h = medianHue(r.facts.layout.accentHues); return h >= 245 && h <= 300; } },
  { id: 'accent-blue', label: 'Accent colour is blue/indigo (hue 200-245)',
    test: (r) => { const h = medianHue(r.facts.layout.accentHues); return h >= 200 && h < 245; } },
  // Structure
  { id: 'three-col-grid', label: 'A three-column grid of items', test: (r) => r.facts.layout.threeColGrids >= 1 },
  { id: 'many-cards', label: 'Six or more bordered/shadowed cards', test: (r) => r.facts.layout.cardLike >= 6 },
  { id: 'lucide-icons', label: 'Lucide icon set (3+ icons)', test: (r) => r.facts.layout.lucideIcons >= 3 },
  { id: 'emoji-headings', label: 'Emoji in headings', test: (r) => r.facts.layout.emojiHeadings >= 1 },
  { id: 'utility-css', label: 'Tailwind utility classes dominate the markup',
    test: (r) => {
      const t = r.facts.classTokens, n = total(t);
      const tw = Object.entries(t).filter(([k]) => /^(?:[a-z]+:)*(?:flex|grid|items-|justify-|gap-|p[xytblr]?-|m[xytblr]?-|text-|bg-|rounded|w-|h-|max-w-|border|shadow|font-|leading-|tracking-)/.test(k))
        .reduce((a, [, v]) => a + v, 0);
      return n > 50 && tw / n > 0.35;
    } },
  // Copy
  { id: 'copy-buzz', label: 'Two or more stock AI-copy phrases',
    test: (r) => COPY.filter(([, re]) => re.test(r.facts.layout.text)).length >= 2 },
  { id: 'copy-stats', label: 'A "10K+ users / 99% satisfaction" stats row',
    test: (r) => (r.facts.layout.text.match(/\b\d[\d,.]*\s?[kKmM]?\+|\b\d{2,3}%/g) || []).length >= 3 },
  { id: 'copy-rights', label: '"© 2025 … All rights reserved" footer',
    test: (r) => /©\s?20\d\d.{0,60}all rights reserved/i.test(r.facts.layout.text) },
  // Rhythm, copy shape and spacing system (v2 extractor; found by bin/discover.ts)
  { id: 'hl-period', label: 'Headline ends with a full stop', test: (r) => !!r.facts.rhythm?.headline.endsPeriod },
  { id: 'lede-long', label: 'Subheading runs past 24 words', test: (r) => (r.facts.rhythm?.lede?.words ?? 0) > 24 },
  { id: 'lede-loose', label: 'Subheading set loose (line-height 1.5+)', test: (r) => (r.facts.rhythm?.lede?.lineHeight ?? 0) >= 1.5 },
  { id: 'lede-grey', label: 'Subheading greyed out against the headline', test: (r) => (r.facts.rhythm?.lede?.lumDiff ?? 0) >= 0.15 },
  { id: 'eyebrows', label: 'Small labels above section headings (2+)', test: (r) => (r.facts.rhythm?.eyebrows ?? 0) >= 2 },
  { id: 'tracked-caps', label: 'Small text spaced out wide (3+ labels, buttons or nav items)', test: (r) => trackedSmall(r) >= 3 },
  { id: 'mono-ui', label: 'Interface text in a monospace or pixel font (5+ elements)', test: (r) => monoText(r) >= 5 },
  { id: 'mono-tracked', label: 'Monospace text plus wide letter-spacing (the "terminal" look)', test: (r) => monoText(r) >= 3 && trackedSmall(r) >= 3 },
  { id: 'dot-seps', label: 'Middle-dot separators between facts (3+ "a · b")', test: (r) => dotSeps(r) >= 3 },
  { id: 'zero-pad', label: 'Zero-padded numbering (01, 02, 03)', test: (r) => zeroPadded(r) >= 3 },
  { id: 'h2-period', label: 'Section headings end with full stops', test: (r) => (r.facts.rhythm?.h2Period ?? 0) >= 0.5 },
  { id: 'emdash', label: 'Heavy em-dash use in copy', test: (r) => !!r.facts.rhythm && r.facts.rhythm.emDashes / Math.max(1, r.facts.layout.text.length) * 1000 >= 0.6 },
  { id: 'container-tw', label: 'Content widths on Tailwind max-w steps', test: (r) => {
    const c = r.facts.rhythm?.containers ?? {}, n = total(c);
    return n > 0 && Object.entries(c).filter(([k]) => [320, 384, 448, 512, 576, 640, 672, 768, 896, 1024, 1152, 1280, 1400, 1536].includes(+k)).reduce((a, [, v]) => a + (v as number), 0) / n >= 0.7; } },
  { id: 'spacing-grid', label: 'All spacing locked to a 4px grid', test: (r) => {
    const sp = r.facts.rhythm?.spacing ?? {}, n = total(sp);
    return n > 0 && Object.entries(sp).filter(([k]) => +k % 4 !== 0).reduce((a, [, v]) => a + (v as number), 0) / n < 0.12; } },
  { id: 'section-pad-big', label: 'Oversized section padding (96px+)', test: (r) => {
    const s = (r.facts.rhythm?.sectionPad ?? []).filter((x: number) => x > 0).sort((a: number, b: number) => a - b);
    return s.length > 0 && s[Math.floor(s.length / 2)] >= 96; } },
  // Structure and content (v3 extractor): the biggest separators against 600+ established sites
  { id: 'few-images', label: 'Few or no images (under 8 on the page)', test: (r) => (r.facts.rhythm?.structure?.images ?? 99) < 8 },
  { id: 'thin-footer', label: 'Thin footer (under 10 links)', test: (r) => (r.facts.rhythm?.structure?.footerLinks ?? 99) < 10 },
  { id: 'no-logo-strip', label: 'No customer-logo strip', test: (r) => r.facts.rhythm?.structure ? !r.facts.rhythm.structure.logoStrip : false },
  { id: 'sparse-fold', label: 'Sparse first screen (under 100 elements)', test: (r) => (r.facts.rhythm?.structure?.foldEls ?? 999) < 100 },
  // Copywriting (bin/copy.ts): AI copy vs 596 established sites
  { id: 'head-title', label: 'Headings in Title Case', test: (r) => headTitleShare(r) >= 0.4 },
  { id: 'copy-ready', label: '"Ready to…?" closing call to action', test: (r) => /\bready to [a-z]+[^.?!]{0,40}\?/i.test(r.facts.layout.text) },
  { id: 'copy-everything', label: '"Everything you need" / "all-in-one"', test: (r) => /\b(everything you need|all[- ]in[- ]one)\b/i.test(r.facts.layout.text) },
  { id: 'copy-gloss', label: 'Gloss words (crafted, curated, stunning, AI-powered…)', test: (r) => glossWords(r.facts.layout.text).length >= 1 },
  { id: 'copy-how', label: 'A "How it works" section', test: (r) => /\bhow it works\b/i.test(r.facts.layout.text) },
  { id: 'copy-faq', label: 'An FAQ section on the landing page', test: (r) => /\b(faq|frequently asked)/i.test((r.facts.headingText || []).join(' ')) },
  { id: 'copy-counts', label: 'Counting in words ("two", "three", "four"…) 3+ times', test: (r) => (r.facts.layout.text.match(/\b(two|three|four|five|six|seven|eight|nine|ten)\b/gi) || []).length >= 3 },
  { id: 'copy-hedges', label: 'Plain-spoken filler (still, nothing, actually, until…)', test: (r) => new Set((r.facts.layout.text.toLowerCase().match(/\b(still|nothing|actually|until|just|never|anyone|someone)\b/g) || [])).size >= 4 },
  { id: 'copy-no-we', label: 'Barely speaks as a company (we/our under 5 per 1,000 words)', test: (r) => per1k(r.facts.layout.text, /\b(we|our|us|we're|we've)\b/gi) < 5 },
  { id: 'copy-no-names', label: 'Few named things (customers, products, people)', test: (r) => per1k(r.facts.layout.text, /(?<=[a-z,] )[A-Z][a-z]+/g) < 110 },
  { id: 'hl-long', label: 'Headline runs past 7 words', test: (r) => (r.facts.rhythm?.headline.words ?? 0) > 7 },
  { id: 'btn-pill', label: 'Buttons are full pills', test: (r) => {
    const b = (r.facts.rhythm?.buttons ?? []).filter((x: any) => x.h > 0);
    return b.length > 0 && b.filter((x: any) => x.r >= x.h / 2 - 1).length / b.length >= 0.5; } },
];

