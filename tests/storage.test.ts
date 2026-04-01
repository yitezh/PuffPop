/**
 * 本地缓存管理 - 单元测试
 * 覆盖: GameState 序列化往返, LevelProgress 序列化往返, 错误处理
 */

// Declare wx global for TypeScript compilation in test environment
declare const wx: any;

// Mock wx global for WeChat Mini Program APIs
const storage: Record<string, string> = {};
(globalThis as any).wx = {
  setStorageSync: (key: string, value: string) => { storage[key] = value; },
  getStorageSync: (key: string) => storage[key] ?? '',
  removeStorageSync: (key: string) => { delete storage[key]; },
};

import {
  serializeGameState,
  deserializeGameState,
  serializeLevelProgress,
  deserializeLevelProgress,
  serializeEndlessState,
  deserializeEndlessState,
  saveGameState,
  loadGameState,
  clearGameState,
  saveLevelProgress,
  loadLevelProgress,
  updateLevelResult,
  saveHighScore,
  loadHighScore,
  saveEndlessState,
  loadEndlessState,
  clearEndlessState,
} from '../miniprogram/utils/storage';
import { GameState, LevelProgress, EndlessGameState } from '../miniprogram/utils/types';

const sampleGameState: GameState = {
  board: [
    [0, 1, 2],
    [3, 0, 1],
    [2, 3, 0],
  ],
  score: 150,
  remainingMoves: 10,
  levelId: 3,
  comboLevel: 1,
};

const sampleProgress: LevelProgress = {
  highestUnlocked: 5,
  results: {
    1: { bestScore: 500, stars: 3 },
    2: { bestScore: 300, stars: 2 },
  },
};

