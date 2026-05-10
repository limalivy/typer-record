# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Chrome Extension (Manifest V3) for monitoring Chinese text input. Detects **慢字** (slow characters: key-to-commit delay exceeding threshold) and **错字** (error characters: typed after backspace/correction). No frameworks — vanilla JS, HTML, CSS. All data stored locally via `chrome.storage.local`.

## Development

```
npm test        # Start local HTTP server for testing (requires Node.js)
```

Load the extension in Chrome:
1. Go to `chrome://extensions/`, enable Developer mode
2. "Load unpacked" → select project root
3. After code changes, click reload on the extension card

Open test pages directly: `file:///g:/workspace/my_web_input/test.html` (requires "Allow access to file URLs" in extension details). Diagnostic pages: `test-statistics.html`, `simple-test.html`, `debug.html`.

## Architecture

Four independent contexts communicate via `chrome.runtime.sendMessage({type, data})`:

| Context | Files | Role |
|---|---|---|
| **Background** (service worker) | `src/background/background.js` | Central message router, owns all `chrome.storage.local` state, ~10 message types |
| **Content script** | `src/content/content.js` | Injected into all pages at `document_start`, listens to `keydown`/`input` on text fields |
| **Popup** (toolbar icon) | `src/popup/popup.html`, `popup.js` | 320px popup showing today's counts, links to settings/statistics |
| **Settings** (full page) | `src/settings/settings.html`, `settings.js` | Threshold config, exempt words, data import/export/clear/reset |
| **Statistics** (full page) | `src/statistics/statistics.html`, `statistics.js` | Filtered word lists with tab switching, copy (single/all), export |

**Shared**: `src/shared/utils.js` is dead code — the content script duplicated its functions inline. Content scripts can't import modules in MV3 without ES modules.

## Error Word Detection (错字) — Critical Logic

There is NO reference text. Detection is heuristic, based on backspace behavior. The content script (`content.js`) has two modes:

**`post_delete`**: Backspace caused text to get shorter → the deleted text area had content that was corrected. Requires `lastKeyWasBackspace && currentText.length < lastText.length`.

**`candidate_delete`**: Backspace pressed during IME composition (keySequence had content). The next committed character after this is flagged as potentially wrong. Requires `candidateDeleteDetected === true`.

Key state fields on `InputMonitor`:
- `lastText`: previous field text content, used to compute added Chinese characters
- `keySequence`: accumulated Latin letter keys during IME composition, used to detect if Backspace deleted a candidate
- `candidateDeleteDetected`: set when Backspace is pressed while keySequence is non-empty
- `lastKeyWasBackspace`: set on any Backspace, reset on next letter/Process key

`findAddedChineseText(oldText, newText)` computes what Chinese text was added in the current input event. Returns `''` when `newChinese.length < oldChinese.length` (pure deletion).

The state cleanup (`keySequence = []`, `candidateDeleteDetected = false`) happens ONLY in the `if (addedText)` branch of `handleInput`. Pure deletions enter the `else` branch and preserve deletion state for the next real addition.

## Slow Word Detection (慢字)

Records `keydown → input` delay per character. If `delay > slowThreshold` (default 500ms), records to `slowWords` array. Uses `keydownTimestamps` Map keyed by target element — first keydown in a sequence starts the timer.

## Design System

Follows Apple design language defined in `DESIGN.md`. Key rules:
- **Single accent color**: `--color-primary` (#0066cc) for ALL interactive elements. No second brand color.
- **No decorative shadows**. The only shadow is functional (toggle knob depth).
- **SF Pro** font family, 17px body, 600 weight for headlines (not 700).
- **Spacing tokens**: xxs=4, xs=8, sm=12, md=17, lg=24, xl=32, xxl=48
- **Buttons**: pill-shaped (`--rounded-pill`, 9999px), secondary has 1px `--color-divider-soft` border
- **No inline styles** — use CSS classes referencing design tokens

## MV3 Service Worker Pitfall

The background service worker can be terminated by Chrome when idle. All `sendMessage` wrappers include retry logic (3 retries, 200ms delay) for `"Receiving end does not exist"` and `"Could not establish connection"` errors. The retry pattern must be maintained when adding new message senders.

## Message Types

Background handles: `getSettings`, `updateSettings`, `recordSlowWord`, `recordErrorWord`, `getStatistics`, `getFilteredStatistics`, `clearStatistics`, `exportData`, `importData`, `resetSettings`.

`getFilteredStatistics` accepts `{domain, minCount, dateRange}` and returns aggregated `{slowWords: [{word, domain, count, avgDelay}], errorWords: [{word, domain, count}]}`, sorted by count descending.

## Data Constraints

- `MAX_RECORDS = 10000` per type (slowWords, errorWords). Records beyond this are trimmed.
- Statistics display page uses tab switching (慢字/错字) to handle long lists.
- Import preserves current settings version, merges imported settings on top of current.
