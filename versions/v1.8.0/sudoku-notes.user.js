// ==UserScript==
// @name         Sudoku.com Notes Assistant
// @namespace    https://github.com/alphyoung/sudoku-notes
// @version      1.8.0
// @description  Fill candidates in one click on sudoku.com, with a blank scratch board and puzzle import/export
// @author       WorkBuddy
// @match        https://sudoku.com/*
// @match        https://www.sudoku.com/*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==/* Sudoku.com Notes Assistant - core logic */
(function () {
  'use strict';
  // The window in a userscript sandbox / Chrome extension isolated world is not the page window,
  // We must get the page's main-world window to hook the Path2D / Canvas actually used by the site
  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  if (W.__sdNotesAssistantLoaded) return;
  W.__sdNotesAssistantLoaded = true;

  // Glyph path -> digit (sudoku.com uses a fixed font: ALS Haus)
  const GLYPH = {"M26.354 12.868c-5.054 0-9.044 3.686-9.044 9.044 0 5.434 4.18 8.816 8.778 8.816 3.344 0 6.422-1.71 7.828-4.674-.076 8.398-3.23 11.894-7.638 11.894-3.344 0-5.168-2.014-5.738-3.952h-2.66c.57 3.306 3.648 6.384 8.398 6.384 5.814 0 10.222-4.484 10.222-14.402 0-8.132-3.648-13.11-10.146-13.11zm.114 15.466c-3.496 0-6.46-2.508-6.46-6.46 0-3.99 2.888-6.574 6.422-6.574 3.762 0 6.612 2.698 6.612 6.612 0 3.8-2.926 6.422-6.574 6.422z":9,"M27.76 22.558c-2.85 0-5.206 1.064-6.84 2.888l.874-9.766h13.224v-2.432H19.552L18.26 28.41h2.622c1.52-2.28 3.724-3.458 6.46-3.458 3.42 0 6.422 2.356 6.422 6.384 0 3.914-2.66 6.612-6.498 6.612s-6.042-2.356-6.574-4.56h-2.698c.646 3.724 3.99 6.992 9.31 6.992 5.13 0 9.158-3.648 9.158-9.082 0-5.51-4.218-8.74-8.702-8.74z":5,"M17.519 32.78c0 4.522 3.952 7.6 9.5 7.6s9.462-3.078 9.462-7.6c0-4.142-3.268-6.308-5.282-6.764 1.71-.646 4.408-2.394 4.408-6.08 0-4.066-3.42-7.068-8.588-7.068-5.206 0-8.588 3.002-8.588 7.068 0 3.686 2.698 5.434 4.408 6.08-2.014.456-5.32 2.622-5.32 6.764zm15.428-12.692c0 2.926-2.622 4.902-5.928 4.902s-5.966-1.976-5.966-4.902 2.432-4.864 5.966-4.864c3.534 0 5.928 1.938 5.928 4.864zm.874 12.578c0 3.116-2.698 5.32-6.802 5.32-4.104 0-6.84-2.204-6.84-5.32 0-3.344 2.964-5.434 6.84-5.434 3.838 0 6.802 2.09 6.802 5.434z":8,"M18.051 15.68h14.592L21.471 40h2.926l11.172-24.51v-2.242H18.051z":7,"M20.654 19.898C21.338 17.086 23.618 15.3 27 15.3c3.534 0 5.7 1.976 5.7 4.826 0 2.66-1.976 4.864-5.7 4.864h-3.154v2.394h3.306c3.8 0 6.536 1.786 6.536 5.092 0 3.078-2.584 5.472-6.422 5.472-3.724 0-6.384-2.014-6.954-4.864h-2.66c.608 4.56 4.598 7.296 9.614 7.296 5.358 0 9.082-3.534 9.082-7.828 0-4.142-3.04-6.08-5.092-6.536 1.976-.76 4.104-2.66 4.104-5.928 0-4.104-3.23-7.22-8.36-7.22-4.408 0-8.17 2.432-8.968 7.03h2.622z":3,"M30.249 29.512c2.66-2.508 5.206-5.016 5.206-8.93 0-4.332-3.382-7.714-8.322-7.714-4.94 0-8.436 3.04-9.044 7.448h2.584c.646-2.964 2.926-5.016 6.384-5.016 3.306 0 5.738 2.204 5.738 5.282 0 3.002-1.824 4.864-4.256 7.22L18.165 37.72V40h17.974v-2.432H21.737l8.512-8.056z":2,"M33.232 31.108V13.21h-3.116l-13.3 18.126v2.128H30.61V40h2.622v-6.536h3.952v-2.356h-3.952zM30.61 16.402v14.706H19.818L30.61 16.402z":4,"M27.95 22.52c-3.42 0-6.46 1.71-7.866 4.674.038-8.436 3.268-11.894 7.676-11.894 3.344 0 5.168 1.976 5.738 3.952h2.66c-.608-3.306-3.686-6.384-8.398-6.384-5.814 0-10.26 4.484-10.26 14.402 0 8.132 3.686 13.11 10.146 13.11 5.054 0 9.044-3.686 9.044-9.082 0-5.434-4.18-8.778-8.74-8.778zm-.38 15.428c-3.724 0-6.612-2.736-6.612-6.65 0-3.762 2.964-6.384 6.574-6.384 3.534 0 6.498 2.47 6.498 6.422 0 3.99-2.888 6.612-6.46 6.612z":6,"m28.064 13.248-7.22 4.712v2.774l6.992-4.408V40h2.622V13.248z":1};
  // Notes use a separate set of small glyphs
  const NOTE_GLYPH = {"M6.725 2.2 4.4 3.725v1.163L6.613 3.5V11h1.112V2.2z":1,"M4.588 4.45c.2-.825.862-1.363 1.887-1.363 1.088 0 1.7.588 1.7 1.425 0 .813-.638 1.45-1.738 1.45H5.425v1.013h1.088c1.087 0 1.975.475 1.975 1.513 0 .962-.788 1.625-1.9 1.625-1.125 0-1.913-.588-2.088-1.438H3.375c.2 1.587 1.537 2.462 3.213 2.462 1.762 0 3.037-1.15 3.037-2.625 0-1.375-1.037-1.987-1.625-2.125.55-.212 1.313-.8 1.313-1.887 0-1.375-1.075-2.438-2.838-2.438-1.462 0-2.762.788-3 2.388h1.113z":3,"M6.875 5.237c-1.013 0-1.963.45-2.463 1.35.038-2.524 1.026-3.5 2.338-3.5 1.037 0 1.55.6 1.713 1.15H9.6c-.188-1.112-1.225-2.175-2.85-2.175-1.925 0-3.438 1.425-3.438 4.613 0 2.688 1.15 4.462 3.413 4.462 1.7 0 3.025-1.212 3.025-3 0-1.787-1.375-2.9-2.875-2.9zm-.188 4.876c-1.075 0-1.95-.775-1.95-1.95 0-1.163.875-1.913 1.95-1.913 1.063 0 1.926.75 1.926 1.912 0 1.175-.85 1.95-1.925 1.95z":6,"M7.6 7.638c.9-.825 1.75-1.65 1.75-2.988 0-1.425-1.088-2.588-2.813-2.588-1.7 0-2.837 1.038-3.037 2.526h1.1c.2-.9.85-1.5 1.913-1.5 1.012 0 1.7.675 1.7 1.562 0 .938-.525 1.487-1.363 2.275l-3.325 3.112V11h6.037V9.975h-4.5L7.6 7.638z":2,"M8.637 7.95V2.2H7.312L3.075 8.038v.9h4.45V11h1.112V8.937h1.288V7.95H8.637zM7.525 3.525V7.95h-3.2l3.2-4.425z":4,"M3.506 3.225H8.12L4.53 11h1.25L9.37 3.162V2.2H3.506z":7,"M6.275 2.063c-1.7 0-3.025 1.212-3.025 3 0 1.787 1.375 2.9 2.875 2.9 1.013 0 1.963-.45 2.463-1.35-.038 2.524-1.025 3.5-2.338 3.5-1.037 0-1.55-.6-1.713-1.15H3.4c.188 1.112 1.225 2.175 2.85 2.175 1.925 0 3.438-1.425 3.438-4.613 0-2.688-1.15-4.463-3.413-4.463zm.037 4.887c-1.062 0-1.925-.75-1.925-1.913 0-1.175.85-1.95 1.926-1.95 1.075 0 1.95.775 1.95 1.95 0 1.163-.875 1.913-1.95 1.913z":9,"M6.794 5.238c-.888 0-1.613.3-2.113.85l.25-2.863h4.25V2.2h-5.2l-.425 5.025h1.125c.463-.637 1.113-.975 1.938-.975 1.025 0 1.912.713 1.912 1.887 0 1.175-.775 1.976-1.95 1.976-1.187 0-1.825-.75-1.962-1.363H3.48c.175 1.275 1.325 2.387 3.113 2.387 1.725 0 3.075-1.175 3.075-3.012 0-1.813-1.4-2.887-2.875-2.887z":5,"M3.331 8.6c0 1.525 1.313 2.537 3.175 2.537 1.85 0 3.163-1.012 3.163-2.537 0-1.325-1.025-2.025-1.65-2.188.55-.224 1.375-.787 1.375-1.974 0-1.35-1.138-2.375-2.888-2.375-1.762 0-2.9 1.024-2.9 2.374 0 1.188.825 1.75 1.375 1.975-.625.163-1.65.863-1.65 2.188zM8.27 4.525c0 .875-.788 1.462-1.763 1.462-.987 0-1.775-.587-1.775-1.462 0-.888.713-1.463 1.775-1.463 1.05 0 1.763.576 1.763 1.463zM8.53 8.55c0 .938-.8 1.587-2.025 1.587-1.237 0-2.037-.65-2.037-1.587 0-1 .875-1.625 2.037-1.625 1.15 0 2.025.625 2.025 1.625z":8};

  // ---------- Draw-recording hook (must be injected before page scripts) ----------
  const REC = { draws: [], epoch: 0, pathText: new WeakMap() };
  const MAX_DRAWS = 20000;

  function patchPath2D() {
    const OP = W.Path2D;
    if (!OP) return;
    function PatchedPath(...args) {
      const inst = new OP(...args);
      if (typeof args[0] === 'string') {
        try { REC.pathText.set(inst, args[0]); } catch (e) {}
      }
      return inst;
    }
    PatchedPath.prototype = OP.prototype;
    Object.defineProperty(W, 'Path2D', {
      value: PatchedPath, configurable: true, writable: true
    });
  }

  function patchCanvas() {
    const proto = W.CanvasRenderingContext2D.prototype;
    const origFill = proto.fill;
    Object.defineProperty(proto, 'fill', {
      configurable: true, writable: true,
      value: function (...args) {
        try {
          const path = args[0];
          if (path && REC.pathText.has(path)) {
            const t = this.getTransform();
            REC.draws.push({
              d: REC.pathText.get(path),
              x: t.e, y: t.f, s: t.a,
              c: String(this.fillStyle).toLowerCase(),
              ep: REC.epoch
            });
            if (REC.draws.length > MAX_DRAWS) {
              REC.draws.splice(0, REC.draws.length - MAX_DRAWS);
            }
          }
        } catch (e) {}
        return origFill.apply(this, args);
      }
    });
    // A full-screen clear means a new board redraw; use epoch to separate frames and keep only the latest
    const origFR = proto.fillRect;
    Object.defineProperty(proto, 'fillRect', {
      configurable: true, writable: true,
      value: function (x, y, w, h) {
        try {
          if (x === 0 && y === 0 && w >= 1900 && h >= 1900) REC.epoch++;
        } catch (e) {}
        return origFR.apply(this, arguments);
      }
    });
  }

  patchPath2D();
  patchCanvas();

  // ---------- Board parsing ----------
  const CELL = 220.44444444444446; // 2000 / 9
  const BASE = 8;
  const NOTE_BASE = 23.15;         // starting offset of note digits inside a cell
  const NOTE_STEP = 62.46;         // spacing between 3x3 note slots

  // One place builds a 9x9 board / notes grid; frame parsing, the scratch board
  // and puzzle import all reuse these.
  function emptyBoard() {
    return Array.from({ length: 9 }, () => Array(9).fill(0));
  }
  function emptyNotes() {
    return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set()));
  }

  // Small note glyphs are drawn in a distinct color and at a larger scale.
  function isNoteRecord(rec) {
    return rec.c.indexOf('#6e7c8c') >= 0 ||
           rec.c.indexOf('110, 124, 140') >= 0 ||
           rec.s > 4.02;
  }

  // Map one recorded glyph draw onto a board/notes pair. Shared by parseEpoch
  // and the all-frames fallback in parseState.
  function applyDraw(rec, board, notes) {
    const isNote = isNoteRecord(rec);
    const digit = isNote ? NOTE_GLYPH[rec.d] : GLYPH[rec.d];
    if (!digit) return { big: false, note: false };
    const dx = rec.x - BASE, dy = rec.y - BASE;
    if (dx < -5 || dy < -5 || dx > CELL * 9 + 5 || dy > CELL * 9 + 5) {
      return { big: false, note: false };
    }
    if (isNote) {
      const cr = Math.floor(dy / CELL), cc = Math.floor(dx / CELL);
      const nr = Math.round((dy - cr * CELL - NOTE_BASE) / NOTE_STEP);
      const nc = Math.round((dx - cc * CELL - NOTE_BASE) / NOTE_STEP);
      if (cr >= 0 && cr < 9 && cc >= 0 && cc < 9 && nr >= 0 && nr < 3 && nc >= 0 && nc < 3) {
        notes[cr][cc].add(nr * 3 + nc + 1);
        return { big: false, note: true };
      }
    } else {
      const r = Math.round(dy / CELL), c = Math.round(dx / CELL);
      if (r >= 0 && r < 9 && c >= 0 && c < 9) {
        board[r][c] = digit;
        return { big: true, note: false };
      }
    }
    return { big: false, note: false };
  }

  function parseEpoch(ep) {
    const board = emptyBoard();
    const notes = emptyNotes();
    let bigCount = 0, noteCount = 0;
    for (const rec of REC.draws) {
      if (rec.ep !== ep) continue;
      const hit = applyDraw(rec, board, notes);
      if (hit.big) bigCount++;
      if (hit.note) noteCount++;
    }
    return { board, notes, bigCount, noteCount, epoch: ep };
  }

  // Snapshot of the original givens (first complete board read after document-start)
  let initBoard = null;
  let boardReady = false;
  function captureInitBoard() {
    if (initBoard) return;
    const eps = [...new Set(REC.draws.map((d) => d.ep))].sort((a, b) => b - a);
    for (const ep of eps) {
      const st = parseEpoch(ep);
      if (st.bigCount >= 10) {
        initBoard = st.board.map((row) => row.slice());
        boardReady = true;
        return;
      }
    }
  }

  // Capture the original board as early as possible so later answers are not mistaken for givens
  function watchInitBoard() {
    if (initBoard) return;
    captureInitBoard();
    setTimeout(watchInitBoard, 300);
  }

  function parseState() {
    captureInitBoard();
    // Walk back from the newest frame to the first complete board (hint canvas clears too, so the last frame may be empty)
    const eps = [...new Set(REC.draws.map((d) => d.ep))].sort((a, b) => b - a);
    for (const ep of eps) {
      const st = parseEpoch(ep);
      if (st.bigCount >= 10) { boardReady = true; return st; }
    }
    // Fallback: scan all frames and keep the last digit seen per cell (handles extreme incremental drawing)
    const board = emptyBoard();
    const notes = emptyNotes();
    for (const rec of REC.draws) {
      const digit = isNoteRecord(rec) ? NOTE_GLYPH[rec.d] : GLYPH[rec.d];
      if (!digit) continue;
      const dx = rec.x - BASE, dy = rec.y - BASE;
      const r = Math.round(dy / CELL), c = Math.round(dx / CELL);
      if (r >= 0 && r < 9 && c >= 0 && c < 9) board[r][c] = digit;
    }
    const bigCount = board.flat().filter(Boolean).length;
    boardReady = bigCount >= 10;
    return { board, notes, bigCount, noteCount: 0, epoch: -1 };
  }

  // ---------- Blank scratch board (overlay, fully independent of site logic) ----------
  const scratch = {
    on: false,
    board: emptyBoard(),
    notes: emptyNotes(),
    sel: { r: 0, c: 0 },
    pencil: false,
    ov: null,
    cells: []
  };

  function scratchReset() {
    scratch.board = emptyBoard();
    scratch.notes = emptyNotes();
    scratch.sel = { r: 0, c: 0 };
  }

  function scratchHasAny() {
    return scratch.board.some((row) => row.some(Boolean)) ||
           scratch.notes.some((row) => row.some((s) => s.size));
  }
  function scratchHasEmpty() {
    return scratch.board.some((row) => row.some((v) => !v));
  }

  function scratchAlign() {
    if (!scratch.ov) return;
    const cv = W.document.querySelector('#game canvas');
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    Object.assign(scratch.ov.style, {
      left: r.left + 'px', top: r.top + 'px',
      width: r.width + 'px', height: r.height + 'px'
    });
    const cw = r.width / 9;
    scratch.ov.style.setProperty('--nfs', Math.max(12, cw * 0.55) + 'px');
    scratch.ov.style.setProperty('--sfs', Math.max(7, cw * 0.20) + 'px');
  }

  function scratchRender() {
    if (!scratch.ov) return;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const el = scratch.cells[r * 9 + c];
        const big = scratch.board[r][c];
        const notes = scratch.notes[r][c];
        let html = '';
        if (big) {
          html = '<span class="sd-big">' + big + '</span>';
        } else if (notes.size) {
          html = '<div class="sd-notes">';
          for (let d = 1; d <= 9; d++) {
            html += '<i' + (notes.has(d) ? ' class="on"' : '') + '>' + (notes.has(d) ? d : '') + '</i>';
          }
          html += '</div>';
        }
        el.innerHTML = html;
        el.className = 'sd-cell' +
          ((c === 2 || c === 5) ? ' br' : '') + ((r === 2 || r === 5) ? ' bb' : '') +
          ((scratch.sel.r === r && scratch.sel.c === c) ? ' sel' : '');
      }
    }
    const pb = document.getElementById('sd-pencil');
    if (pb) {
      pb.textContent = scratch.pencil ? 'Notes ON' : 'Notes OFF';
      pb.style.background = scratch.pencil ? '#2f6ad0' : '#48597a';
    }
    updateButtonStates();
  }

  function scratchEnter() {
    if (scratch.on) return;
    const cv = W.document.querySelector('#game canvas');
    if (!cv) { toast('Board not found. Open a Classic game page.'); return; }
    scratchReset();
    const ov = document.createElement('div');
    ov.id = 'sd-scratch';
    document.body.appendChild(ov);
    scratch.ov = ov;
    scratch.cells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const el = document.createElement('div');
        el.dataset.r = r;
        el.dataset.c = c;
        el.addEventListener('click', () => { scratch.sel = { r, c }; scratchRender(); });
        ov.appendChild(el);
        scratch.cells.push(el);
      }
    }
    scratch.on = true;
    scratchAlign();
    scratchRender();
    W.addEventListener('resize', scratchAlign);
    W.addEventListener('scroll', scratchAlign, true);
    updatePanelForScratch();
    toast('Blank board opened: click a cell, type a digit, use arrows to move');
  }

  function scratchExit() {
    if (!scratch.ov) return;
    W.removeEventListener('resize', scratchAlign);
    W.removeEventListener('scroll', scratchAlign, true);
    scratch.ov.remove();
    scratch.ov = null;
    scratch.cells = [];
    scratch.on = false;
    updatePanelForScratch();
    toast('Exited blank board');
  }

  // Digit / arrow / delete keys: intercept in capture phase so the site board never sees them
  document.addEventListener('keydown', (e) => {
    if (!scratch.on || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const k = e.key;
    let handled = true;
    if (/^[1-9]$/.test(k)) {
      const d = +k, r = scratch.sel.r, c = scratch.sel.c;
      if (scratch.pencil) {
        if (!scratch.board[r][c]) {
          const s = scratch.notes[r][c];
          if (s.has(d)) s.delete(d); else s.add(d);
        }
      } else {
        scratch.board[r][c] = (scratch.board[r][c] === d) ? 0 : d;
        scratch.notes[r][c].clear();
      }
    } else if (k === 'Backspace' || k === 'Delete' || k === '0') {
      const r = scratch.sel.r, c = scratch.sel.c;
      scratch.board[r][c] = 0;
      scratch.notes[r][c].clear();
    } else if (k === 'ArrowLeft') scratch.sel.c = Math.max(0, scratch.sel.c - 1);
    else if (k === 'ArrowRight') scratch.sel.c = Math.min(8, scratch.sel.c + 1);
    else if (k === 'ArrowUp') scratch.sel.r = Math.max(0, scratch.sel.r - 1);
    else if (k === 'ArrowDown') scratch.sel.r = Math.min(8, scratch.sel.r + 1);
    else handled = false;
    if (handled) {
      e.preventDefault();
      e.stopImmediatePropagation();
      scratchRender();
    }
  }, true);

  function scratchFillNotes() {
    let cells = 0, added = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (scratch.board[r][c]) continue;
        const cand = candidates(scratch.board, r, c);
        if (!cand.length) continue;
        for (const d of cand) {
          if (!scratch.notes[r][c].has(d)) { scratch.notes[r][c].add(d); added++; }
        }
        cells++;
      }
    }
    scratchRender();
    toast('Blank board: ' + cells + ' cells / ' + added + ' candidates');
  }

  function scratchClearAll() {
    scratchReset();
    scratchRender();
    toast('Blank board cleared');
  }

  // ---------- Keyboard control ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function press(key, code, keyCode) {
    const opt = { bubbles: true, cancelable: true, key, code, keyCode, which: keyCode };
    document.dispatchEvent(new KeyboardEvent('keydown', opt));
    document.dispatchEvent(new KeyboardEvent('keyup', opt));
  }
  function arrow(dir) {
    const m = { left: ['ArrowLeft', 37], right: ['ArrowRight', 39],
                up: ['ArrowUp', 38], down: ['ArrowDown', 40] };
    const [k, v] = m[dir];
    press(k, k, v);
  }
  function pressDigit(d) { press(String(d), 'Digit' + d, 48 + d); }

  // The cursor stops at the edge, so pressing left/up repeatedly resets it to (0,0) without knowing the start
  async function resetCursor() {
    for (let i = 0; i < 9; i++) arrow('left');
    for (let i = 0; i < 9; i++) arrow('up');
    await sleep(60);
    return { r: 0, c: 0 };
  }
  async function moveTo(r, c, cur) {
    while (cur.r > r) { arrow('up'); cur.r--; await sleep(6); }
    while (cur.r < r) { arrow('down'); cur.r++; await sleep(6); }
    while (cur.c > c) { arrow('left'); cur.c--; await sleep(6); }
    while (cur.c < c) { arrow('right'); cur.c++; await sleep(6); }
  }

  // Shared cursor walk for both site-board actions: reset once to (0,0), then
  // move to each wanted cell in row-major order. The visitor dispatches its own
  // key and pacing (sleep after each key), so both actions keep the same cadence.
  async function walkSite(want, visit) {
    const cur = await resetCursor();
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (!want(r, c)) continue;
        await moveTo(r, c, cur);
        await visit(r, c);
      }
    }
  }

  function isPencilOn() {
    const b = document.querySelector('[data-action="pencil"]');
    if (!b) return false;
    return /ON/.test(getComputedStyle(b, '::after').content || '');
  }
  // Synthesize a full mouse click (the site buttons listen for mousedown).
  // Verified on the live site: this toggles the pencil button reliably.
  function synthMouse(sel) {
    const b = W.document.querySelector(sel);
    if (!b) return false;
    const r = b.getBoundingClientRect();
    const o = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2,
                clientY: r.top + r.height / 2, button: 0, buttons: 1 };
    b.dispatchEvent(new MouseEvent('mousedown', o));
    b.dispatchEvent(new MouseEvent('mouseup', { ...o, buttons: 0 }));
    b.dispatchEvent(new MouseEvent('click', { ...o, buttons: 0 }));
    return true;
  }
  // Put the site pencil in the wanted state. Must happen BEFORE walkSite():
  // clicking the button moves focus, so the resetCursor() at the start of the
  // walk re-establishes the keyboard target afterwards.
  async function setPencil(on) {
    if (isPencilOn() === on) return true;
    if (!synthMouse('[data-action="pencil"]')) return false;
    await sleep(300);
    return isPencilOn() === on;
  }

  function candidates(board, r, c) {
    if (board[r][c]) return [];
    const used = new Set();
    for (let i = 0; i < 9; i++) { used.add(board[r][i]); used.add(board[i][c]); }
    const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) used.add(board[br + i][bc + j]);
    }
    const out = [];
    for (let d = 1; d <= 9; d++) if (!used.has(d)) out.push(d);
    return out;
  }

  // ---------- Actions ----------
  let running = false;

  // Trigger a redraw (a late-installed hook may have no draw records yet), then
  // read a usable board. Returns null after telling the user what is wrong.
  async function readBoardForAction() {
    arrow('left'); arrow('right');
    await sleep(150);
    const st = parseState();
    if (st.bigCount < 10) {
      console.warn('[Sudoku Assistant] diagnostic', {
        draws: REC.draws.length, epochs: new Set(REC.draws.map((d) => d.ep)).size,
        hooked: W.__sdNotesAssistantLoaded, site: location.href
      });
      toast('Cannot read board (' + REC.draws.length + ' draw records). Refresh and use Classic mode.');
      return null;
    }
    return st;
  }

  // Serialize actions that drive the site board - two overlapping walks would
  // fight over the cursor.
  async function withRunning(fn) {
    if (running) return;
    running = true;
    try { await fn(); } finally { running = false; }
  }

  async function fillNotes() {
    if (scratch.on) { scratchFillNotes(); return; }
    await withRunning(async () => {
      const st = await readBoardForAction();
      if (!st) return;
      // Candidates are notes, so switch the pencil on ourselves if needed.
      if (!await setPencil(true)) {
        toast('Could not switch the site pencil on - click it manually and retry');
        return;
      }
      let cells = 0, notesAdded = 0;
      await walkSite(
        (r, c) => candidates(st.board, r, c).length > 0,
        async (r, c) => {
          for (const d of candidates(st.board, r, c)) {
            if (st.notes[r][c].has(d)) continue;
            pressDigit(d);
            notesAdded++;
            await sleep(10);
          }
          cells++;
        }
      );
      toast('Done: ' + cells + ' cells / ' + notesAdded + ' candidates');
    });
  }

  async function redoPuzzle() {
    if (scratch.on) { scratchClearAll(); return; }
    await withRunning(async () => {
      const st = await readBoardForAction();
      if (!st) return;
      // One Delete clears BOTH the big digit and all notes in a cell, in either
      // pencil state, and the site ignores Delete on given digits. So no pencil
      // toggle is needed here (unlike Fill All Candidates), and we deliberately
      // do not compare against initBoard - a mid-game snapshot would include the
      // player's own digits and wrongly mark them as givens.
      let notesRemoved = 0, digitsRemoved = 0;
      await walkSite(
        (r, c) => st.notes[r][c].size > 0 || st.board[r][c] !== 0,
        (r, c) => {
          press('Delete', 'Delete', 46);
          if (st.notes[r][c].size) notesRemoved += st.notes[r][c].size;
          if (st.board[r][c]) digitsRemoved++;
          return sleep(10);
        }
      );
      toast('Puzzle reset: cleared ' + notesRemoved + ' notes / ' + digitsRemoved + ' digits');
    });
  }

  // ---------- Puzzle import / export ----------
  function boardToString(board) {
    return board.map((row) => row.map((v) => (v || '.')).join('')).join('');
  }

  function parseBoardString(input) {
    const cleaned = String(input || '').replace(/[^0-9.]/g, '');
    if (cleaned.length !== 81) {
      throw new Error('Puzzle needs 81 characters (1-9 = digits, 0 or . = empty), got ' + cleaned.length);
    }
    const board = emptyBoard();
    for (let i = 0; i < 81; i++) {
      const ch = cleaned[i];
      if (ch !== '.') board[Math.floor(i / 9)][i % 9] = Number(ch);
    }
    for (let i = 0; i < 9; i++) {
      const row = new Set(), col = new Set(), box = new Set();
      for (let j = 0; j < 9; j++) {
        const rv = board[i][j], cv = board[j][i];
        const br = Math.floor(i / 3) * 3 + Math.floor(j / 3);
        const bc = (i % 3) * 3 + (j % 3);
        const bv = board[br][bc];
        if (rv && row.has(rv)) throw new Error('Duplicate digit ' + rv + ' in row ' + (i + 1));
        if (cv && col.has(cv)) throw new Error('Duplicate digit ' + cv + ' in column ' + (i + 1));
        if (bv && box.has(bv)) throw new Error('Duplicate digit ' + bv + ' in box ' + (i + 1));
        if (rv) row.add(rv);
        if (cv) col.add(cv);
        if (bv) box.add(bv);
      }
    }
    return board;
  }

  function closeIO() {
    const m = document.getElementById('sd-io-modal');
    if (m) m.remove();
  }

  async function copyIOText() {
    const ta = document.getElementById('sd-io-text');
    if (!ta) return;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(ta.value);
        ok = true;
      }
    } catch (e) {}
    if (!ok) {
      try { ta.select(); ok = document.execCommand('copy'); } catch (e) {}
    }
    toast(ok ? 'Copied to clipboard' : 'Copy failed - select the text manually');
  }

  function importFromIO() {
    const ta = document.getElementById('sd-io-text');
    if (!ta) return;
    let board;
    try {
      board = parseBoardString(ta.value);
    } catch (err) {
      toast(err.message);
      ta.focus();
      return;
    }
    if (!scratch.on) scratchEnter();
    scratch.board = board;
    scratch.notes = emptyNotes();
    scratch.sel = { r: 0, c: 0 };
    scratchRender();
    closeIO();
    toast('Puzzle loaded into the blank board');
  }

  function openIOModal(mode, value, label) {
    closeIO();
    const isExport = mode === 'export';
    const m = document.createElement('div');
    m.id = 'sd-io-modal';
    m.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);' +
      'z-index:2147483647;width:360px;max-width:92vw;background:#182030;color:#e8eef8;' +
      'border-radius:12px;padding:16px;box-shadow:0 12px 48px rgba(0,0,0,.5);' +
      'font:13px/1.5 system-ui,sans-serif;user-select:text';
    const btn = 'background:#325aaf;color:#fff;border:0;border-radius:7px;' +
      'padding:7px 12px;cursor:pointer;font:13px system-ui,sans-serif';
    m.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
      '<b style="font-size:15px">' + (isExport ? 'Export Puzzle' : 'Import Puzzle') + '</b>' +
      '<span data-io="close" style="cursor:pointer;opacity:.7;font-size:18px;line-height:1">x</span></div>' +
      '<div style="opacity:.75;margin-bottom:8px">' +
      (isExport
        ? (label || 'Current board') + '<br>81-character string; 0 or . means empty'
        : 'Paste an 81-character string; 0 or . means empty.<br>The puzzle loads into the blank board (site givens are read-only).') +
      '</div>' +
      '<textarea id="sd-io-text" ' + (isExport ? 'readonly ' : '') +
      'style="width:100%;height:108px;box-sizing:border-box;resize:vertical;' +
      'background:#0f1624;color:#dbe7f7;border:1px solid #3a4a68;border-radius:7px;' +
      'padding:8px;font:12px/1.5 ui-monospace,Consolas,monospace">' +
      (isExport ? value : '') + '</textarea>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">' +
      (isExport
        ? '<button data-io="copy" style="' + btn + '">Copy to clipboard</button>'
        : '<button data-io="load" style="' + btn + '">Load into blank board</button>') +
      '<button data-io="close" style="' + btn + ';background:#48597a">Close</button></div>';
    document.body.appendChild(m);
    const ta = document.getElementById('sd-io-text');
    if (isExport) { ta.focus(); ta.select(); } else ta.focus();
    m.addEventListener('click', async (e) => {
      const io = e.target.getAttribute('data-io');
      if (!io) return;
      if (io === 'close') closeIO();
      else if (io === 'copy') await copyIOText();
      else if (io === 'load') importFromIO();
    });
  }

  function exportPuzzle() {
    let board, label;
    if (scratch.on) {
      board = scratch.board;
      label = 'Blank board';
    } else {
      captureInitBoard();
      const st = parseState();
      board = initBoard || st.board;
      label = initBoard ? 'Original givens' : 'Current board (no original snapshot)';
    }
    const s = boardToString(board);
    openIOModal('export', s, label + ' - ' + s.length + ' chars');
  }

  // ---------- UI ----------
  function toast(msg) {
    let el = document.getElementById('sd-notes-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'sd-notes-toast';
      el.style.cssText = 'position:fixed;left:50%;bottom:32px;transform:translateX(-50%);' +
        'background:#1f2937;color:#fff;padding:10px 18px;border-radius:8px;z-index:2147483647;' +
        'font:14px/1.5 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);pointer-events:none;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 2600);
  }

  function setButton(el, disabled, title) {
    if (!el) return;
    el.disabled = !!disabled;
    if (title) el.title = title;
  }

  function updateButtonStates() {
    const body = document.getElementById('sd-body');
    if (!body) return;
    const byAct = (act) => body.querySelector('button[data-act="' + act + '"]');
    const scratchBtn = byAct('scratch');
    const fillBtn = byAct('all');
    const redoBtn = byAct('redo');
    const exportBtn = byAct('export');
    const importBtn = document.getElementById('sd-import');
    const pencilBtn = document.getElementById('sd-pencil');
    const clearBtn = document.getElementById('sd-clearall');
    const tip = document.getElementById('sd-tip');

    setButton(scratchBtn, false, scratch.on ? 'Return to the site board' : 'Open an independent blank board');
    setButton(importBtn, false, 'Load an 81-character puzzle into the blank board');
    setButton(pencilBtn, false, 'Toggle small candidate notes in the blank board');

    if (scratch.on) {
      const hasAny = scratchHasAny();
      const hasEmpty = scratchHasEmpty();
      setButton(fillBtn, !hasEmpty,
        hasEmpty ? 'Fill legal candidates into all empty cells' : 'No empty cells left');
      setButton(redoBtn, !hasAny, hasAny ? 'Clear the blank board' : 'Nothing to clear');
      setButton(clearBtn, !hasAny, hasAny ? 'Clear the blank board' : 'Nothing to clear');
      setButton(exportBtn, false, 'Export the blank board as an 81-character string');
      if (tip) tip.innerHTML = !hasAny ? '"Clear Board" and "Redo Puzzle" need digits or notes.' : '';
      return;
    }

    const ready = boardReady || !!initBoard;
    setButton(fillBtn, !ready,
      ready ? 'Fill legal candidates into all empty cells' : 'Waiting for a readable board');
    setButton(redoBtn, !ready, ready ? 'Clear notes and user entries' : 'Waiting for a readable board');
    setButton(exportBtn, !ready,
      ready ? 'Export the original givens as an 81-character string' : 'Waiting for a readable board');
    setButton(clearBtn, true);
    if (tip) tip.innerHTML = '';
  }

  function createUI() {
    if (document.getElementById('sd-notes-panel')) return;
    const p = document.createElement('div');
    p.id = 'sd-notes-panel';
    p.style.cssText = 'position:fixed;right:14px;top:100px;width:186px;z-index:2147483646;' +
      'background:rgba(24,32,48,.94);color:#e8eef8;border-radius:12px;padding:12px;' +
      'box-shadow:0 8px 30px rgba(0,0,0,.28);font:13px/1.4 system-ui,sans-serif;user-select:none;';
    p.innerHTML =
      '<div id="sd-head" title="Drag the title bar to move" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px;cursor:move">' +
      '<b style="font-size:14px">Notes Assistant</b>' +
      '<span id="sd-fold" style="cursor:pointer;opacity:.7">-</span></div>' +
      '<div id="sd-body">' +
      '<button data-act="scratch" id="sd-scratch-btn" style="width:100%;margin-bottom:6px;background:#b06a2c">+ Blank Board (Scratch)</button>' +
      '<button data-act="import" id="sd-import" style="width:100%;margin-bottom:6px;background:#2f7d6e;display:none">Import Puzzle</button>' +
      '<button data-act="pencil" id="sd-pencil" style="width:100%;margin-bottom:6px;display:none;background:#48597a">Notes OFF</button>' +
      '<button data-act="clearall" id="sd-clearall" style="width:100%;margin-bottom:6px;display:none;background:#8a3b46">Clear Board</button>' +
      '<button data-act="all" style="width:100%;margin-bottom:6px">Fill All Candidates</button>' +
      '<button data-act="redo" style="width:100%;margin-bottom:6px">Redo Puzzle</button>' +
      '<button data-act="export" style="width:100%;margin-bottom:8px">Export Puzzle</button>' +
      '<div id="sd-tip" style="opacity:.72;font-size:11px"></div>' +
      '</div>';
    document.body.appendChild(p);
    updateButtonStates();

    const style = document.createElement('style');
    style.textContent =
      '#sd-notes-panel button{background:#325aaf;color:#fff;border:0;border-radius:7px;' +
      'padding:8px 10px;cursor:pointer;font:13px system-ui,sans-serif;transition:background .15s}' +
      '#sd-notes-panel button:hover{filter:brightness(1.12)}' +
      '#sd-notes-panel button:active{filter:brightness(.9)}' +
      '#sd-notes-panel button:disabled{opacity:.38;cursor:not-allowed;filter:grayscale(.5)}';
    document.head.appendChild(style);

    const st2 = document.createElement('style');
    st2.textContent =
      '#sd-scratch{position:fixed;z-index:2147483644;display:grid;' +
      'grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(9,1fr);' +
      'background:#f4f7fc;border:3px solid #6d7f9c;box-sizing:border-box;user-select:none;' +
      'box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
      '#sd-scratch .sd-cell{position:relative;border-right:1px solid #c9d4e6;border-bottom:1px solid #c9d4e6;' +
      'display:flex;align-items:center;justify-content:center;color:#22354f;font-family:Arial,sans-serif;cursor:pointer}' +
      '#sd-scratch .sd-cell.br{border-right:3px solid #6d7f9c}' +
      '#sd-scratch .sd-cell.bb{border-bottom:3px solid #6d7f9c}' +
      '#sd-scratch .sd-cell.sel{background:#d8e7ff;box-shadow:inset 0 0 0 3px #4f8df7}' +
      '#sd-scratch .sd-big{font-size:var(--nfs);font-weight:700}' +
      '#sd-scratch .sd-notes{width:100%;height:100%;display:grid;' +
      'grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr)}' +
      '#sd-scratch .sd-notes i{display:flex;align-items:center;justify-content:center;' +
      'font-style:normal;font-size:var(--sfs);color:#3a6fc4;font-weight:700}';
    document.head.appendChild(st2);

    p.addEventListener('click', (e) => {
      const act = e.target.getAttribute('data-act');
      if (act === 'scratch') {
        if (scratch.on) scratchExit(); else scratchEnter();
      } else if (act === 'pencil') {
        scratch.pencil = !scratch.pencil; scratchRender();
      } else if (act === 'clearall') scratchClearAll();
      else if (act === 'all') fillNotes();
      else if (act === 'redo') redoPuzzle();
      else if (act === 'export') exportPuzzle();
      else if (act === 'import') openIOModal('import');
      else if (e.target.id === 'sd-fold') {
        const b = document.getElementById('sd-body');
        const folded = b.style.display === 'none';
        b.style.display = folded ? '' : 'none';
        e.target.textContent = folded ? '-' : '+';
      }
      updateButtonStates();
    });

    // ---------- Drag the panel by its title bar ----------
    const KEY = 'sd-notes-pos';
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (err) {}
    if (saved && typeof saved.x === 'number' && typeof saved.y === 'number') {
      p.style.right = 'auto';
      p.style.left = saved.x + 'px';
      p.style.top = saved.y + 'px';
    }
    const head = document.getElementById('sd-head');
    head.style.touchAction = 'none';
    let dragging = false, dx = 0, dy = 0;
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }
    head.addEventListener('pointerdown', (e) => {
      if (e.target.id === 'sd-fold') return;
      dragging = true;
      const r = p.getBoundingClientRect();
      dx = e.clientX - r.left;
      dy = e.clientY - r.top;
      p.style.right = 'auto';
      p.style.left = r.left + 'px';
      p.style.top = r.top + 'px';
      head.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    head.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const w = p.offsetWidth, h = p.offsetHeight;
      p.style.left = clamp(e.clientX - dx, 2, window.innerWidth - w - 2) + 'px';
      p.style.top = clamp(e.clientY - dy, 2, window.innerHeight - h - 2) + 'px';
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      try { head.releasePointerCapture(e.pointerId); } catch (err) {}
      try {
        localStorage.setItem(KEY, JSON.stringify({
          x: parseFloat(p.style.left) || 0,
          y: parseFloat(p.style.top) || 0
        }));
      } catch (err) {}
    }
    head.addEventListener('pointerup', endDrag);
    head.addEventListener('pointercancel', endDrag);
  }

  // Insert the Blank New Game button next to the site's New Game button
  function injectNewGameButton() {
    if (document.getElementById('sd-blank-newgame')) return;
    const ng = W.document.querySelector('#new-game-button');
    if (!ng) { setTimeout(injectNewGameButton, 600); return; }
    const b = document.createElement('div');
    b.id = 'sd-blank-newgame';
    b.className = 'button main-game-button new-game-button';
    b.textContent = 'Blank New Game (Scratch)';
    b.style.cssText = 'display:block !important;margin-top:10px;background:#b06a2c;cursor:pointer';
    b.addEventListener('click', () => {
      if (!scratch.on) scratchEnter();
      else toast('Already on the blank board');
    });
    ng.insertAdjacentElement('afterend', b);
  }

  function updatePanelForScratch() {
    const sb = document.getElementById('sd-scratch-btn');
    const ib = document.getElementById('sd-import');
    const pb = document.getElementById('sd-pencil');
    const cb = document.getElementById('sd-clearall');
    if (!sb) return;
    sb.textContent = scratch.on ? '< Exit Blank Board' : '+ Blank Board (Scratch)';
    sb.style.background = scratch.on ? '#2f6ad0' : '#b06a2c';
    ib.style.display = scratch.on ? '' : 'none';
    pb.style.display = scratch.on ? '' : 'none';
    cb.style.display = scratch.on ? '' : 'none';
    for (const b of [ib, pb, cb]) {
      b.style.marginLeft = scratch.on ? '12px' : '0';
      b.style.width = scratch.on ? 'calc(100% - 12px)' : '';
    }
    updateButtonStates();
  }

  function boot() {
    if (document.querySelector('#game canvas') && document.querySelector('.numpad')) {
      createUI();
      injectNewGameButton();
      watchInitBoard();
      setInterval(updateButtonStates, 500);
    } else {
      setTimeout(boot, 400);
    }
  }
  boot();
})();
