import { createBoard, shiftRow, shiftColumn, findMatches, removeMatches, applyGravity, fillEmpty, calculateScore, resolveBoard, checkGameStatus, isEffectiveSlide, tickLockSlideCount } from '../miniprogram/utils/game-engine';
import { Board, LockBlock, IceBlock, BombBlock } from '../miniprogram/utils/types';

describe('createBoard', () => {
  it('correct dimensions', () => {
    const b = createBoard(6, 5);
    expect(b.length).toBe(6);
    for (const r of b) expect(r.length).toBe(6);
  });
  it('elements within [0, typeCount-1]', () => {
    const b = createBoard(6, 4);
    for (const r of b) for (const c of r) {
      expect(typeof c).toBe('number');
      expect(c).toBeGreaterThanOrEqual(0);
      expect(c).toBeLessThan(4);
    }
  });
  it('no horizontal match of 3+', () => {
    const b = createBoard(6, 5);
    for (let r = 0; r < b.length; r++) {
      let cnt = 1;
      for (let c = 1; c < b[r].length; c++) {
        cnt = b[r][c] === b[r][c-1] ? cnt+1 : 1;
        expect(cnt).toBeLessThan(3);
      }
    }
  });
  it('no vertical match of 3+', () => {
    const b = createBoard(6, 5);
    for (let c = 0; c < b.length; c++) {
      let cnt = 1;
      for (let r = 1; r < b.length; r++) {
        cnt = b[r][c] === b[r-1][c] ? cnt+1 : 1;
        expect(cnt).toBeLessThan(3);
      }
    }
  });
});

describe('shiftRow', () => {
  const board: Board = [[0,1,2,3],[4,5,6,7],[8,9,10,11]];
  it('right by 1', () => { expect(shiftRow(board,0,1)[0]).toEqual([3,0,1,2]); });
  it('left by 1', () => { expect(shiftRow(board,0,-1)[0]).toEqual([1,2,3,0]); });
  it('offset 0', () => { expect(shiftRow(board,1,0)).toEqual(board); });
  it('offset = length', () => { expect(shiftRow(board,0,4)[0]).toEqual([0,1,2,3]); });
  it('no mutation', () => {
    const o: Board = [[0,1,2],[3,4,5]]; const c = o.map(r=>[...r]);
    shiftRow(o,0,1); expect(o).toEqual(c);
  });
});

describe('shiftColumn', () => {
  const board: Board = [[0,1,2],[3,4,5],[6,7,8]];
  it('down by 1', () => {
    const r = shiftColumn(board,0,1);
    expect(r[0][0]).toBe(6); expect(r[1][0]).toBe(0); expect(r[2][0]).toBe(3);
  });
  it('up by 1', () => {
    const r = shiftColumn(board,0,-1);
    expect(r[0][0]).toBe(3); expect(r[1][0]).toBe(6); expect(r[2][0]).toBe(0);
  });
  it('offset 0', () => { expect(shiftColumn(board,1,0)).toEqual(board); });
  it('no mutation', () => {
    const o: Board = [[0,1],[2,3]]; const c = o.map(r=>[...r]);
    shiftColumn(o,0,1); expect(o).toEqual(c);
  });
});

