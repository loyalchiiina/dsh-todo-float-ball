# dsh-todo-float-ball

**Keep the AI's task list where you can actually see it: a draggable floating ball, a native right-sidebar Todo tab, and a compact capsule — live progress at a glance.**

[中文 README](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

Current release: **v1.3.13** (2026-12-15)
Verified on: **DSH Desktop 0.3.0-rc.2**
Declared range: `engines.dsh >=0.2.3-0 || >=0.3.0-0`

> [!IMPORTANT]
> **About screenshots — straight answer:** this plugin has **no screenshot or screen-recording feature and no screenshot hotkey or global keyboard shortcuts**. The GIF and overlay images below show the plugin on screen, captured with external screen-recording/screenshot tools. The blue outline and drawing/color toolbar visible in the overlay image belong to that external tool, not to this plugin. See [Shortcuts & screenshots](#shortcuts--screenshots).

## What's new in v1.3.13

- **Search tools no longer get stuck behind the hard gate.** Read-only search and weather tools pass straight through. A per-turn escape valve opens after 3 consecutive denials and resets the count, preserving the "write the todo list first" rule without deadlocking the tool chain in edge cases.
- **Clearer pending / in-progress / done markers.** Pending items use a neutral gray hollow ring, in-progress keeps its status ring, and completed keeps ✓. Abandoned older plans use a red circle-slash archive marker. The live area lists up to 10 items; overflow is archived in History.
- **Copy into the chat composer.** Clicking a row's copy button inserts its full text at the caret in the current composer without sending it; if no usable composer is found, it falls back to the clipboard.
- **Latest-kernel compatibility and refreshed release material.** The declared DSH range covers 0.3.0 prereleases and is running on the current desktop build. README, package descriptions, locales and promotional media are in sync with this release.

## Screenshots

### Recorded demo

![Todo Float Ball demo: live progress, expanded panel and history archive](docs/images/demo.gif)

*Recorded with an external screen recorder. It shows the real plugin UI; recording is not a built-in feature.*

### Task panel in a dark theme

![Dark themed task panel: in progress, pending, completed and separate completed/abandoned history](docs/images/dark-panel.png)

### Capsule and expanded panel

![Capsule mode toggled by right-click, with the expanded task panel](docs/images/expanded-panel.png)

### Overlaid on a chat workspace

![The ball and right-side panel over the chat workspace; the blue frame and bottom toolbar belong to an external capture tool](docs/images/chat-overlay.png)

*The blue frame and bottom toolbar are an external capture tool's UI, not part of this plugin. The local recording path visible in the capture has been redacted.*

## Shortcuts & screenshots

| Input | Actual behavior |
|---|---|
| Left-click the ball | Toggle the task panel. If the pointer moves beyond a drag threshold, it is a drag instead of a click. |
| Right-click the ball | Directly switch between the floating ball and capsule, and remember the choice. |
| Press and drag | Move the ball. Its position is kept within the viewport and restored when possible after relaunch. |
| `Enter` in the rename field | Commit the current session's new title. |
| `Esc` in the rename field | Cancel this rename. |
| Rename field loses focus | Commit the current value (existing behavior). |

- **The plugin registers no global keyboard shortcuts, key chords, double-click actions, long-press or wheel gestures.** It does not hook system-level keys or call `globalShortcut` / `accelerator`.
- **Screenshot/recording is not a plugin feature.** The source contains no capture command, screenshot hotkey or recording button. Configure a shortcut in your OS or third-party capture tool if you need screenshots. No hotkey shown in promotional media implies that the plugin provides one.
- **Want it less obtrusive?** Right-click the ball for the small capsule, or use the sidebar button in the panel to place the list in the host's native right-sidebar Todo tab.

## Three views

| View | Where it lives | Highlights |
|---|---|---|
| Floating ball | Draggable overlay on the page | Always-visible percentage ring, `done / total`, and the name of the in-progress task; an empty list shows ✓. Shadow DOM isolates its styles from host CSS. |
| Capsule | Toggle by right-clicking the ball | A minimal strip that reduces overlap. Click to open the full panel; right-click again to return to the ball. |
| Native right-sidebar Todo tab | Host's own right sidebar | Shares the native sidebar layout and normally does not cover the conversation. Follows system light/dark appearance, not the ball's skin. Clicking the ball while the sidebar is open tells you to close the sidebar first. Closing the tab falls back to the floating ball and restores the capsule preference. |

All three views surface the same live task state. The ball and capsule are two display variants at the same position; the right sidebar is a separate host view.

## Features in detail

### Floating ball and capsule

- Live task state for the current session: pending (neutral gray hollow ring), in progress (animated status ring), truly completed (✓). The in-progress task's name appears on the ball.
- Progress ring visualizes the percentage. `done / total` counts de-duplicated items in the current snapshot, so archived history cannot inflate progress.
- Shadow DOM isolation; draggable with remembered position, constrained to the visible viewport so it is not lost after resizing or dragging near an edge.
- Skins style the ball and panel. The sidebar follows the host's light/dark appearance.

### Task panel

- **Header:** click the title to rename inline (`Enter` / `Esc` / blur), handy for telling sessions apart.
- **Summary:** completed, total, in-progress and history fold controls. Reminder toasts use a single overwriting notice, so consecutive messages do not pile up.
- **Rows:** status icon + index + text. Long text is truncated in the row with the full text on hover. The live list shows up to 10 rows; extra live entries are archived into completed history.
- **Copy button:** inserts that row's **full text** at the caret of the current chat composer without sending. If no usable composer is available, it falls back to the system clipboard and reports the result. The icon resets after repeated use.
- **Hide button:** hides the row only in this session's display layer (`✕`) without changing host data or history. A footer entry restores hidden rows.
- **Maintenance buttons in the header:** switch to the sidebar, skins menu, layout/pinning, forced ink color, check for updates, hot reload, restart-app prompt, refresh, and related controls. They use black-and-white line-style SVG icons with hover/active feedback adapted separately for dark and light themes.

### History and multiple sessions

- **Completed and abandoned history are folded separately.** Completed items keep a check mark. Older items that are no longer in a new plan after being overwritten or interrupted get a red circle-slash marker. Both default to collapsed, are tracked per session, and can be shown, hidden or restored without permanently deleting the host's original data.
- **Pin multiple sessions** side by side, each with its own progress and tasks. Switch between vertical and horizontal layout, rename pinned entries and unpin them individually.
- **No cross-plan bookkeeping:** the authoritative session projection is primary, with observation of the official todo area as a fallback. Plan changes and history archiving use plan identity and de-duplication so an old plan does not push new progress backwards or inflate completion.
- UI preferences such as session titles and hidden state stay local; nothing is uploaded to an account.

### Skins and readability

- 130 skin resources: built-in `auto` (follow system) plus native dark/light choices, and 128 shared skins loaded on demand and shown in groups.
- By default a skin applies to both the ball and panel; choose them separately if preferred. Auto mode follows the system appearance.
- Force ink color to auto, black or white for better contrast on non-native skins and when official appearance sync is locked.
- Pending rings use neutral gray, and text/status colors are tuned for dark and light themes so states are not just present but actually legible.

### Update notice and when changes take effect

- Both the panel and sidebar offer a **Check for updates** control. On user click it asks an npm mirror for the latest version (10-minute cache, fallback to another mirror). Feedback covers up-to-date, update available, checking/installing, success and failure. **Nothing is downloaded or installed silently in the background.**
- If a newer version exists, clicking the update control again applies it inside the current DSH profile. On success it explicitly says: **fully quit the DSH client and start it again for the update to take effect**.
- **⚡ Hot reload** reloads the client bundle and refreshes the page, useful for UI-only iteration. **Host-side code, dependencies and manifest changes still require fully quitting and relaunching DSH.** A page refresh is not a host restart.
- **⏻ Restart app** attempts to relaunch the desktop client after confirmation. Save unfinished work first; if automatic relaunch is unavailable, fully quit and start DSH manually.

### Discipline injection and deadlock-safe hard gate

- The host injects todo discipline every turn: the list only grows, completed items remain marked completed, active work carries live progress, and written pending items are added to the list. The exact injected wording is authoritative.
- The hard gate only enforces "call `todo_write` first this turn". To keep the tool chain usable, these read-only tools **always pass and never count as denials**: `web_search`, `advanced_search`, `multi_search`, `research`, `cache_search`, `domain_search`, `platform_search`, `video_search`, `weather`.
- **Escape valve:** after 3 consecutive denials in a turn, later tools automatically pass and the denial counter resets. Calling `todo_write`, a whitelisted read-only tool, or starting a new turn also clears the count. The discipline still nudges the model to write the list first, but an edge case can never lock up search or the rest of the tool chain.
- **Conflict handling with the official Timeline plugin:** v1.3.13 removes the startup-time auto-yield; todo discipline and the hard gate register by default. During dispatch, if Timeline has taken over `todo_write`, calls pass through so the gate never demands a tool that would itself be denied. A read-only `conflict-check` route reports Timeline status for diagnosis. If both enabled together still misbehave, disable one through the panel/settings and restart first.

## Install and update

1. Open DSH's plugin market / plugin manager GUI and search for **Todo Float Ball / `dsh-todo-float-ball`** and install this plugin. Installation is managed by the host's `plugin_manager` (`install_bundle`). Do not hand-edit profiles or copy plugin folders directly into the runtime.
2. The host plugin manager can also install the published npm package by name: <https://www.npmjs.com/package/dsh-todo-float-ball>.
3. When an install or update tells you to restart, **fully quit the DSH client and launch it again**. The desktop host is a separate Node process; refreshing the page will not reload it.
4. If the plugin is visible but a UI change does not appear, try a hard refresh (`Ctrl+Shift+R`) first, then verify the version shown in the panel or logs instead of trusting a stale screenshot.

> The Electron desktop app owns its profile exclusively; CLI commands against the desktop profile are rejected. Install and enable plugins through the client's plugin manager.

## Compatibility

| Item | This release |
|---|---|
| Published version | `1.3.13` |
| Kernel verified live | DSH Desktop **0.3.0-rc.2** — reloaded in the current desktop runtime on 2026-12-15 and rechecked search/todo UI |
| `engines.dsh` | `>=0.2.3-0 || >=0.3.0-0` (the compound union covers 0.3.0 prereleases while retaining 0.2.3+ compatibility) |
| `@deepseek-ai/dsh` in peers/devDependencies | Same as above |
| Declared Node runtime | `^22.19.0 || >=24.0.0` |
| Primary verification target | Desktop on Windows. The client bundle declares the `web` platform; this release does not separately claim every other target was verified live. |

> Compatibility statements are updated with new kernels. If your DSH version falls outside the declared range, the host may refuse installation or activation. Trust the actual startup log, panel version and host warnings.

## Privacy and network

- **Zero telemetry.** No analytics, usage statistics, uploaded tasks/conversation content or credential access.
- The plugin exposes local loopback web routes for UI assets, refresh/reload, update status, restart assistance and Timeline conflict diagnostics. They do not proactively send data off-device.
- **The only outbound network access for checking versions** happens when you click Check for updates: it queries an npm mirror. Clicking Apply update invokes the local package manager to install the chosen version and writes the current profile dependency. There is no background polling/telemetry.
- Personal paths in the promotional overlay have been redacted; the original capture is not part of the npm/GitHub release package.

## FAQ

**Why does `web_search` still say it was denied by the hard gate?**
Confirm that v1.3.13 is actually loaded: fully quit and relaunch DSH, then check the version in the panel/startup log. This release passes search tools through directly and opens the circuit breaker after 3 consecutive denials. If trouble persists, file an issue with the tool name and that turn's call order.

**Task text or rings look too faint.**
Check dark/light appearance first, then try forced black/white ink or a higher-contrast skin from the header. v1.3.13 switched pending hollow rings to neutral gray and strengthened button feedback in light themes.

**The update installed successfully, but the UI still looks old.**
Client UI can update with a hard refresh/hot reload. Dependency upgrades and host-side `lib/index.js` changes need a **full quit and relaunch of DSH**, not just a page refresh.

**How do I take a screenshot? What is the screenshot hotkey?**
This plugin cannot capture screenshots or record the screen and defines no such hotkey. Use an OS or third-party screenshot tool and set its shortcut there. If you want the todo text instead, use the row's Copy control; the plugin does not provide image export.

**The ball/capsule disappeared.**
Check whether you switched to the right-sidebar view (closing the tab should restore the ball). It may be resting at a viewport edge, though its position is constrained. Try toggling appearance or a hard refresh, then relaunch DSH if needed. Do not delete profile data files to reset it.

**Why is an item under "abandoned" rather than "pending"?**
It belonged to an earlier snapshot as unfinished work but is no longer present in the new plan. It is kept as an interrupted/overwritten plan for review. Truly completed items live under completed history; neither kind inflates current progress or alters host task data.

## Development and verification

- Repository: [loyalchiiina/dsh-todo-float-ball](https://github.com/loyalchiiina/dsh-todo-float-ball)
- See [CHANGELOG.md](CHANGELOG.md) for release history. Before publishing, run `node --check`, JSON BOM checks, `npm pack --dry-run --json` asset allowlist checks, and GitHub/npm version consistency checks.
- When filing an issue, include plugin version, DSH kernel version, theme and view (ball/capsule/sidebar), and that turn's tool-call order. Do not attach screenshots containing credentials or private content.

## License

[MIT](LICENSE) © loyalchiiina
