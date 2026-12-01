# attid/bb

Personal fork of [get-bb/bb](https://github.com/get-bb/bb). `attid/main` is
`upstream/main` plus the changes below; each lives on its own branch merged into
`attid/main` so it can be rebased onto a new upstream release.

| Branch | Change |
| --- | --- |
| `project-picker-filter-and-last-folder` | Project path dialog: a filter row over the folder list (type-to-filter, Escape clears) and the last browsed folder per machine, stored in `projectPathDialog.lastDirectory`. Upstream: #8398. |
| `model-picker-recent-models` | Model picker: the last five models picked per provider under **Recent** when the catalog has more than five entries, stored in `modelPicker.recentModels`. Upstream: #8475. |
| `sidebar-thread-filter` | Thread list: a filter box above the sidebar (a button on compact viewports) matching thread, project, section, machine, and branch names; collapsed and hidden groups open while it has text. |
| `inline-image-mentions` | Composer: an attached image gets an `@name` pill at the caret; the prompt splits there so each image follows the sentence naming it, and the Pi bridge adds `[image N]` markers. |
| desktop feed | The packaged app reads updates from this fork's releases (none), so an upstream release never replaces a fork build. |

## Running the fork as the daily app

```sh
git checkout attid/main
pnpm install --frozen-lockfile
pnpm exec turbo run desktop:build:linux --filter=@bb/desktop
cp apps/desktop/release/bb-<version>-x86_64.AppImage ~/bin/bb-attid-<version>-x86_64.AppImage
for s in 512 256 128 64 48 32; do convert apps/desktop/assets/icon.png -resize ${s}x${s} ~/.local/share/icons/hicolor/${s}x${s}/apps/bb.png; done
```

The menu entry `~/.local/share/applications/bb-desktop.desktop` runs
`~/bin/bb-desktop`, a launcher that picks the newest `bb-attid-*` AppImage in
`~/bin` (the newest official one only when no fork build is installed), so a
rebuild needs just the copy above; the icon copy is only needed when the icon
changed. Under Wayland the window reports the launcher's name as its app id
(`bb-desktop`), so the entry's `StartupWMClass` is that, not `bb`; COSMIC's dock
matches windows to entries by app id alone.

Quit the installed bb first: both share the single-instance lock, ports, and
`~/.bb`. A build newer than the installed release migrates `~/.bb/bb.db`
forward; back it up before the first launch (`sqlite3 ~/.bb/bb.db ".backup
'~/bb-backups/bb.db'"`). Backups from the first switch are in `~/bb-backups`.

## Taking upstream changes

```sh
git fetch upstream
git checkout main && git merge --ff-only upstream/main
git checkout attid/main && git merge main
pnpm exec turbo run typecheck lint test --filter=@bb/app --filter=@bb/domain
```

Resolve conflicts in `packages/domain/src/ui-preferences.ts` and the
`docs/configuration.md` table first; both branches add rows there. Then rebuild
the AppImage.