describe('findMatches', () => {
  it('no matches on alternating board', () => {
    expect(findMatches([[0,1,0,1],[1,0,1,0],[0,1,0,1],[1,0,1,0]]).size).toBe(0);
  });
  it('3 horizontal IS a match (threshold=3)', () => {
    const m = findMatches([[0,0,0,1],[1,2,1,2]]);
    expect(m.size).toBe(3);
    expect(m.has('0,0')).toBe(true);
    expect(m.has('0,2')).toBe(true);
  });
  it('4 horizontal IS a match', () => {
    const m = findMatches([[2,2,2,2],[0,1,0,1]]);
    expect(m.size).toBe(4);
    expect(m.has('0,0')).toBe(true);
    expect(m.has('0,3')).toBe(true);
  });
  it('3 vertical IS a match (threshold=3)', () => {
    const m = findMatches([[1,0],[1,2],[1,0]]);
    expect(m.size).toBe(3);
    expect(m.has('0,0')).toBe(true);
    expect(m.has('2,0')).toBe(true);
  });
  it('4 vertical IS a match', () => {
    const m = findMatches([[3,0],[3,1],[3,0],[3,1]]);
    expect(m.size).toBe(4);
  });
  it('T-shape cross (both >=4)', () => {
    const m = findMatches([[2,2,2,2,1],[0,2,0,1,0],[1,2,1,0,1],[0,2,0,1,0],[1,0,1,0,1]]);
    expect(m.size).toBe(7);
  });
  it('L-shape cross (both >=4)', () => {
    const m = findMatches([[3,1,0,1,0],[3,0,1,0,1],[3,1,0,1,0],[3,3,3,3,1],[1,0,1,0,1]]);
    expect(m.size).toBe(7);
  });
  it('multiple independent (both >=4)', () => {
    expect(findMatches([[0,0,0,0,1,1,1,1],[2,1,2,1,0,2,0,2]]).size).toBe(8);
  });
  it('match at end of row (>=4)', () => {
    const m = findMatches([[1,0,2,2,2,2],[0,1,0,1,0,1]]);
    expect(m.size).toBe(4);
    expect(m.has('0,2')).toBe(true);
  });
  it('match at end of column (>=4)', () => {
    const m = findMatches([[1,0],[0,1],[1,5],[0,5],[1,5],[0,5]]);
    expect(m.size).toBe(4);
    expect(m.has('2,1')).toBe(true);
  });
  it('null cells not matched', () => {
    expect(findMatches([[null,null,null,null],[0,1,0,1]]).size).toBe(0);
  });
  it('empty board', () => {
    expect(findMatches([]).size).toBe(0);
  });
  it('full row match', () => {
    expect(findMatches([[3,3,3,3,3],[0,1,0,1,0]]).size).toBe(5);
  });
  it('full column match', () => {
    expect(findMatches([[4,0],[4,1],[4,0],[4,1]]).size).toBe(4);
  });
  it('LockBlock breaks match', () => {
    const board: Board = [[2,2,{type:'lock',slideCount:0},2,2],[0,1,0,1,0]];
    expect(findMatches(board).size).toBe(0);
  });
  it('IceBlock breaks match', () => {
    const board: Board = [[3,3,{type:'ice',innerElement:3},3,3],[0,1,0,1,0]];
    expect(findMatches(board).size).toBe(0);
  });
  it('BombBlock breaks match', () => {
    const board: Board = [[1,1,{type:'bomb',countdown:5},1,1],[0,2,0,2,0]];
    expect(findMatches(board).size).toBe(0);
  });
  it('special block not in match results', () => {
    const board: Board = [[1,1,1,1,{type:'lock',slideCount:0},1],[0,2,0,2,0,2]];
    const m = findMatches(board);
    expect(m.size).toBe(4);
    expect(m.has('0,4')).toBe(false);
    expect(m.has('0,5')).toBe(false);
  });
  it('special block breaks vertical match', () => {
    const board: Board = [[5,0],[5,1],[{type:'ice',innerElement:5},0],[5,1],[5,0]];
    expect(findMatches(board).size).toBe(0);
  });
});

