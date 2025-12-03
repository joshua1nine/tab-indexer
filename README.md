# Tab Indexer (Chrome Extension)

A tiny Chrome extension that prefixes the first **nine** tabs in each window with their tab number, so `Cmd + 1..9` (or `Ctrl + 1..9`) is easier to use without guessing.

Example:
- `⌘1 Gmail`
- `⌘2 Docs`
- `⌘3 Calendar`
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

Open a few tabs — you should see `⌘1`, `⌘2`, etc. on the first nine tabs.

---

## Files

- **manifest.json** — Chrome extension manifest (Manifest V3)
- **background.js** — service worker that renumbers tabs and injects a script to update titles

---

## How it works

Chrome doesn’t allow extensions to modify the tab strip directly.  
Instead, this extension:

1. Watches tab events (create, remove, move, activate, update).
2. Recomputes tab positions per window.
3. Injects a small function into each tab to set:

   - `[n] Base Title` for tabs 1–9  
   - `Base Title` for tabs 10+

The “base title” is stored in `sessionStorage` so the extension can re-prefix cleanly even if the tab title changes.

---

## Permissions

- **tabs** — read tab order and window membership
- **scripting** — inject title-updating code into pages
- **host_permissions: <all_urls>** — allow injection on normal webpages

Restricted URLs (e.g., `chrome://`, extensions pages, webstore) are ignored automatically.

---

## Development

After making changes:

1. Go to `chrome://extensions`
2. Find **Tab Indexer**
3. Click the **Reload** button
4. Refresh any tabs you want renumbered

---

## Known limitations

- Some sites frequently update their own title (YouTube, email clients, etc.).  
  The extension re-runs on load/activation to keep numbering stable.
- Restricted internal browser pages can’t be numbered.

---

## License

MIT — do whatever you like, attribution appreciated.
