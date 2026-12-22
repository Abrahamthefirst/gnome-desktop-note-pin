#!/usr/bin/env bash
set -e

UUID="desktop-note-pin@Abrahamthefirst.github"
DEST="$HOME/.local/share/gnome-shell/extensions/$UUID"

echo "Installing Desktop Note Pin extension..."

mkdir -p "$DEST"
cp -r metadata.json extension.js prefs.js schemas "$DEST/"

glib-compile-schemas "$DEST/schemas/"

echo "Done."
echo "Now log out and back in (required on Wayland for a new extension), then run:"
echo "  gnome-extensions enable $UUID"
