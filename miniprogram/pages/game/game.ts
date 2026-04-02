import { createBoard, shiftRow, shiftColumn, resolveBoard, isEffectiveSlide, tickBombs, tickLockSlideCount } from '../../utils/game-engine';
import { getDifficultyPhase } from '../../utils/difficulty-manager';
import { saveEndlessState, loadEndlessState, clearEndlessState, saveHighScore, loadHighScore } from '../../utils/storage';
import { Board, EliminationStep, DifficultyPhase } from '../../utils/types';

/** Default cell size in px */
const DEFAULT_CELL_SIZE = 44;

/** Grid size for endless mode */
const GRID_SIZE = 7;

/** Initial type count for endless mode */
const INITIAL_TYPE_COUNT = 4;

Page({
  data: {
    board: [] as Board,
    score: 0,
    elapsedTime: 0,
    highScore: 0,
    isNewRecord: false,
    isAnimating: false,
    gameStatus: 'playing' as 'playing' | 'gameover',
    showResult: false,
    cellSize: DEFAULT_CELL_SIZE,
    cellStates: [] as string[][],
    comboLevel: 0,
    comboVisible: false,
    scorePopup: '',
    scorePopupVisible: false,
  },

  /** Timer interval ID */
  _timerId: null as number | null,

  /** Build an empty cellStates grid filled with 'normal' */
  _buildEmptyStates(size: number): string[][] {
    return Array.from({ length: size }, () => Array(size).fill('normal'));
  },

  /** Whether to force a new game on next onShow */
  _forceNew: false,

  onLoad(options: Record<string, string | undefined>) {
    if (options && options.new === '1') {
      this._forceNew = true;
      clearEndlessState();
    }
  },

  onShow() {
    const highScore = loadHighScore();

    if (this._forceNew) {
      this._forceNew = false;
      this._initNewGame();
      this.setData({ highScore });
    } else {
      // Try to restore saved endless game state
      const saved = loadEndlessState();
      if (saved && Array.isArray(saved.board) && saved.board.length === GRID_SIZE) {
        this.setData({
          board: saved.board,
          score: saved.score,
          elapsedTime: saved.elapsedTime,
          highScore,
          isNewRecord: false,
          gameStatus: 'playing',
          showResult: false,
          isAnimating: false,
          cellStates: this._buildEmptyStates(GRID_SIZE),
        });
      } else {
        this._initNewGame();
        this.setData({ highScore });
      }
    }

    this._startTimer();
  },

  /** Initialize a fresh endless mode game */
  _initNewGame() {
    const board = createBoard(GRID_SIZE, INITIAL_TYPE_COUNT);
    this.setData({
      board,
      score: 0,
      elapsedTime: 0,
      isAnimating: false,
      gameStatus: 'playing' as 'playing' | 'gameover',
      showResult: false,
      isNewRecord: false,
      cellStates: this._buildEmptyStates(GRID_SIZE),
    });
  },

  /** Start the elapsed time timer */
  _startTimer() {
    this._clearTimer();
    this._timerId = setInterval(() => {
      if (this.data.gameStatus !== 'playing') return;
      this.setData({ elapsedTime: this.data.elapsedTime + 1 });
    }, 1000) as unknown as number;
  },

  /** Clear the timer */
  _clearTimer() {
    if (this._timerId !== null) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
  },

  /** Handle slide event from GameBoard */
  onSlide(e: WechatMiniprogram.CustomEvent<{ direction: 'row' | 'column'; index: number; offset: number }>) {
    if (this.data.isAnimating || this.data.gameStatus !== 'playing') return;

    const { direction, index, offset: rawOffset } = e.detail;
    const offset = Math.max(-1, Math.min(1, rawOffset));
    const { board } = this.data;

    // Apply cyclic shift
    let newBoard: Board;
    if (direction === 'row') {
      newBoard = shiftRow(board, index, offset);
    } else {
      newBoard = shiftColumn(board, index, offset);
    }

    // Only process special block logic on effective slides
    if (isEffectiveSlide(offset, GRID_SIZE)) {
      // Get current difficulty phase
      const phase: DifficultyPhase = getDifficultyPhase(this.data.elapsedTime);

      // Tick lock slide counts for the affected row/column
      newBoard = tickLockSlideCount(newBoard, direction, index, phase.typeCount);

      // Tick bomb countdowns
      const bombResult = tickBombs(newBoard);
      newBoard = bombResult.board;

      if (bombResult.exploded) {
        // Show the board state then trigger game over
        this.setData({ board: newBoard, cellStates: this._buildEmptyStates(GRID_SIZE) });
        this._gameOver();
        return;
      }

      // Resolve the board with current difficulty phase
      const result = resolveBoard(newBoard, phase.typeCount, phase);
      if (result.steps.length === 0) {
        this.setData({ board: newBoard, cellStates: this._buildEmptyStates(GRID_SIZE) });
        return;
      }

      // Show the shifted board first, then animate elimination steps
      this.setData({ isAnimating: true, board: newBoard, cellStates: this._buildEmptyStates(GRID_SIZE) });
      setTimeout(() => {
        this._playSteps(result.steps, 0, this.data.score);
      }, 150);
    } else {
      // Non-effective slide: just update the board
      this.setData({ board: newBoard, cellStates: this._buildEmptyStates(GRID_SIZE) });
    }
  },

  /** Play elimination steps one by one with animation delays */
  _playSteps(steps: EliminationStep[], idx: number, runningScore: number) {
    if (idx >= steps.length) {
      const finalBoard = steps[steps.length - 1].boardAfter;
      const size = finalBoard.length;
      this.setData({
        board: finalBoard,
        score: runningScore,
        isAnimating: false,
        cellStates: this._buildEmptyStates(size),
        comboLevel: 0,
        comboVisible: false,
      });
      return;
    }

    const step = steps[idx];
    const scoreAfter = runningScore + step.score;
    const size = (this.data.board as Board).length;
    const combo = idx + 1; // 1-based combo level

    // Phase 1: Mark matched cells as 'eliminating', show combo & score popup
    const elimStates = this._buildEmptyStates(size);
    for (const pos of step.matches) {
      elimStates[pos.row][pos.col] = 'eliminating';
    }

    const update: Record<string, any> = { cellStates: elimStates };

    // Show combo indicator for combo >= 2
    if (combo >= 2) {
      update.comboLevel = combo;
      update.comboVisible = true;
    }

    // Show score popup
    update.scorePopup = `+${step.score}`;
    update.scorePopupVisible = true;

    this.setData(update);

    // Hide score popup after a short delay
    setTimeout(() => {
      this.setData({ scorePopupVisible: false });
    }, 350);

    setTimeout(() => {
      // Phase 2: Show the post-gravity+fill board with new cells as 'appearing'
      const appearStates = this._buildEmptyStates(step.boardAfter.length);
      for (const pos of step.newCells) {
        appearStates[pos.row][pos.col] = 'appearing';
      }
      for (const mov of step.movements) {
        appearStates[mov.to.row][mov.to.col] = 'appearing';
      }
      this.setData({
        board: step.boardAfter,
        score: scoreAfter,
        cellStates: appearStates,
      });

      setTimeout(() => {
        // Phase 3: Reset states, proceed to next combo step
        this.setData({
          cellStates: this._buildEmptyStates(step.boardAfter.length),
          comboVisible: false,
        });
        this._playSteps(steps, idx + 1, scoreAfter);
      }, 300);
    }, 400);
  },

  /** Trigger game over */
  _gameOver() {
    this._clearTimer();

    const currentScore = this.data.score;
    const currentHigh = loadHighScore();
    const isNewRecord = currentScore > currentHigh;

    if (isNewRecord) {
      saveHighScore(currentScore);
    }

    clearEndlessState();

    this.setData({
      gameStatus: 'gameover' as 'playing' | 'gameover',
      showResult: true,
      isNewRecord,
      highScore: isNewRecord ? currentScore : currentHigh,
    });
  },

  /** Retry: reset and start a new game */
  onRetry() {
    clearEndlessState();
    this.setData({ showResult: false });
    this._initNewGame();
    this._startTimer();
  },

  /** Go back to home page */
  onBack() {
    // @ts-ignore — wx.navigateBack is available at runtime in WeChat Mini Program
    wx.navigateBack({ fail: () => { wx.reLaunch({ url: '/pages/index/index' }); } });
  },

  /** Back button tapped — show confirmation if game is in progress */
  onBackTap() {
    if (this.data.gameStatus === 'playing') {
      // @ts-ignore
      wx.showModal({
        title: '确认退出',
        content: '当前游戏进度将会保存，确定要退出吗？',
        confirmText: '退出',
        cancelText: '继续',
        success: (res: { confirm: boolean }) => {
          if (res.confirm) {
            this._saveIfPlaying();
            this.onBack();
          }
        },
      });
    } else {
      this.onBack();
    }
  },

  /** Save game state when page hides */
  onHide() {
    this._saveIfPlaying();
    this._clearTimer();
  },

  /** Save game state when page unloads */
  onUnload() {
    this._saveIfPlaying();
    this._clearTimer();
  },

  /** Persist current game state if still playing */
  _saveIfPlaying() {
    if (this.data.gameStatus !== 'playing') return;
    saveEndlessState({
      board: this.data.board,
      score: this.data.score,
      elapsedTime: this.data.elapsedTime,
    });
  },
});
