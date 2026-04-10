import {
  generateFillers,
  validateAndFixConflicts,
} from '../miniprogram/utils/filler-generator';
import { FillerStrategyConfig, LevelBoard, LevelCell } from '../miniprogram/utils/types';

describe('generateFillers', () => {
  const emptyDict = new Set<string>();
  const targetChars = ['画', '蛇', '添', '足'];

  it('should generate the requested number of filler characters', () => {
    const strategy: FillerStrategyConfig = { primary: 'random' };
    const fillers = generateFillers(targetChars, strategy, 12, emptyDict);
    expect(fillers).toHaveLength(12);
  });

  it('should generate non-empty strings for each filler', () => {
    const strategy: FillerStrategyConfig = { primary: 'random' };
    const fillers = generateFillers(targetChars, strategy, 20, emptyDict);
    for (const ch of fillers) {
      expect(ch.length).toBeGreaterThan(0);
    }
  });

  it('should generate 0 fillers when count is 0', () => {
    const strategy: FillerStrategyConfig = { primary: 'random' };
    const fillers = generateFillers(targetChars, strategy, 0, emptyDict);
    expect(fillers).toHaveLength(0);
  });

  it('should work with similar strategy', () => {
    const strategy: FillerStrategyConfig = { primary: 'similar' };
    const fillers = generateFillers(targetChars, strategy, 10, emptyDict);
    expect(fillers).toHaveLength(10);
    for (const ch of fillers) {
      expect(ch.length).toBeGreaterThan(0);
    }
  });

  it('should work with phonetic strategy', () => {
    const strategy: FillerStrategyConfig = { primary: 'phonetic' };
    const fillers = generateFillers(targetChars, strategy, 10, emptyDict);
    expect(fillers).toHaveLength(10);
  });

  it('should work with radical strategy', () => {
    const strategy: FillerStrategyConfig = { primary: 'radical' };
    const fillers = generateFillers(targetChars, strategy, 10, emptyDict);
    expect(fillers).toHaveLength(10);
  });

  it('should support secondary strategy mixing', () => {
    const strategy: FillerStrategyConfig = {
      primary: 'random',
      secondary: { strategy: 'similar', weight: 0.5 },
    };
    // With weight 0.5, over many iterations some should use secondary
    const fillers = generateFillers(targetChars, strategy, 100, emptyDict);
    expect(fillers).toHaveLength(100);
    for (const ch of fillers) {
      expect(ch.length).toBeGreaterThan(0);
    }
  });

  it('should not include target characters in random fillers (best effort)', () => {
    const strategy: FillerStrategyConfig = { primary: 'random' };
    const fillers = generateFillers(targetChars, strategy, 50, emptyDict);
    const targetSet = new Set(targetChars);
    // Random strategy excludes target chars from common chars pool
    for (const ch of fillers) {
      expect(targetSet.has(ch)).toBe(false);
    }
  });
});

describe('validateAndFixConflicts', () => {
  function makeCell(char: string, idiomId?: string, charIndex?: number): LevelCell {
    return { char, idiomId, charIndex, eliminated: false };
  }

  it('should do nothing when there are no conflicts', () => {
    const board: LevelBoard = [
      [makeCell('画', '画蛇添足', 0), makeCell('蛇', '画蛇添足', 1)],
      [makeCell('添', '画蛇添足', 2), makeCell('足', '画蛇添足', 3)],
    ];
    const idiomDict = new Set(['画蛇添足', '一心一意']);
    const targetIdioms = ['画蛇添足'];

    // Should not throw and board should remain unchanged
    validateAndFixConflicts(board, targetIdioms, idiomDict);
    expect(board[0][0].char).toBe('画');
    expect(board[0][1].char).toBe('蛇');
    expect(board[1][0].char).toBe('添');
    expect(board[1][1].char).toBe('足');
  });

  it('should fix a conflict when filler chars form an unintended idiom', () => {
    // Board has target idiom '画蛇添足' plus filler chars that form '一心一意'
    const board: LevelBoard = [
      [makeCell('画', '画蛇添足', 0), makeCell('蛇', '画蛇添足', 1), makeCell('一')],
      [makeCell('添', '画蛇添足', 2), makeCell('足', '画蛇添足', 3), makeCell('心')],
      [makeCell('一'), makeCell('意'), makeCell('好')],
    ];
    const idiomDict = new Set(['画蛇添足', '一心一意']);
    const targetIdioms = ['画蛇添足'];

    validateAndFixConflicts(board, targetIdioms, idiomDict);

    // After fix, the board should no longer contain all chars of '一心一意'
    const allChars: string[] = [];
    for (const row of board) {
      for (const cell of row) {
        if (!cell.eliminated) allChars.push(cell.char);
      }
    }

    // Check that '一心一意' can no longer be formed
    // Need two '一', one '心', one '意'
    const charCount = new Map<string, number>();
    for (const ch of allChars) {
      charCount.set(ch, (charCount.get(ch) || 0) + 1);
    }

    const canFormConflict =
      (charCount.get('一') || 0) >= 2 &&
      (charCount.get('心') || 0) >= 1 &&
      (charCount.get('意') || 0) >= 1;

    expect(canFormConflict).toBe(false);
  });

  it('should not modify target idiom cells during conflict resolution', () => {
    const board: LevelBoard = [
      [makeCell('画', '画蛇添足', 0), makeCell('蛇', '画蛇添足', 1), makeCell('一')],
      [makeCell('添', '画蛇添足', 2), makeCell('足', '画蛇添足', 3), makeCell('心')],
      [makeCell('一'), makeCell('意'), makeCell('好')],
    ];
    const idiomDict = new Set(['画蛇添足', '一心一意']);
    const targetIdioms = ['画蛇添足'];

    validateAndFixConflicts(board, targetIdioms, idiomDict);

    // Target idiom cells should remain unchanged
    expect(board[0][0].char).toBe('画');
    expect(board[0][0].idiomId).toBe('画蛇添足');
    expect(board[0][1].char).toBe('蛇');
    expect(board[1][0].char).toBe('添');
    expect(board[1][1].char).toBe('足');
  });

  it('should handle empty idiom dictionary', () => {
    const board: LevelBoard = [
      [makeCell('画', '画蛇添足', 0), makeCell('蛇', '画蛇添足', 1)],
      [makeCell('添', '画蛇添足', 2), makeCell('足', '画蛇添足', 3)],
    ];
    const idiomDict = new Set<string>();
    const targetIdioms = ['画蛇添足'];

    // Should not throw
    validateAndFixConflicts(board, targetIdioms, idiomDict);
  });
});
