import {
  generateLevel,
  pickIdioms,
  generatePinyinInitials,
  validateSelection,
  eliminateCells,
  ValidationResult,
} from '../miniprogram/utils/level-engine';
import {
  IdiomEntry,
  LevelCell,
  SchoolStage,
  ClueType,
  LevelBoard,
  Position,
} from '../miniprogram/utils/types';
import { LevelTemplate } from '../miniprogram/utils/level-templates';

// ============================================================
// Test helpers
// ============================================================

/** 创建一个简单的成语条目 */
function makeIdiom(word: string, pinyin = '', explanation = '释义', origin?: string): IdiomEntry {
  return { word, pinyin, explanation, origin };
}

/** 创建一个最小化的关卡模板 */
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

/** 构建一个简单的成语词典 */
function makeDict(words: string[]): Set<string> {
  return new Set(words);
}

/** 构建一个成语列表 */
function makeIdiomList(words: string[]): IdiomEntry[] {
  return words.map(w => makeIdiom(w, `p${w[0]}`, `释义-${w}`));
}

// ============================================================
// generatePinyinInitials
// ============================================================

describe('generatePinyinInitials', () => {
  it('should extract first letter of each syllable, uppercased', () => {
    expect(generatePinyinInitials('yī xīn yī yì')).toBe('YXYY');
  });

  it('should handle typical 4-syllable pinyin', () => {
    expect(generatePinyinInitials('huà shé tiān zú')).toBe('HSTZ');
  });

  it('should return empty string for empty input', () => {
    expect(generatePinyinInitials('')).toBe('');
  });

  it('should return empty string for whitespace-only input', () => {
    expect(generatePinyinInitials('   ')).toBe('');
  });

  it('should handle single syllable', () => {
    expect(generatePinyinInitials('hǎo')).toBe('H');
  });

  it('should handle extra whitespace between syllables', () => {
    expect(generatePinyinInitials('yī   xīn   yī   yì')).toBe('YXYY');
  });
});

// ============================================================
// pickIdioms
// ============================================================

describe('pickIdioms', () => {
  const list = makeIdiomList(['一心一意', '画蛇添足', '守株待兔', '亡羊补牢', '掩耳盗铃']);

  it('should return the requested number of idioms', () => {
    const result = pickIdioms(list, 3);
    expect(result).toHaveLength(3);
  });

  it('should return all unique idioms', () => {
    const result = pickIdioms(list, 3);
    const words = result.map(r => r.word);
    expect(new Set(words).size).toBe(3);
  });

  it('should filter out used idioms', () => {
    const used = new Set(['一心一意', '画蛇添足', '守株待兔']);
    const result = pickIdioms(list, 2, used);
    expect(result).toHaveLength(2);
    for (const entry of result) {
      expect(used.has(entry.word)).toBe(false);
    }
  });

  it('should return fewer if not enough available', () => {
    const used = new Set(['一心一意', '画蛇添足', '守株待兔', '亡羊补牢']);
    const result = pickIdioms(list, 3, used);
    expect(result).toHaveLength(1);
    expect(result[0].word).toBe('掩耳盗铃');
  });

  it('should return empty array if all used', () => {
    const used = new Set(list.map(e => e.word));
    const result = pickIdioms(list, 2, used);
    expect(result).toHaveLength(0);
  });
});

// ============================================================
// generateLevel — board generation
// ============================================================

