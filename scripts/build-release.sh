#!/usr/bin/env bash
# Builds the files for a GitHub release into the folder given as the first argument.
# Usage: nix develop --command scripts/build-release.sh release
set -euo pipefail

mkdir -p "$1"
out=$(cd "$1" && pwd)
cd "$(dirname "$0")/.."

pnpm tauri build --bundles app
bundle=${CARGO_TARGET_DIR:-src-tauri/target}/release/bundle/macos
app=$bundle/pomocapy.app

if otool -L "$app/Contents/MacOS/pomocapy" | grep /nix/store; then
	echo "error: the app links to the Nix store, so it cannot start on other Macs" >&2
	exit 1
fi
codesign --verify --deep --strict "$app"

# Homebrew enters an archive that holds a single folder, so LICENSE also keeps the .app intact
COPYFILE_DISABLE=1 tar -czf "$out/pomocapy.tar.gz" -C "$bundle" pomocapy.app -C "$PWD" LICENSE

# Tauri's own DMG step needs SetFile, which the Nix shell does not have
dmg=$(mktemp -d)
trap 'rm -rf "$dmg"' EXIT
cp -R "$app" "$dmg/"
ln -s /Applications "$dmg/Applications"
hdiutil create -volname pomocapy -srcfolder "$dmg" -format UDZO -ov "$out/pomocapy.dmg"
