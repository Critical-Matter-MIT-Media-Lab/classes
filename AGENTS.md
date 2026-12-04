# AGENTS.md — Critical-Matter-MIT-Media-Lab/classes

## Goal
Single multi-year static GitHub Pages hub for Critical Matter Group courses at the MIT Media Lab (`https://critical-matter-mit-media-lab.github.io/classes/`).

## Structure & Conventions
- One self-contained subdirectory per offering: `<YYYY>-<course-slug>/` (never collides even if a course number like `MAS.S60` repeats in a later year).
- Current courses:
  - `2025-mas-s60/` — MAS.S60 Fall 2025 (*Critical Matter: Emotive Design from Fashion to Urban Scale*). Complete, migrated from `MAS.S60_Final` (which now redirects here).
  - `2026-mas-s63/` — MAS.S63 Fall 2026 (*Critical Matter: Body, Emotion and Material Intelligence*). Team (Behnaz + 3 TAs) and 18 Students populated from Figma (`Gl5OqYNxGQaLU0wbnvf30S`); cover and Group Projects (6 slots) currently placeholders while final teams/videos are pending.
- `.nojekyll` at repo root disables unnecessary Jekyll builds on GitHub Pages.
- `./scripts/optimize-assets.sh <course-dir>` encodes cover/avatars to WebP and mobile vertical loops to 720p H.264 MP4 + WebP posters.

## Staging & Open Items
- MAS.S63 2026 Figma asset staging file (readable via Claude `mcp__claude_ai_Figma__*`): `https://www.figma.com/design/Gl5OqYNxGQaLU0wbnvf30S` (file key `Gl5OqYNxGQaLU0wbnvf30S`).
- Remaining assets for `2026-mas-s63/`: cover poster (`2044x985`), final project teams (regroup Students from `.students-grid` to `.student-row`), project titles + YouTube IDs + 9:16 mobile loop clips.
- Also update the `2026-mas-s63` thumbnail in root `index.html` once `2026-mas-s63/images/cover.webp` replaces `cover-placeholder.svg`.
