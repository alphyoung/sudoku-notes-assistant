# Chrome Web Store Listing - Sudoku Notes Assistant

## Store listing tab

**Name** (75 char max)
```
Sudoku Notes Assistant
```

**Summary** (132 char max)
```
One-click candidate notes for sudoku.com, with a blank scratch board and puzzle import/export.
```

**Detailed description**
```
Solve Sudoku faster without the busywork. Sudoku Notes Assistant reads the board on sudoku.com and fills in every valid candidate number as notes with a single click.

MAIN FEATURES

- Fill All Candidates: calculates the legal candidates for each empty cell (row, column and 3x3 box) and enters them as pencil marks in one pass.
- Blank Board (Scratch): an independent 9x9 practice board that does not touch the live game, so you can try a puzzle or jot down ideas freely.
- Import / Export Puzzle: paste an 81-character string to load a puzzle into the blank board, or export the current puzzle to share and save it.
- Redo Puzzle: clear your notes and start the current puzzle again.

HOW TO USE

1. Open a Classic game on sudoku.com.
2. Turn on the site's pencil / Notes mode (click the pencil icon on sudoku.com).
3. Click the "Fill All Candidates" button in the Notes Assistant panel.
4. Buttons grey out when they have nothing to do; hover them for an explanation.

The helper panel can be dragged by its title bar, and its position is remembered across refreshes.

This is an independent helper tool and is not affiliated with or endorsed by sudoku.com.

NOTE: This extension only reads the puzzle and writes candidate notes. It does not solve the puzzle for you or enter final answers.
```

**Category**: Games (or Productivity)
**Language**: English

## Privacy tab

**Single purpose**
```
Help sudoku.com players fill in candidate numbers as notes and practice on a blank board.
```

**Privacy policy URL**
```
https://alphyoung.github.io/sudoku-notes-assistant/privacy-policy.html
```
(Replace with wherever you host the privacy-policy.html file.)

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
sudoku-notes-assistant-1.8.0.zip
```
The zip root contains manifest.json, content.js and icons/. No source files, no test scripts, no .git.

## Submission notes (if a reviewer asks)

- To test: open a Classic game at sudoku.com, turn ON the site's pencil/Notes control, then click "Fill All Candidates" in the assistant panel.
- The extension reads digits from the game's canvas using the page's own drawing calls; it does not scrape private data or contact any server.
- "Blank Board (Scratch)" is a self-contained overlay that never modifies the live game.
