import { GameState, LevelProgress, EndlessGameState } from './types';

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
