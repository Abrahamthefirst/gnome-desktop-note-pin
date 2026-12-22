# Desktop Note Pin

A small GNOME Shell 50 extension that pins **one** window of the
[Sticky Notes](https://flathub.org/apps/com.vixalien.sticky) app
(`com.vixalien.sticky`) to the desktop:

- **sticky** across all workspaces,
- **kept below** every other window (desktop-widget behaviour — you see it when
  the windows on top are minimized/cleared),
- optionally **locked** to a fixed position.

Every other note is left completely normal and still pops above other apps.

## Which note gets pinned?

The note whose **window title contains a keyword** (default `📌`). The app
derives a note's title from its first line, so put the keyword at the very start
of your daily note:

```
📌 Todo for today
1. ...
2. ...
```

Change the keyword in the extension's preferences.

## Install

```bash
./install.sh
# log out and back in (required on Wayland for a new extension), then:
gnome-extensions enable desktop-note-pin@Abrahamthefirst.github
```

## Usage

1. Make sure Sticky Notes auto-starts (see `~/.config/autostart/`).
2. Put `📌` at the start of the note you want fixed to the desktop.
3. Open the extension preferences; leave **Lock position** off, drag the note
   where you want it, then turn **Lock position** on to hold it there.

## Settings

| Key | Meaning |
|-----|---------|
| `pin-keyword` | Text that must appear in a note's title for it to be pinned |
| `app-match` | Substring matched against window app id / WM class (default `vixalien`) |
| `keep-below` | Keep the pinned note under all other windows |
| `lock-position` | Hold the note at the saved position |
| `pos-x` / `pos-y` | Saved position (auto-recorded while unlocked) |
