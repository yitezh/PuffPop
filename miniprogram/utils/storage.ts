import {
  GameState,
  LevelProgress,
  EndlessGameState,
  LevelModeProgress,
  LevelGameState,
  IdiomCollection,
  IdiomEntry,
  SchoolStage,
  CollectedIdiom,
} from './types';

const GAME_STATE_KEY = 'GAME_STATE';
const LEVEL_PROGRESS_KEY = 'LEVEL_PROGRESS';
const HIGH_SCORE_KEY = 'HIGH_SCORE';
const ENDLESS_STATE_KEY = 'ENDLESS_STATE';

const DEFAULT_LEVEL_PROGRESS: LevelProgress = {
  highestUnlocked: 1,
  results: {},
};

// ---- 序列化/反序列化 (pure functions) ----

export function serializeGameState(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeGameState(json: string): GameState | null {
  try {
    const parsed = JSON.parse(json);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.board) ||
      typeof parsed.score !== 'number' ||
      typeof parsed.remainingMoves !== 'number' ||
      typeof parsed.levelId !== 'number' ||
      typeof parsed.comboLevel !== 'number'
    ) {
      return null;
    }
    return parsed as GameState;
  } catch {
    return null;
  }
}

export function serializeLevelProgress(progress: LevelProgress): string {
  return JSON.stringify(progress);
}

export function deserializeLevelProgress(json: string): LevelProgress | null {
  try {
    const parsed = JSON.parse(json);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.highestUnlocked !== 'number' ||
      typeof parsed.results !== 'object' ||
      parsed.results === null
    ) {
      return null;
    }
    return parsed as LevelProgress;
  } catch {
    return null;
  }
}

export function serializeEndlessState(state: EndlessGameState): string {
  return JSON.stringify(state);
}

export function deserializeEndlessState(json: string): EndlessGameState | null {
  try {
    const parsed = JSON.parse(json);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.board) ||
      typeof parsed.score !== 'number' ||
      typeof parsed.elapsedTime !== 'number'
    ) {
      return null;
    }
    // Validate board is a 2D array
    for (const row of parsed.board) {
      if (!Array.isArray(row)) {
        return null;
      }
    }
    return parsed as EndlessGameState;
  } catch {
    return null;
  }
}

// ---- 游戏状态存取 (wx API) ----

export function saveGameState(state: GameState): void {
  wx.setStorageSync(GAME_STATE_KEY, serializeGameState(state));
}

export function loadGameState(): GameState | null {
  try {
    const json = wx.getStorageSync(GAME_STATE_KEY);
    if (!json) return null;
    return deserializeGameState(json);
  } catch {
    return null;
  }
}

export function clearGameState(): void {
  try {
    wx.removeStorageSync(GAME_STATE_KEY);
  } catch {
    // ignore
  }
}

// ---- 关卡进度存取 (wx API) ----

export function saveLevelProgress(progress: LevelProgress): void {
  wx.setStorageSync(LEVEL_PROGRESS_KEY, serializeLevelProgress(progress));
}

export function loadLevelProgress(): LevelProgress {
  try {
    const json = wx.getStorageSync(LEVEL_PROGRESS_KEY);
    if (!json) return { ...DEFAULT_LEVEL_PROGRESS, results: {} };
    const progress = deserializeLevelProgress(json);
    return progress ?? { ...DEFAULT_LEVEL_PROGRESS, results: {} };
  } catch {
    return { ...DEFAULT_LEVEL_PROGRESS, results: {} };
  }
}

export function updateLevelResult(levelId: number, score: number, stars: number): void {
  const progress = loadLevelProgress();
  const existing = progress.results[levelId];

  if (!existing || score > existing.bestScore) {
    progress.results[levelId] = { bestScore: score, stars };
  } else if (stars > existing.stars) {
    progress.results[levelId] = { bestScore: existing.bestScore, stars };
  }

  if (levelId >= progress.highestUnlocked) {
    progress.highestUnlocked = levelId + 1;
  }

  saveLevelProgress(progress);
}

// ---- 最高分存取 (wx API) ----

export function saveHighScore(score: number): void {
  wx.setStorageSync(HIGH_SCORE_KEY, JSON.stringify(score));
}

