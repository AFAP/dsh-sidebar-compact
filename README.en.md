# Sidebar icon grid · dsh-sidebar-compact

<div align="center">
  <a href="README.md">中文</a> · <b>English</b>
</div>

> **Turn DeepSeek Harness's left-sidebar panel entries into a compact icon grid.**
> Hover to see names, adjust columns and icon sizes visually, and pin or hide entries in one place.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub release](https://img.shields.io/github/v/release/AFAP/dsh-sidebar-compact?display_name=tag)](https://github.com/AFAP/dsh-sidebar-compact/releases)
[![DSH](https://img.shields.io/badge/DSH-%5E0.3.0--alpha.1-blue)](https://github.com/deepseek-ai/deepseek-harness)

## 1. What it solves

DSH's left sidebar normally lists one panel per row. With several plugins the navigation area grows
tall and pushes the workspace list down. This plugin changes browser-side layout only:

- panel entries become an icon grid, four columns by default, with names moved into hover labels;
- other plugins keep their own default icons;
- columns, cell height, and icon size become visual settings;
- the pin button introduced by newer DSH versions is taken over, so it can no longer cover small
  icons; pinning and hiding move into the settings page.

## 2. Features

- ✅ **Compact grid**: defaults to 4 columns, 44px cells, 20px icons; about a dozen panels plus **More** take about 140px (three rows).
- ✅ **Hover names**: a label floats at the right edge of the sidebar on hover or keyboard focus.
- ✅ **Visual settings**: click the sliders **Sidebar grid** entry to set columns (2–6), cell height (36–56px), and icon size (14–24px).
- ✅ **Pin to sidebar**: a per-entry switch list at the bottom of the settings page; **Plugins** and this settings panel always stay visible, with **Show all**.
- ✅ **No click blockers**: hides the new DSH inline pin button and its row-trailing placeholder, keeping icons exactly centered.
- ✅ **Local persistence**: layout and pin state live in `localStorage` and survive reload/restart.
- ✅ **Read-only, offline**: no file writes, no network requests, no session content; it only touches the current page's sidebar DOM.
- ✅ **Default line-art identity**: the plugin's own entry uses a host-style linear sliders icon.

## 3. Screenshots

| Sidebar grid + hover name | Visual settings and **Pin to sidebar** |
|:---:|:---:|
| ![Sidebar grid](screenshot/preview.png) | ![Visual settings](screenshot/panel.png) |

## 4. Quick start

### Install from GitHub (recommended)

```powershell
# Remove the old local-link build first if it is still installed,
# otherwise the sidebar shows two "Sidebar grid" entries.
dsh plugin --profile web remove @local/sidebar-compact

dsh plugin --profile web add github:AFAP/dsh-sidebar-compact
```

Then **restart `dsh web`**.

> After installation the plugin lives at `$DSH_HOME\profiles\web\node_modules\dsh-sidebar-compact`
> (pnpm clones it from GitHub), independent of the source checkout.
>
> Update: `dsh plugin --profile web update dsh-sidebar-compact`
>
> Uninstall: `dsh plugin --profile web remove dsh-sidebar-compact`

### Install from a local source directory (verification)

```powershell
dsh plugin --profile web add "D:\path\to\dsh-sidebar-compact"
```

### Verify it loaded

1. The left sidebar shows an icon grid, four columns by default.
2. The grid contains a sliders-icon **Sidebar grid** entry.
3. Clicking it opens the **Sidebar icon grid** settings page with a **Pin to sidebar** list at the bottom.

## 5. Usage

- **Adjust layout**: click **Sidebar grid** → use the settings page to pick columns, drag cell height, and drag icon size; the real sidebar updates immediately.
- **Hide entries**: turn off panels in **Pin to sidebar**; they disappear from the grid and can be re-enabled there at any time.
- **Restore**: click **Show all** in that section, then **Restore defaults** at the bottom-left to reset the layout.
- **Collapse the sidebar**: at the 56px rail, the grid does not apply; the host's original vertical icons and tooltips remain.

## 6. Settings and storage

| Key | Value | Meaning |
|---|---|---|
| `dsh-sidebar-compact:settings:v1` | `{ columns, cell, icon }` | Grid columns, cell height, icon size |
| `dsh-sidebar-compact:hidden:v1` | `["panel label", ...]` | Panels hidden from the grid |

- Stored only in browser `localStorage`; nothing is written to `$DSH_HOME` and no credentials are needed.
- Settings are per browser/device.
- When DSH resets its in-memory pin state, this plugin's hidden/pinned state remains.

## 7. Repository layout

```
dsh-sidebar-compact/
├── package.json          # bundle / client manifest, engines.dsh
├── cordis.patch.yml      # inserts the dsh-sidebar-compact row
├── lib/
│   ├── index.js          # Host half: empty plugin, gives the Loader a package row
│   └── client.js         # Client half: grid, tooltip, settings page, pin state
├── locale/
│   ├── zh.json           # Plugin Manager title and description
│   └── en.json
├── icon.svg              # Plugin-list icon
├── screenshot/           # README images
├── README.md
├── README.en.md
├── LICENSE
└── .gitignore
```

## 8. Compatibility and troubleshooting

| Symptom | Check |
|---|---|
| Two **Sidebar grid** entries | The old local-link build is still installed: `dsh plugin --profile web remove @local/sidebar-compact` |
| UI unchanged after install | Restart `dsh web`; confirm `dsh-sidebar-compact` is enabled in the plugin list |
| `incompatible-version` | DSH is older than `0.3.0-alpha.1`; upgrade DSH or use an older plugin build |
| Icon shifted / background not centered | This build hides the new `panelTrailing` placeholder; confirm you installed this repository's version, not the old local build |
| Settings page has no **Pin to sidebar** | The browser cached an old client; refresh the page or restart `dsh web` |
| Want the host pin button back | Disable this plugin; the host pin button and default layout return immediately |

## 9. Security and privacy

- Touches only the current page's sidebar DOM and `localStorage`.
- **Does not read** session content, workspace files, logs, or credentials; **makes no network requests**.
- **Does not remove** DSH panel registrations; hidden entries are only `display:none` inside this plugin's grid and can be restored at any time.
- Hides the host's inline pin button; it does not modify the DSH installation or profile configuration.
- Disabling the plugin removes all injected styles, tooltips, listeners, and `data-*` markers.

## 10. FAQ

**Q: Why not use DSH's built-in pin?**  
A: Newer DSH versions show a 28px pin button at the top-right of a row on hover. With 20px grid icons it covers the icon and click target. This plugin hides that button and exposes the same pin/hide behavior as a list in the settings page.

**Q: Does hiding an entry uninstall the plugin?**  
A: No. The panel stays registered with DSH; this plugin simply does not draw it in the grid. Turn it back on under **Pin to sidebar**.

**Q: Why not change other plugins' icons?**  
A: Keeping each plugin's own default icon avoids breaking when those plugins are updated or removed.

**Q: Do settings survive DSH upgrades?**  
A: Yes. They live in `localStorage`. DSH's own pin state is in-memory and resets on restart; this plugin's hidden state does not.

## 11. Development

Plain JavaScript, no build step:

- `lib/index.js` is an empty Host plugin that gives the Loader a package row;
- `lib/client.js` is a ModuleLoader-format browser bundle registering the `sidebar.panellist` and `main` slots;
- Local test: `dsh plugin --profile web add "<repo-dir>"`, restart or refresh, then inspect the sidebar;
- Release: `git tag v1.0.0 && git push origin v1.0.0`.

## 12. License

MIT © 2026 AFAP

---

> A personal third-party DSH plugin; not affiliated with DeepSeek.
