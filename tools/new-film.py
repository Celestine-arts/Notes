#!/usr/bin/env python3
"""python3 tools/new-film.py "Film title" -> content/library/films/<slug>.md from the template."""
import sys
from common import ROOT, slugify, read
if len(sys.argv) < 2: sys.exit('usage: new-film.py "Film title"')
out = ROOT / 'content/library/films' / f'{slugify(sys.argv[1])}.md'
if out.exists(): sys.exit('already exists')
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(read(ROOT / 'templates/film.md').replace('Film Title', sys.argv[1]), encoding='utf-8')
print('created', out.relative_to(ROOT))
