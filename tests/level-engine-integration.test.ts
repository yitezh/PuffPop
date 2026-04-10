/**
 * 关卡引擎集成测试
 * 测试完整流程：generateLevel → validateSelection → eliminateCells → checkLevelStatus
 * Validates: Requirements 3.4, 3.5, 6.1, 6.4, 6.6, 12.2, 12.3
 */

// Mock wx for storage tests
const storage: Record<string, string> = {};
(globalThis as any).wx = {
  setStorageSync: (key: string, value: string) => { storage[key] = value; },
  getStorageSync: (key: string) => storage[key] ?? '',
  removeStorageSync: (key: string) => { delete storage[key]; },
};

import {
  generateLevel,
  validateSelection,
  eliminateCells,
  checkLevelStatus,
  updateUnlockProgress,
  LevelStatus,
} from '../miniprogram/utils/level-engine';
import {
  saveLevelGameState,
  loadLevelGameState,
} from '../miniprogram/utils/storage';
import {
  IdiomEntry,
  LevelBoard,
  LevelConfig,
  LevelGameState,
  LevelCell,
  Position,
  SchoolStage,
  StageProgress,
} from '../miniprogram/utils/types';
import { LevelTemplate } from '../miniprogram/utils/level-templates';

// ============================================================
// Test helpers
// ============================================================

function makeIdiom(word: string, pinyin = '', explanation = '释义', origin?: string): IdiomEntry {
  return { word, pinyin, explanation, origin };
}

function makeTemplate(overrides: Partial<LevelTemplate> = {}): LevelTemplate {
  return {
    levelId: 1,
    gridSize: 4,
    idiomCount: 1,
    timeLimit: 0,
    maxWrongAttempts: 5,
    hintCount: 2,
    fillerStrategy: { primary: 'random' },
    inkCoverage: 0.3,
    ...overrides,
  };
}

/** Small idiom list for deterministic-ish tests */
const TEST_IDIOMS: IdiomEntry[] = [
  makeIdiom('一心一意', 'yī xīn yī yì', '形容做事专心'),
  makeIdiom('画蛇添足', 'huà shé tiān zú', '比喻做多余的事', '出自《战国策》'),
  makeIdiom('守株待兔', 'shǒu zhū dài tù', '比喻不劳而获'),
  makeIdiom('亡羊补牢', 'wáng yáng bǔ láo', '比喻出了问题后及时补救'),
  makeIdiom('掩耳盗铃', 'yǎn ěr dào líng', '比喻自欺欺人'),
  makeIdiom('对牛弹琴', 'duì niú tán qín', '比喻对不懂道理的人讲道理'),
  makeIdiom('刻舟求剑', 'kè zhōu qiú jiàn', '比喻拘泥不变'),
  makeIdiom('叶公好龙', 'yè gōng hào lóng', '比喻表面爱好实际害怕'),
];

const TEST_DICT = new Set(TEST_IDIOMS.map(e => e.word));

/**
 * Find the board positions of all cells belonging to a given idiomId,
 * sorted by charIndex (0,1,2,3) — i.e. the correct selection order.
 */
function findIdiomCells(board: LevelBoard, idiomWord: string): Position[] {
  const cells: Array<{ pos: Position; charIndex: number }> = [];
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];
      if (cell.idiomId === idiomWord && cell.charIndex !== undefined) {
        cells.push({ pos: { row, col }, charIndex: cell.charIndex });
      }
    }
  }
  cells.sort((a, b) => a.charIndex - b.charIndex);
  return cells.map(c => c.pos);
}

// ============================================================
// 1. Full pass flow
// ============================================================

