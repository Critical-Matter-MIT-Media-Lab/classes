# AGENTS.md — Critical-Matter-MIT-Media-Lab/classes

## Goal
Single multi-year static GitHub Pages hub for Critical Matter Group courses at the MIT Media Lab (`https://critical-matter-mit-media-lab.github.io/classes/`).

## Structure & Conventions
- One self-contained subdirectory per offering: `<YYYY>-<course-slug>/` (never collides even if a course number like `MAS.S60` repeats in a later year).
- Current courses:
  - `2025-mas-s60/` — MAS.S60 Fall 2025 (*Critical Matter: Emotive Design from Fashion to Urban Scale*). Complete, migrated from `MAS.S60_Final` (which now redirects here).
  - `2026-mas-s63/` — MAS.S63 Fall 2026 (*Critical Matter: Body, Emotion and Material Intelligence*). Official cover poster (`2048x1059`), Team (Behnaz + 3 TAs), all 6 Group Projects, and grouped Students (`Group 1`–`Group 6`).
    - Linked to `@CriticalMatter_MITMediaLab` YouTube: `Persona Anima` (`3c-QU3FJsgE`), `A(x)I` (`9a3GZFkcOSY`), `扶 | Fu` (`9LthXkcXZBI`), `Melē` (`NP8YigM6S2Q`) — desktop hover uses lazy YouTube-nocookie embeds with local poster fallback; mobile uses compressed `media/<slug>.mp4` loops.
    - `Syntron` (`Team 1`): not yet visible on public YouTube channel (check visibility / Content ID on `Beacon - Feeling's Gone`), so it still uses local `media/syntron.mp4` + `media/full/syntron.mp4` lightbox until its YouTube ID is wired in.
    - `Spectral Portraits` (`Team 5`): team unresponsive for video submission; uses cropped slide 77 still (`media/spectral-portraits-poster.webp`).
- `.nojekyll` at repo root disables unnecessary Jekyll builds on GitHub Pages.
- `./scripts/optimize-assets.sh <course-dir>` encodes cover/avatars to WebP and mobile vertical loops to 720p H.264 MP4 + WebP posters.

## Staging & Open Items
- MAS.S63 2026 Figma asset staging file (readable via Claude `mcp__claude_ai_Figma__*`): `https://www.figma.com/design/Gl5OqYNxGQaLU0wbnvf30S` (file key `Gl5OqYNxGQaLU0wbnvf30S`).
- Open items for `2026-mas-s63/`:
  - `Syntron` (`Team 1`): wire YouTube ID once public/shared, then remove `media/full/syntron.mp4`.
  - `Spectral Portraits` (`Team 5`): swap still if video ever arrives.
  - `River Friedman`: avatar preserved at `images/students/river-friedman.webp`, not credited in the 6 final project groups.
