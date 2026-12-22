import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent

def unq(v):
    v = v.strip()
    return v[1:-1].replace('\\"', '"') if len(v) > 1 and v[0] == v[-1] and v[0] in '"\'' else v

def fm(text):
    """Split optional front matter (key: value lines) from the body."""
    m = re.match(r'^---\n(.*?)\n---\n?', text, re.S)
    meta = {}
    if m:
        for line in m.group(1).splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                meta[k.strip()] = unq(v)
        text = text[m.end():]
    return meta, text

def read(p):
    return Path(p).read_text(encoding='utf-8')

def slugify(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
