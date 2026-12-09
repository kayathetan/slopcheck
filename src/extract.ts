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


  // ---- Rhythm and structure ---------------------------------------------
  // How the page is SPACED and BUILT, not just what values it uses: the
  // heading-to-subheading gap, the lede's measure and greyness, spacing
  // steps, hairline panels, pill chips, how evenly stacked things sit, and
  // the shape of the headline copy. Raw numbers; the miner decides.
  const rhythm = (() => {
    const px = (v: string) => parseFloat(v) || 0;
    const vis = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const lumOf = (c: string) => {
      const m = c.match(/([\d.]+), ([\d.]+), ([\d.]+)/);
      if (!m) return 0;
      const [r, g, b] = [m[1], m[2], m[3]].map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    };
    const spacing: Record<string, number> = {};
    const containers: Record<string, number> = {};
    const sectionPad: number[] = [];
    let hairlinePanels = 0, hairlineCards = 0, pills = 0, eyebrows = 0, labels = 0, inputs = 0;
    const buttons: { r: number; py: number; px: number; w: string; h: number }[] = [];
    const gapCVs: number[] = [];
    for (const el of els) {
      if (!vis(el)) continue;
      const cs = getComputedStyle(el), r = el.getBoundingClientRect();
      for (const v of [cs.paddingTop, cs.paddingBottom, cs.paddingLeft, cs.paddingRight, cs.marginTop, cs.marginBottom, cs.rowGap, cs.columnGap]) {
        const n = px(v); if (n > 0 && n < 400) bump(spacing, String(Math.round(n * 2) / 2));
      }
      if (cs.maxWidth !== 'none' && px(cs.maxWidth) > 300) bump(containers, String(Math.round(px(cs.maxWidth))));
      if (el.tagName === 'SECTION' || (el.parentElement && el.parentElement.tagName === 'MAIN')) sectionPad.push(px(cs.paddingTop));
      const bw = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(px);
      const rad = px(cs.borderTopLeftRadius);
      if (bw.every((w) => w > 0 && w <= 1.5) && rad >= 10) { if (r.width >= 480) hairlinePanels++; else if (r.width >= 140 && r.height >= 80) hairlineCards++; }
      const txt = (el.textContent || '').trim();
      if (rad >= r.height / 2 - 1 && r.height >= 22 && r.height <= 52 && txt.length > 0 && txt.length <= 32 && el.children.length <= 2 &&
          (bw[0] > 0 || cs.backgroundColor !== 'rgba(0, 0, 0, 0)')) pills++;
      if ((el.tagName === 'BUTTON' || (el.tagName === 'A' && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && px(cs.paddingLeft) >= 10)) && txt.length < 40)
        buttons.push({ r: rad, py: px(cs.paddingTop), px: px(cs.paddingLeft), w: cs.fontWeight, h: Math.round(r.height) });
      if (el.tagName === 'LABEL') labels++;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') inputs++;
      // Even spacing: stacked children of a column container, gaps between them.
      const kids = Array.from(el.children).filter(vis);
      if (kids.length >= 3 && (cs.flexDirection === 'column' || cs.display === 'block' || cs.display === 'grid')) {
        const rs = kids.map((k) => k.getBoundingClientRect());
        const stacked = rs.every((x, i) => i === 0 || x.top >= rs[i - 1].bottom - 1);
        if (stacked) {
          const gaps = rs.slice(1).map((x, i) => x.top - rs[i].bottom).filter((g) => g >= 0);
          if (gaps.length >= 2) {
            const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
            if (mean >= 4) gapCVs.push(Math.sqrt(gaps.reduce((a, g) => a + (g - mean) ** 2, 0) / gaps.length) / mean);
          }
        }
      }
    }
    // Eyebrows: a short small line directly above an h2.
    for (const h2 of Array.from(document.querySelectorAll('h2'))) {
      // Skip up to two decorative siblings with no text (a divider line).
      let prev = h2.previousElementSibling, hops = 0;
      while (prev && hops < 2 && !(prev.textContent || '').trim()) { prev = prev.previousElementSibling; hops++; }
      if (!prev || !vis(prev)) continue;
      const pcs = getComputedStyle(prev), t = (prev.textContent || '').trim();
      if (t.length > 0 && t.length < 40 && px(pcs.fontSize) <= 15) eyebrows++;
    }
    // Hero: h1, then the lede and the gap between them.
    let lede: any = null;
    if (h1) {
      const hb = h1.getBoundingClientRect(), h1c = getComputedStyle(h1);
      const cands = els.filter((e) => {
        if (!vis(e) || e === h1 || h1.contains(e) || e.contains(h1)) return false;
        const own = Array.from(e.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent || '').join('').trim();
        const rr = e.getBoundingClientRect();
        return own.length >= 40 && rr.top >= hb.bottom - 2 && rr.top - hb.bottom < 260;
      }).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      const l = cands[0];
      if (l) {
        const lcs = getComputedStyle(l), lr = l.getBoundingClientRect(), fs = px(lcs.fontSize);
        const words = (l.textContent || '').trim().split(/\s+/).length;
        lede = {
          gapPx: Math.round(lr.top - hb.bottom), gapRel: +((lr.top - hb.bottom) / px(h1c.fontSize)).toFixed(3),
          sizePx: fs, sizeRatio: +(px(h1c.fontSize) / fs).toFixed(2), words,
          widthCh: Math.round(lr.width / (fs * 0.5)), lineHeight: +(px(lcs.lineHeight) / fs).toFixed(2) || 0,
          lumDiff: +Math.abs(lumOf(lcs.color) - lumOf(h1c.color)).toFixed(3),
          centred: lcs.textAlign === 'center',
        };
      }
    }

    // Structure: what real sites carry that templates skip.
    const navEl = document.querySelector('header nav, nav, header');
    const navLinks = navEl ? Array.from(navEl.querySelectorAll('a')).filter(vis).length : 0;
    const footEl = document.querySelector('footer');
    const footerLinks = footEl ? Array.from(footEl.querySelectorAll('a')).filter(vis).length : 0;
    const imgs = Array.from(document.querySelectorAll('img, picture, video, canvas')).filter(vis);
    const bigImgs = imgs.filter((e) => { const r = e.getBoundingClientRect(); return r.width * r.height > 40000; }).length;
    // logo strip: a row of 4+ small images/svgs sharing a top edge
    let logoStrip = false;
    for (const el of els) {
      const k = Array.from(el.children).filter(vis);
      if (k.length < 4) continue;
      const rs = k.map((x) => x.getBoundingClientRect());
      const small = k.filter((x, i) => (x.tagName === 'IMG' || x.tagName === 'svg' || x.querySelector('img, svg')) && rs[i].height < 80 && rs[i].width < 260);
      if (small.length >= 4 && rs.every((r) => Math.abs(r.top - rs[0].top) < 8)) { logoStrip = true; break; }
    }
    let heroSplit = false, foldText = 0, foldEls = 0, ctas = 0;
    if (h1) {
      const hb = h1.getBoundingClientRect();
      heroSplit = imgs.some((e) => { const r = e.getBoundingClientRect(); return r.width * r.height > 60000 && r.top < hb.bottom + 200 && r.bottom > hb.top - 200 && (r.left > hb.right - 40 || r.right < hb.left + 40); });
    }
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top >= vh || r.bottom <= 0 || !r.width) continue;
      foldEls++;
      const own = Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent || '').join('').trim();
      foldText += own.length;
      const cs = getComputedStyle(el);
      if ((el.tagName === 'A' || el.tagName === 'BUTTON') && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && own.length > 1 && own.length < 30 && r.height >= 28) ctas++;
    }
    const secBgs = Array.from(document.querySelectorAll('section, main > *, body > div > *')).filter(vis).slice(0, 30)
      .map((e) => getComputedStyle(e).backgroundColor).filter((c) => c !== 'rgba(0, 0, 0, 0)');
    const structure = { navLinks, footerLinks, images: imgs.length, bigImgs, logoStrip, heroSplit, foldText, foldEls, ctasFold: ctas, sectionBgs: new Set(secBgs).size };
    const h1t = (h1?.textContent || '').trim().replace(/\s+/g, ' ');
    const headline = {
      words: h1t ? h1t.split(' ').length : 0,
      sentences: h1t.split(/[.!?]+/).filter((x) => x.trim()).length,
      endsPeriod: /\.$/.test(h1t),
      comma: /,/.test(h1t),
      dash: /[—–]/.test(h1t),
      your: /\byour\b/i.test(h1t),
      imperative: /^(find|build|create|turn|get|make|start|launch|grow|ship|meet|discover|transform|unlock|stop|track|write|design|manage|save|own)\b/i.test(h1t),
    };
    const h2s = Array.from(document.querySelectorAll('h2')).map((h) => (h.textContent || '').trim()).filter(Boolean);
    const lh1 = h1 ? px(getComputedStyle(h1).lineHeight) / (px(getComputedStyle(h1).fontSize) || 1) : 0;
    const h2c = Array.from(document.querySelectorAll('h2')).filter(vis);
    return {
      spacing, containers, sectionPad, hairlinePanels, hairlineCards, pills, eyebrows, labels, inputs, buttons: buttons.slice(0, 30),
      gapCVs, lede, headline, h1LineHeight: +lh1.toFixed(2),
      h2Centred: h2c.length ? h2c.filter((h) => getComputedStyle(h).textAlign === 'center').length / h2c.length : 0,
      h2Period: h2s.length ? h2s.filter((t) => /\.$/.test(t)).length / h2s.length : 0,
      h2Words: h2s.map((t) => t.split(/\s+/).length),
      emDashes: ((document.body.innerText || '').match(/—/g) || []).length,
      structure,
    };
  })();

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
    rhythm,
  };
}
