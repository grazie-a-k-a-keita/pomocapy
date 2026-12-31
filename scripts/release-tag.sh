#!/usr/bin/env bash
# Prints the tag to release, or nothing if the version in Cargo.toml is already the latest release.
# Fails if the version is lower than the latest release.
set -euo pipefail
cd "$(dirname "$0")/.."

tag=v$(sed -n 's/^version = "\(.*\)"$/\1/p' src-tauri/Cargo.toml)
latest=$(gh release list --exclude-drafts --limit 1 --json tagName --jq '.[].tagName')

if [ "$tag" = "$latest" ]; then exit; fi
if [ "$(printf '%s\n' "$latest" "$tag" | sort -V | tail -n 1)" != "$tag" ]; then
	echo "error: $tag in src-tauri/Cargo.toml is lower than the latest release, $latest" >&2
	exit 1
fi
echo "$tag"
