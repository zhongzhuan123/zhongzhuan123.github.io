"""Validate generated files, not just template data. Python 3.10+, standard library."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import struct
from urllib.parse import urljoin, urlsplit, parse_qs
from xml.etree import ElementTree
import re

BASE = Path(__file__).resolve().parents[1]
ORIGIN = 'https://zhongzhuan123.github.io'
TOPICS = 'gpt claude gemini deepseek codex claude-code grok kimi glm qwen minimax seedance gpt-image nano-banana coding image video stable invoice refund'.split()


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.meta, self.head, self.scripts = {}, {}, {}
        self.ids, self.links, self.files = set(), [], []
        self.title = self.heading = self.body = ''
        self.in_main = self.capture = self.skip = False
        self.feed(source)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, a['id']
            self.ids.add(a['id'])
        if tag == 'meta':
            self.meta[a.get('name') or a.get('property')] = a.get('content')
        if tag == 'link':
            self.head[a['rel']] = a['href']
            if a['rel'] in ('stylesheet', 'icon'):
                self.files.append(a['href'])
        if tag == 'a':
            self.links.append(a['href'])
        if tag in ('script', 'img') and 'src' in a:
            self.files.append(a['src'])
        if tag in ('title', 'h1'):
            self.capture = tag
        if tag == 'script' and 'type' in a:
            self.capture = a['type']
        if tag == 'main':
            self.in_main = True
        if tag == 'aside' or a.get('class') in ('pager', 'crumbs'):
            self.skip = tag

    def handle_endtag(self, tag):
        if tag in ('title', 'h1', 'script'):
            self.capture = False
        if tag == 'main':
            self.in_main = False
        if tag == self.skip:
            self.skip = False

    def handle_data(self, text):
        if self.capture == 'title':
            self.title += text
        elif self.capture == 'h1':
            self.heading += text
        elif self.capture:
            self.scripts[self.capture] = json.loads(text)
        if self.in_main and not self.skip:
            self.body += ''.join(text.split())


def check(root, pairs_file):
    if root != BASE:
        allowed = {'.html', '.css', '.js', '.svg', '.woff2', '.webp', '.png', '.xml', '.txt'}
        for path in root.rglob('*'):
            if path.is_symlink() or (path.is_file() and path.suffix not in allowed and path.name != '.nojekyll'):
                raise ValueError(f'Unexpected public artifact: {path.name}')
    data = json.loads((BASE/'directory.json').read_text())
    sites = {s['slug']: s for s in data['sites']}
    source_url = re.compile(rb'(?:github\.com|githubusercontent\.com)/hvoyai/', re.I)
    for doc in ('README.md', 'brand-spec.md'):
        assert not source_url.search((BASE/doc).read_bytes()), doc
    pages = {}
    files = set()
    for f in root.rglob('*'):
        if not f.is_file() or any(x in ('.git', 'node_modules', 'dist') for x in f.relative_to(root).parts):
            continue
        path = '/' + f.relative_to(root).as_posix()
        files.add(path)
        if f.suffix in {'.html', '.js', '.css', '.svg', '.xml', '.txt', '.json'}:
            assert not source_url.search(f.read_bytes()), f'Unexpected data source URL in {path}'
        if f.name == 'index.html':
            source = f.read_text()
            assert source.count('<h1>') == source.count('<title>') == source.count('rel="canonical"') == 1, path
            pages[path[:-10]] = Page(source)
    expected = {'/', '/sites/', *(f'/{slug}/' for slug in TOPICS)}
    last = (len(sites)+49)//50
    directory = ['/sites/'] + [f'/sites/page/{i}/' for i in range(2, last+1)]
    expected.update(directory)
    assert set(pages) == expected, set(pages)^expected
    ns = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    tree = ElementTree.parse(root/'sitemap.xml')
    urls = tree.findall(ns+'url')
    assert Counter(u.findtext(ns+'loc') for u in urls) == Counter(ORIGIN+p for p in pages)
    assert all(u.findtext(ns+'lastmod') == data['date'] for u in urls)
    assert 'Sitemap: '+ORIGIN+'/sitemap.xml' in (root/'robots.txt').read_text()
    png = (root/'assets/brand/share.png').read_bytes()
    assert png.startswith(b'\x89PNG\r\n\x1a\n') and struct.unpack('>II',png[16:24]) == (1200,630)
    for css in (root/'assets').glob('*.css'):
        for asset in re.findall(r'url\([\'\"]?([^\'\")]+)',css.read_text()):
            assert (css.parent/asset).is_file(), asset
    graph, pairs, entries, grams = {}, [], {}, {}
    for path, p in pages.items():
        canonical = ORIGIN+path
        assert p.title and p.heading and p.meta['description'] and p.head['canonical']==canonical, path
        assert p.meta['robots'].startswith('index,follow') and p.meta['og:url']==canonical, path
        assert p.meta['og:image']==ORIGIN+'/assets/brand/share.png' and p.meta['og:title']==p.title
        pairs.append(dict(url=canonical,title=p.title,description=p.meta['description']))
        for f in p.files:
            assert urlsplit(urljoin(canonical,f)).path in files,(path,f)
        graph[path] = set()
        destinations = []
        for link in p.links:
            target = urlsplit(urljoin(canonical,link))
            assert target.scheme == 'https', link
            if target.netloc == urlsplit(ORIGIN).netloc:
                assert target.path in pages and not target.query, (path,link)
                assert not target.fragment or target.fragment in pages[target.path].ids, (path,link)
                graph[path].add(target.path)
            elif target.netloc=='www.hvoyai.com':
                qs=parse_qs(target.query)
                assert qs.get('utm_source')==['zhongzhuan123'] and qs.get('utm_content'),link
                if target.path.startswith('/sites/'):
                    slug=target.path.split('/')[2]
                    assert slug in sites,link
                    destinations.append(slug)
            else:
                raise AssertionError(f'Unexpected external link on {path}')
        website, page = p.scripts['application/ld+json']['@graph']
        assert website['@type']=='WebSite' and page['@type']=='CollectionPage' and page['url']==canonical
        if path!='/':
            crumbs=page['breadcrumb']['itemListElement']
            assert crumbs[-1]['item']==canonical and all(x['item'].removeprefix(ORIGIN) in pages for x in crumbs)
            grams[path]={p.body[i:i+10] for i in range(len(p.body)-9)}
        items=page['mainEntity']['itemListElement']
        assert len(items)==page['mainEntity']['numberOfItems'] and len(items)>=1, path
        entries[path]=[i['url'].split('/')[-2] for i in items]
        assert entries[path]==destinations[:len(items)] and len(set(entries[path]))==len(items),path
        for i, item in enumerate(items,1):
            assert item['position']==i and item['name']==sites[entries[path][i-1]]['name'],path
    assert [slug for key in directory for slug in entries[key]] == list(sites), 'Pagination omission or duplicate'
    for i, path in enumerate(directory):
        for rel,j in [('prev',i-1),('next',i+1)]:
            if 0<=j<last:
                assert pages[path].head[rel]==ORIGIN+directory[j] and directory[j] in graph[path],path
            else:
                assert rel not in pages[path].head
    core = {'/gpt/', '/claude/', '/gemini/', '/deepseek/', '/codex/', '/claude-code/'}
    home = pages['/']
    assert home.title.startswith('AI中转站推荐') and 'API中转站' in home.title
    assert home.heading == 'AI 中转站推荐与导航'
    for path in ['/', *directory]:
        assert core <= graph[path], (path, core - graph[path])
    for path in core:
        p = pages[path]
        assert p.heading.endswith('中转站推荐') and p.title.startswith(p.heading), path
        count = f'{len(entries[path])}家候选站点'
        assert count in p.body and count in ''.join(p.meta['description'].split()), path
    assert 'ChatGPT中转站' in pages['/gpt/'].body and 'GPTAPI中转站' in pages['/gpt/'].body
    assert set(entries['/'])==set(list(sites)[:12])
    catalog = pages['/'].scripts['application/json']
    assert set(catalog) == {'sites', 'models'}
    assert all(set(m) == {'slug', 'name', 'type'} for m in catalog['models'])
    assert all(set(s) <= {'slug', 'name', 'families', 'models', 'mentions', 'keywords', 'established',
                          'uptime', 'latency', 'invoice', 'refund', 'pay', 'logo'} for s in catalog['sites'])
    assert [s['slug'] for s in catalog['sites']] == list(sites)
    reached=set()
    queue=['/']
    while queue:
        key=queue.pop()
        if key not in reached:
            reached.add(key)
            queue.extend(graph[key]-reached)
    assert reached==expected, expected-reached
    for field in ('title','description'):
        assert len({p[field] for p in pairs})==len(pairs),field
    # Directional 10-character shingles catch a narrow topic copied into a broad one.
    score, left, right = min((1-len(a&b)/len(a),i,j) for i,a in grams.items() for j,b in grams.items() if i!=j)
    print(f'Minimum pairwise body difference: {score:.1%} ({left} vs {right})')
    assert score>=.40, 'Overlapping pages need a distinct task or comparison'
    if pairs_file:
        pairs_file.write_text(json.dumps(pairs,ensure_ascii=False))
    print(f'OK: {len(pages)} URLs, {len(directory)} directory pages, {len(sites)} sites; links, assets, metadata, JSON-LD, sitemap and pagination')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--dist',action='store_true')
    parser.add_argument('--pairs-file',type=Path)
    args=parser.parse_args()
    check(BASE/'dist' if args.dist else BASE,args.pairs_file)