describe('tickLockSlideCount', () => {
  it('increments slideCount of LockBlocks in specified row', () => {
    const board: Board = [
      [0, { type: 'lock', slideCount: 0 }, 1, { type: 'lock', slideCount: 0 }],
      [2, 3, 4, 5],
    ];
    const result = tickLockSlideCount(board, 'row', 0, 4);
    expect((result[0][1] as LockBlock).slideCount).toBe(1);
    expect((result[0][3] as LockBlock).slideCount).toBe(1);
    expect(result[1]).toEqual([2, 3, 4, 5]);
  });

  it('increments slideCount of LockBlocks in specified column', () => {
    const board: Board = [
      [{ type: 'lock', slideCount: 0 }, 1],
      [2, 3],
      [{ type: 'lock', slideCount: 1 }, 5],
    ];
    const result = tickLockSlideCount(board, 'column', 0, 4);
    expect((result[0][0] as LockBlock).slideCount).toBe(1);
    expect(typeof result[2][0]).toBe('number');
    expect(result[2][0] as number).toBeGreaterThanOrEqual(0);
    expect(result[2][0] as number).toBeLessThan(4);
  });

  it('replaces LockBlock when slideCount reaches 2', () => {
    const board: Board = [[{ type: 'lock', slideCount: 1 }, 1, 2, 3]];
    const result = tickLockSlideCount(board, 'row', 0, 5);
    expect(typeof result[0][0]).toBe('number');
    expect(result[0][0] as number).toBeGreaterThanOrEqual(0);
    expect(result[0][0] as number).toBeLessThan(5);
  });

  it('does not modify original board', () => {
    const lock: LockBlock = { type: 'lock', slideCount: 0 };
    const board: Board = [[lock, 1], [2, 3]];
    const origLock = { ...lock };
    tickLockSlideCount(board, 'row', 0, 4);
    expect(board[0][0]).toEqual(origLock);
  });

  it('does not affect non-LockBlock special blocks', () => {
    const ice = { type: 'ice' as const, innerElement: 2 };
    const bomb = { type: 'bomb' as const, countdown: 5 };
    const board: Board = [[ice, bomb, 0, 1]];
    const result = tickLockSlideCount(board, 'row', 0, 4);
    expect(result[0][0]).toEqual(ice);
    expect(result[0][1]).toEqual(bomb);
  });

  it('handles row with no LockBlocks', () => {
    const board: Board = [[0, 1, 2, 3], [4, 5, 6, 7]];
    const result = tickLockSlideCount(board, 'row', 0, 4);
    expect(result[0]).toEqual([0, 1, 2, 3]);
  });

  it('handles empty board', () => {
    const result = tickLockSlideCount([], 'row', 0, 4);
    expect(result).toEqual([]);
  });

  it('replaces LockBlock in column when slideCount reaches 2', () => {
    const board: Board = [[0], [{ type: 'lock', slideCount: 1 }], [2]];
    const result = tickLockSlideCount(board, 'column', 0, 3);
    expect(typeof result[1][0]).toBe('number');
    expect(result[1][0] as number).toBeGreaterThanOrEqual(0);
    expect(result[1][0] as number).toBeLessThan(3);
  });
});

describe('applyGravity with special blocks', () => {
  it('LockBlock falls down when there are null cells below', () => {
    const lock: LockBlock = { type: 'lock', slideCount: 0 };
    const board: Board = [
      [lock, 1],
      [null, 2],
    ];
    const result = applyGravity(board);
    expect(result.board[0][0]).toBeNull();
    expect(result.board[1][0]).toEqual(lock);
  });

  it('IceBlock falls down when there are null cells below', () => {
    const ice: IceBlock = { type: 'ice', innerElement: 3 };
    const board: Board = [
      [ice, 1],
      [null, 2],
      [null, 0],
    ];
    const result = applyGravity(board);
    expect(result.board[0][0]).toBeNull();
    expect(result.board[1][0]).toBeNull();
    expect(result.board[2][0]).toEqual(ice);
  });

  it('BombBlock falls down when there are null cells below', () => {
    const bomb: BombBlock = { type: 'bomb', countdown: 3 };
    const board: Board = [
      [bomb, 1],
      [null, 2],
    ];
    const result = applyGravity(board);
    expect(result.board[0][0]).toBeNull();
    expect(result.board[1][0]).toEqual(bomb);
  });

  it('mixed special blocks and normal elements fall correctly', () => {
    const lock: LockBlock = { type: 'lock', slideCount: 1 };
    const ice: IceBlock = { type: 'ice', innerElement: 2 };
    const board: Board = [
      [lock, null],
      [null, ice],
      [null, null],
      [1,    null],
    ];
    const result = applyGravity(board);
    // Column 0: lock at row 0, null, null, 1 → null, null, lock, 1
    expect(result.board[0][0]).toBeNull();
    expect(result.board[1][0]).toBeNull();
    expect(result.board[2][0]).toEqual(lock);
    expect(result.board[3][0]).toBe(1);
    // Column 1: null, ice, null, null → null, null, null, ice
    expect(result.board[0][1]).toBeNull();
    expect(result.board[1][1]).toBeNull();
    expect(result.board[2][1]).toBeNull();
    expect(result.board[3][1]).toEqual(ice);
  });

  it('special block that does not move produces no movement entry', () => {
    const lock: LockBlock = { type: 'lock', slideCount: 0 };
    const board: Board = [
      [0, 1],
      [lock, 2],
    ];
    const result = applyGravity(board);
    expect(result.board[1][0]).toEqual(lock);
    expect(result.movements.filter(m => m.to.col === 0).length).toBe(0);
  });

  it('movement elementType is -1 for special blocks', () => {
    const bomb: BombBlock = { type: 'bomb', countdown: 5 };
    const board: Board = [
      [bomb],
      [null],
    ];
    const result = applyGravity(board);
    expect(result.movements.length).toBe(1);
    expect(result.movements[0].elementType).toBe(-1);
    expect(result.board[1][0]).toEqual(bomb);
  });

  it('preserves special block internal state after gravity', () => {
    const lock: LockBlock = { type: 'lock', slideCount: 1 };
    const ice: IceBlock = { type: 'ice', innerElement: 5 };
    const bomb: BombBlock = { type: 'bomb', countdown: 2 };
    const board: Board = [
      [lock, ice, bomb],
      [null, null, null],
    ];
    const result = applyGravity(board);
    const fallen0 = result.board[1][0] as LockBlock;
    expect(fallen0.type).toBe('lock');
    expect(fallen0.slideCount).toBe(1);
    const fallen1 = result.board[1][1] as IceBlock;
    expect(fallen1.type).toBe('ice');
    expect(fallen1.innerElement).toBe(5);
    const fallen2 = result.board[1][2] as BombBlock;
    expect(fallen2.type).toBe('bomb');
    expect(fallen2.countdown).toBe(2);
  });
});

