# Critical Matter Group — Course Archive

Multi-year static course portfolio hub for the Critical Matter Group at the MIT Media Lab.

Live archive: https://critical-matter-mit-media-lab.github.io/classes/

## Courses

| Term | Course | Title | Path |
|------|--------|-------|------|
| Fall 2026 | MAS.S63 | Critical Matter: Body, Emotion and Material Intelligence | [`2026-mas-s63/`](https://critical-matter-mit-media-lab.github.io/classes/2026-mas-s63/) |
| Fall 2025 | MAS.S60 | Critical Matter: Emotive Design from Fashion to Urban Scale | [`2025-mas-s60/`](https://critical-matter-mit-media-lab.github.io/classes/2025-mas-s60/) |

Legacy URL `https://critical-matter-mit-media-lab.github.io/MAS.S60_Final/` redirects to `https://critical-matter-mit-media-lab.github.io/classes/2025-mas-s60/`.

## Adding a New Course Term

1. Copy the latest term directory to `<YYYY>-<course-slug>/` (e.g. `2027-mas-s60/`).
2. Add raw cover/avatars/vertical loops and run:
   ```bash
   ./scripts/optimize-assets.sh <YYYY>-<course-slug>
   ```
3. Remove raw source files before committing, update the course's `index.html`, and add a card to root `index.html`.

## Local Preview

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.
