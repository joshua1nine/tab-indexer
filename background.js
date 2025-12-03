// background.js (Manifest V3 service worker)

// Pages we can't/shouldn't inject into:
const RESTRICTED_URL_PREFIXES = [
  "chrome://",
  "chrome-extension://",
  "https://chrome.google.com/webstore",
  "edge://",
  "about:"
];

function isRestrictedUrl(url = "") {
  return RESTRICTED_URL_PREFIXES.some(prefix => url.startsWith(prefix));
}

// Injected into each tab.
// If tabNumber is 1..9 -> prefix title as [n] Base Title
// If tabNumber is null -> remove any old [n] prefix and restore base title
function injectedSetTitle(tabNumber) {
  try {
    const key = "__tabNumbererBaseTitle__";

    // Store base title once (without any existing prefix)
    if (!sessionStorage.getItem(key)) {
      const stripped = document.title.replace(/^(\[\d+\]|\s*⌘\d+)\s*/, "");
      sessionStorage.setItem(key, stripped);
    }

    const baseTitle =
      sessionStorage.getItem(key) ||
      document.title.replace(/^(\[\d+\]|\s*⌘\d+)\s*/, "");

    if (tabNumber && tabNumber >= 1 && tabNumber <= 9) {
      document.title = `⌘${tabNumber} ${baseTitle}`;
      // If you prefer a space after the symbol: `⌘ ${tabNumber} ${baseTitle}`
    } else {
      // 10+ tabs: revert to base title (no prefix)
      document.title = baseTitle;
    }
  } catch (e) {
    // Fallback if sessionStorage is blocked
    const stripped = document.title.replace(/^(\[\d+\]|\s*⌘\d+)\s*/, "");
    if (tabNumber && tabNumber >= 1 && tabNumber <= 9) {
      document.title = `⌘${tabNumber} ${stripped}`;
    } else {
      document.title = stripped;
    }
  }
}

async function renumberTabsInWindow(windowId) {
  const tabs = await chrome.tabs.query({ windowId });

  // Sort left-to-right (index is tab-strip position)
  tabs.sort((a, b) => a.index - b.index);

  for (let i = 0; i < tabs.length; i++) {
    const tab = tabs[i];
    const position = i + 1;

    if (!tab.id || !tab.url || isRestrictedUrl(tab.url)) continue;

    // Only number first 9, pass null for 10+
    const numberArg = position <= 9 ? position : null;

    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: injectedSetTitle,
        args: [numberArg]
      });
    } catch (err) {
      // Restricted pages or mid-load tabs can throw; ignore safely.
    }
  }
}

// Debounce bursts of events (dragging tabs fires lots)
let debounceTimer = null;
function renumberSoon(windowId) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => renumberTabsInWindow(windowId), 80);
}

// --- Event wiring ---
chrome.tabs.onCreated.addListener(tab => renumberSoon(tab.windowId));
chrome.tabs.onRemoved.addListener((tabId, removeInfo) => renumberSoon(removeInfo.windowId));
chrome.tabs.onMoved.addListener((tabId, moveInfo) => renumberSoon(moveInfo.windowId));
chrome.tabs.onAttached.addListener((tabId, attachInfo) => renumberSoon(attachInfo.newWindowId));
chrome.tabs.onDetached.addListener((tabId, detachInfo) => renumberSoon(detachInfo.oldWindowId));
chrome.tabs.onActivated.addListener(activeInfo => renumberSoon(activeInfo.windowId));
chrome.windows.onFocusChanged.addListener(windowId => {
  if (windowId !== chrome.windows.WINDOW_ID_NONE) renumberSoon(windowId);
});

// Renumber when a tab finishes loading (title often changes then)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") renumberSoon(tab.windowId);
});

// Initial run on install/startup
chrome.runtime.onInstalled.addListener(async () => {
  const windows = await chrome.windows.getAll();
  windows.forEach(w => renumberTabsInWindow(w.id));
});

chrome.runtime.onStartup.addListener(async () => {
  const windows = await chrome.windows.getAll();
  windows.forEach(w => renumberTabsInWindow(w.id));
});
