# Tab Numberer (Chrome Extension)

A tiny Chrome extension that prefixes the first **nine** tabs in each window with their tab number, so `Cmd + 1..9` (or `Ctrl + 1..9`) is easier to use without guessing.

Example:
- `[1] Gmail`
- `[2] Docs`
- `[3] Calendar`
- …
- Tabs 10+ are left unnumbered.

> **Note:** Chrome extensions can’t draw directly in the tab strip UI, so this extension works by updating the page title (which is what tabs display).

---

## Features

- ✅ Numbers tabs **1–9** per window, left to right
- ✅ Automatically updates when you:
  - open/close tabs
  - move tabs
  - switch tabs
  - switch windows
  - finish loading a page
- ✅ Removes numbering from tabs **10+**
- ✅ Avoids duplicating prefixes
- ✅ Skips restricted pages like `chrome://`

---

## Installation (Developer Mode)

1. Clone or download this repo.
2. Open Chrome and go to: `chrome://extensions`
3. Enable **Developer mode** (top right).
4. Click **Load unpacked**.
5. Select the project folder (the one containing `manifest.json`).

Open a few tabs — you should see `[1]`, `[2]`, etc. on the first nine tabs.

---

## Files

