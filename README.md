# Sudoku Notes Assistant

**Version 1.9.0**

A Chrome extension and userscript for sudoku.com that fills candidate notes and handles the repetitive parts of a puzzle. It reads the board from the site's canvas, so it needs no API permissions and sends nothing anywhere.

![Notes Assistant panel](docs/panel.png)

## What it does

The panel has four buttons:

- **Fill All Candidates** — computes the legal candidates for every empty cell (row, column and 3x3 box) and enters them as pencil marks in one pass. Switches the site's pencil mode on automatically.
- **Confirm Singles** — looks for cells that carry exactly one pencil note and turns that note into a filled digit. Cells with no notes are left alone. Clicking it again picks up any new singles created by the previous round.
- **Redo Puzzle** — clears user-entered digits and notes from the current puzzle. The site ignores Delete on given digits, so givens stay intact.
- **Export Puzzle** — reads the given digits from the latest painted frame and copies them as an 81-character string, with `.` for empty cells. Answers and candidate notes are excluded by colour, so the export follows the current puzzle even after switching games without a page refresh.

The panel can be dragged by its title bar; its position is saved in `localStorage`.

## Install

Chrome extension (unpacked):

1. Open `chrome://extensions` and turn on Developer mode.
2. Click **Load unpacked** and select the `extension/` directory.

Because it is an unpacked extension, Chrome requires Developer mode to stay on. If you would rather not leave Developer mode enabled, install Tampermonkey and add `userscript/sudoku-notes.user.js` — it runs the same code.

To use either version, open a Classic game on sudoku.com.

## How it works

`sudoku.com` draws digits onto a canvas using `Path2D` and `fill()`. The script hooks those calls at `document_start` and records the glyph path, transform, fill colour and a frame counter. Each frame is then mapped back onto a 9x9 grid using the canvas cell geometry.

sudoku.com paints givens, correct entries, wrong entries and notes in different colours. Export uses that to keep only the given digits. Digit recognition first tries an exact match against the site's glyph paths; if the paths change slightly, a geometric fingerprint (scale- and translation-invariant, 40 samples along the path) acts as a fallback.

All input is sent as synthetic keyboard events to the site's own cursor. There is no solver and no network access.

## Limitations

The canvas geometry (`BASE`, `CELL`, `NOTE_BASE`, `NOTE_STEP`), given colour (`GIVEN_COLOR_KEY`) and glyph tables are tied to sudoku.com's current Classic board. A layout, palette or font change on the site will need the corresponding constant or glyph table updated. Other puzzle modes on the site are not supported.

## Layout

```
extension/     Chrome Manifest V3 source
userscript/    Tampermonkey equivalent
store/         Chrome Web Store listing copy, privacy policy and package
versions/      archived releases
```

## License

MIT. See [LICENSE](LICENSE).
