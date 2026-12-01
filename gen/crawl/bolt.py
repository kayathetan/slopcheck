"""Build data/cohorts/vibe-bolt.txt from madewithbolt.com (robots allows all)."""
import re, sys, urllib.request, concurrent.futures as cf
UA = {'User-Agent': 'Mozilla/5.0 (slopcheck research crawler)'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read().decode('utf-8', 'replace')
projects = sorted(set(re.findall(r'https://madewithbolt\.com/projects/[a-z0-9-]+', get('https://madewithbolt.com/sitemap_projects.xml'))))
print(len(projects), 'projects', file=sys.stderr)
def one(p):
    try: s = get(p)
    except Exception as e: return None
    m = re.search(r'<h1[^>]*>[^<]*</h1>\s*<a href="(https?://[^"]+)"', s)
    if not m: return None
    head = s[m.start():m.start()+6000]
    cats = sorted(set(re.findall(r'/categories/([a-z0-9-]+)', head)))
    return m.group(1), cats
rows = []
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(one, projects):
        if r: rows.append(r)
seen = set()
with open(sys.argv[1], 'w') as f:
    f.write('# Bolt-built sites from madewithbolt.com showcase\n')
    for url, cats in rows:
        host = re.sub(r'^https?://(www\.)?', '', url).split('/')[0]
        if host in seen: continue
        seen.add(host)
        tags = cats + (['bolt-host'] if re.search(r'\.(bolt\.host|netlify\.app)$', host) else [])
        f.write(f"{url}\t{','.join(tags)}\n")
print(len(seen), 'sites written', file=sys.stderr)