describe('fillEmpty', () => {
  it('fills null cells with random elements when no phase provided (backward compatible)', () => {
    const board: Board = [
      [null, 1, null],
      [2, null, 3],
    ];
    const result = fillEmpty(board, 4);
    // All nulls should be filled
    for (const row of result.board) {
      for (const cell of row) {
        expect(cell).not.toBeNull();
      }
    }
    // Non-null cells should be preserved
    expect(result.board[0][1]).toBe(1);
    expect(result.board[1][0]).toBe(2);
    expect(result.board[1][2]).toBe(3);
    // newCells should contain positions of filled cells
    expect(result.newCells).toHaveLength(3);
    expect(result.newCells).toContainEqual({ row: 0, col: 0 });
    expect(result.newCells).toContainEqual({ row: 0, col: 2 });
    expect(result.newCells).toContainEqual({ row: 1, col: 1 });
  });

  it('fills with normal elements when phase has zero probabilities', () => {
    const board: Board = [[null, null], [null, null]];
    const phase = { typeCount: 4, lockProbability: 0, iceProbability: 0, bombProbability: 0 };
    const result = fillEmpty(board, 4, phase);
    for (const row of result.board) {
      for (const cell of row) {
        expect(typeof cell).toBe('number');
        expect(cell as number).toBeGreaterThanOrEqual(0);
        expect(cell as number).toBeLessThan(4);
      }
    }
  });

  it('generates LockBlock with slideCount=0 when rollSpecialBlock returns lock', () => {
    // Mock Math.random to force lock generation
    // With lockProbability=1, rollSpecialBlock always returns 'lock'
    const board: Board = [[null]];
    const phase = { typeCount: 4, lockProbability: 1, iceProbability: 0, bombProbability: 0 };
    const result = fillEmpty(board, 4, phase);
    const cell = result.board[0][0] as LockBlock;
    expect(cell).toEqual({ type: 'lock', slideCount: 0 });
  });

  it('generates IceBlock with random innerElement when rollSpecialBlock returns ice', () => {
    // lockProbability=0, iceProbability=1 → always ice
    const board: Board = [[null]];
    const phase = { typeCount: 4, lockProbability: 0, iceProbability: 1, bombProbability: 0 };
    const result = fillEmpty(board, 4, phase);
    const cell = result.board[0][0] as IceBlock;
    expect(cell.type).toBe('ice');
    expect(cell.innerElement).toBeGreaterThanOrEqual(0);
    expect(cell.innerElement).toBeLessThan(4);
  });

  it('generates BombBlock with countdown=5 when rollSpecialBlock returns bomb', () => {
    // lockProbability=0, iceProbability=0, bombProbability=1 → always bomb
    const board: Board = [[null]];
    const phase = { typeCount: 4, lockProbability: 0, iceProbability: 0, bombProbability: 1 };
    const result = fillEmpty(board, 4, phase);
    const cell = result.board[0][0] as BombBlock;
    expect(cell).toEqual({ type: 'bomb', countdown: 5 });
  });

  it('preserves existing non-null cells including special blocks', () => {
    const lock: LockBlock = { type: 'lock', slideCount: 1 };
    const board: Board = [[lock, null], [null, 3]];
    const result = fillEmpty(board, 4);
    expect(result.board[0][0]).toEqual(lock);
    expect(result.board[1][1]).toBe(3);
    expect(result.newCells).toHaveLength(2);
  });

  it('does not mutate original board', () => {
    const board: Board = [[null, 1], [2, null]];
    const copy: Board = board.map(r => [...r]);
    fillEmpty(board, 4);
    expect(board).toEqual(copy);
  });
});