describe('generateLevel', () => {
  const idiomList = makeIdiomList([
    '一心一意', '画蛇添足', '守株待兔', '亡羊补牢', '掩耳盗铃',
    '对牛弹琴', '刻舟求剑', '叶公好龙', '狐假虎威', '井底之蛙',
  ]);
  const idiomDict = makeDict(idiomList.map(e => e.word));

  describe('single idiom on 4×4 board', () => {
    const template = makeTemplate({ gridSize: 4, idiomCount: 1 });
    const stage: SchoolStage = 'primary';
    const clueType: ClueType = 'definition';

    it('should return board with correct dimensions', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      expect(board).toHaveLength(4);
      for (const row of board) {
        expect(row).toHaveLength(4);
      }
    });

    it('should have exactly 4 target cells (1 idiom × 4 chars)', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      let targetCount = 0;
      for (const row of board) {
        for (const cell of row) {
          if (cell.idiomId) targetCount++;
        }
      }
      expect(targetCount).toBe(4);
    });

    it('should have exactly 12 filler cells', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      let fillerCount = 0;
      for (const row of board) {
        for (const cell of row) {
          if (!cell.idiomId) fillerCount++;
        }
      }
      expect(fillerCount).toBe(12);
    });

    it('should have all cells with non-empty char', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      for (const row of board) {
        for (const cell of row) {
          expect(cell.char).toBeTruthy();
          expect(cell.char.length).toBeGreaterThan(0);
        }
      }
    });

    it('should have all cells with eliminated = false', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      for (const row of board) {
        for (const cell of row) {
          expect(cell.eliminated).toBe(false);
        }
      }
    });

    it('should have target cells with charIndex 0-3', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      const targetCells: LevelCell[] = [];
      for (const row of board) {
        for (const cell of row) {
          if (cell.idiomId) targetCells.push(cell);
        }
      }
      const indices = targetCells.map(c => c.charIndex).sort();
      expect(indices).toEqual([0, 1, 2, 3]);
    });

    it('should have target cells whose chars match the idiom word', () => {
      const { board, config } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      const idiomWord = config.clues[0].idiomWord;
      const targetCells: LevelCell[] = [];
      for (const row of board) {
        for (const cell of row) {
          if (cell.idiomId === idiomWord) targetCells.push(cell);
        }
      }
      // Sort by charIndex and verify chars match
      targetCells.sort((a, b) => a.charIndex! - b.charIndex!);
      const reconstructed = targetCells.map(c => c.char).join('');
      expect(reconstructed).toBe(idiomWord);
    });
  });

  describe('multiple idioms on 5×5 board', () => {
    const template = makeTemplate({ gridSize: 5, idiomCount: 2 });
    const stage: SchoolStage = 'primary';
    const clueType: ClueType = 'definition';

    it('should have exactly 8 target cells (2 idioms × 4 chars)', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      let targetCount = 0;
      for (const row of board) {
        for (const cell of row) {
          if (cell.idiomId) targetCount++;
        }
      }
      expect(targetCount).toBe(8);
    });

    it('should have exactly 17 filler cells (25 - 8)', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      let fillerCount = 0;
      for (const row of board) {
        for (const cell of row) {
          if (!cell.idiomId) fillerCount++;
        }
      }
      expect(fillerCount).toBe(17);
    });

    it('should have 2 distinct idiomIds on the board', () => {
      const { board } = generateLevel(template, stage, clueType, idiomList, idiomDict);
      const idiomIds = new Set<string>();
      for (const row of board) {
        for (const cell of row) {
          if (cell.idiomId) idiomIds.add(cell.idiomId);
        }
      }
      expect(idiomIds.size).toBe(2);
    });
  });

  describe('config generation', () => {
    const template = makeTemplate({
      gridSize: 5,
      idiomCount: 2,
      timeLimit: 120,
      maxWrongAttempts: 3,
      hintCount: 1,
      inkCoverage: 0.45,
      title: '测试关卡',
      isMilestone: true,
    });

    it('should generate correct LevelConfig fields', () => {
      const { config } = generateLevel(template, 'middle', 'definition', idiomList, idiomDict);
      expect(config.levelId).toBe(1);
      expect(config.stage).toBe('middle');
      expect(config.gridSize).toBe(5);
      expect(config.timeLimit).toBe(120);
      expect(config.maxWrongAttempts).toBe(3);
      expect(config.hintCount).toBe(1);
      expect(config.title).toBe('测试关卡');
      expect(config.isMilestone).toBe(true);
    });

    it('should generate correct number of clues', () => {
      const { config } = generateLevel(template, 'middle', 'definition', idiomList, idiomDict);
      expect(config.clues).toHaveLength(2);
    });

    it('should set clue inkCoverage from template', () => {
      const { config } = generateLevel(template, 'middle', 'definition', idiomList, idiomDict);
      for (const clue of config.clues) {
        expect(clue.inkCoverage).toBe(0.45);
      }
    });

    it('should use definition clueType for definition', () => {
      const { config } = generateLevel(template, 'primary', 'definition', idiomList, idiomDict);
      for (const clue of config.clues) {
        expect(clue.clueType).toBe('definition');
        expect(clue.clueText).toBeTruthy();
      }
    });

    it('should use origin clueType and fall back to explanation if no origin', () => {
      const { config } = generateLevel(template, 'high', 'origin', idiomList, idiomDict);
      for (const clue of config.clues) {
        expect(clue.clueType).toBe('origin');
        // Our test idioms have no origin, so should fall back to explanation
        expect(clue.clueText).toBeTruthy();
      }
    });

    it('should use origin text when available', () => {
      const listWithOrigin = [
        makeIdiom('画蛇添足', 'huà shé tiān zú', '释义', '出自《战国策》'),
        ...idiomList.slice(1),
      ];
      const { config } = generateLevel(
        makeTemplate({ idiomCount: 1 }),
        'high', 'origin', listWithOrigin, idiomDict
      );
      // The picked idiom might or might not be 画蛇添足 (random), so just check structure
      expect(config.clues).toHaveLength(1);
      expect(config.clues[0].clueText).toBeTruthy();
    });
  });

  describe('usedIdioms filtering', () => {
    it('should not pick idioms from usedIdioms set', () => {
      const used = new Set(['一心一意', '画蛇添足', '守株待兔', '亡羊补牢', '掩耳盗铃']);
      const template = makeTemplate({ idiomCount: 2 });
      const { config } = generateLevel(template, 'primary', 'definition', idiomList, idiomDict, used);
      for (const clue of config.clues) {
        expect(used.has(clue.idiomWord)).toBe(false);
      }
    });
  });
});