describe('Integration: full pass flow', () => {
  it('should pass a single-idiom level by finding and selecting the correct cells', () => {
    const template = makeTemplate({ gridSize: 4, idiomCount: 1, maxWrongAttempts: 5 });
    const { config, board } = generateLevel(template, 'primary', 'definition', TEST_IDIOMS, TEST_DICT);

    // Build initial game state
    const state: LevelGameState = {
      stage: 'primary',
      levelId: config.levelId,
      board,
      elapsedTime: 0,
      remainingTime: 0,
      wrongAttempts: 0,
      hintsRemaining: config.hintCount,
      currentClueIndex: 0,
      matchedIdioms: [],
      selectedCells: [],
    };

    // Should be playing initially
    expect(checkLevelStatus(state, config)).toBe('playing');

    // Find the target idiom's cells on the board
    const targetIdiom = config.clues[0].idiomWord;
    const correctPositions = findIdiomCells(board, targetIdiom);
    expect(correctPositions).toHaveLength(4);

    // Validate selection — should be valid
    const result = validateSelection(board, correctPositions, targetIdiom, TEST_DICT);
    expect(result).toEqual({ valid: true, idiomWord: targetIdiom });

    // Eliminate the cells
    eliminateCells(board, correctPositions);
    for (const pos of correctPositions) {
      expect(board[pos.row][pos.col].eliminated).toBe(true);
    }

    // Update state
    state.matchedIdioms.push(targetIdiom);
    state.currentClueIndex = 1;

    // Check level status — should be passed
    expect(checkLevelStatus(state, config)).toBe('passed');
  });

  it('should pass a multi-idiom level by eliminating all target idioms in order', () => {
    const template = makeTemplate({ gridSize: 5, idiomCount: 2, maxWrongAttempts: 5 });
    const { config, board } = generateLevel(template, 'primary', 'definition', TEST_IDIOMS, TEST_DICT);

    const state: LevelGameState = {
      stage: 'primary',
      levelId: config.levelId,
      board,
      elapsedTime: 0,
      remainingTime: 0,
      wrongAttempts: 0,
      hintsRemaining: config.hintCount,
      currentClueIndex: 0,
      matchedIdioms: [],
      selectedCells: [],
    };

    expect(config.clues).toHaveLength(2);

    // Eliminate each idiom in clue order
    for (let i = 0; i < config.clues.length; i++) {
      const targetIdiom = config.clues[i].idiomWord;
      const positions = findIdiomCells(board, targetIdiom);
      expect(positions).toHaveLength(4);

      const result = validateSelection(board, positions, targetIdiom, TEST_DICT);
      expect(result).toEqual({ valid: true, idiomWord: targetIdiom });

      eliminateCells(board, positions);
      state.matchedIdioms.push(targetIdiom);
      state.currentClueIndex = i + 1;
    }

    expect(checkLevelStatus(state, config)).toBe('passed');
  });

  it('should update highestUnlocked after passing a level', () => {
    const progress: StageProgress = { highestUnlocked: 1, passedLevels: [] };
    const updated = updateUnlockProgress(progress, 1);
    expect(updated.highestUnlocked).toBe(2);
    expect(updated.passedLevels).toContain(1);

    // Pass level 2
    const updated2 = updateUnlockProgress(updated, 2);
    expect(updated2.highestUnlocked).toBe(3);
    expect(updated2.passedLevels).toContain(2);
  });
});

// ============================================================
// 2. Full fail flow — noLives
// ============================================================

describe('Integration: full fail flow (noLives)', () => {
  it('should fail when wrongAttempts reaches maxWrongAttempts', () => {
    const maxWrong = 3;
    const template = makeTemplate({ gridSize: 4, idiomCount: 1, maxWrongAttempts: maxWrong });
    const { config, board } = generateLevel(template, 'primary', 'definition', TEST_IDIOMS, TEST_DICT);

    const state: LevelGameState = {
      stage: 'primary',
      levelId: config.levelId,
      board,
      elapsedTime: 0,
      remainingTime: 0,
      wrongAttempts: 0,
      hintsRemaining: config.hintCount,
      currentClueIndex: 0,
      matchedIdioms: [],
      selectedCells: [],
    };

    const targetIdiom = config.clues[0].idiomWord;

    // Make wrong selections until we hit the limit
    // Pick 4 filler cells (non-idiom cells)
    const fillerPositions: Position[] = [];
    for (let row = 0; row < board.length && fillerPositions.length < 4; row++) {
      for (let col = 0; col < board[row].length && fillerPositions.length < 4; col++) {
        if (!board[row][col].idiomId) {
          fillerPositions.push({ row, col });
        }
      }
    }
    expect(fillerPositions.length).toBe(4);

    for (let attempt = 0; attempt < maxWrong; attempt++) {
      const result = validateSelection(board, fillerPositions, targetIdiom, TEST_DICT);
      expect(result.valid).toBe(false);
      state.wrongAttempts++;
      state.selectedCells = [];
    }

    expect(state.wrongAttempts).toBe(maxWrong);
    expect(checkLevelStatus(state, config)).toEqual({ failed: 'noLives' });
  });
});

// ============================================================
// 3. Full fail flow — timeout
// ============================================================

