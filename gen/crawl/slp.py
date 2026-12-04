"""data/cohorts/ref-saas-gallery.txt from saaslandingpage.com (robots: Allow /).
Each line: url<TAB>tags, tags include post year (y2023 ...) so recent, possibly
AI-built entries can be separated from older ones."""
import re, sys, urllib.request, concurrent.futures as cf
UA = {'User-Agent': 'Mozilla/5.0 (slopcheck research crawler)'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode('utf-8', 'replace')
posts = re.findall(r'<loc>([^<]+)</loc>', get('https://saaslandingpage.com/post-sitemap.xml'))
print(len(posts), 'posts', file=sys.stderr)
def one(p):
    try: s = get(p)
    except Exception: return None
    m = re.search(r'id="ext-link-\d+"[^>]*href="(https?://[^"]+)"', s)
    y = re.search(r'article:published_time" content="(\d{4})', s) or re.search(r'"datePublished":"(\d{4})', s)
    return (m.group(1), y.group(1) if y else '') if m else None
rows, seen = [], set()
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(one, posts):
        if not r: continue
        url, y = r
        host = re.sub(r'^https?://(www\.)?', '', url).split('/')[0]
        if host in seen or re.search(r'framer\.(website|app)|webflow\.io|vercel\.app|netlify\.app', host): continue
        seen.add(host); rows.append((url, y))
with open(sys.argv[1], 'w') as f:
    f.write('# SaaS landing pages from saaslandingpage.com (curated gallery). Tag y<year> = gallery post year.\n')
    for url, y in rows: f.write(f"{url}\tbusiness,gallery,y{y}\n")
print(len(rows), 'sites', file=sys.stderr)