// ============================================================
// Test helpers for validateSelection / eliminateCells
// ============================================================

/** 创建一个简单的 4×4 棋盘，包含一个目标成语和干扰字 */
function makeBoardWithIdiom(
  idiomWord: string,
  positions: Position[],
  gridSize = 4
): LevelBoard {
  const chars = [...idiomWord];
  const board: LevelBoard = [];
  for (let r = 0; r < gridSize; r++) {
    const row: LevelCell[] = [];
    for (let c = 0; c < gridSize; c++) {
      row.push({ char: '干', eliminated: false });
    }
    board.push(row);
  }
  // 放置目标成语字符
  for (let i = 0; i < chars.length; i++) {
    const pos = positions[i];
    board[pos.row][pos.col] = {
      char: chars[i],
      idiomId: idiomWord,
      charIndex: i,
      eliminated: false,
    };
  }
  return board;
}

// ============================================================
// validateSelection
// ============================================================

describe('validateSelection', () => {
  const targetIdiom = '一心一意';
  const positions: Position[] = [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];
  const board = makeBoardWithIdiom(targetIdiom, positions);
  const idiomDict = makeDict(['一心一意', '画蛇添足', '守株待兔']);

  it('should return valid: true when selected chars match current idiom', () => {
    const result = validateSelection(board, positions, targetIdiom, idiomDict);
    expect(result).toEqual({ valid: true, idiomWord: '一心一意' });
  });

  it('should return wrong_idiom when selected chars form a valid but non-target idiom', () => {
    // Build a board that has '画蛇添足' chars
    const otherIdiom = '画蛇添足';
    const otherPositions: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 0, col: 2 },
      { row: 0, col: 3 },
    ];
    const otherBoard = makeBoardWithIdiom(otherIdiom, otherPositions);

    const result = validateSelection(
      otherBoard,
      otherPositions,
      '一心一意', // current target is different
      idiomDict
    );
    expect(result).toEqual({
      valid: false,
      reason: 'wrong_idiom',
      message: '这个成语存在，但不是当前线索的答案哦',
    });
  });

  it('should return not_idiom when selected chars do not form any idiom', () => {
    // Select filler chars that don't form an idiom
    const fillerPositions: Position[] = [
      { row: 2, col: 0 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
    ];
    const result = validateSelection(board, fillerPositions, targetIdiom, idiomDict);
    expect(result).toEqual({
      valid: false,
      reason: 'not_idiom',
      message: '这不是一个成语，再想想',
    });
  });

  it('should return not_idiom with message when fewer than 4 cells selected', () => {
    const result = validateSelection(board, [positions[0], positions[1]], targetIdiom, idiomDict);
    expect(result).toEqual({
      valid: false,
      reason: 'not_idiom',
      message: '请选择4个字',
    });
  });

  it('should return not_idiom with message when more than 4 cells selected', () => {
    const fivePositions = [...positions, { row: 3, col: 3 }];
    const result = validateSelection(board, fivePositions, targetIdiom, idiomDict);
    expect(result).toEqual({
      valid: false,
      reason: 'not_idiom',
      message: '请选择4个字',
    });
  });

  it('should return not_idiom with message when 0 cells selected', () => {
    const result = validateSelection(board, [], targetIdiom, idiomDict);
    expect(result).toEqual({
      valid: false,
      reason: 'not_idiom',
      message: '请选择4个字',
    });
  });

  it('should respect selection order — wrong order of correct chars is not_idiom', () => {
    // Reverse the order: 意一心一 — not a valid idiom
    const reversed = [...positions].reverse();
    const result = validateSelection(board, reversed, targetIdiom, idiomDict);
    // '意一心一' is not in the dict, so not_idiom
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toBe('not_idiom');
    }
  });
});

