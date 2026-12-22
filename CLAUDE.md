# Notes: brief for Claude

Static site on GitHub Pages. Claude writes TEXT only. Scripts do the rest. Never edit `engine/`, `theme/base/` or `generated/` unless asked.

## To do X, touch only Y
| Task | Touch |
|---|---|
| Write or edit a lesson | `content/courses/<course>/<NN-level>/lessons/NN-slug.md` |
| Write or edit a lab | `.../labs/NN-slug.md` |
| Level intro and outcomes | `.../<NN-level>/level.md` |
| Quiz / flashcards / gate | `quiz.txt` / `cards.txt` / `gate.md` in the level folder |
| Add a link | one line in `content/registry/links.txt` |
| New level / course / mood | `python3 tools/new-level.py` / `new-course.py` / `new-mood.py` |

After any change run `python3 tools/build.py` then `python3 tools/validate.py`. Fix what validate reports.

## Formats
- Lesson: optional front matter (`mins`, `mood`, `title`), then Markdown. Title = first `# heading`. Ids come from filename numbers, never invent them.
- Blocks: `:::do ... :::`, `:::note ... :::`. Quote: `> text`.
- Quiz: `? question`, `- wrong`, `+ right` (exactly one), `> why`. Cards: `term :: definition`, one per line.
- Resources: `- kind: link-id` lines in `resources.md`, ids from `links.txt`.
- Link record: `id | kind | title | url`.

## Rules
- Write to the reader as "you".
- Everything free. Books: library or Internet Archive lending. Never suggest paid sites.
- Films: name only, no watch links. Videos, songs, shorts, sites get links. Exact verified YouTube links only; never guess an ID.
- Never mention how the course was produced.
- Lessons: about 700 to 1000 words unless told otherwise.
- Keep exam dates, schedules and personal notes out of this repo (it is public).

## Run locally
`python3 -m http.server 8000`, then open http://localhost:8000

## Moods
One CSS file per mood in `theme/moods/` (copy `templates/mood.css` or run `tools/new-mood.py`). The header line sets the name, the animation layers and the vibe, for example `fx: petals+glints`. Available layers: petals, leaves, snow, motes, bubbles, fireflies, rain, embers, glints, confetti, clouds, fog, waves, ripples, ridges, ribbons, stars, constellation, birds, koi, lanterns, lightning, grid, jellyfish, sunbeams. Colours come from `--fx1..3` and `--blob1..3`. Lessons can request a mood with `mood: <id>`; tap the mood pill at the top to cycle.

## Films
One page per film in `content/library/films/<slug>.md` (`python3 tools/new-film.py "Title"`). Front matter: title, year, director, country, concepts, `lessons:` (ids like `acting/02/03`). The site builds "Film study for this lesson" and "Films for this level" lists from `lessons:`, so lesson files never need editing. Facts limited to year, director, country and widely known craft choices. Every "Watch for" item is a prompt marked "verify while watching". No watch links, no screenplay quotes.

## Images
Embed with `:::img <path or Commons URL> | caption`. Photos: only Wikimedia Commons files that are public domain, CC0, CC BY or CC BY-SA, written as `https://commons.wikimedia.org/wiki/Special:FilePath/<File_name>?width=1000`. Diagrams: SVG files in `assets/diagrams/`. Never guess a file name. After adding photos run `python3 tools/check-images.py` (needs internet; add `--prune` to drop missing or non-free ones), then `tools/build.py`. Photos that fail to load are hidden automatically, and every photo is listed on the Image credits page.
