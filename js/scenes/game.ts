/**
 * 游戏场景 — 核心玩法
 */
import { clear, text, roundRect, strokeRoundRect, fillRect, hitTest, W, H, C, gradientBg, measureText, wrapText } from '../renderer';
import { navigateBack, Scene } from '../scene-manager';
import { generateLevel, validateSelection, eliminateCells, checkLevelStatus, getHintAction, updateUnlockProgress } from '../../miniprogram/utils/level-engine';
import { getTemplate, getStageTemplates } from '../../miniprogram/utils/level-templates';
import { getIdiomList, getIdiomDict } from '../../miniprogram/utils/idiom-data';
import { saveLevelGameState, loadLevelGameState, clearLevelGameState, addToCollection, saveLevelModeProgress, loadLevelModeProgress, getDailyHintsRemaining, useDailyHint } from '../../miniprogram/utils/storage';
import { SchoolStage, LevelBoard, LevelConfig, LevelGameState, Position, ClueConfig, IdiomEntry } from '../../miniprogram/utils/types';

const idiomDict = getIdiomDict();
const PAD = 16;

interface GameData {
  stage: SchoolStage;
  levelId: number;
  config: LevelConfig;
  board: LevelBoard;
  selectedCells: Position[];
  currentClueIndex: number;
  matchedIdioms: string[];
  wrongAttempts: number;
  remainingTime: number;
  hintsRemaining: number;
  elapsedTime: number;
  status: 'playing' | 'passed' | 'failed';
  failReason: string;
  hintUsedForCurrent: boolean;
  // UI state
  showReveal: boolean;
  revealIdiom: string;
  revealPinyin: string;
  revealExplanation: string;
  revealOrigin: string;
  showResult: boolean;
  collectedIdioms: string[];
  clueRevealed: boolean;
  toastMsg: string;
  toastTimer: number;
  // Ad hint state
  pinyinHint: string;  // e.g. "YXYY", empty = not shown yet
}

let gd: GameData;
let timerId: number | null = null;
let cellSize = 0;
let boardX = 0;
let boardY = 0;

export function createGameScene(): Scene {
  return {
    onEnter(params?: { stage: SchoolStage; levelId: number }) {
      const stage = params?.stage || 'primary';
      const levelId = params?.levelId || 1;
      _initLevel(stage, levelId);
    },

    render() { _render(); },

    onTouchEnd(e) { _onTouch(e.x, e.y); },

    onLeave() {
      if (timerId !== null) { clearInterval(timerId); timerId = null; }
    },
  };
}

function _initLevel(stage: SchoolStage, levelId: number) {
  if (timerId !== null) { clearInterval(timerId); timerId = null; }

  const template = getTemplate(stage, levelId);
  if (!template) { navigateBack(); return; }

  const stageTemplates = getStageTemplates(stage);
  const idiomList = getIdiomList(stage);

  // Always generate a fresh level
  const { config, board } = generateLevel(template, stage, stageTemplates.clueType, idiomList, idiomDict);
  clearLevelGameState(stage, levelId);

  const gs = config.gridSize;
  cellSize = Math.floor((W - PAD * 2 - (gs - 1) * 4) / gs);
  boardX = (W - gs * cellSize - (gs - 1) * 4) / 2;
  boardY = H * 0.38;

  gd = {
    stage, levelId, config, board,
    selectedCells: [],
    currentClueIndex: 0,
    matchedIdioms: [],
    wrongAttempts: 0,
    remainingTime: config.timeLimit,
    hintsRemaining: config.hintCount,
    elapsedTime: 0,
    status: 'playing', failReason: '', hintUsedForCurrent: false,
    showReveal: false, revealIdiom: '', revealPinyin: '', revealExplanation: '', revealOrigin: '',
    showResult: false, collectedIdioms: [], clueRevealed: false,
    toastMsg: '', toastTimer: 0,
    pinyinHint: '',
  };

  _startTimer();
}

function _startTimer() {
  if (timerId !== null) clearInterval(timerId);
  timerId = setInterval(() => {
    if (gd.status !== 'playing' || gd.showReveal) return;
    gd.elapsedTime++;
    if (gd.config.timeLimit > 0) {
      gd.remainingTime--;
      if (gd.remainingTime <= 0) { gd.remainingTime = 0; _fail('timeout'); }
    }
    _render();
  }, 1000) as unknown as number;
}