describe('serializeGameState / deserializeGameState', () => {
  it('round-trips a valid GameState', () => {
    const json = serializeGameState(sampleGameState);
    const result = deserializeGameState(json);
    expect(result).toEqual(sampleGameState);
  });

  it('returns null for invalid JSON', () => {
    expect(deserializeGameState('not json')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(deserializeGameState('')).toBeNull();
  });

  it('returns null when board is missing', () => {
    const bad = JSON.stringify({ score: 10, remainingMoves: 5, levelId: 1, comboLevel: 0 });
    expect(deserializeGameState(bad)).toBeNull();
  });

  it('returns null when score is not a number', () => {
    const bad = JSON.stringify({ board: [[1]], score: 'hi', remainingMoves: 5, levelId: 1, comboLevel: 0 });
    expect(deserializeGameState(bad)).toBeNull();
  });

  it('returns null for JSON array', () => {
    expect(deserializeGameState('[1,2,3]')).toBeNull();
  });
});

describe('serializeLevelProgress / deserializeLevelProgress', () => {
  it('round-trips a valid LevelProgress', () => {
    const json = serializeLevelProgress(sampleProgress);
    const result = deserializeLevelProgress(json);
    expect(result).toEqual(sampleProgress);
  });

  it('returns null for invalid JSON', () => {
    expect(deserializeLevelProgress('{bad')).toBeNull();
  });

  it('returns null when highestUnlocked is missing', () => {
    const bad = JSON.stringify({ results: {} });
    expect(deserializeLevelProgress(bad)).toBeNull();
  });

  it('returns null when results is null', () => {
    const bad = JSON.stringify({ highestUnlocked: 1, results: null });
    expect(deserializeLevelProgress(bad)).toBeNull();
  });

  it('round-trips empty progress', () => {
    const empty: LevelProgress = { highestUnlocked: 1, results: {} };
    const json = serializeLevelProgress(empty);
    expect(deserializeLevelProgress(json)).toEqual(empty);
  });
});

describe('wx-based game state functions', () => {
  beforeEach(() => {
    // clear mock storage
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('saveGameState + loadGameState round-trips', () => {
    saveGameState(sampleGameState);
    expect(loadGameState()).toEqual(sampleGameState);
  });

  it('loadGameState returns null when nothing saved', () => {
    expect(loadGameState()).toBeNull();
  });

  it('clearGameState removes saved state', () => {
    saveGameState(sampleGameState);
    clearGameState();
    expect(loadGameState()).toBeNull();
  });
});

describe('wx-based level progress functions', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('loadLevelProgress returns default when nothing saved', () => {
    expect(loadLevelProgress()).toEqual({ highestUnlocked: 1, results: {} });
  });

  it('saveLevelProgress + loadLevelProgress round-trips', () => {
    saveLevelProgress(sampleProgress);
    expect(loadLevelProgress()).toEqual(sampleProgress);
  });

  it('updateLevelResult adds a new result and unlocks next level', () => {
    updateLevelResult(1, 500, 3);
    const progress = loadLevelProgress();
    expect(progress.results[1]).toEqual({ bestScore: 500, stars: 3 });
    expect(progress.highestUnlocked).toBe(2);
  });

  it('updateLevelResult keeps higher score', () => {
    updateLevelResult(1, 500, 2);
    updateLevelResult(1, 300, 1);
    const progress = loadLevelProgress();
    expect(progress.results[1].bestScore).toBe(500);
  });

  it('updateLevelResult upgrades stars if higher', () => {
    updateLevelResult(1, 500, 1);
    updateLevelResult(1, 400, 3);
    const progress = loadLevelProgress();
    expect(progress.results[1].stars).toBe(3);
    expect(progress.results[1].bestScore).toBe(500);
  });
});


// ---- EndlessGameState serialization tests ----

const sampleEndlessState: EndlessGameState = {
  board: [
    [0, 1, { type: 'lock', slideCount: 1 }],
    [{ type: 'ice', innerElement: 2 }, 3, 0],
    [1, { type: 'bomb', countdown: 4 }, 2],
  ],
  score: 320,
  elapsedTime: 95,
};

describe('serializeEndlessState / deserializeEndlessState', () => {
  it('round-trips a valid EndlessGameState with special blocks', () => {
    const json = serializeEndlessState(sampleEndlessState);
    const result = deserializeEndlessState(json);
    expect(result).toEqual(sampleEndlessState);
  });

  it('round-trips a state with only normal elements', () => {
    const state: EndlessGameState = {
      board: [[0, 1], [2, 3]],
      score: 0,
      elapsedTime: 0,
    };
    const json = serializeEndlessState(state);
    expect(deserializeEndlessState(json)).toEqual(state);
  });

  it('returns null for invalid JSON', () => {
    expect(deserializeEndlessState('not json')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(deserializeEndlessState('')).toBeNull();
  });

  it('returns null when board is missing', () => {
    const bad = JSON.stringify({ score: 10, elapsedTime: 5 });
    expect(deserializeEndlessState(bad)).toBeNull();
  });

  it('returns null when score is not a number', () => {
    const bad = JSON.stringify({ board: [[1]], score: 'hi', elapsedTime: 5 });
    expect(deserializeEndlessState(bad)).toBeNull();
  });

  it('returns null when elapsedTime is not a number', () => {
    const bad = JSON.stringify({ board: [[1]], score: 10, elapsedTime: '5' });
    expect(deserializeEndlessState(bad)).toBeNull();
  });

  it('returns null when board is not a 2D array', () => {
    const bad = JSON.stringify({ board: [1, 2, 3], score: 10, elapsedTime: 5 });
    expect(deserializeEndlessState(bad)).toBeNull();
  });

  it('returns null for JSON array', () => {
    expect(deserializeEndlessState('[1,2,3]')).toBeNull();
  });

  it('returns null when board is not an array', () => {
    const bad = JSON.stringify({ board: 'not-array', score: 10, elapsedTime: 5 });
    expect(deserializeEndlessState(bad)).toBeNull();
  });
});


// ---- High Score tests ----

describe('saveHighScore / loadHighScore', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('loadHighScore returns 0 when nothing saved', () => {
    expect(loadHighScore()).toBe(0);
  });

  it('saveHighScore + loadHighScore round-trips a score', () => {
    saveHighScore(1234);
    expect(loadHighScore()).toBe(1234);
  });

  it('saveHighScore overwrites previous score', () => {
    saveHighScore(100);
    saveHighScore(999);
    expect(loadHighScore()).toBe(999);
  });

  it('loadHighScore returns 0 for invalid JSON in storage', () => {
    storage['HIGH_SCORE'] = 'not-json';
    expect(loadHighScore()).toBe(0);
  });

  it('loadHighScore returns 0 when stored value is not a number', () => {
    storage['HIGH_SCORE'] = JSON.stringify('hello');
    expect(loadHighScore()).toBe(0);
  });

  it('loadHighScore returns 0 for NaN', () => {
    storage['HIGH_SCORE'] = JSON.stringify(NaN);
    expect(loadHighScore()).toBe(0);
  });

  it('loadHighScore returns 0 for Infinity', () => {
    // JSON.stringify(Infinity) produces "null"
    storage['HIGH_SCORE'] = 'Infinity';
    expect(loadHighScore()).toBe(0);
  });

  it('saveHighScore handles zero correctly', () => {
    saveHighScore(0);
    expect(loadHighScore()).toBe(0);
  });
});


// ---- Endless state wx-based functions tests ----

describe('wx-based endless state functions', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('saveEndlessState + loadEndlessState round-trips', () => {
    saveEndlessState(sampleEndlessState);
    expect(loadEndlessState()).toEqual(sampleEndlessState);
  });

  it('loadEndlessState returns null when nothing saved', () => {
    expect(loadEndlessState()).toBeNull();
  });

  it('clearEndlessState removes saved state', () => {
    saveEndlessState(sampleEndlessState);
    clearEndlessState();
    expect(loadEndlessState()).toBeNull();
  });

  it('loadEndlessState returns null for corrupted data', () => {
    storage['ENDLESS_STATE'] = 'not-valid-json';
    expect(loadEndlessState()).toBeNull();
  });

  it('loadEndlessState returns null for invalid structure', () => {
    storage['ENDLESS_STATE'] = JSON.stringify({ score: 10 });
    expect(loadEndlessState()).toBeNull();
  });

  it('saveEndlessState overwrites previous state', () => {
    const state1: EndlessGameState = { board: [[0, 1], [2, 3]], score: 100, elapsedTime: 30 };
    const state2: EndlessGameState = { board: [[4, 5], [0, 1]], score: 500, elapsedTime: 120 };
    saveEndlessState(state1);
    saveEndlessState(state2);
    expect(loadEndlessState()).toEqual(state2);
  });
});
