import { saveLevelGameState, loadLevelGameState, clearLevelGameState, addToCollection, saveLevelModeProgress, loadLevelModeProgress } from '../../utils/storage';
import { generateLevel, validateSelection, eliminateCells, checkLevelStatus, getHintAction, updateUnlockProgress } from '../../utils/level-engine';
import { getTemplate, getStageTemplates } from '../../utils/level-templates';
import { getIdiomList, getIdiomDict } from '../../utils/idiom-data';
import { SchoolStage, LevelBoard, LevelConfig, LevelGameState, Position, ClueConfig } from '../../utils/types';

const idiomDict = getIdiomDict();

Page({
  data: {
    levelBoard: [] as LevelBoard,
    selectedCells: [] as Position[],
    levelConfig: null as LevelConfig | null,
    levelTitle: '',
    currentClueIndex: 0,
    matchedIdioms: [] as string[],
    wrongAttempts: 0,
    remainingTime: 0,
    hintsRemaining: 0,
    levelElapsedTime: 0,
    levelGameStatus: 'playing' as 'playing' | 'passed' | 'failed',
    levelFailReason: '' as '' | 'timeout' | 'noLives',
    showLevelResult: false,
    idiomRevealVisible: false,
    revealIdiom: '',
    revealPinyin: '',
    revealExplanation: '',
    revealOrigin: '',
    clueText: '',
    clueType: 'definition' as 'definition' | 'origin',
    clueIdiomText: '',
    clueInkCoverage: 0.5,
    clueRevealed: false,
    clueTotalCount: 0,
    hintUsedForCurrentIdiom: false,
    highlightedCell: null as Position | null,
    levelStage: 'primary' as SchoolStage,
    levelId: 1,
    levelCollectedIdioms: [] as string[],
  },

  _levelTimerId: null as number | null,
  _highlightTimerId: null as number | null,

  onLoad(options: Record<string, string | undefined>) {
    const stage = (options?.stage || 'primary') as SchoolStage;
    const levelId = parseInt(options?.level || '1', 10);
    this.setData({ levelStage: stage, levelId });
    this._initLevelMode(stage, levelId);
  },

  _initLevelMode(stage: SchoolStage, levelId: number) {
    const saved = loadLevelGameState(stage, levelId);
    if (saved) {
      this._restoreLevelState(saved);
      return;
    }

    const template = getTemplate(stage, levelId);
    if (!template) {
      wx.showToast({ title: '关卡不存在', icon: 'none' });
      setTimeout(() => { this.onBack(); }, 1500);
      return;
    }

    const stageTemplates = getStageTemplates(stage);
    const idiomList = getIdiomList(stage);
    const { config, board } = generateLevel(template, stage, stageTemplates.clueType, idiomList, idiomDict);

    const firstClue = config.clues[0];
    this.setData({
      levelConfig: config,
      levelBoard: board,
      selectedCells: [],
      currentClueIndex: 0,
      matchedIdioms: [],
      wrongAttempts: 0,
      remainingTime: config.timeLimit,
      hintsRemaining: config.hintCount,
      levelElapsedTime: 0,
      levelGameStatus: 'playing',
      levelFailReason: '',
      showLevelResult: false,
      idiomRevealVisible: false,
      hintUsedForCurrentIdiom: false,
      highlightedCell: null,
      levelTitle: config.title || `第 ${levelId} 关`,
      levelCollectedIdioms: [],
      clueText: firstClue.clueText,
      clueType: firstClue.clueType,
      clueIdiomText: firstClue.idiomWord,
      clueInkCoverage: firstClue.inkCoverage,
      clueRevealed: false,
      clueTotalCount: config.clues.length,
    });

    this._startLevelTimer();
  },

  _restoreLevelState(saved: LevelGameState) {
    const stage = saved.stage;
    const levelId = saved.levelId;
    const template = getTemplate(stage, levelId);
    if (!template) {
      wx.showToast({ title: '关卡不存在', icon: 'none' });
      setTimeout(() => { this.onBack(); }, 1500);
      return;
    }

    const stageTemplates = getStageTemplates(stage);
    const idiomList = getIdiomList(stage);

    const idiomWordsOnBoard = new Set<string>();
    for (const row of saved.board) {
      for (const cell of row) {
        if (cell.idiomId) idiomWordsOnBoard.add(cell.idiomId);
      }
    }

    const clueType = stageTemplates.clueType;
    const clues: ClueConfig[] = [];
    for (const word of idiomWordsOnBoard) {
      const entry = idiomList.find(e => e.word === word);
      clues.push({
        idiomWord: word,
        clueType,
        clueText: entry ? (clueType === 'origin' ? (entry.origin || entry.explanation) : entry.explanation) : '',
        inkCoverage: template.inkCoverage,
      });
    }

    const config: LevelConfig = {
      levelId: template.levelId, stage, gridSize: template.gridSize, clues,
      timeLimit: template.timeLimit, maxWrongAttempts: template.maxWrongAttempts,
      hintCount: template.hintCount, fillerStrategy: template.fillerStrategy,
      title: template.title, isMilestone: template.isMilestone,
    };

    const currentClue = config.clues[saved.currentClueIndex] || config.clues[0];
    this.setData({
      levelConfig: config, levelBoard: saved.board, selectedCells: saved.selectedCells,
      currentClueIndex: saved.currentClueIndex, matchedIdioms: saved.matchedIdioms,
      wrongAttempts: saved.wrongAttempts, remainingTime: saved.remainingTime,
      hintsRemaining: saved.hintsRemaining, levelElapsedTime: saved.elapsedTime,
      levelGameStatus: 'playing', levelFailReason: '', showLevelResult: false,
      idiomRevealVisible: false, hintUsedForCurrentIdiom: false, highlightedCell: null,
      levelTitle: config.title || `第 ${levelId} 关`, levelCollectedIdioms: [],
      clueText: currentClue.clueText, clueType: currentClue.clueType,
      clueIdiomText: currentClue.idiomWord, clueInkCoverage: currentClue.inkCoverage,
      clueRevealed: false, clueTotalCount: config.clues.length,
    });

    this._startLevelTimer();
  },

  _startLevelTimer() {
    this._clearLevelTimer();
    const config = this.data.levelConfig;
    if (!config) return;

    this._levelTimerId = setInterval(() => {
      if (this.data.levelGameStatus !== 'playing') return;
      if (this.data.idiomRevealVisible) return;

      const newElapsed = this.data.levelElapsedTime + 1;
      const update: Record<string, any> = { levelElapsedTime: newElapsed };

      if (config.timeLimit > 0) {
        const newRemaining = this.data.remainingTime - 1;
        update.remainingTime = newRemaining;
        if (newRemaining <= 0) {
          update.remainingTime = 0;
          this.setData(update);
          this._levelFailed('timeout');
          return;
        }
      }
      this.setData(update);
    }, 1000) as unknown as number;
  },

  _clearLevelTimer() {
    if (this._levelTimerId !== null) {
      clearInterval(this._levelTimerId);
      this._levelTimerId = null;
    }
  },

  onCellTap(e: WechatMiniprogram.CustomEvent<{ row: number; col: number }>) {
    if (this.data.idiomRevealVisible) return;
    if (this.data.levelGameStatus !== 'playing') return;

    const { row, col } = e.detail;
    const board = this.data.levelBoard;
    const cell = board[row]?.[col];
    if (!cell || cell.eliminated) return;

    const selectedCells = [...this.data.selectedCells];
    const existingIdx = selectedCells.findIndex(sc => sc.row === row && sc.col === col);
    if (existingIdx >= 0) {
      selectedCells.splice(existingIdx, 1);
      this.setData({ selectedCells });
      return;
    }
    if (selectedCells.length >= 4) return;

    selectedCells.push({ row, col });
    this.setData({ selectedCells });

    if (selectedCells.length === 4) {
      this._validateLevelSelection(selectedCells);
    }
  },

  _validateLevelSelection(selectedCells: Position[]) {
    const config = this.data.levelConfig;
    if (!config) return;
    const currentClue = config.clues[this.data.currentClueIndex];
    if (!currentClue) return;

    const result = validateSelection(this.data.levelBoard, selectedCells, currentClue.idiomWord, idiomDict);
    if (result.valid) {
      this._onCorrectSelection(selectedCells, currentClue);
    } else {
      this._onWrongSelection(result.message);
    }
  },

  _onCorrectSelection(selectedCells: Position[], clue: ClueConfig) {
    const board = this.data.levelBoard;
    eliminateCells(board, selectedCells);

    const matchedIdioms = [...this.data.matchedIdioms, clue.idiomWord];
    const collectedIdioms = [...this.data.levelCollectedIdioms, clue.idiomWord];
    const idiomList = getIdiomList(this.data.levelStage);
    const idiomEntry = idiomList.find(e => e.word === clue.idiomWord);

    if (idiomEntry) addToCollection(idiomEntry, this.data.levelStage);

    this.setData({
      levelBoard: [...board], selectedCells: [], matchedIdioms,
      levelCollectedIdioms: collectedIdioms, clueRevealed: true,
    });

    setTimeout(() => {
      this.setData({
        idiomRevealVisible: true, revealIdiom: clue.idiomWord,
        revealPinyin: idiomEntry?.pinyin || '', revealExplanation: idiomEntry?.explanation || clue.clueText,
        revealOrigin: idiomEntry?.origin || '',
      });
    }, 800);
  },

  _onWrongSelection(message: string) {
    const config = this.data.levelConfig!;
    const newWrongAttempts = this.data.wrongAttempts + 1;
    this.setData({ wrongAttempts: newWrongAttempts, selectedCells: [] });
    wx.showToast({ title: message, icon: 'none', duration: 2000 });
    if (newWrongAttempts >= config.maxWrongAttempts) this._levelFailed('noLives');
  },

  onIdiomRevealContinue() {
    const config = this.data.levelConfig!;
    const nextIndex = this.data.currentClueIndex + 1;
    this.setData({ idiomRevealVisible: false });

    if (this.data.matchedIdioms.length >= config.clues.length) {
      this._levelPassed();
      return;
    }

    if (nextIndex < config.clues.length) {
      const nextClue = config.clues[nextIndex];
      this.setData({
        currentClueIndex: nextIndex, clueText: nextClue.clueText, clueType: nextClue.clueType,
        clueIdiomText: nextClue.idiomWord, clueInkCoverage: nextClue.inkCoverage,
        clueRevealed: false, hintUsedForCurrentIdiom: false, highlightedCell: null,
      });
    }
  },

  _levelPassed() {
    this._clearLevelTimer();
    const progress = loadLevelModeProgress();
    const stageProgress = progress.stageProgress[this.data.levelStage];
    const updated = updateUnlockProgress(stageProgress, this.data.levelId);
    progress.stageProgress[this.data.levelStage] = updated;

    const stageTemplates = getStageTemplates(this.data.levelStage);
    const lastLevel = stageTemplates.templates[stageTemplates.templates.length - 1];
    if (lastLevel && this.data.levelId === lastLevel.levelId) {
      if (this.data.levelStage === 'primary' && !progress.unlockedStages.includes('middle')) {
        progress.unlockedStages.push('middle');
      } else if (this.data.levelStage === 'middle' && !progress.unlockedStages.includes('high')) {
        progress.unlockedStages.push('high');
      }
    }

    saveLevelModeProgress(progress);
    clearLevelGameState(this.data.levelStage, this.data.levelId);
    this.setData({ levelGameStatus: 'passed', showLevelResult: true });
  },

  _levelFailed(reason: 'timeout' | 'noLives') {
    this._clearLevelTimer();
    clearLevelGameState(this.data.levelStage, this.data.levelId);
    this.setData({ levelGameStatus: 'failed', levelFailReason: reason, showLevelResult: true });
  },

  onHintTap() {
    if (this.data.hintsRemaining <= 0 || this.data.levelGameStatus !== 'playing' || this.data.idiomRevealVisible) return;
    const config = this.data.levelConfig!;
    const currentClue = config.clues[this.data.currentClueIndex];
    if (!currentClue) return;

    const state: LevelGameState = {
      stage: this.data.levelStage, levelId: this.data.levelId, board: this.data.levelBoard,
      elapsedTime: this.data.levelElapsedTime, remainingTime: this.data.remainingTime,
      wrongAttempts: this.data.wrongAttempts, hintsRemaining: this.data.hintsRemaining,
      currentClueIndex: this.data.currentClueIndex, matchedIdioms: this.data.matchedIdioms,
      selectedCells: this.data.selectedCells,
    };

    const hint = getHintAction(state, this.data.levelBoard, currentClue, this.data.hintUsedForCurrentIdiom);
    const newHints = this.data.hintsRemaining - 1;

    if (hint.type === 'reduceInk') {
      this.setData({ hintsRemaining: newHints, clueInkCoverage: hint.payload as number, hintUsedForCurrentIdiom: true });
    } else if (hint.type === 'highlightFirst') {
      const pos = hint.payload as Position;
      this.setData({ hintsRemaining: newHints, highlightedCell: pos, hintUsedForCurrentIdiom: true });
      if (this._highlightTimerId) clearTimeout(this._highlightTimerId);
      this._highlightTimerId = setTimeout(() => {
        this.setData({ highlightedCell: null });
        this._highlightTimerId = null;
      }, 2000) as unknown as number;
    }
  },

  onLevelRetry() {
    this.setData({ showLevelResult: false });
    this._initLevelMode(this.data.levelStage, this.data.levelId);
  },

  onLevelNextLevel() {
    const nextLevelId = this.data.levelId + 1;
    const template = getTemplate(this.data.levelStage, nextLevelId);
    if (template) {
      this.setData({ showLevelResult: false, levelId: nextLevelId });
      this._initLevelMode(this.data.levelStage, nextLevelId);
    } else {
      wx.showToast({ title: '恭喜通关本学段！', icon: 'none' });
      setTimeout(() => { this.onBack(); }, 1500);
    }
  },

  onBack() {
    wx.navigateBack({ fail: () => { wx.reLaunch({ url: '/pages/index/index' }); } });
  },

  onBackTap() {
    if (this.data.levelGameStatus === 'playing') {
      wx.showModal({
        title: '确认退出', content: '当前游戏进度将会保存，确定要退出吗？',
        confirmText: '退出', cancelText: '继续',
        success: (res: { confirm: boolean }) => {
          if (res.confirm) { this._saveLevelIfPlaying(); this.onBack(); }
        },
      });
    } else {
      this.onBack();
    }
  },

  _saveLevelIfPlaying() {
    if (this.data.levelGameStatus !== 'playing') return;
    const state: LevelGameState = {
      stage: this.data.levelStage, levelId: this.data.levelId, board: this.data.levelBoard,
      elapsedTime: this.data.levelElapsedTime, remainingTime: this.data.remainingTime,
      wrongAttempts: this.data.wrongAttempts, hintsRemaining: this.data.hintsRemaining,
      currentClueIndex: this.data.currentClueIndex, matchedIdioms: this.data.matchedIdioms,
      selectedCells: this.data.selectedCells,
    };
    saveLevelGameState(state);
  },

  onHide() { this._saveLevelIfPlaying(); this._clearLevelTimer(); },

  onUnload() {
    this._saveLevelIfPlaying();
    this._clearLevelTimer();
    if (this._highlightTimerId) { clearTimeout(this._highlightTimerId); this._highlightTimerId = null; }
  },
});
