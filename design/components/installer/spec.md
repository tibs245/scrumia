# installer

What somebody sees before the studio opens for the first time: the window of the
Mac image, and the two pictures of the Windows installer. `preview.html` draws
them; `python3 tools/draw_installers.py` takes their pictures into
`studio/app/installer/`, which are committed so that packing needs no browser.
Run it again after a change here or in `design/tokens.css`.

| Piece | Size | File |
|---|---|---|
| `#dmg`, the Mac image | 660 × 420 points, drawn twice as dense | `dmg-background.png` |
| `#sidebar`, first and last page on Windows | 164 × 314 | `windows-sidebar.bmp` |
| `#header`, top of the other pages on Windows | 150 × 57 | `windows-header.bmp` |

## Why the Mac image is light

The Finder writes the names under the icons itself, in black, and no setting
changes it. On the navy ground they would not be read, so the icons stand on the
light theme's ground and the navy stays above them.

## The two slots

The mark's own argument, at the size of a hand: the studio stands in a full slot,
Applications in the dashed one, and dragging fills it. The arrow is the one thing
in the accent. Their places are written twice, here and in
`studio/app/tauri.conf.json` (`appPosition`, `applicationFolderPosition`): move
both. The window there is 28 points taller than the picture, for its title bar.

## What it refuses

- **A version number, or a word on signing.** The picture would be wrong at the next release.
- **The actor colours**, for the reason `../mark/spec.md` gives.
- **The mark repainted.** It is the frozen one, on its own navy.
