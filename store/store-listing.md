# Chrome Web Store Listing - Sudoku Notes Assistant

## Store listing tab

**Name** (75 char max)
```
Sudoku Notes Assistant
```

**Summary** (132 char max)
```
One-click candidate notes and puzzle export for sudoku.com.
```

**Detailed description**
```
Sudoku Notes Assistant removes the busywork from Sudoku on sudoku.com. It reads the board from the game page and enters candidate numbers with one click.

MAIN FEATURES

- Fill All Candidates: calculates the legal candidates for each empty cell (row, column and 3x3 box) and enters them as pencil marks in one pass. Turns the site's pencil mode on automatically, so no manual setup is needed.
- Confirm Singles: finds cells that have exactly one pencil note and turns that note into a filled digit. Cells with no notes are left untouched.
- Redo Puzzle: clears your notes and entered digits to start the current puzzle again. Given digits are left intact.
- Export Puzzle: copies the original givens as an 81-character string, with "." for empty cells. Answers and notes are excluded, and the export follows the board after switching puzzles.

HOW TO USE

1. Open a Classic game on sudoku.com.
2. Click "Fill All Candidates" in the Notes Assistant panel to fill in pencil marks.
3. Click "Confirm Singles" whenever a cell has narrowed down to a single note.
4. Use "Redo Puzzle" to reset the board, or "Export Puzzle" to save the givens.

Buttons grey out while the board is not readable; hover them for an explanation. The helper panel can be dragged by its title bar, and its position is remembered across refreshes.

This is an independent helper tool and is not affiliated with or endorsed by sudoku.com.
```

**Category**: Games (or Productivity)
**Language**: English

## Privacy tab

**Single purpose**
```
Help sudoku.com players fill in candidate numbers as notes.
```

**Privacy policy URL**
```
https://raw.githubusercontent.com/alphyoung/sudoku-notes-assistant/main/store/privacy-policy.html
```

**Permission justification** (no permissions are declared in the manifest)
```
This extension declares no API permissions and no host permissions. It uses only content_scripts scoped to sudoku.com and www.sudoku.com, which is required to read the puzzle from the game page and inject the helper panel. No user data is collected or transmitted.
```

**Data use disclosures**: check "No" / leave unchecked for all categories
- Personally identifiable information: No
- Health information: No
- Financial information: No
- Browsing activity: No
- Any other data: No

## Distribution tab

- Visibility: Public (or Unlisted if you only want link-based sharing)
- Regions: All
- Pricing: Free

## Upload package

```
sudoku-notes-assistant-1.9.0.zip
```
The zip root contains manifest.json, content.js and icons/. No source files, no test scripts, no .git.

## Submission notes (if a reviewer asks)

- To test: open a Classic game at sudoku.com, then click "Fill All Candidates" in the assistant panel. The extension switches on the site's pencil mode by itself. "Confirm Singles" turns single-note cells into filled digits; "Export Puzzle" returns the original givens.
- The extension reads digits from the game's canvas using the page's own drawing calls; it does not scrape private data or contact any server.
