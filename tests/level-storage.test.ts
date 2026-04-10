/**
 * 关卡模式存储 - 单元测试
 * 覆盖: LevelModeProgress / LevelGameState 序列化往返, 收集册, wx API 封装, 错误处理
 */

declare const wx: any;

// Mock wx global
const storage: Record<string, string> = {};
(globalThis as any).wx = {
  setStorageSync: (key: string, value: string) => { storage[key] = value; },
  getStorageSync: (key: string) => storage[key] ?? '',
  removeStorageSync: (key: string) => { delete storage[key]; },
};

import {
  serializeLevelModeProgress,
  deserializeLevelModeProgress,
  serializeLevelGameState,
  deserializeLevelGameState,
  saveLevelModeProgress,
  loadLevelModeProgress,
  saveLevelGameState,
  loadLevelGameState,
  clearLevelGameState,
  addToCollection,
  loadCollection,
} from '../miniprogram/utils/storage';
import { LevelModeProgress, LevelGameState, IdiomEntry } from '../miniprogram/utils/types';

const sampleProgress: LevelModeProgress = {
  unlockedStages: ['primary', 'middle'],
  stageProgress: {
    primary: { highestUnlocked: 5, passedLevels: [1, 2, 3, 4] },
    middle: { highestUnlocked: 2, passedLevels: [1] },
    high: { highestUnlocked: 1, passedLevels: [] },
  },
};

const sampleGameState: LevelGameState = {
  stage: 'primary',
  levelId: 3,
  board: [
    [
      { char: '画', idiomId: '画蛇添足', charIndex: 0, eliminated: false },
      { char: '蛇', idiomId: '画蛇添足', charIndex: 1, eliminated: false },
      { char: '天', eliminated: false },
      { char: '地', eliminated: false },
    ],
    [
      { char: '添', idiomId: '画蛇添足', charIndex: 2, eliminated: false },
      { char: '足', idiomId: '画蛇添足', charIndex: 3, eliminated: false },
      { char: '人', eliminated: false },
      { char: '山', eliminated: false },
    ],
  ],
  elapsedTime: 30,
  remainingTime: 90,
  wrongAttempts: 1,
  hintsRemaining: 2,
  currentClueIndex: 0,
  matchedIdioms: [],
  selectedCells: [{ row: 0, col: 0 }],
};

// ---- LevelModeProgress serialization ----

