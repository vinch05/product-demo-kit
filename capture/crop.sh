#!/bin/zsh
# Crop the hidden-banner gap from capture/shots and save demo screens: zsh capture/crop.sh <slug> shot:screen [shot:screen ...]
set -e
SLUG=$1; shift
[[ -n $SLUG && $# -gt 0 ]] || { echo "usage: zsh capture/crop.sh <slug> shot:screen [...]   (CROP_TOP=48 by default, 0-48)"; exit 1; }
CROP_TOP=${CROP_TOP:-48}
DEST=public/demos/$SLUG/screens
mkdir -p $DEST
for pair in "$@"; do
  npx remotion ffmpeg -y -loglevel error -i "capture/shots/${pair%%:*}.png" -vf "crop=3200:1752:0:$CROP_TOP" -q:v 2 "$DEST/${pair##*:}.jpg"
  echo "wrote $DEST/${pair##*:}.jpg"
done