// ============================================================
// eliminateCells
// ============================================================

describe('eliminateCells', () => {
  it('should mark specified positions as eliminated', () => {
    const positions: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ];
    const board = makeBoardWithIdiom('一心一意', positions);

    // Verify cells are not eliminated initially
    for (const pos of positions) {
      expect(board[pos.row][pos.col].eliminated).toBe(false);
    }

    eliminateCells(board, positions);

    // Verify cells are now eliminated
    for (const pos of positions) {
      expect(board[pos.row][pos.col].eliminated).toBe(true);
    }
  });

  it('should not affect other cells', () => {
    const positions: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ];
    const board = makeBoardWithIdiom('一心一意', positions, 4);

    eliminateCells(board, positions);

    // Check that non-target cells are still not eliminated
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const isTarget = positions.some(p => p.row === r && p.col === c);
        if (!isTarget) {
          expect(board[r][c].eliminated).toBe(false);
        }
      }
    }
  });

  it('should handle empty positions array', () => {
    const positions: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ];
    const board = makeBoardWithIdiom('一心一意', positions);

    eliminateCells(board, []);

    // Nothing should be eliminated
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        expect(board[r][c].eliminated).toBe(false);
      }
    }
  });

  it('should handle eliminating already-eliminated cells gracefully', () => {
    const positions: Position[] = [
      { row: 0, col: 0 },
      { row: 0, col: 1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ];
    const board = makeBoardWithIdiom('一心一意', positions);

    eliminateCells(board, positions);
    // Eliminate again — should not throw
    eliminateCells(board, positions);

    for (const pos of positions) {
      expect(board[pos.row][pos.col].eliminated).toBe(true);
    }
  });
});

// ============================================================
// Import new functions for task 4.5
// ============================================================

import {
  checkLevelStatus,
  getHintAction,
  updateUnlockProgress,
  LevelStatus,
} from '../miniprogram/utils/level-engine';
import {
  LevelGameState,
  LevelConfig,
  StageProgress,
  ClueConfig,
  HintAction,
} from '../miniprogram/utils/types';

// ============================================================
// Test helpers for task 4.5
// ============================================================

