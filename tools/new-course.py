#!/usr/bin/env python3
"""python3 tools/new-course.py <id> "Course title"  -> content/courses/<id>/course.md"""
import sys
from common import ROOT, slugify
if len(sys.argv) < 3:
    sys.exit('usage: new-course.py <id> "Course title"')
cid, title = slugify(sys.argv[1]), sys.argv[2]
d = ROOT / 'content/courses' / cid
if d.exists():
    sys.exit('course already exists')
d.mkdir(parents=True)
(d / 'course.md').write_text(f'---\ntitle: {title}\ntagline: One line about this course.\n---\nIntro paragraph.\n', encoding='utf-8')
print('created', d.relative_to(ROOT), '- add levels with new-level.py')
