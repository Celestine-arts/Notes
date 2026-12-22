#!/usr/bin/env python3
"""Check every Wikimedia Commons photo in the course: does the file exist, and is its licence free?
Usage:  python3 tools/check-images.py          report only (also saves licences/authors for the credits page)
        python3 tools/check-images.py --prune   also remove missing or non-free photos from lessons
Needs internet. Then run tools/build.py."""
import json, re, sys, urllib.parse, urllib.request
from common import ROOT, read

API = 'https://commons.wikimedia.org/w/api.php'
OK = re.compile(r'^(CC0|CC[ -]BY|Public domain|PD)', re.I)

def fetch(titles):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'redirects': 1, 'prop': 'imageinfo', 'iiprop': 'extmetadata',
                                'iiextmetadatafilter': 'LicenseShortName|Artist|NonFree', 'titles': '|'.join('File:' + t for t in titles)})
    req = urllib.request.Request(API + '?' + q, headers={'User-Agent': 'NotesCourseImageCheck/1.0'})
    return json.load(urllib.request.urlopen(req, timeout=30))

def main(prune=False, fetcher=fetch):
    files = {}
    for f in sorted((ROOT / 'content').rglob('*.md')):
        for m in re.finditer(r'^:::img\s+\S*FilePath/([^\s?]+)', read(f), re.M):
            files.setdefault(urllib.parse.unquote(m.group(1)).replace('_', ' '), []).append(f)
    names, info = sorted(files), {}
    for i in range(0, len(names), 40):
        data = fetcher(names[i:i + 40]).get('query', {})
        redirect = {x['to']: x['from'] for x in data.get('redirects', [])}
        norm = {x['to']: x['from'] for x in data.get('normalized', [])}
        for p in data.get('pages', {}).values():
            t = p.get('title', '')
            orig = norm.get(redirect.get(t, t), redirect.get(t, t)).replace('File:', '')
            meta = (p.get('imageinfo') or [{}])[0].get('extmetadata', {})
            g = lambda k: re.sub('<[^>]+>', '', meta.get(k, {}).get('value', '')).strip()
            info[orig] = None if 'missing' in p else {'license': g('LicenseShortName'), 'artist': g('Artist')[:80], 'nonfree': g('NonFree')}
    bad, credits = [], {}
    for n in names:
        r = info.get(n)
        if r is None: bad.append((n, 'MISSING')); continue
        if r['nonfree'] or not OK.match(r['license']): bad.append((n, 'LICENCE: ' + (r['license'] or 'unknown'))); continue
        credits[n] = {'license': r['license'], 'artist': r['artist']}
    (ROOT / 'content/registry/image-credits.json').write_text(json.dumps(credits, indent=1, ensure_ascii=False), encoding='utf-8')
    print(f'{len(credits)} ok, {len(bad)} problems out of {len(names)}')
    for n, why in bad: print('  ', why, '-', n)
    if prune and bad:
        drop = {n for n, _ in bad}
        for n in drop:
            for f in set(files[n]):
                t = read(f); key = urllib.parse.quote(n.replace(' ', '_'), safe="(),'!~*")
                t = re.sub(r'^:::img\s+\S*FilePath/(?:%s|%s)\S*.*\n?' % (re.escape(n.replace(' ', '_')), re.escape(key)), '', t, flags=re.M)
                t = re.sub(r'## Visual study\n+(?=## |\Z)', '', t)
                f.write_text(t, encoding='utf-8')
        print('pruned', len(drop), 'photos. Run tools/build.py next.')
    return bad

if __name__ == '__main__':
    main('--prune' in sys.argv)
