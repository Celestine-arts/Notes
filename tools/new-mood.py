#!/usr/bin/env python3
"""python3 tools/new-mood.py "Monsoon"  -> theme/moods/monsoon.css (edit the colours, then run build.py)."""
import sys
from common import ROOT, slugify, read
if len(sys.argv) < 2:
    sys.exit('usage: new-mood.py "Mood name"')
name = sys.argv[1]; mid = slugify(name)
out = ROOT / 'theme/moods' / f'{mid}.css'
if out.exists():
    sys.exit(f'{out.name} already exists')
out.write_text(read(ROOT / 'templates/mood.css').replace('__NAME__', name).replace('__ID__', mid), encoding='utf-8')
print('created', out.relative_to(ROOT), '- edit the colours, then run tools/build.py')
