#!/usr/bin/env bash
# Optimize raw images and mobile portrait clips for a course subdirectory.
# Usage: ./scripts/optimize-assets.sh 2026-mas-s63
set -euo pipefail

COURSE="${1:?Usage: $0 <course-dir> (e.g. 2026-mas-s63)}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="$ROOT/$COURSE"

[[ -d "$TARGET" ]] || { echo "Course directory not found: $TARGET"; exit 1; }
command -v ffmpeg >/dev/null || { echo "ffmpeg required"; exit 1; }
command -v cwebp >/dev/null || { echo "cwebp required"; exit 1; }

cd "$TARGET"

for raw in images/cover-raw.png images/cover-raw.jpg images/cover-raw.jpeg; do
  if [[ -f "$raw" ]]; then
    echo "Optimizing cover from $raw..."
    ffmpeg -y -v error -i "$raw" -vf "scale='min(2044,iw)':-2:flags=lanczos" -q:v 4 images/cover.jpg
    cwebp -quiet -q 82 images/cover.jpg -o images/cover.webp
    break
  fi
done

optimize_avatars() {
  local dir="$1"
  local max_w="$2"
  [[ -d "$dir" ]] || return 0
  shopt -s nullglob
  for src in "$dir"/*.png "$dir"/*.jpg "$dir"/*.jpeg; do
    local base="${src%.*}"
    local w
    w=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$src")
    if (( w > max_w )); then
      cwebp -quiet -q 82 -resize "$max_w" 0 "$src" -o "${base}.webp"
    else
      cwebp -quiet -q 82 "$src" -o "${base}.webp"
    fi
    echo "Encoded ${base}.webp (src width ${w}px)"
  done
}

optimize_avatars "images/members" 440
optimize_avatars "images/students" 280

if [[ -d media/raw ]]; then
  shopt -s nullglob
  for src in media/raw/*.mov media/raw/*.mp4 media/raw/*.gif; do
    slug="$(basename "${src%.*}")"
    echo "Transcoding mobile loop $slug..."
    ffmpeg -y -v error -i "$src" -vframes 1 -vf "scale=720:-2:flags=lanczos" "/tmp/${slug}-poster.png"
    cwebp -quiet -q 78 "/tmp/${slug}-poster.png" -o "media/${slug}-poster.webp"
    rm -f "/tmp/${slug}-poster.png"
    ffmpeg -y -v error -i "$src" -movflags +faststart -pix_fmt yuv420p \
      -vf "scale=720:-2:flags=lanczos,fps=15" \
      -c:v libx264 -preset slow -crf 28 -an "media/${slug}.mp4"
  done
fi

echo "Done for $COURSE."