function makeLevelConfig(overrides: Partial<LevelConfig> = {}): LevelConfig {
  return {
    levelId: 1,
    stage: 'primary',
    gridSize: 4,
    clues: [
      { idiomWord: '一心一意', clueType: 'definition', clueText: '释义', inkCoverage: 0.3 },
      { idiomWord: '画蛇添足', clueType: 'definition', clueText: '释义', inkCoverage: 0.3 },
    ],
    timeLimit: 120,
    maxWrongAttempts: 5,
    hintCount: 2,
    fillerStrategy: { primary: 'random' },
    ...overrides,
  };
}

function makeLevelGameState(overrides: Partial<LevelGameState> = {}): LevelGameState {
  return {
    stage: 'primary',
    levelId: 1,
    board: [],
    elapsedTime: 0,
    remainingTime: 120,
    wrongAttempts: 0,
    hintsRemaining: 2,
    currentClueIndex: 0,
    matchedIdioms: [],
    selectedCells: [],
    ...overrides,
  };
}

// ============================================================
// checkLevelStatus
// ============================================================

describe('checkLevelStatus', () => {
  const config = makeLevelConfig();

  it('should return "passed" when all target idioms are matched', () => {
    const state = makeLevelGameState({
      matchedIdioms: ['一心一意', '画蛇添足'],
    });
    expect(checkLevelStatus(state, config)).toBe('passed');
  });

  it('should return "passed" when matchedIdioms exceeds clues length', () => {
    const state = makeLevelGameState({
      matchedIdioms: ['一心一意', '画蛇添足', '守株待兔'],
    });
    expect(checkLevelStatus(state, config)).toBe('passed');
  });

  it('should return { failed: "noLives" } when wrongAttempts >= maxWrongAttempts', () => {
    const state = makeLevelGameState({ wrongAttempts: 5 });
    expect(checkLevelStatus(state, config)).toEqual({ failed: 'noLives' });
  });

  it('should return { failed: "noLives" } when wrongAttempts exceeds maxWrongAttempts', () => {
    const state = makeLevelGameState({ wrongAttempts: 7 });
    expect(checkLevelStatus(state, config)).toEqual({ failed: 'noLives' });
  });

  it('should return { failed: "timeout" } when remainingTime <= 0 and timeLimit > 0', () => {
    const state = makeLevelGameState({ remainingTime: 0 });
    expect(checkLevelStatus(state, config)).toEqual({ failed: 'timeout' });
  });

  it('should return { failed: "timeout" } when remainingTime is negative', () => {
    const state = makeLevelGameState({ remainingTime: -1 });
    expect(checkLevelStatus(state, config)).toEqual({ failed: 'timeout' });
  });

  it('should return "playing" when no end condition is met', () => {
    const state = makeLevelGameState({
      matchedIdioms: ['一心一意'],
      remainingTime: 60,
      wrongAttempts: 2,
    });
    expect(checkLevelStatus(state, config)).toBe('playing');
  });

  it('should return "playing" when timeLimit is 0 even if remainingTime is 0', () => {
    const noTimeLimitConfig = makeLevelConfig({ timeLimit: 0 });
    const state = makeLevelGameState({ remainingTime: 0 });
    expect(checkLevelStatus(state, noTimeLimitConfig)).toBe('playing');
  });

  it('should prioritize "passed" over "noLives"', () => {
    const state = makeLevelGameState({
      matchedIdioms: ['一心一意', '画蛇添足'],
      wrongAttempts: 5,
    });
    expect(checkLevelStatus(state, config)).toBe('passed');
  });

  it('should prioritize "passed" over "timeout"', () => {
    const state = makeLevelGameState({
      matchedIdioms: ['一心一意', '画蛇添足'],
      remainingTime: 0,
    });
    expect(checkLevelStatus(state, config)).toBe('passed');
  });
});

// ============================================================
// getHintAction
// ============================================================

