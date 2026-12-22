#!/usr/bin/env python3
"""Check content rules. Errors fail (exit 1); warnings are advice."""
import json, re, sys
from common import ROOT, fm, read

errors, warns = [], []
man_path = ROOT / 'generated/manifest.json'
if not man_path.exists():
    sys.exit('No manifest. Run tools/build.py first.')
man = json.loads(read(man_path))
mood_ids = {m['id'] for m in man['moods']}
PAID = ('masterclass.com', 'udemy.com', 'audible.com', 'skillshare.com')

# Link registry
links = {}
lf = ROOT / 'content/registry/links.txt'
for i, line in enumerate(read(lf).splitlines() if lf.exists() else [], 1):
    if not line.strip() or line.startswith('#'):
        continue
    parts = [p.strip() for p in line.split('|')]
    if len(parts) != 4:
        errors.append(f'links.txt line {i}: expected "id | kind | title | url"')
        continue
    if parts[0] in links:
        errors.append(f'links.txt line {i}: duplicate id {parts[0]}')
    if any(d in parts[3] for d in PAID):
        errors.append(f'links.txt line {i}: paid source {parts[3]}')
    links[parts[0]] = parts

for c in man['courses']:
    for l in c['levels']:
        d = ROOT / 'content/courses' / c['id'] / l['dir']
        tag = f"{c['id']}/{l['n']}"
        if 'level.md' not in l['has']:
            errors.append(f'{tag}: missing level.md')
        for it in l['lessons'] + l['labs']:
            where = f"{tag}/{it['n']}"
            _, body = fm(read(ROOT / it['path']))
            if it['mood'] and it['mood'] not in mood_ids:
                errors.append(f"{where}: unknown mood '{it['mood']}'")
            if it['words'] < 20:
                errors.append(f'{where}: file is nearly empty')
            if it['n'][0] != 'L' and not 300 <= it['words'] <= 1400 and it['words'] >= 20:
                warns.append(f"{where}: {it['words']} words (lessons aim for 700 to 1000)")
            if len(re.findall(r'\bI\b|\bmy\b', body)) > 3 and not re.search(r'\byou\b', body, re.I):
                warns.append(f'{where}: reads like first person; write to "you"')
            for url in re.findall(r'https?://[^\s)]+', body):
                if any(p in url for p in PAID):
                    errors.append(f'{where}: paid source {url}')
        if (d / 'quiz.txt').exists():
            blocks = re.split(r'\n(?=\?)', read(d / 'quiz.txt').strip())
            for b in blocks:
                if b.startswith('?') and len(re.findall(r'^\+', b, re.M)) != 1:
                    errors.append(f"{tag}/quiz.txt: each question needs exactly one '+' answer: {b.splitlines()[0][:40]}")
        if (d / 'resources.md').exists():
            for ref in re.findall(r'^-\s*\w+:\s*(\S+)', read(d / 'resources.md'), re.M):
                if ref not in links:
                    errors.append(f'{tag}/resources.md: unknown link id {ref}')

ids = {f"{c['id']}/{l['n']}/{i['n']}" for c in man['courses'] for l in c['levels'] for i in l['lessons'] + l['labs']}
for f in man.get('films', []):
    t = f"film {f['slug']}"
    for k in ('title', 'year', 'director'):
        if not f[k]: errors.append(f'{t}: missing {k}')
    for ref in f['lessons']:
        if ref not in ids: errors.append(f'{t}: unknown lesson {ref}')
    body = read(ROOT / f['path'])
    if '## Watch for' not in body: errors.append(f'{t}: needs a "## Watch for" section')
    if 'erify' not in body: warns.append(f'{t}: no "verify while watching" note')
    if f['words'] < 150: warns.append(f"{t}: only {f['words']} words")
for f in (ROOT / 'content').rglob('*.md'):
    for u in re.findall(r'^:::img\s+(assets/\S+)', read(f), re.M):
        if not (ROOT / u).exists(): errors.append(f'{f.relative_to(ROOT)}: missing image {u}')
for w in warns: print('warn ', w)
for e in errors: print('ERROR', e)
print(f'{len(errors)} errors, {len(warns)} warnings')
sys.exit(1 if errors else 0)
