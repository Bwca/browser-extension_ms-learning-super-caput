#!/usr/bin/env bash
# Build a clean Chrome Web Store / unpacked-extension zip.
# Only runtime files are included; dev assets (screenshots, store copy,
# docs, scripts) and the hidden WIP upload pages are left out.
set -euo pipefail

cd "$(dirname "$0")/.."

VERSION=$(python3 -c "import json; print(json.load(open('manifest.json'))['version'])")
OUT="dist/super-caput-v${VERSION}.zip"

mkdir -p dist
rm -f dist/super-caput-v*.zip
rm -f "$OUT"

# Runtime files packaged in the extension.
FILES=(
  manifest.json
  content.js
  fullscreen-hook.js
  content.css
  popup.html
  popup.js
  popup.css
  icons
  LICENSE
  THIRD_PARTY_NOTICES.md
)

zip -r -X "$OUT" "${FILES[@]}" -x '*.DS_Store' '*/.*' >/dev/null

echo "Built $OUT"
unzip -l "$OUT"
