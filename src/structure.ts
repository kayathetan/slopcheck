/**
 * Runs INSIDE the page. Measures how a page is put together rather than how
 * it is styled: the sequence of sections, what each one is, how it is
 * aligned, how many columns and cards it uses, whether anything breaks the
 * grid. For app screens it also measures dashboard furniture (sidebar, stat
 * cards, charts, tables) and stock demo data.
 *
 * Returns numbers and short labels only, never page text, so the output can
 * be committed as derived data.
 */
export type SectionFacts = {
  kind: string;            // hero | nav | logos | grid | split | stats | quotes | pricing | faq | cta | footer | media | text | app
  top: number; h: number;
  centred: boolean;        // the section's heading is centred
  intro: boolean;          // centred heading followed by a lighter, centred paragraph
  cols: number;            // items in the main repeated row (0 if none)
  cards: boolean;          // those items are boxed (border, fill or shadow)
  icons: boolean;          // each item starts with a small icon
  equal: boolean;          // the items are the same width
  split: string;           // '' | 'media-left' | 'media-right' (two-column text + media)
  ratio: number;           // wider/narrower column in a split (1 = 50/50)
  media: number;           // share of the section's area covered by images/video/canvas
  words: number;
  bg: string;              // background colour that paints this band
  breaks: boolean;         // something overflows the band or is rotated/overlapping
  leftEdges: number;       // distinct left edges of text blocks (alignment variety)
  width: number;           // width of the widest content block
};

export type StructureFacts = {
  vw: number; vh: number; pageH: number;
  sections: SectionFacts[];
  dash: {
    sidebar: boolean; sidebarW: number; topbarSearch: boolean; avatar: boolean;
    kpiRow: number;            // stat cards in the widest row of big numbers
    kpiIconCorner: boolean;    // stat cards with a small icon in the top-right
    deltaFromLast: number;     // "+20.1% from last month"-style lines
    deltaColoured: number;     // percentage changes painted green/red
    welcome: boolean;          // "Welcome back"
    charts: { recharts: number; canvas: number; svg: number; apex: number; echarts: number };
    tables: number; tableRows: number; badges: number;
    stockData: number;         // shadcn example values and names
    cardShare: number;         // share of the first screen inside boxed cards
    radiusKinds: number;       // distinct border radii among boxed cards
    tabular: boolean;          // numbers set with tabular figures
    numbersFirstScreen: number;
    monoNumbers: boolean;
  };
};