describe('Integration: full fail flow (timeout)', () => {
  it('should fail when remainingTime reaches 0 on a timed level', () => {
    const template = makeTemplate({ gridSize: 4, idiomCount: 1, timeLimit: 60, maxWrongAttempts: 5 });
    const { config, board } = generateLevel(template, 'middle', 'definition', TEST_IDIOMS, TEST_DICT);

    const state: LevelGameState = {
      stage: 'middle',
      levelId: config.levelId,
      board,
      elapsedTime: 60,
      remainingTime: 0,
      wrongAttempts: 0,
      hintsRemaining: config.hintCount,
      currentClueIndex: 0,
      matchedIdioms: [],
      selectedCells: [],
    };

    expect(checkLevelStatus(state, config)).toEqual({ failed: 'timeout' });
  });

  it('should not timeout when timeLimit is 0 even if remainingTime is 0', () => {
    const template = makeTemplate({ gridSize: 4, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5 });
    const { config, board } = generateLevel(template, 'primary', 'definition', TEST_IDIOMS, TEST_DICT);

    const state: LevelGameState = {
      stage: 'primary',
      levelId: config.levelId,
      board,
      elapsedTime: 0,
      remainingTime: 0,
      wrongAttempts: 0,
      hintsRemaining: config.hintCount,
      currentClueIndex: 0,
      matchedIdioms: [],
      selectedCells: [],
    };

    expect(checkLevelStatus(state, config)).toBe('playing');
  });
});

// ============================================================
// 4. Storage round-trip integration
// ============================================================

describe('Integration: storage round-trip', () => {
  beforeEach(() => {
    for (const key of Object.keys(storage)) delete storage[key];
  });

  it('should save and restore a LevelGameState with partial progress', () => {
    const template = makeTemplate({ gridSize: 4, idiomCount: 2, maxWrongAttempts: 5 });
    const { config, board } = generateLevel(
      makeTemplate({ gridSize: 5, idiomCount: 2, maxWrongAttempts: 5 }),
      'primary', 'definition', TEST_IDIOMS, TEST_DICT
    );

    // Simulate partial progress: eliminate the first idiom
    const firstIdiom = config.clues[0].idiomWord;
    const firstPositions = findIdiomCells(board, firstIdiom);
    eliminateCells(board, firstPositions);

    const state: LevelGameState = {
      stage: 'primary',
      levelId: config.levelId,
      board,
      elapsedTime: 45,
      remainingTime: 75,
      wrongAttempts: 2,
      hintsRemaining: 1,
      currentClueIndex: 1,
      matchedIdioms: [firstIdiom],
      selectedCells: [{ row: 0, col: 0 }],
    };

    // Save
    saveLevelGameState(state);

    // Load
    const loaded = loadLevelGameState('primary', config.levelId);
    expect(loaded).not.toBeNull();
    expect(loaded!.stage).toBe(state.stage);
    expect(loaded!.levelId).toBe(state.levelId);
    expect(loaded!.elapsedTime).toBe(state.elapsedTime);
    expect(loaded!.remainingTime).toBe(state.remainingTime);
    expect(loaded!.wrongAttempts).toBe(state.wrongAttempts);
    expect(loaded!.hintsRemaining).toBe(state.hintsRemaining);
    expect(loaded!.currentClueIndex).toBe(state.currentClueIndex);
    expect(loaded!.matchedIdioms).toEqual(state.matchedIdioms);
    expect(loaded!.selectedCells).toEqual(state.selectedCells);

    // Verify board state is preserved (eliminated cells stay eliminated)
    for (const pos of firstPositions) {
      expect(loaded!.board[pos.row][pos.col].eliminated).toBe(true);
    }

    // Verify we can continue playing from the loaded state
    const secondIdiom = config.clues[1].idiomWord;
    const secondPositions = findIdiomCells(loaded!.board, secondIdiom);
    expect(secondPositions).toHaveLength(4);

    const result = validateSelection(loaded!.board, secondPositions, secondIdiom, TEST_DICT);
    expect(result).toEqual({ valid: true, idiomWord: secondIdiom });

    eliminateCells(loaded!.board, secondPositions);
    loaded!.matchedIdioms.push(secondIdiom);

    expect(checkLevelStatus(loaded!, config)).toBe('passed');
  });

  it('should return null when loading a non-existent game state', () => {
    expect(loadLevelGameState('primary', 999)).toBeNull();
  });
});