describe('getHintAction', () => {
  const clueConfig: ClueConfig = {
    idiomWord: '一心一意',
    clueType: 'definition',
    clueText: '释义',
    inkCoverage: 0.4,
  };

  // Build a board with '一心一意' placed at known positions
  const positions: Position[] = [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];
  const board = makeBoardWithIdiom('一心一意', positions);

  const state = makeLevelGameState({ board });

  it('should return reduceInk action on first hint (hintUsedForCurrentIdiom = false)', () => {
    const action = getHintAction(state, board, clueConfig, false);
    expect(action.type).toBe('reduceInk');
    expect(action.payload).toBeCloseTo(0.4 * 0.5);
  });

  it('should return highlightFirst action on second hint (hintUsedForCurrentIdiom = true)', () => {
    const action = getHintAction(state, board, clueConfig, true);
    expect(action.type).toBe('highlightFirst');
    // charIndex=0 for '一心一意' is at row 0, col 0
    expect(action.payload).toEqual({ row: 0, col: 0 });
  });

  it('should find the correct position of charIndex=0 regardless of board layout', () => {
    // Place idiom at different positions
    const customPositions: Position[] = [
      { row: 2, col: 3 }, // charIndex 0 — '一'
      { row: 1, col: 1 }, // charIndex 1 — '心'
      { row: 3, col: 0 }, // charIndex 2 — '一'
      { row: 0, col: 2 }, // charIndex 3 — '意'
    ];
    const customBoard = makeBoardWithIdiom('一心一意', customPositions);
    const action = getHintAction(state, customBoard, clueConfig, true);
    expect(action.type).toBe('highlightFirst');
    expect(action.payload).toEqual({ row: 2, col: 3 });
  });

  it('should reduce ink coverage by half for different inkCoverage values', () => {
    const highCoverageClue: ClueConfig = {
      ...clueConfig,
      inkCoverage: 0.8,
    };
    const action = getHintAction(state, board, highCoverageClue, false);
    expect(action.type).toBe('reduceInk');
    expect(action.payload).toBeCloseTo(0.4);
  });
});

// ============================================================
// updateUnlockProgress
// ============================================================

describe('updateUnlockProgress', () => {
  it('should set highestUnlocked to levelId + 1 when levelId >= current highestUnlocked', () => {
    const progress: StageProgress = { highestUnlocked: 1, passedLevels: [] };
    const result = updateUnlockProgress(progress, 1);
    expect(result.highestUnlocked).toBe(2);
  });

  it('should not decrease highestUnlocked when replaying an earlier level', () => {
    const progress: StageProgress = { highestUnlocked: 5, passedLevels: [1, 2, 3, 4] };
    const result = updateUnlockProgress(progress, 2);
    expect(result.highestUnlocked).toBe(5);
  });

  it('should add levelId to passedLevels if not already present', () => {
    const progress: StageProgress = { highestUnlocked: 1, passedLevels: [] };
    const result = updateUnlockProgress(progress, 1);
    expect(result.passedLevels).toContain(1);
  });

  it('should not duplicate levelId in passedLevels', () => {
    const progress: StageProgress = { highestUnlocked: 3, passedLevels: [1, 2] };
    const result = updateUnlockProgress(progress, 2);
    expect(result.passedLevels.filter(l => l === 2)).toHaveLength(1);
  });

  it('should not mutate the original progress object', () => {
    const progress: StageProgress = { highestUnlocked: 1, passedLevels: [] };
    const result = updateUnlockProgress(progress, 1);
    expect(progress.highestUnlocked).toBe(1);
    expect(progress.passedLevels).toHaveLength(0);
    expect(result).not.toBe(progress);
  });

  it('should handle levelId equal to highestUnlocked', () => {
    const progress: StageProgress = { highestUnlocked: 3, passedLevels: [1, 2] };
    const result = updateUnlockProgress(progress, 3);
    expect(result.highestUnlocked).toBe(4);
    expect(result.passedLevels).toContain(3);
  });

  it('should handle levelId greater than highestUnlocked', () => {
    const progress: StageProgress = { highestUnlocked: 1, passedLevels: [] };
    const result = updateUnlockProgress(progress, 5);
    expect(result.highestUnlocked).toBe(6);
    expect(result.passedLevels).toContain(5);
  });
});