describe('serializeLevelModeProgress / deserializeLevelModeProgress', () => {
  it('round-trips a valid LevelModeProgress', () => {
    const json = serializeLevelModeProgress(sampleProgress);
    const result = deserializeLevelModeProgress(json);
    expect(result).toEqual(sampleProgress);
  });

  it('returns null for invalid JSON', () => {
    expect(deserializeLevelModeProgress('not json')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(deserializeLevelModeProgress('')).toBeNull();
  });

  it('returns null when unlockedStages is missing', () => {
    const bad = JSON.stringify({ stageProgress: {} });
    expect(deserializeLevelModeProgress(bad)).toBeNull();
  });

  it('returns null when stageProgress is missing', () => {
    const bad = JSON.stringify({ unlockedStages: ['primary'] });
    expect(deserializeLevelModeProgress(bad)).toBeNull();
  });

  it('returns null when a stage progress entry is invalid', () => {
    const bad = JSON.stringify({
      unlockedStages: ['primary'],
      stageProgress: {
        primary: { highestUnlocked: 1, passedLevels: [] },
        middle: { highestUnlocked: 'bad', passedLevels: [] },
        high: { highestUnlocked: 1, passedLevels: [] },
      },
    });
    expect(deserializeLevelModeProgress(bad)).toBeNull();
  });

  it('returns null when passedLevels is not an array', () => {
    const bad = JSON.stringify({
      unlockedStages: ['primary'],
      stageProgress: {
        primary: { highestUnlocked: 1, passedLevels: 'bad' },
        middle: { highestUnlocked: 1, passedLevels: [] },
        high: { highestUnlocked: 1, passedLevels: [] },
      },
    });
    expect(deserializeLevelModeProgress(bad)).toBeNull();
  });

  it('returns null for JSON array', () => {
    expect(deserializeLevelModeProgress('[1,2,3]')).toBeNull();
  });
});

// ---- LevelGameState serialization ----

describe('serializeLevelGameState / deserializeLevelGameState', () => {
  it('round-trips a valid LevelGameState', () => {
    const json = serializeLevelGameState(sampleGameState);
    const result = deserializeLevelGameState(json);
    expect(result).toEqual(sampleGameState);
  });

  it('returns null for invalid JSON', () => {
    expect(deserializeLevelGameState('not json')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(deserializeLevelGameState('')).toBeNull();
  });

  it('returns null when stage is invalid', () => {
    const bad = JSON.stringify({ ...sampleGameState, stage: 'invalid' });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when levelId is not a number', () => {
    const bad = JSON.stringify({ ...sampleGameState, levelId: 'abc' });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when board is missing', () => {
    const { board, ...rest } = sampleGameState;
    const bad = JSON.stringify(rest);
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when elapsedTime is not a number', () => {
    const bad = JSON.stringify({ ...sampleGameState, elapsedTime: 'bad' });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when remainingTime is not a number', () => {
    const bad = JSON.stringify({ ...sampleGameState, remainingTime: null });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when wrongAttempts is not a number', () => {
    const bad = JSON.stringify({ ...sampleGameState, wrongAttempts: true });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when hintsRemaining is missing', () => {
    const { hintsRemaining, ...rest } = sampleGameState;
    const bad = JSON.stringify(rest);
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when matchedIdioms is not an array', () => {
    const bad = JSON.stringify({ ...sampleGameState, matchedIdioms: 'bad' });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null when selectedCells is not an array', () => {
    const bad = JSON.stringify({ ...sampleGameState, selectedCells: {} });
    expect(deserializeLevelGameState(bad)).toBeNull();
  });

  it('returns null for JSON array', () => {
    expect(deserializeLevelGameState('[1,2,3]')).toBeNull();
  });
});


// ---- wx-based LevelModeProgress functions ----

describe('wx-based LevelModeProgress functions', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('loadLevelModeProgress returns default when nothing saved', () => {
    const result = loadLevelModeProgress();
    expect(result).toEqual({
      unlockedStages: ['primary'],
      stageProgress: {
        primary: { highestUnlocked: 1, passedLevels: [] },
        middle: { highestUnlocked: 1, passedLevels: [] },
        high: { highestUnlocked: 1, passedLevels: [] },
      },
    });
  });

  it('saveLevelModeProgress + loadLevelModeProgress round-trips', () => {
    saveLevelModeProgress(sampleProgress);
    expect(loadLevelModeProgress()).toEqual(sampleProgress);
  });

  it('loadLevelModeProgress returns default for corrupted data', () => {
    storage['LEVEL_MODE_PROGRESS'] = 'not-valid-json';
    const result = loadLevelModeProgress();
    expect(result.unlockedStages).toEqual(['primary']);
  });
});

// ---- wx-based LevelGameState functions ----

describe('wx-based LevelGameState functions', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('saveLevelGameState + loadLevelGameState round-trips', () => {
    saveLevelGameState(sampleGameState);
    expect(loadLevelGameState('primary', 3)).toEqual(sampleGameState);
  });

  it('loadLevelGameState returns null when nothing saved', () => {
    expect(loadLevelGameState('primary', 1)).toBeNull();
  });

  it('clearLevelGameState removes saved state', () => {
    saveLevelGameState(sampleGameState);
    clearLevelGameState('primary', 3);
    expect(loadLevelGameState('primary', 3)).toBeNull();
  });

  it('loadLevelGameState returns null for corrupted data', () => {
    storage['LEVEL_GAME_STATE_primary_3'] = 'not-valid-json';
    expect(loadLevelGameState('primary', 3)).toBeNull();
  });

  it('loadLevelGameState returns null for invalid structure', () => {
    storage['LEVEL_GAME_STATE_primary_3'] = JSON.stringify({ stage: 'primary' });
    expect(loadLevelGameState('primary', 3)).toBeNull();
  });

  it('different stage/level combos are independent', () => {
    saveLevelGameState(sampleGameState);
    const otherState: LevelGameState = {
      ...sampleGameState,
      stage: 'middle',
      levelId: 1,
      wrongAttempts: 0,
    };
    saveLevelGameState(otherState);
    expect(loadLevelGameState('primary', 3)).toEqual(sampleGameState);
    expect(loadLevelGameState('middle', 1)).toEqual(otherState);
  });
});

