#!/bin/sh
# One command: cues -> score and foley -> every frame -> master -> checks. LIB = the Lemo-Opuscar library folder.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
cd "$LIB"; mkdir -p "$HERE/out"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/audio.py"
node core/render/readcheck.mjs "$HERE" --q textonly=1
node core/render/video.mjs "$HERE" --fps 30 --workers "${WORKERS:-4}" --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/mix.wav" "$HERE/neon-self-healing.mp4" 30 1
ffmpeg -v error -y -ss 28.3 -i "$HERE/neon-self-healing.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