describe('resolveBoard', () => {
  it('resolves a board with a simple horizontal match (backward compatible, no phase)', () => {
    // 4 in a row of type 0 on row 0
    const board: Board = [
      [0, 0, 0, 0],
      [1, 2, 1, 2],
      [2, 1, 2, 1],
      [1, 2, 1, 2],
    ];
    const result = resolveBoard(board, 3);
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    expect(result.totalScore).toBeGreaterThan(0);
    // First step should match 4 elements: 4 * 10 * 1 = 40
    expect(result.steps[0].score).toBe(40);
    expect(result.steps[0].matches).toHaveLength(4);
    // Final board should have no matches
    expect(findMatches(result.finalBoard).size).toBe(0);
  });

  it('returns empty steps when no matches exist', () => {
    const board: Board = [
      [0, 1, 0, 1],
      [1, 0, 1, 0],
      [0, 1, 0, 1],
      [1, 0, 1, 0],
    ];
    const result = resolveBoard(board, 3);
    expect(result.steps).toHaveLength(0);
    expect(result.totalScore).toBe(0);
    expect(result.finalBoard).toEqual(board);
  });

  it('processes adjacent LockBlock when match is eliminated', () => {
    // Row 1 has 4 matching type-0 elements, and row 0 col 1 has a LockBlock adjacent to the match
    const lock: LockBlock = { type: 'lock', slideCount: 0 };
    const board: Board = [
      [1, lock, 2, 1],
      [0, 0,   0, 0],
      [1, 2,   1, 2],
      [2, 1,   2, 1],
    ];
    const result = resolveBoard(board, 3);
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    // The lock block at (0,1) should have been replaced by a normal element
    // after processSpecialBlockEffects ran (it's adjacent to the match at row 1)
    const finalCell = result.finalBoard[0][1];
    // It should no longer be a lock block
    expect(typeof finalCell === 'object' && finalCell !== null && (finalCell as any).type === 'lock').toBe(false);
  });

  it('processes adjacent IceBlock when match is eliminated', () => {
    const ice: IceBlock = { type: 'ice', innerElement: 2 };
    const board: Board = [
      [1, ice, 1, 2],
      [0, 0,  0, 0],
      [1, 2,  1, 2],
      [2, 1,  2, 1],
    ];
    const result = resolveBoard(board, 3);
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    // The ice block at (0,1) should have been replaced by its innerElement (2)
    // It may have moved due to gravity, but it should no longer be an ice block anywhere
    // Check that no ice blocks remain in the final board at original position
    const finalCell = result.finalBoard[0][1];
    expect(typeof finalCell === 'object' && finalCell !== null && (finalCell as any).type === 'ice').toBe(false);
  });

  it('processes adjacent BombBlock when match is eliminated (defused to null)', () => {
    const bomb: BombBlock = { type: 'bomb', countdown: 3 };
    const board: Board = [
      [1, bomb, 2, 1],
      [0, 0,   0, 0],
      [1, 2,   1, 2],
      [2, 1,   2, 1],
    ];
    const result = resolveBoard(board, 3);
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    // The bomb at (0,1) should have been defused (set to null) then filled
    // It should no longer be a bomb block
    const finalCell = result.finalBoard[0][1];
    expect(typeof finalCell === 'object' && finalCell !== null && (finalCell as any).type === 'bomb').toBe(false);
  });

  it('passes phase to fillEmpty so special blocks can be generated', () => {
    // Use a phase with 100% lock probability to verify phase is passed through
    const phase = { typeCount: 3, lockProbability: 1, iceProbability: 0, bombProbability: 0 };
    const board: Board = [
      [0, 0, 0, 0],
      [1, 2, 1, 2],
      [2, 1, 2, 1],
      [1, 2, 1, 2],
    ];
    const result = resolveBoard(board, 3, phase);
    expect(result.steps.length).toBeGreaterThanOrEqual(1);
    // With 100% lock probability, newly filled cells should be LockBlocks
    // Check that at least one LockBlock exists in the final board
    let hasLock = false;
    for (const row of result.finalBoard) {
      for (const cell of row) {
        if (typeof cell === 'object' && cell !== null && cell.type === 'lock') {
          hasLock = true;
        }
      }
    }
    expect(hasLock).toBe(true);
  });
});
