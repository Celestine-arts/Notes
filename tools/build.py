#!/usr/bin/env python3
"""Scan content/ and theme/moods/, write generated/manifest.json. Run after every change."""
import json, re
from common import ROOT, fm, read

def title_of(body, fallback):
    m = re.search(r'^#\s+(.+)$', body, re.M)
    return m.group(1).strip() if m else fallback.replace('-', ' ').capitalize()

def items(folder, prefix=''):
    out = []
    if not folder.is_dir():
        return out
    for f in sorted(folder.glob('*.md')):
        m = re.match(r'^(\d+)-(.+)\.md$', f.name)
        if not m:
            continue
        meta, body = fm(read(f))
        w = len(re.findall(r'\w+', body))
        out.append({
            'n': prefix + m.group(1), 'file': f.name, 'path': f.relative_to(ROOT).as_posix(),
            'title': meta.get('title') or title_of(body, m.group(2)),
            'mins': int(meta['mins']) if meta.get('mins', '').isdigit() else max(1, round(w / 200)),
            'mood': meta.get('mood', ''), 'words': w})
    return out

def moods():
    out = []
    for f in sorted((ROOT / 'theme/moods').glob('*.css')):
        if f.name.startswith('_'):
            continue
        meta = {}
        m = re.match(r'\s*/\*\s*(.*?)\s*\*/', read(f)[:300], re.S)
        if m:
            for part in m.group(1).split('|'):
                if ':' in part:
                    k, v = part.split(':', 1)
                    meta[k.strip()] = v.strip()
        css = read(f)
        g = lambda p: (re.search(p, css) or [None, ''])[1]
        out.append({'id': f.stem, 'name': meta.get('mood', f.stem.title()), 'fx': meta.get('fx', 'none'), 'vibe': meta.get('vibe', ''),
                    'scheme': g(r'color-scheme:\s*(\w+)') or 'dark', 'bg': g(r'--bg:\s*(#\w+)'), 'accent': g(r'--accent:\s*(#\w+)'), 'accent2': g(r'--accent-2:\s*(#\w+)')})
    return out

def films():
    out, d = [], ROOT / 'content/library/films'
    for f in sorted(d.glob('*.md')) if d.is_dir() else []:
        meta, body = fm(read(f))
        split = lambda k: [x.strip() for x in meta.get(k, '').split(',') if x.strip()]
        out.append({'slug': f.stem, 'title': meta.get('title', f.stem.replace('-', ' ').title()), 'year': meta.get('year', ''),
                    'director': meta.get('director', ''), 'country': meta.get('country', ''), 'concepts': split('concepts'),
                    'lessons': split('lessons'), 'path': f.relative_to(ROOT).as_posix(), 'words': len(re.findall(r'\w+', body))})
    return out

def images():
    import urllib.parse, json as _j
    seen, cred = {}, {}
    cp = ROOT / 'content/registry/image-credits.json'
    if cp.exists():
        cred = _j.loads(read(cp))
    for f in sorted((ROOT / 'content').rglob('*.md')):
        for m in re.finditer(r'^:::img\s+\S*FilePath/([^\s?]+)', read(f), re.M):
            name = urllib.parse.unquote(m.group(1)).replace('_', ' ')
            if name not in seen:
                seen[name] = {'file': name, 'title': re.sub(r'\.\w+$', '', name), 'page': 'https://commons.wikimedia.org/wiki/File:' + urllib.parse.quote(name.replace(' ', '_'), safe='(),'), **cred.get(name, {})}
    return list(seen.values())

def courses():
    out, base = [], ROOT / 'content/courses'
    for c in sorted(p for p in base.iterdir() if p.is_dir()) if base.exists() else []:
        meta = fm(read(c / 'course.md'))[0] if (c / 'course.md').exists() else {}
        levels = []
        for d in sorted(p for p in c.iterdir() if p.is_dir()):
            m = re.match(r'^(\d+)-(.+)$', d.name)
            if not m:
                continue
            lm = fm(read(d / 'level.md'))[0] if (d / 'level.md').exists() else {}
            levels.append({
                'n': m.group(1), 'dir': d.name,
                'title': lm.get('title') or m.group(2).replace('-', ' ').title(),
                'tagline': lm.get('tagline', ''),
                'lessons': items(d / 'lessons'), 'labs': items(d / 'labs', 'L'),
                'has': [n for n in ('level.md', 'resources.md', 'cards.txt', 'quiz.txt', 'gate.md') if (d / n).exists()]})
        out.append({'id': c.name, 'title': meta.get('title', c.name.title()), 'tagline': meta.get('tagline', ''), 'levels': levels})
    return out

if __name__ == '__main__':
    man = {'moods': moods(), 'courses': courses(), 'films': films(), 'images': images()}
    (ROOT / 'generated').mkdir(exist_ok=True)
    (ROOT / 'generated/manifest.json').write_text(json.dumps(man, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    n = sum(len(l['lessons']) + len(l['labs']) for c in man['courses'] for l in c['levels'])
    print(f"built: {len(man['moods'])} moods, {len(man['courses'])} courses, {len(man['films'])} films, {n} lessons and labs")
