# AGENTS.md — Critical-Matter-MIT-Media-Lab/classes

## Goal
Single multi-year static GitHub Pages hub for Critical Matter Group courses at the MIT Media Lab (`https://critical-matter-mit-media-lab.github.io/classes/`).

## Structure & Conventions
- One self-contained subdirectory per offering: `<YYYY>-<course-slug>/` (never collides even if a course number like `MAS.S60` repeats in a later year).
- Current courses:
  - `2025-mas-s60/` — MAS.S60 Fall 2025 (*Critical Matter: Emotive Design from Fashion to Urban Scale*). Complete, migrated from `MAS.S60_Final` (which now redirects here).
  - `2026-mas-s63/` — MAS.S63 Fall 2026 (*Critical Matter: Body, Emotion and Material Intelligence*). Official cover poster (`2048x1059` from Final Presentation Slide 1), Team (Behnaz + 3 TAs), all 6 Group Projects (`Syntron`, `Persona Anima`, `A(x)I`, `扶 | Fu`, `Spectral Portraits`, `Melē`), and grouped Students (`Group 1`–`Group 6`). Five projects ship with compressed local highlight loops (`media/<slug>.mp4`), WebP posters, and self-hosted 720p full films (`media/full/<slug>.mp4`) opened in an in-page lightbox modal; `Spectral Portraits` uses a cropped slide still (`media/spectral-portraits-poster.webp`) until its video is submitted.
- `.nojekyll` at repo root disables unnecessary Jekyll builds on GitHub Pages.
- `./scripts/optimize-assets.sh <course-dir>` encodes cover/avatars to WebP and mobile vertical loops to 720p H.264 MP4 + WebP posters.

## Staging & Open Items
- MAS.S63 2026 Figma asset staging file (readable via Claude `mcp__claude_ai_Figma__*`): `https://www.figma.com/design/Gl5OqYNxGQaLU0wbnvf30S` (file key `Gl5OqYNxGQaLU0wbnvf30S`).
- Open items for `2026-mas-s63/`:
  - `Spectral Portraits` (Frieda Fan, Hanri Thayyil, Yuchen Chen): video not yet in submission zip; currently uses slide 77 still.
  - `River Friedman`: avatar preserved at `images/students/river-friedman.webp`, not credited in the 6 final project groups in Final Presentation (confirm whether dropped or to be listed).
  - Optional YouTube links: if/when the 6 films are uploaded to `@CriticalMatter_MITMediaLab`, set `href="https://www.youtube.com/watch?v=..."` and `data-video="<id>"` (or keep local lightbox).
