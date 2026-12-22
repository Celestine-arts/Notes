#!/usr/bin/env python3
"""python3 tools/new-level.py <course> "Level title"  -> creates the next level folder from templates."""
import re, sys
from common import ROOT, slugify, read
if len(sys.argv) < 3:
    sys.exit('usage: new-level.py <course> "Level title"')
course, title = sys.argv[1], sys.argv[2]
cdir = ROOT / 'content/courses' / course
if not cdir.is_dir():
    sys.exit(f'No course {course}. Use new-course.py first.')
nums = [int(m.group(1)) for p in cdir.iterdir() if (m := re.match(r'^(\d+)-', p.name))]
n = f'{(max(nums) + 1 if nums else 0):02d}'
d = cdir / f'{n}-{slugify(title)}'
(d / 'lessons').mkdir(parents=True); (d / 'labs').mkdir()
T = ROOT / 'templates'
(d / 'level.md').write_text(read(T / 'level.md').replace('__TITLE__', title), encoding='utf-8')
(d / 'lessons/01-first-lesson.md').write_text(read(T / 'lesson.md'), encoding='utf-8')
(d / 'labs/01-first-lab.md').write_text(read(T / 'lab.md'), encoding='utf-8')
(d / 'quiz.txt').write_text(read(T / 'quiz.txt'), encoding='utf-8')
for f in ('cards.txt', 'resources.md', 'gate.md'):
    (d / f).write_text('', encoding='utf-8')
print('created', d.relative_to(ROOT))