export function loadHighScore(): number {
  try {
    const json = wx.getStorageSync(HIGH_SCORE_KEY);
    if (!json) return 0;
    const parsed = JSON.parse(json);
    if (typeof parsed !== 'number' || !isFinite(parsed)) return 0;
    return parsed;
  } catch {
    return 0;
  }
}

// ---- 无尽模式游戏状态存取 (wx API) ----

export function saveEndlessState(state: EndlessGameState): void {
  wx.setStorageSync(ENDLESS_STATE_KEY, serializeEndlessState(state));
}

export function loadEndlessState(): EndlessGameState | null {
  try {
    const json = wx.getStorageSync(ENDLESS_STATE_KEY);
    if (!json) return null;
    return deserializeEndlessState(json);
  } catch {
    return null;
  }
}

export function clearEndlessState(): void {
  try {
    wx.removeStorageSync(ENDLESS_STATE_KEY);
  } catch {
    // ignore
  }
}

// ============================================================
// 关卡模式存储（Level Mode Storage）
// ============================================================

const LEVEL_MODE_PROGRESS_KEY = 'LEVEL_MODE_PROGRESS';
const LEVEL_GAME_STATE_PREFIX = 'LEVEL_GAME_STATE_';
const IDIOM_COLLECTION_KEY = 'IDIOM_COLLECTION';

const VALID_STAGES: SchoolStage[] = ['primary', 'middle', 'high'];

const DEFAULT_LEVEL_MODE_PROGRESS: LevelModeProgress = {
  unlockedStages: ['primary', 'middle', 'high'],
  stageProgress: {
    primary: { highestUnlocked: 1, passedLevels: [] },
    middle: { highestUnlocked: 1, passedLevels: [] },
    high: { highestUnlocked: 1, passedLevels: [] },
  },
};

const DEFAULT_IDIOM_COLLECTION: IdiomCollection = {
  idioms: {},
  totalCount: 0,
};

// ---- LevelModeProgress 序列化/反序列化 (pure functions) ----

export function serializeLevelModeProgress(p: LevelModeProgress): string {
  return JSON.stringify(p);
}

export function deserializeLevelModeProgress(json: string): LevelModeProgress | null {
  try {
    const parsed = JSON.parse(json);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.unlockedStages) ||
      !parsed.stageProgress ||
      typeof parsed.stageProgress !== 'object'
    ) {
      return null;
    }
    // Validate each stage progress entry
    for (const stage of VALID_STAGES) {
      const sp = parsed.stageProgress[stage];
      if (
        !sp ||
        typeof sp !== 'object' ||
        typeof sp.highestUnlocked !== 'number' ||
        !Array.isArray(sp.passedLevels)
      ) {
        return null;
      }
    }
    return parsed as LevelModeProgress;
  } catch {
    return null;
  }
}

// ---- LevelGameState 序列化/反序列化 (pure functions) ----

export function serializeLevelGameState(s: LevelGameState): string {
  return JSON.stringify(s);
}

export function deserializeLevelGameState(json: string): LevelGameState | null {
  try {
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;

    // Validate required fields and types
    if (!VALID_STAGES.includes(parsed.stage)) return null;
    if (typeof parsed.levelId !== 'number') return null;
    if (!Array.isArray(parsed.board)) return null;
    if (typeof parsed.elapsedTime !== 'number') return null;
    if (typeof parsed.remainingTime !== 'number') return null;
    if (typeof parsed.wrongAttempts !== 'number') return null;
    if (typeof parsed.hintsRemaining !== 'number') return null;
    if (typeof parsed.currentClueIndex !== 'number') return null;
    if (!Array.isArray(parsed.matchedIdioms)) return null;
    if (!Array.isArray(parsed.selectedCells)) return null;

    return parsed as LevelGameState;
  } catch {
    return null;
  }
}

// ---- LevelModeProgress wx API 封装 ----

export function saveLevelModeProgress(progress: LevelModeProgress): void {
  wx.setStorageSync(LEVEL_MODE_PROGRESS_KEY, serializeLevelModeProgress(progress));
}