// ---- Collection functions ----

describe('addToCollection / loadCollection', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('loadCollection returns default when nothing saved', () => {
    const result = loadCollection();
    expect(result).toEqual({ idioms: {}, totalCount: 0 });
  });

  it('addToCollection adds a new idiom', () => {
    const idiom: IdiomEntry = {
      word: '画蛇添足',
      pinyin: 'huà shé tiān zú',
      explanation: '比喻做多余的事',
      origin: '《战国策》',
    };
    addToCollection(idiom, 'primary');
    const collection = loadCollection();
    expect(collection.totalCount).toBe(1);
    expect(collection.idioms['画蛇添足']).toBeDefined();
    expect(collection.idioms['画蛇添足'].collectedCount).toBe(1);
    expect(collection.idioms['画蛇添足'].pinyin).toBe('huà shé tiān zú');
    expect(collection.idioms['画蛇添足'].explanation).toBe('比喻做多余的事');
    expect(collection.idioms['画蛇添足'].origin).toBe('《战国策》');
    expect(collection.idioms['画蛇添足'].stage).toBe('primary');
    expect(typeof collection.idioms['画蛇添足'].firstCollectedAt).toBe('number');
  });

  it('addToCollection increments count for existing idiom', () => {
    const idiom: IdiomEntry = {
      word: '画蛇添足',
      pinyin: 'huà shé tiān zú',
      explanation: '比喻做多余的事',
    };
    addToCollection(idiom, 'primary');
    const firstTime = loadCollection().idioms['画蛇添足'].firstCollectedAt;

    addToCollection(idiom, 'primary');
    const collection = loadCollection();
    expect(collection.totalCount).toBe(1); // still 1, not 2
    expect(collection.idioms['画蛇添足'].collectedCount).toBe(2);
    expect(collection.idioms['画蛇添足'].firstCollectedAt).toBe(firstTime);
  });

  it('addToCollection handles idiom without origin', () => {
    const idiom: IdiomEntry = {
      word: '一心一意',
      pinyin: 'yī xīn yī yì',
      explanation: '形容做事专心',
    };
    addToCollection(idiom, 'middle');
    const entry = loadCollection().idioms['一心一意'];
    expect(entry.origin).toBeUndefined();
    expect(entry.stage).toBe('middle');
  });

  it('addToCollection handles multiple different idioms', () => {
    const idiom1: IdiomEntry = { word: '画蛇添足', pinyin: 'a', explanation: 'b' };
    const idiom2: IdiomEntry = { word: '一心一意', pinyin: 'c', explanation: 'd' };
    addToCollection(idiom1, 'primary');
    addToCollection(idiom2, 'middle');
    const collection = loadCollection();
    expect(collection.totalCount).toBe(2);
    expect(Object.keys(collection.idioms)).toHaveLength(2);
  });

  it('loadCollection returns default for corrupted data', () => {
    storage['IDIOM_COLLECTION'] = 'not-valid-json';
    const result = loadCollection();
    expect(result).toEqual({ idioms: {}, totalCount: 0 });
  });
});
