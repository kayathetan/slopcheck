import type { PageFacts } from './types.js';

/**
 * Runs INSIDE the page. Collects raw facts only - no scoring, no opinions.
 *
 * Everything here comes from getComputedStyle rather than the stylesheet,
 * because the question is what a visitor actually sees. A site can declare
 * a variable type scale and still render four sizes.
 */
export function collectFacts(): Omit<PageFacts, 'url'> {
  const bump = (m: Record<string, number>, k: string) => {
    if (k) m[k] = (m[k] || 0) + 1;
  };

  const fontFamilies: Record<string, number> = {};
  const fontWeights: Record<string, number> = {};
  const fontSizes: Record<string, number> = {};
  const trackingBySize: Record<string, string[]> = {};
  const colors: Record<string, number> = {};
  const backgrounds: Record<string, number> = {};
  const radii: Record<string, number> = {};
  const shadows: Record<string, number> = {};
  const gridTemplates: Record<string, number> = {};
  const classTokens: Record<string, number> = {};
  const headingText: string[] = [];
  let gradientTextCount = 0;

  const els = Array.from(document.body.querySelectorAll('*'));

  for (const el of els) {
    const cs = getComputedStyle(el);

    // Only count type facts for elements that actually render text, or a
    // page of empty divs would drown the real signal.
    const ownText = Array.from(el.childNodes)
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent || '')
      .join('')
      .trim();

    if (ownText.length > 1) {
      bump(fontFamilies, cs.fontFamily);
      bump(fontWeights, cs.fontWeight);
      const size = parseFloat(cs.fontSize).toString();
      bump(fontSizes, size);
      (trackingBySize[size] ||= []).push(cs.letterSpacing);
      bump(colors, cs.color);
    }

    if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
      bump(backgrounds, cs.backgroundColor);
    }
    if (cs.borderRadius && cs.borderRadius !== '0px') bump(radii, cs.borderRadius);
    if (cs.boxShadow && cs.boxShadow !== 'none') bump(shadows, cs.boxShadow);
    if (cs.display === 'grid' && cs.gridTemplateColumns) {
      bump(gridTemplates, cs.gridTemplateColumns);
    }
    // Gradient-filled text: a near-universal tell when combined with others.
    if (
      (cs.webkitBackgroundClip === 'text' || (cs as any).backgroundClip === 'text') &&
      cs.backgroundImage.includes('gradient')
    ) {
      gradientTextCount++;
    }

    if (typeof el.className === 'string') {
      for (const t of el.className.split(/\s+/)) if (t) bump(classTokens, t);
    }
    if (/^H[1-3]$/.test(el.tagName)) {
      const t = (el.textContent || '').trim();
      if (t) headingText.push(t.slice(0, 120));
    }
  }

  // ---- Layout and composition facts -------------------------------------
  // The type/shape facts above say whether values came off a scale. These
  // say whether the PAGE came off a template: the hero, the badge, the
  // three cards, the purple glow. Each is a plain observation, scored later.
  const vh = window.innerHeight;
  const inFold = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.top < vh && r.bottom > 0 && r.width > 0 && r.height > 0;
  };
  const h1 = document.querySelector('h1');
  const h1cs = h1 ? getComputedStyle(h1) : null;
  const h1Rect = h1?.getBoundingClientRect();

  // A short, fully rounded element sitting just above the H1: the "✨ New"
  // pill that opens most generated heroes.
  let pillAboveH1 = false;
  if (h1Rect) {
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom > h1Rect.top || h1Rect.top - r.bottom > 80 || r.height > 48 || r.height < 14) continue;
      const cs = getComputedStyle(el);
      const rad = parseFloat(cs.borderTopLeftRadius);
      const txt = (el.textContent || '').trim();
      if (rad >= r.height / 2 - 1 && txt.length > 2 && txt.length < 60 &&
          (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.borderTopWidth !== '0px')) {
        pillAboveH1 = true; break;
      }
    }
  }

  let gradientBgCount = 0, blurCount = 0, lucideIcons = 0, svgCount = 0, imgInFold = 0, cardLike = 0;
  let threeColGrids = 0;
  const hues: number[] = [];
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (/gradient\(/.test(cs.backgroundImage) && !(cs.webkitBackgroundClip === 'text')) gradientBgCount++;
    if (cs.backdropFilter && cs.backdropFilter !== 'none') blurCount++;
    const cls = typeof el.className === 'string' ? el.className : (el.getAttribute('class') || '');
    if (el.tagName.toLowerCase() === 'svg') { svgCount++; if (/lucide/.test(cls)) lucideIcons++; }
    if (el.tagName === 'IMG' && inFold(el)) imgInFold++;
    if (cs.display === 'grid') {
      const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length;
      if (cols === 3 && el.children.length >= 3) threeColGrids++;
    }
    // A card: bordered or shadowed, rounded, a box with a heading inside.
    if (parseFloat(cs.borderTopLeftRadius) >= 8 &&
        (cs.boxShadow !== 'none' || cs.borderTopWidth !== '0px') &&
        el.querySelector('h3, h4') && el.getBoundingClientRect().width < window.innerWidth * 0.5) cardLike++;
    // Accent hues: saturated colours on buttons and links.
    const m = cs.backgroundColor.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)/);
    if (m && (el.tagName === 'BUTTON' || el.tagName === 'A')) {
      const [r, g, b] = [m[1], m[2], m[3]].map(Number).map((v) => v / 255);
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (d > 0.25) {
        const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        hues.push(Math.round(((h * 60) + 360) % 360));
      }
    }
  }

  const bodyBg = getComputedStyle(document.body).backgroundColor;
  const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
  const text = (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 8000);
  const emojiHeadings = headingText.filter((t) => /\p{Extended_Pictographic}/u.test(t)).length;

  const layout = {
    h1Text: (h1?.textContent || '').trim().slice(0, 160),
    h1Centered: h1cs ? h1cs.textAlign === 'center' : false,
    h1SizePx: h1cs ? parseFloat(h1cs.fontSize) : 0,
    h1Gradient: h1 ? /gradient/.test(getComputedStyle(h1).backgroundImage) ||
      !!h1.querySelector('[class*="gradient"], [style*="gradient"]') : false,
    pillAboveH1,
    gradientBgCount,
    blurCount,
    lucideIcons,
    svgCount,
    imgInFold,
    cardLike,
    threeColGrids,
    accentHues: hues,
    bodyBg: bodyBg === 'rgba(0, 0, 0, 0)' ? htmlBg : bodyBg,
    sectionCount: document.querySelectorAll('section').length,
    h2Count: document.querySelectorAll('h2').length,
    emojiHeadings,
    pageHeight: document.documentElement.scrollHeight,
    text,
    generator: (document.querySelector('meta[name="generator"]') as HTMLMetaElement | null)?.content || '',
    scripts: Array.from(document.scripts).map((s) => s.src).filter(Boolean).slice(0, 40),
  };

  const webfonts = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
    .map((l) => (l as HTMLLinkElement).href)
    .filter((h) => /fonts\.googleapis|typekit|fonts\.bunny|use\.typekit/.test(h));

  return {
    title: document.title,
    fontFamilies,
    fontWeights,
    fontSizes,
    trackingBySize,
    colors,
    backgrounds,
    radii,
    shadows,
    gridTemplates,
    classTokens,
    headingText,
    gradientTextCount,
    elementCount: els.length,
    webfonts,
    layout,
  };
}