export function collectStructure(): StructureFacts {
  const vw = innerWidth, vh = innerHeight;
  const pageH = document.documentElement.scrollHeight;
  const R = (el: Element) => el.getBoundingClientRect();
  const absTop = (el: Element) => R(el).top + scrollY;
  const visible = (el: Element) => {
    const cs = getComputedStyle(el), r = R(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && r.width > 0 && r.height > 0;
  };
  const text = (el: Element) => ((el as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim();
  const words = (s: string) => (s ? s.split(' ').length : 0);
  const rgb = (c: string) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = (c: string) => { const [r, g, b] = rgb(c); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const opaque = (c: string) => { const v = rgb(c); return v.length >= 3 && (v.length < 4 || v[3] > 0.5); };
  const boxed = (el: Element) => {
    const cs = getComputedStyle(el);
    const border = ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat((cs as any)[`border${s}Width`]) > 0 && opaque((cs as any)[`border${s}Color`])).length >= 3;
    const shadow = cs.boxShadow !== 'none';
    const pbg = el.parentElement ? getComputedStyle(el.parentElement).backgroundColor : '';
    const fill = opaque(cs.backgroundColor) && cs.backgroundColor !== pbg;
    return border || shadow || fill;
  };
  const isMedia = (el: Element) => /^(IMG|VIDEO|CANVAS|PICTURE|IFRAME)$/.test(el.tagName) || (el.tagName === 'svg' && R(el).width > 120 && R(el).height > 120)
    || (getComputedStyle(el).backgroundImage.startsWith('url(') && R(el).width > 160 && R(el).height > 120);

  // ---- Find the page's vertical bands ------------------------------------
  // Descend through single-child wrappers, then expand any child that is
  // itself a stack of full-width bands (a <main> holding the sections).
  const wide = (el: Element) => R(el).width >= vw * 0.6;
  const stackOf = (el: Element): Element[] => Array.from(el.children).filter((c) => visible(c) && wide(c) && R(c).height >= 60);
  let root: Element = document.body;
  for (let i = 0; i < 8; i++) { const k = stackOf(root); if (k.length === 1) root = k[0]; else break; }
  const bands: Element[] = [];
  const expand = (el: Element, depth: number) => {
    const kids = stackOf(el).sort((a, b) => R(a).top - R(b).top);
    const tall = R(el).height > vh * 1.4 && depth < 7;
    // Mostly stacked: most kids start below where the previous one ended.
    const stacked = kids.filter((k, i) => i === 0 || R(k).top >= R(kids[i - 1]).bottom - 24).length;
    if (tall && kids.length === 1) expand(kids[0], depth + 1);
    else if (tall && kids.length >= 2 && stacked >= kids.length * 0.7) kids.forEach((k) => expand(k, depth + 1));
    else bands.push(el);
  };
  stackOf(root).forEach((k) => expand(k, 0));
  if (!bands.length) bands.push(root);

  const textBlocks = (el: Element) => Array.from(el.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,a,button,span')).filter((e) => {
    if (!visible(e)) return false;
    const own = Array.from(e.childNodes).some((n) => n.nodeType === 3 && (n.textContent || '').trim().length > 2);
    return own;
  });

  // The widest row of 2+ same-top siblings: the section's "grid".
  function mainRow(el: Element) {
    let best: { items: Element[]; area: number } | null = null;
    for (const p of Array.from(el.querySelectorAll('*'))) {
      const kids = Array.from(p.children).filter((c) => visible(c) && R(c).width > 80 && R(c).height > 40);
      if (kids.length < 2 || kids.length > 12) continue;
      const tops = kids.map((k) => Math.round(R(k).top));
      const row = kids.filter((k, i) => Math.abs(tops[i] - tops[0]) < 12);
      if (row.length < 2) continue;
      const area = row.reduce((a, k) => a + R(k).width * R(k).height, 0);
      if (!best || area > best.area) best = { items: row, area };
    }
    return best?.items || [];
  }

  const sections: SectionFacts[] = bands.map((b, idx) => {
    const r = R(b), t = text(b), w = words(t);
    const cs = getComputedStyle(b);
    let bg = cs.backgroundColor;
    if (!opaque(bg)) { let p: Element | null = b.parentElement; while (p && !opaque(getComputedStyle(p).backgroundColor)) p = p.parentElement; bg = p ? getComputedStyle(p).backgroundColor : 'rgb(255, 255, 255)'; }

    const h = b.querySelector('h1,h2,h3');
    let centred = false, intro = false;
    if (h && visible(h)) {
      const hr = R(h), hc = getComputedStyle(h);
      const mid = hr.left + hr.width / 2;
      centred = hc.textAlign === 'center' || (Math.abs(mid - (r.left + r.width / 2)) < 24 && hr.width < r.width * 0.8 && hc.textAlign !== 'left' && hc.textAlign !== 'start');
      if (centred) {
        // the next paragraph-ish block after the heading
        const after = Array.from(b.querySelectorAll('p, div')).find((p) => visible(p) && R(p).top >= hr.bottom - 2 && R(p).top < hr.bottom + 80 && text(p).length > 30 && !p.querySelector('h1,h2,h3'));
        if (after) {
          const pc = getComputedStyle(after);
          // a centred paragraph in a quieter colour than the heading
          intro = pc.textAlign === 'center' && pc.color !== hc.color;
        }
      }
    }

    const row = mainRow(b);
    const ws = row.map((k) => R(k).width);
    const mean = ws.reduce((a, x) => a + x, 0) / (ws.length || 1);
    const cv = ws.length ? Math.sqrt(ws.reduce((a, x) => a + (x - mean) ** 2, 0) / ws.length) / mean : 0;
    const cards = row.length >= 2 && row.filter(boxed).length >= row.length - 1;
    const icons = row.length >= 2 && row.filter((k) => {
      const first = Array.from(k.querySelectorAll('svg,img,i,span')).find((e) => visible(e) && R(e).width <= 64 && R(e).height <= 64 && R(e).width >= 12);
      return first && R(first).top - R(k).top < 60;
    }).length >= row.length - 1;

    // Two-column text + media split
    let split = '', ratio = 0;
    if (row.length === 2) {
      const m = row.map((k) => (isMedia(k) ? 1 : 0) + Array.from(k.querySelectorAll('img,video,canvas,picture,svg')).filter((e) => visible(e) && R(e).width * R(e).height > 0.5 * R(k).width * R(k).height).length);
      const tx = row.map((k) => words(text(k)));
      if (m[0] && !m[1] && tx[1] > 8) split = 'media-left';
      else if (m[1] && !m[0] && tx[0] > 8) split = 'media-right';
      ratio = +(Math.max(ws[0], ws[1]) / Math.min(ws[0], ws[1])).toFixed(2);
    }

    let mediaArea = 0;
    for (const e of Array.from(b.querySelectorAll('img,video,canvas,picture,iframe,svg,[style*="background-image"]'))) {
      if (!visible(e) || !isMedia(e)) continue;
      const er = R(e); mediaArea += Math.min(er.width, r.width) * Math.min(er.height, r.height);
    }
    const media = +Math.min(1, mediaArea / (r.width * r.height || 1)).toFixed(2);

    // Grid-breaking: rotated things, or boxes poking out of the band
    let breaks = false;
    for (const e of Array.from(b.querySelectorAll('*')).slice(0, 800)) {
      const ec = getComputedStyle(e);
      if (ec.transform !== 'none' && /matrix\(([^,]+),\s*([^,]+)/.test(ec.transform)) { const m = ec.transform.match(/matrix\(([^,]+),\s*([^,]+)/)!; if (Math.abs(+m[2]) > 0.02 && R(e).width > 60) { breaks = true; break; } }
      if (ec.position === 'absolute' && R(e).width > 120 && R(e).height > 80 && (R(e).top < r.top - 24 || R(e).bottom > r.bottom + 24)) { breaks = true; break; }
      if (parseFloat(ec.marginTop) < -40 && R(e).width > 120) { breaks = true; break; }
    }

    const tb = textBlocks(b);
    const lefts = new Set(tb.filter((e) => getComputedStyle(e).textAlign !== 'center').map((e) => Math.round(R(e).left / 8)));
    const width = Math.round(Math.max(0, ...tb.map((e) => R(e).width)));

    // Kind
    const tl = t.toLowerCase();
    let kind = 'text';
    const bigNums = tb.filter((e) => /^[$€£]?\d[\d,.]*\s*[%+kKmMbBx×]?\+?$/.test(text(e)) && parseFloat(getComputedStyle(e).fontSize) >= 24).length;
    const logos = Array.from(b.querySelectorAll('img,svg')).filter((e) => visible(e) && R(e).height <= 64 && R(e).width >= 40 && R(e).width <= 240).length;
    if (b.tagName === 'NAV' || (idx === 0 && r.height < 140)) kind = 'nav';
    else if (b.tagName === 'FOOTER' || (idx === bands.length - 1 && b.querySelectorAll('a').length >= 8)) kind = 'footer';
    else if (absTop(b) < vh * 0.6 || (b.querySelector('h1') && absTop(b) < vh * 1.2 && R(b.querySelector('h1')!).height > 30)) kind = 'hero';
    else if ((t.match(/[$€£]\s?\d[\d,.]*\s*(\/\s?(mo|month|yr|year|user|seat)\b|per (month|user|seat|year))/gi) || []).length >= 2 && row.length >= 2 && cards) kind = 'pricing';
    else if ((t.match(/\?/g) || []).length >= 3 && (b.querySelectorAll('details,[aria-expanded]').length >= 3 || /\bfaq|frequently asked|questions\b/i.test(tl))) kind = 'faq';
    else if (logos >= 4 && w < 40) kind = 'logos';
    else if (bigNums >= 3 && w < 120) kind = 'stats';
    else if ((t.match(/[“"]/g) || []).length >= 4 || b.querySelectorAll('blockquote').length >= 2) kind = 'quotes';
    else if (w < 60 && r.height < vh * 0.8 && b.querySelector('a,button') && h) kind = 'cta';
    else if (split) kind = 'split';
    else if (row.length >= 3) kind = 'grid';
    else if (media > 0.35) kind = 'media';

    return { kind, top: Math.round(absTop(b)), h: Math.round(r.height), centred, intro, cols: row.length, cards, icons, equal: row.length >= 2 && cv < 0.08,
      split, ratio, media, words: w, bg, breaks, leftEdges: lefts.size, width };
  });

  // ---- Dashboard furniture ------------------------------------------------
  const all = Array.from(document.body.querySelectorAll('*')).filter(visible);
  const sidebarEl = all.find((e) => { const r = R(e); return r.left < 8 && r.width >= 160 && r.width <= 340 && r.height >= vh * 0.8 && e.querySelectorAll('a,button').length >= 5; });
  const topbarSearch = !!all.find((e) => e.tagName === 'INPUT' && R(e).top < 120 && /search/i.test((e as HTMLInputElement).placeholder + (e as HTMLInputElement).type + (e.getAttribute('aria-label') || '')));
  const avatar = !!all.find((e) => { const r = R(e), cs = getComputedStyle(e); return r.top < 120 && r.width >= 24 && r.width <= 48 && Math.abs(r.width - r.height) < 2 && parseFloat(cs.borderTopLeftRadius) >= r.width / 2 - 1; });
  const bodyText = document.body.innerText || '';
  const numEls = all.filter((e) => { const s = Array.from(e.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(); return /^[+-]?[$€£]?\d[\d,.]*\s*[%kKmM]?$/.test(s) && parseFloat(getComputedStyle(e).fontSize) >= 20; });
  // KPI row: boxed elements each holding a big number, sharing a top
  const kpiCards = numEls.map((n) => { let p: Element | null = n.parentElement; for (let i = 0; i < 5 && p; i++, p = p.parentElement) if (boxed(p) && R(p).width < vw * 0.45) return p; return null; }).filter(Boolean) as Element[];
  const byTop: Record<number, Set<Element>> = {};
  for (const c of kpiCards) (byTop[Math.round(R(c).top / 10)] ||= new Set()).add(c);
  const rows = Object.values(byTop).sort((a, b) => b.size - a.size);
  const kpiRow = rows[0]?.size || 0;
  const kpiIconCorner = !!rows[0] && Array.from(rows[0]).filter((c) => Array.from(c.querySelectorAll('svg')).some((s) => { const sr = R(s), cr = R(c); return sr.width <= 24 && sr.right > cr.right - 48 && sr.top < cr.top + 48; })).length >= Math.max(2, kpiRow - 1);
  const deltaFromLast = (bodyText.match(/[+-−]?\d+(\.\d+)?%\s*(from|vs\.?|since|compared to)\s*(last|previous|yesterday)/gi) || []).length;
  const deltaColoured = all.filter((e) => { const s = Array.from(e.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(); if (!/^[+-−↑↓]?\s?\d+(\.\d+)?%/.test(s)) return false; const [r, g, b] = rgb(getComputedStyle(e).color); return (g > r + 40 && g > b) || (r > g + 60 && r > b + 40); }).length;
  const stockData = ['45,231.89', '20.1% from last month', '+2350', '+12,234', '+573', 'Olivia Martin', 'Jackson Lee', 'Isabella Nguyen', 'William Kim', 'Sofia Davis', 'John Doe', 'Jane Doe', 'Acme Inc', 'acme', 'shadcn', 'm@example.com'].filter((s) => bodyText.includes(s)).length;
  const first = all.filter((e) => { const r = R(e); return r.top < vh && r.bottom > 0; });
  const cardsFirst = first.filter((e) => R(e).width > 120 && R(e).height > 60 && R(e).width < vw * 0.9 && boxed(e));
  // union-ish: area of outermost boxed elements
  const outer = cardsFirst.filter((e) => !cardsFirst.some((o) => o !== e && o.contains(e)));
  const cardArea = outer.reduce((a, e) => { const r = R(e); return a + r.width * Math.min(r.height, vh - Math.max(0, r.top)); }, 0);
  const radii = new Set(outer.map((e) => getComputedStyle(e).borderTopLeftRadius));
  const charts = {
    recharts: document.querySelectorAll('.recharts-wrapper').length,
    canvas: all.filter((e) => e.tagName === 'CANVAS' && R(e).width > 150).length,
    svg: all.filter((e) => e.tagName === 'svg' && R(e).width > 200 && R(e).height > 100 && e.querySelectorAll('path,rect,line').length > 8).length,
    apex: document.querySelectorAll('.apexcharts-canvas').length,
    echarts: document.querySelectorAll('[_echarts_instance_]').length,
  };
  const tables = all.filter((e) => e.tagName === 'TABLE' || e.getAttribute('role') === 'table' || e.getAttribute('role') === 'grid');
  const badges = all.filter((e) => { const r = R(e), cs = getComputedStyle(e); return r.height <= 28 && r.width < 140 && parseFloat(cs.borderTopLeftRadius) >= r.height / 2 - 1 && opaque(cs.backgroundColor) && (e.closest('table,[role=table],[role=grid]')); }).length;
  const tabular = numEls.some((e) => /tabular-nums/.test(getComputedStyle(e).fontVariantNumeric));
  const monoNumbers = numEls.length > 2 && numEls.filter((e) => /mono/i.test(getComputedStyle(e).fontFamily)).length > numEls.length / 2;

  return {
    vw, vh, pageH, sections,
    dash: {
      sidebar: !!sidebarEl, sidebarW: sidebarEl ? Math.round(R(sidebarEl).width) : 0, topbarSearch, avatar,
      kpiRow, kpiIconCorner, deltaFromLast, deltaColoured, welcome: /welcome back/i.test(bodyText),
      charts, tables: tables.length, tableRows: tables.reduce((a, t) => a + t.querySelectorAll('tr,[role=row]').length, 0), badges, stockData,
      cardShare: +Math.min(1, cardArea / (vw * vh)).toFixed(2), radiusKinds: radii.size, tabular,
      numbersFirstScreen: numEls.filter((e) => R(e).top < vh).length, monoNumbers,
    },
  };
}
