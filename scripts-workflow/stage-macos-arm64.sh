#!/usr/bin/env bash
set -euo pipefail

if [[ ! "${RELEASE_TAG:-}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$ ]]; then
  echo "A valid RELEASE_TAG is required." >&2
  exit 1
fi

shopt -s nullglob
bundle="target/aarch64-apple-darwin/release/bundle"
apps=("$bundle"/macos/*.app)
images=("$bundle"/dmg/*.dmg)
if (( ${#apps[@]} != 1 || ${#images[@]} != 1 )); then
  echo 'Expected exactly one .app and one .dmg for aarch64-apple-darwin.' >&2
  exit 1
fi
app="${apps[0]}"
main="$(/usr/bin/plutil -extract CFBundleExecutable raw -o - "$app/Contents/Info.plist")"
/usr/bin/lipo "$app/Contents/MacOS/$main" -verify_arch arm64

while IFS= read -r -d '' binary; do
  if [[ "$(file -b "$binary")" == Mach-O* ]]; then
    echo "Verifying ARM64: $binary"
    /usr/bin/lipo "$binary" -verify_arch arm64
  fi
done < <(find "$app" -type f -print0)

codesign --verify --deep --strict "$app"
hdiutil verify "${images[0]}"

mkdir -p release-macos-arm64
name="Clash.Verge_${RELEASE_TAG#v}_aarch64"
cp "${images[0]}" "release-macos-arm64/$name.dmg"
tar -czf "release-macos-arm64/$name.app.tar.gz" -C "$(dirname "$app")" "$(basename "$app")"
