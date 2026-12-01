"""Build data/cohorts/vibe-v0.txt from v0.app community templates (sitemap-templates.xml)."""
import re, sys, html, urllib.request, concurrent.futures as cf, collections
UA = {'User-Agent': 'Mozilla/5.0 (slopcheck research crawler)'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode('utf-8', 'replace')
urls = sorted(set(re.findall(r'https://v0\.app/templates/[A-Za-z0-9-]+', get('https://v0.app/sitemap-templates.xml'))))
KEEP = ('Landing Pages', 'Website', 'E-commerce', 'Ecommerce', 'Blog and Portfolio', 'Portfolio')
def one(u):
    try: s = get(u)
    except Exception: return None
    t = re.search(r'<title>([^<]*)', s)
    t = html.unescape(t.group(1)) if t else ''
    parts = [p.strip() for p in t.split(' - ')]
    cat = parts[-2].removesuffix(' Templates') if len(parts) >= 3 else ''
    demo = re.search(r'https://[a-z0-9-]+\.vercel\.app', s)
    return u, parts[0], cat, demo.group(0) if demo else None
cats, rows = collections.Counter(), []
with cf.ThreadPoolExecutor(6) as ex:
    for r in ex.map(one, urls):
        if not r: continue
        cats[r[2]] += 1
        if r[3] and any(k.lower() in r[2].lower() for k in KEEP): rows.append(r)
print(cats.most_common(25), file=sys.stderr)
seen = set()
with open(sys.argv[1], 'w') as f:
    f.write('# v0-built sites from v0.app community templates (website-type categories only)\n')
    for u, name, cat, demo in rows:
        if demo in seen: continue
        seen.add(demo)
        tag = re.sub(r'[^a-z0-9]+', '-', cat.lower()).strip('-')
        tags = ['websites', tag] + (['v0-app'] if '//v0-' in demo else [])
        f.write(f"{demo}\t{','.join(tags)}\n")
print(len(seen), 'sites written', file=sys.stderr)