export function loadLevelModeProgress(): LevelModeProgress {
  try {
    const json = wx.getStorageSync(LEVEL_MODE_PROGRESS_KEY);
    if (!json) return JSON.parse(JSON.stringify(DEFAULT_LEVEL_MODE_PROGRESS));
    return deserializeLevelModeProgress(json) ?? JSON.parse(JSON.stringify(DEFAULT_LEVEL_MODE_PROGRESS));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_LEVEL_MODE_PROGRESS));
  }
}

// ---- LevelGameState wx API 封装 ----

export function saveLevelGameState(state: LevelGameState): void {
  const key = `${LEVEL_GAME_STATE_PREFIX}${state.stage}_${state.levelId}`;
  wx.setStorageSync(key, serializeLevelGameState(state));
}

export function loadLevelGameState(stage: SchoolStage, levelId: number): LevelGameState | null {
  try {
    const key = `${LEVEL_GAME_STATE_PREFIX}${stage}_${levelId}`;
    const json = wx.getStorageSync(key);
    if (!json) return null;
    return deserializeLevelGameState(json);
  } catch {
    return null;
  }
}

export function clearLevelGameState(stage: SchoolStage, levelId: number): void {
  try {
    const key = `${LEVEL_GAME_STATE_PREFIX}${stage}_${levelId}`;
    wx.removeStorageSync(key);
  } catch {
    // ignore
  }
}

// ---- 成语收集册 wx API 封装 ----

function serializeCollection(c: IdiomCollection): string {
  return JSON.stringify(c);
}

function deserializeCollection(json: string): IdiomCollection | null {
  try {
    const parsed = JSON.parse(json);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.idioms !== 'object' ||
      parsed.idioms === null ||
      typeof parsed.totalCount !== 'number'
    ) {
      return null;
    }
    return parsed as IdiomCollection;
  } catch {
    return null;
  }
}

export function loadCollection(): IdiomCollection {
  try {
    const json = wx.getStorageSync(IDIOM_COLLECTION_KEY);
    if (!json) return JSON.parse(JSON.stringify(DEFAULT_IDIOM_COLLECTION));
    return deserializeCollection(json) ?? JSON.parse(JSON.stringify(DEFAULT_IDIOM_COLLECTION));
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_IDIOM_COLLECTION));
  }
}

export function addToCollection(idiom: IdiomEntry, stage: SchoolStage): void {
  const collection = loadCollection();
  const existing = collection.idioms[idiom.word];

  if (existing) {
    existing.collectedCount += 1;
  } else {
    const entry: CollectedIdiom = {
      word: idiom.word,
      pinyin: idiom.pinyin,
      explanation: idiom.explanation,
      stage,
      firstCollectedAt: Date.now(),
      collectedCount: 1,
    };
    if (idiom.origin) {
      entry.origin = idiom.origin;
    }
    collection.idioms[idiom.word] = entry;
    collection.totalCount += 1;
  }

  wx.setStorageSync(IDIOM_COLLECTION_KEY, serializeCollection(collection));
}

// ============================================================
// 每日提示次数限制
// ============================================================

const DAILY_HINT_KEY = 'DAILY_HINT';
const MAX_DAILY_HINTS = 3;

interface DailyHintData {
  date: string;   // YYYY-MM-DD
  used: number;
}

function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadDailyHint(): DailyHintData {
  try {
    const json = wx.getStorageSync(DAILY_HINT_KEY);
    if (!json) return { date: getTodayStr(), used: 0 };
    const parsed = JSON.parse(json);
    if (parsed && parsed.date === getTodayStr()) return parsed;
    return { date: getTodayStr(), used: 0 };
  } catch {
    return { date: getTodayStr(), used: 0 };
  }
}

function saveDailyHint(data: DailyHintData): void {
  wx.setStorageSync(DAILY_HINT_KEY, JSON.stringify(data));
}

/** 获取今日剩余提示次数 */
export function getDailyHintsRemaining(): number {
  const data = loadDailyHint();
  return Math.max(0, MAX_DAILY_HINTS - data.used);
}

/** 消耗一次每日提示，返回是否成功 */
export function useDailyHint(): boolean {
  const data = loadDailyHint();
  if (data.used >= MAX_DAILY_HINTS) return false;
  data.used++;
  saveDailyHint(data);
  return true;
}
