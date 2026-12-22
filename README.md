# Notes — Actor–Director–Screenwriter Mastery Programme

Static 11-level film, acting, directing, and screenwriting curriculum (`L00`–`L10`), built to deploy cleanly on **Cloudflare Pages / Workers** or **GitHub Pages** with zero external build tools required.

## Live Stats
- **11 Levels (`00`–`10`)** · **153 Lessons** · **53 Practical Labs** (**206 items**)
- **125,854 words** across lessons and labs
- **30 Global Film Studies** (`content/library/films/`)
- **33 Visual Moods** (`theme/moods/`)
- **83 Local Offline SVGs** (`72` diagrams in `assets/diagrams/` + `11` level cards in `assets/levels/`)
- **250 Inline `:::img` Embeds** (`103` local SVGs, `75` unique Pexels IDs, `28` unique verified Unsplash photos, `43` other external)

## Automatic GitHub Builds
Whenever you edit or upload a file inside `content/`, `theme/`, `assets/`, or `tools/` on GitHub (even from a phone browser), **`.github/workflows/build.yml`** automatically runs:
```bash
python3 tools/build.py && python3 tools/validate.py
```
and commits the updated `generated/manifest.json` back to the repository.

## Quick Edit Cheat Sheet
| Task | Path |
|---|---|
| Edit or add a lesson | `content/courses/acting/<NN-level>/lessons/NN-slug.md` |
| Edit or add a lab | `content/courses/acting/<NN-level>/labs/NN-slug.md` |
| Edit quiz / cards / intro | `quiz.txt` / `cards.txt` / `level.md` in that level folder |
| Add or edit a film study | `content/library/films/<slug>.md` |
| Add or edit a mood | `theme/moods/<id>.css` (copy `templates/mood.css`) |
| Add a diagram | `assets/diagrams/<name>.svg` |
| Add a resource link | One line in `content/registry/links.txt` (`id \| kind \| title \| url`) |

## Local Preview
```bash
python3 tools/build.py && python3 tools/validate.py
python3 -m http.server 8000
```
Open `http://localhost:8000`.
