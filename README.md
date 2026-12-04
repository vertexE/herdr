# Herdr config

Personal config for Herdr 0.1.20. Custom mods use native gpui-kit;
Herdr supplies shipped mods, icons, and generated API declarations.

## Appearance

<img width="1512" height="962" alt="image" src="https://github.com/user-attachments/assets/53415232-ccc2-4a30-875c-b26e431d8be5" />

## Keymap

Ctrl-T opens picker. Left/right or h/l changes directory; up/down or
Ctrl-N/Ctrl-P changes instance; Enter selects; 1–9 selects directly;
Escape closes. Ctrl-T is captured by Herdr even inside nvim.
Groups use full directory path and machine identity.

## Install

Run Herdr once to create shipped files. Copy tracked files into
`~/.config/herdr-app` (back up existing keys/settings first), then select layout:

```sh
herdr-app do layout.switch '{"name":"directory-tabs"}'
```

Edits reload live. Layout selection is saved in ignored `shared.json`,
so a fresh installation needs the command above. Existing machines retain
local layout sizes, folds, and panel state until changed.

## Local only

`.gitignore` uses an allowlist. New custom files need an explicit exception.

- `data/`, `shared.json`, `view.json`, `seen.json`, `layouts/.state/`:
  session IDs, folders, focus, sidebar widths, panel and mod state.
- `window.json`, `windows.json`, `herdr-app.sock`: window state and live socket.
- `telemetry/`, `update-notes*`, `installed.json`: runtime bookkeeping/cache.
- `AGENTS.md`, `*.d.ts`, `frame/`, `icons/`, shipped layouts/mods/themes:
  generated or installed by Herdr; supplied by installed app version.
- `.local-backups/`, backup/error/reset files: machine-local recovery files.

Keep these local files in place; app still uses them. Cleanup archives live
under `.local-backups/cleanup-2026-12-04/` and are not needed on other machines.
`settings.json` is tracked as personal dotfile config; review diffs for future
machine-specific paths or values. Runtime state can contain private folder
names and machine IDs, so leave it ignored.

## Validate

```sh
herdr-app check ~/.config/herdr-app/mods/directory-tabs
herdr-app check ~/.config/herdr-app/mods/directory-switcher
herdr-app status
```

Custom layout/mod clones remain yours across updates; shipped dependencies
can change with Herdr upgrades. Check both mods and try picker after upgrades.