function _saveState() {
  saveLevelGameState({
    stage: gd.stage, levelId: gd.levelId, board: gd.board,
    elapsedTime: gd.elapsedTime, remainingTime: gd.remainingTime,
    wrongAttempts: gd.wrongAttempts, hintsRemaining: gd.hintsRemaining,
    currentClueIndex: gd.currentClueIndex, matchedIdioms: gd.matchedIdioms,
    selectedCells: gd.selectedCells,
  });
}

function _fail(reason: string) {
  gd.status = 'failed';
  gd.failReason = reason;
  gd.showResult = true;
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
  clearLevelGameState(gd.stage, gd.levelId);
  _render();
}

function _pass() {
  gd.status = 'passed';
  gd.showResult = true;
  if (timerId !== null) { clearInterval(timerId); timerId = null; }
  const progress = loadLevelModeProgress();
  const sp = progress.stageProgress[gd.stage];
  progress.stageProgress[gd.stage] = updateUnlockProgress(sp, gd.levelId);
  saveLevelModeProgress(progress);
  clearLevelGameState(gd.stage, gd.levelId);
  _render();
}

function _render() {
  // Dark background
  gradientBg(C.bgDarkGrad1, C.bgDark, C.bgDarkGrad2);

  // Top bar: back + title + hint
  text('← 返回', PAD, 40, { size: 14, color: 'rgba(245,234,214,0.7)' });
  text(gd.config.title || `第 ${gd.levelId} 关`, W / 2, 40, { size: 17, bold: true, color: '#f5ead6', align: 'center' });
  const hintText = `💡${gd.hintsRemaining}`;
  text(hintText, W - PAD, 40, { size: 14, color: gd.hintsRemaining > 0 ? C.goldLight : 'rgba(245,234,214,0.3)', align: 'right' });

  // Clue panel
  const clue = gd.config.clues[gd.currentClueIndex];
  if (clue) {
    const clueY = 70;
    // Progress
    text(`第 ${gd.currentClueIndex + 1} / ${gd.config.clues.length} 个成语`, W / 2, clueY, { size: 12, color: 'rgba(245,234,214,0.5)', align: 'center' });

    // Idiom text row (with ink blobs if not revealed)
    const idiomY = clueY + 22;
    const chars = [...clue.idiomWord];
    const charSize = 22;
    const charGap = 6;
    const totalW = chars.length * charSize + (chars.length - 1) * charGap;
    const idiomX = (W - totalW) / 2;

    roundRect(idiomX - 12, idiomY - 6, totalW + 24, charSize + 12, 8, 'rgba(245,234,214,0.1)');

    for (let i = 0; i < chars.length; i++) {
      const cx = idiomX + i * (charSize + charGap);
      text(chars[i], cx + charSize / 2, idiomY + charSize / 2, { size: charSize, bold: true, color: '#f5ead6', align: 'center', baseline: 'middle' });
    }

    // Ink overlay (if not revealed)
    if (!gd.clueRevealed) {
      const coverage = clue.inkCoverage;
      // Determine ink mode from template
      const template = getTemplate(gd.stage, gd.levelId);
      const inkMode = template?.inkMode || 'blob';

      if (inkMode === 'char') {
        // Per-character masking: inkCoverage = number of chars to mask (2 or 3)
        const maskCount = Math.max(2, Math.min(3, Math.round(coverage)));
        let seed = 0;
        for (const ch of clue.idiomWord) seed += ch.charCodeAt(0);
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const indices = [0, 1, 2, 3];
        for (let i = indices.length - 1; i > 0; i--) {
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          const j = seed % (i + 1);
          [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        const masked = new Set(indices.slice(0, maskCount));
        for (const idx of masked) {
          const cx = idiomX + idx * (charSize + charGap);
          roundRect(cx - 1, idiomY - 1, charSize + 2, charSize + 2, 4, 'rgba(0,0,0,1)');
        }
      } else {
        // Middle/High: blob-based masking (original logic)
        const blobCount = Math.floor(5 + coverage * 8);
        const clipX = idiomX - 12;
        const clipY2 = idiomY - 6;
        const clipW = totalW + 24;
        const clipH = charSize + 12;

        const { ctx: canvasCtx } = require('../renderer');
        canvasCtx.save();
        canvasCtx.beginPath();
        canvasCtx.rect(clipX, clipY2, clipW, clipH);
        canvasCtx.clip();

        let seed = 0;
        for (const ch of clue.idiomWord) seed += ch.charCodeAt(0);
        for (let b = 0; b < blobCount; b++) {
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          const bx = clipX + (seed % clipW);
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          const by = clipY2 + (seed % clipH);
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          const bw = 14 + coverage * 16 + (seed % 8);
          seed = (seed * 1103515245 + 12345) & 0x7fffffff;
          const bh = 12 + coverage * 12 + (seed % 6);
          roundRect(bx, by, bw, bh, bw / 3, 'rgba(0,0,0,1)');
        }

        canvasCtx.restore();
      }
    }

    // Pinyin hint (from ad) or ad button
    const pinyinRowY = idiomY + charSize + 18;
    if (gd.pinyinHint) {
      // Show pinyin initials
      text(`拼音：${gd.pinyinHint}`, W / 2, pinyinRowY + 2, { size: 14, bold: true, color: C.goldLight, align: 'center' });
    } else if (!gd.clueRevealed) {
      // Show hint button with daily remaining count
      const remaining = getDailyHintsRemaining();
      const adBtnW = 110;
      const adBtnH = 28;
      const adBtnX = (W - adBtnW) / 2;
      if (remaining > 0) {
        roundRect(adBtnX, pinyinRowY - 4, adBtnW, adBtnH, 14, 'rgba(196,148,61,0.25)');
        text(`提示 (${remaining}/3)`, W / 2 - 4, pinyinRowY + adBtnH / 2 - 4, { size: 12, color: C.goldLight, align: 'center', baseline: 'middle' });
        text('▶', W / 2 + 40, pinyinRowY + adBtnH / 2 - 4, { size: 10, color: C.goldLight, align: 'center', baseline: 'middle' });
      } else {
        roundRect(adBtnX, pinyinRowY - 4, adBtnW, adBtnH, 14, 'rgba(100,90,80,0.15)');
        text('今日提示已用完', W / 2, pinyinRowY + adBtnH / 2 - 4, { size: 12, color: 'rgba(245,234,214,0.3)', align: 'center', baseline: 'middle' });
      }
    }

    // Clue text
    const clueTextY = pinyinRowY + 30;
    const clueMaxW = W - PAD * 2 - 20;
    // First measure how tall the text will be
    const clueTextH = 30 + wrapText(clue.clueText, 0, -9999, clueMaxW, { size: 15, color: 'transparent' });
    const clueBoxH = Math.max(60, clueTextH + 16);
    roundRect(PAD, clueTextY, W - PAD * 2, clueBoxH, 8, 'rgba(245,234,214,0.06)');
    text(clue.clueType === 'definition' ? '释义' : '典故', PAD + 10, clueTextY + 8, { size: 12, color: 'rgba(245,234,214,0.4)' });
    wrapText(clue.clueText, PAD + 10, clueTextY + 28, clueMaxW, { size: 15, color: 'rgba(245,234,214,0.9)' });
  }

  // Board
  const gs = gd.config.gridSize;
  for (let r = 0; r < gs; r++) {
    for (let c = 0; c < gs; c++) {
      const cell = gd.board[r][c];
      const x = boardX + c * (cellSize + 4);
      const y = boardY + r * (cellSize + 4);

      if (cell.eliminated) {
        roundRect(x, y, cellSize, cellSize, 8, 'rgba(245,234,214,0.03)');
      } else {
        // Check if selected
        const selIdx = gd.selectedCells.findIndex(s => s.row === r && s.col === c);
        if (selIdx >= 0) {
          roundRect(x, y, cellSize, cellSize, 8, 'rgba(196,148,61,0.2)');
          strokeRoundRect(x, y, cellSize, cellSize, 8, C.gold, 2);
        } else {
          roundRect(x, y, cellSize, cellSize, 8, 'rgba(245,234,214,0.1)');
        }
        text(cell.char, x + cellSize / 2, y + cellSize / 2, { size: cellSize * 0.5, bold: true, color: '#f5ead6', align: 'center', baseline: 'middle' });
      }
    }
  }

  // Score panel
  const panelY = boardY + gs * (cellSize + 4) + 16;
  roundRect(PAD, panelY, W - PAD * 2, 50, 12, 'rgba(245,234,214,0.1)');

  // Lives
  const maxLives = gd.config.maxWrongAttempts;
  const lives = maxLives - gd.wrongAttempts;
  let heartsStr = '';
  for (let i = 0; i < maxLives; i++) heartsStr += i < lives ? '❤️' : '🤍';
  text('生命 ' + heartsStr, PAD + 14, panelY + 25, { size: 14, color: '#f5ead6', baseline: 'middle' });

  // Timer
  if (gd.config.timeLimit > 0) {
    const t = Math.max(0, gd.remainingTime);
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = String(t % 60).padStart(2, '0');
    text(`${mm}:${ss}`, W - PAD - 14, panelY + 25, { size: 18, bold: true, color: C.red, align: 'right', baseline: 'middle' });
  }

  // Toast
  if (gd.toastMsg) {
    const tw = measureText(gd.toastMsg, 14) + 32;
    roundRect((W - tw) / 2, H * 0.75, tw, 36, 18, 'rgba(44,24,16,0.8)');
    text(gd.toastMsg, W / 2, H * 0.75 + 18, { size: 14, color: '#f5ead6', align: 'center', baseline: 'middle' });
  }

  // Idiom reveal overlay
  if (gd.showReveal) _renderReveal();

  // Result overlay
  if (gd.showResult) _renderResult();
}

function _renderReveal() {
  fillRect(0, 0, W, H, 'rgba(30,18,10,0.65)');
  const cardW = 280;
  const cardH = 260;
  const cardX = (W - cardW) / 2;
  const cardY = (H - cardH) / 2;
  roundRect(cardX, cardY, cardW, cardH, 16, C.paper);

  text(gd.revealIdiom, W / 2, cardY + 36, { size: 28, bold: true, color: C.ink, align: 'center' });
  text(gd.revealPinyin, W / 2, cardY + 72, { size: 13, color: C.inkHint, align: 'center' });

  // Divider
  fillRect(cardX + 30, cardY + 95, cardW - 60, 1, 'rgba(44,24,16,0.1)');

  text('释义', cardX + 20, cardY + 108, { size: 11, color: C.inkHint });
  text(gd.revealExplanation, cardX + 20, cardY + 128, { size: 14, color: C.inkLight, maxWidth: cardW - 40 });

  if (gd.revealOrigin) {
    text('出处', cardX + 20, cardY + 168, { size: 11, color: C.inkHint });
    text(gd.revealOrigin, cardX + 20, cardY + 188, { size: 14, color: C.inkLight, maxWidth: cardW - 40 });
  }

  // Continue button
  const btnY = cardY + cardH - 52;
  roundRect(cardX + 20, btnY, cardW - 40, 40, 20, C.cinnabar);
  text('继续', W / 2, btnY + 20, { size: 16, bold: true, color: C.white, align: 'center', baseline: 'middle' });
}

function _renderResult() {
  fillRect(0, 0, W, H, 'rgba(30,18,10,0.6)');
  const cardW = 280;
  const cardH = gd.status === 'passed' ? 280 : 220;
  const cardX = (W - cardW) / 2;
  const cardY = (H - cardH) / 2;
  roundRect(cardX, cardY, cardW, cardH, 16, C.paper);

  if (gd.status === 'passed') {
    text('🎉 通关', W / 2, cardY + 36, { size: 24, bold: true, color: C.green, align: 'center' });
    if (gd.collectedIdioms.length > 0) {
      text('新收集的成语', W / 2, cardY + 72, { size: 13, color: C.inkHint, align: 'center' });
      for (let i = 0; i < gd.collectedIdioms.length; i++) {
        text(gd.collectedIdioms[i], W / 2, cardY + 96 + i * 28, { size: 16, bold: true, color: C.ink, align: 'center' });
      }
    }
    // Next level button
    const btnY = cardY + cardH - 100;
    roundRect(cardX + 20, btnY, cardW - 40, 40, 20, C.cinnabar);
    text('下一关', W / 2, btnY + 20, { size: 16, bold: true, color: C.white, align: 'center', baseline: 'middle' });
    // Back button
    const backY = btnY + 50;
    roundRect(cardX + 20, backY, cardW - 40, 40, 20, 'rgba(44,24,16,0.06)');
    text('返回关卡', W / 2, backY + 20, { size: 16, color: C.inkMuted, align: 'center', baseline: 'middle' });
  } else {
    text('😔 失败', W / 2, cardY + 36, { size: 24, bold: true, color: C.cinnabar, align: 'center' });
    text(gd.failReason === 'timeout' ? '时间耗尽' : '生命耗尽', W / 2, cardY + 72, { size: 16, color: C.inkHint, align: 'center' });
    // Retry button
    const btnY = cardY + cardH - 100;
    roundRect(cardX + 20, btnY, cardW - 40, 40, 20, C.cinnabar);
    text('再试一次', W / 2, btnY + 20, { size: 16, bold: true, color: C.white, align: 'center', baseline: 'middle' });
    const backY = btnY + 50;
    roundRect(cardX + 20, backY, cardW - 40, 40, 20, 'rgba(44,24,16,0.06)');
    text('返回关卡', W / 2, backY + 20, { size: 16, color: C.inkMuted, align: 'center', baseline: 'middle' });
  }
}

function _onTouch(x: number, y: number) {
  // Reveal overlay
  if (gd.showReveal) {
    const cardW = 280; const cardH = 260;
    const cardX = (W - cardW) / 2; const cardY = (H - cardH) / 2;
    const btnY = cardY + cardH - 52;
    if (hitTest(x, y, cardX + 20, btnY, cardW - 40, 40)) {
      gd.showReveal = false;
      gd.clueRevealed = false;
      if (gd.matchedIdioms.length >= gd.config.clues.length) { _pass(); return; }
      gd.currentClueIndex++;
      gd.hintUsedForCurrent = false;
      gd.pinyinHint = '';
      _render();
    }
    return;
  }

  // Result overlay
  if (gd.showResult) {
    const cardW = 280;
    const cardH = gd.status === 'passed' ? 280 : 220;
    const cardX = (W - cardW) / 2; const cardY = (H - cardH) / 2;
    const btnY = cardY + cardH - 100;
    const backY = btnY + 50;
    if (hitTest(x, y, cardX + 20, btnY, cardW - 40, 40)) {
      if (gd.status === 'passed') {
        // Next level
        const nextId = gd.levelId + 1;
        const nextTemplate = getTemplate(gd.stage, nextId);
        if (nextTemplate) { _initLevel(gd.stage, nextId); } else { navigateBack(); }
      } else {
        // Retry
        _initLevel(gd.stage, gd.levelId);
      }
      return;
    }
    if (hitTest(x, y, cardX + 20, backY, cardW - 40, 40)) { navigateBack(); return; }
    return;
  }

  // Back button
  if (hitTest(x, y, 0, 20, 100, 40)) { _saveState(); navigateBack(); return; }

  // Hint button
  if (hitTest(x, y, W - 80, 20, 80, 40) && gd.hintsRemaining > 0 && gd.status === 'playing') {
    const clue = gd.config.clues[gd.currentClueIndex];
    if (clue) {
      const hint = getHintAction(
        { stage: gd.stage, levelId: gd.levelId, board: gd.board, elapsedTime: gd.elapsedTime, remainingTime: gd.remainingTime, wrongAttempts: gd.wrongAttempts, hintsRemaining: gd.hintsRemaining, currentClueIndex: gd.currentClueIndex, matchedIdioms: gd.matchedIdioms, selectedCells: gd.selectedCells },
        gd.board, clue, gd.hintUsedForCurrent
      );
      gd.hintsRemaining--;
      gd.hintUsedForCurrent = true;
      if (hint.type === 'highlightFirst') {
        const pos = hint.payload as Position;
        _showToast(`首字在第${(pos as Position).row + 1}行第${(pos as Position).col + 1}列`);
      } else {
        _showToast('墨块已减少');
      }
      _render();
    }
    return;
  }

  // Ad pinyin hint button (between idiom row and clue text)
  if (!gd.pinyinHint && !gd.clueRevealed && gd.status === 'playing') {
    const adBtnW = 110;
    const adBtnH = 28;
    const adBtnX = (W - adBtnW) / 2;
    const clue = gd.config.clues[gd.currentClueIndex];
    const idiomY2 = 70 + 22;
    const pinyinRowY = idiomY2 + 22 + 18;
    if (clue && hitTest(x, y, adBtnX, pinyinRowY - 4, adBtnW, adBtnH)) {
      if (getDailyHintsRemaining() > 0) {
        if (useDailyHint()) {
          _grantPinyinHint(clue);
        }
      } else {
        _showToast('今日提示次数已用完，明天再来');
      }
      return;
    }
  }

  // Board tap
  if (gd.status !== 'playing') return;
  const gs = gd.config.gridSize;
  for (let r = 0; r < gs; r++) {
    for (let c = 0; c < gs; c++) {
      const cx = boardX + c * (cellSize + 4);
      const cy = boardY + r * (cellSize + 4);
      if (hitTest(x, y, cx, cy, cellSize, cellSize)) {
        _handleCellTap(r, c);
        return;
      }
    }
  }
}

function _handleCellTap(row: number, col: number) {
  const cell = gd.board[row]?.[col];
  if (!cell || cell.eliminated) return;

  const idx = gd.selectedCells.findIndex(s => s.row === row && s.col === col);
  if (idx >= 0) {
    gd.selectedCells.splice(idx, 1);
    _render();
    return;
  }
  if (gd.selectedCells.length >= 4) return;

  gd.selectedCells.push({ row, col });
  _render();

  if (gd.selectedCells.length === 4) {
    const clue = gd.config.clues[gd.currentClueIndex];
    if (!clue) return;
    const result = validateSelection(gd.board, gd.selectedCells, clue.idiomWord, idiomDict);
    if (result.valid) {
      eliminateCells(gd.board, gd.selectedCells);
      gd.matchedIdioms.push(clue.idiomWord);
      gd.collectedIdioms.push(clue.idiomWord);
      gd.selectedCells = [];

      const idiomList = getIdiomList(gd.stage);
      const entry = idiomList.find(e => e.word === clue.idiomWord);
      if (entry) addToCollection(entry, gd.stage);

      // Check if all idioms matched → pass
      if (gd.matchedIdioms.length >= gd.config.clues.length) {
        _pass();
        return;
      }

      // Advance to next clue directly (no popup)
      gd.currentClueIndex++;
      gd.hintUsedForCurrent = false;
      gd.pinyinHint = '';
      gd.clueRevealed = false;
      _showToast('✓ ' + clue.idiomWord);
      _render();
    } else {
      gd.wrongAttempts++;
      gd.selectedCells = [];
      _showToast(result.message);
      if (gd.wrongAttempts >= gd.config.maxWrongAttempts) { _fail('noLives'); return; }
      _render();
    }
  }
}

function _showToast(msg: string) {
  gd.toastMsg = msg;
  if (gd.toastTimer) clearTimeout(gd.toastTimer);
  gd.toastTimer = setTimeout(() => { gd.toastMsg = ''; _render(); }, 2000) as unknown as number;
}

// ============================================================
// Rewarded ad for pinyin hint
// ============================================================

let rewardedAd: any = null;

function _getRewardedAd(): any {
  if (rewardedAd) return rewardedAd;
  if (typeof wx.createRewardedVideoAd !== 'function') return null;
  rewardedAd = wx.createRewardedVideoAd({
    adUnitId: 'adunit-placeholder', // TODO: replace with real ad unit ID
  });
  rewardedAd.onError((err: any) => {
    console.error('Ad error:', err);
    _showToast('广告加载失败');
    _render();
  });
  return rewardedAd;
}

function _showRewardedAd(clue: ClueConfig) {
  // 流量主未开通前，直接给提示
  // TODO: UV > 500 开通流量主后，取消注释下方广告逻辑
  _grantPinyinHint(clue);

  /*
  const ad = _getRewardedAd();
  if (!ad) {
    _grantPinyinHint(clue);
    return;
  }

  ad.onClose((res: { isEnded: boolean }) => {
    if (res && res.isEnded) {
      _grantPinyinHint(clue);
    } else {
      _showToast('看完广告才能获得提示哦');
      _render();
    }
  });

  ad.show().catch(() => {
    ad.load().then(() => ad.show()).catch(() => {
      _showToast('广告加载失败');
      _render();
    });
  });
  */
}

function _grantPinyinHint(clue: ClueConfig) {
  const idiomList = getIdiomList(gd.stage);
  const entry = idiomList.find(e => e.word === clue.idiomWord);
  if (entry && entry.pinyin) {
    // Extract first letter of each syllable, uppercased
    const initials = entry.pinyin.trim().split(/\s+/).map(s => s.charAt(0).toUpperCase()).join('');
    gd.pinyinHint = initials;
  } else {
    gd.pinyinHint = '????';
  }
  _render();
}
