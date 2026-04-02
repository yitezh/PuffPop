import { Board, Cell, DifficultyPhase, ElementType, EliminationStep, FallMovement, Position, ResolveResult, getMatchableType, isNormalElement, isSpecialBlock } from './types';
import { rollSpecialBlock } from './difficulty-manager';

/** 游戏状态 */
export type GameStatus = 'playing' | 'won' | 'lost';

/** 手势方向分类 */
export type GestureDirection = 'row' | 'column' | 'none';

/**
 * 根据水平位移和垂直位移差值判定手势方向。
 * - Math.abs(dx) - Math.abs(dy) >= 10 → 'row'（水平主导）
 * - Math.abs(dy) - Math.abs(dx) >= 10 → 'column'（垂直主导）
 * - 否则 → 'none'（无效手势，差值 < 10px）
 *
 * @param dx 水平位移
 * @param dy 垂直位移
 * @returns 手势方向
 */
export function classifyGesture(dx: number, dy: number): GestureDirection {
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  if (absDx - absDy >= 10) return 'row';
  if (absDy - absDx >= 10) return 'column';
  return 'none';
}

/**
 * 判断游戏状态。
 * - score >= targetScore → 'won'（通关）
 * - remainingMoves <= 0 且 score < targetScore → 'lost'（失败）
 * - 否则 → 'playing'（进行中）
 *
 * @param score 当前分数
 * @param targetScore 目标分数
 * @param remainingMoves 剩余步数
 * @returns 游戏状态
 */
export function checkGameStatus(score: number, targetScore: number, remainingMoves: number): GameStatus {
  if (score >= targetScore) return 'won';
  if (remainingMoves <= 0) return 'lost';
  return 'playing';
}

/**
 * 判断滑动是否为有效滑动（会实际改变棋盘）。
 * offset 为 0 或 gridSize 整数倍时不消耗步数（无效滑动）。
 *
 * @param offset 滑动偏移量
 * @param gridSize 网格尺寸
 * @returns true 表示有效滑动（消耗步数），false 表示无效滑动（不消耗步数）
 */
export function isEffectiveSlide(offset: number, gridSize: number): boolean {
  if (gridSize <= 0) return false;
  return ((offset % gridSize) + gridSize) % gridSize !== 0;
}

/**
 * 生成一个无初始匹配的随机棋盘。
 * 逐格填充 + 回避策略：检查左侧 3 格和上方 3 格，防止 ≥4 连续匹配。
 */
export function createBoard(gridSize: number, typeCount: number): Board {
  const board: Board = [];

  for (let row = 0; row < gridSize; row++) {
    board[row] = [];
    for (let col = 0; col < gridSize; col++) {
      const excluded = new Set<ElementType>();

      // 检查水平方向：如果左侧 3 格全部相同，则排除该类型
      if (col >= 3
        && board[row][col - 1] === board[row][col - 2]
        && board[row][col - 2] === board[row][col - 3]
        && board[row][col - 1] !== null) {
        excluded.add(board[row][col - 1] as ElementType);
      }

      // 检查垂直方向：如果上方 3 格全部相同，则排除该类型
      if (row >= 3
        && board[row - 1][col] === board[row - 2][col]
        && board[row - 2][col] === board[row - 3][col]
        && board[row - 1][col] !== null) {
        excluded.add(board[row - 1][col] as ElementType);
      }

      let type: ElementType = -1;
      let retries = 0;
      const maxRetries = 100;

      while (retries < maxRetries) {
        type = Math.floor(Math.random() * typeCount);
        if (!excluded.has(type)) {
          break;
        }
        retries++;
      }

      board[row][col] = type;
    }
  }

  return board;
}

/**
 * 行循环移位：正数为右移，负数为左移。
 * 返回替换了该行的新棋盘（不修改原棋盘）。
 *
 * @param board 当前棋盘
 * @param row 要移位的行号
 * @param offset 移位格数（正数右移，负数左移）
 * @returns 新棋盘
 */
export function shiftRow(board: Board, row: number, offset: number): Board {
  const n = board[row].length;
  const normalizedOffset = ((offset % n) + n) % n;
  const oldRow = board[row];
  const newRow = [
    ...oldRow.slice(n - normalizedOffset),
    ...oldRow.slice(0, n - normalizedOffset),
  ];
  return board.map((r, i) => (i === row ? newRow : r));
}

/**
 * 列循环移位：正数为下移，负数为上移。
 * 返回替换了该列的新棋盘（不修改原棋盘）。
 *
 * @param board 当前棋盘
 * @param col 要移位的列号
 * @param offset 移位格数（正数下移，负数上移）
 * @returns 新棋盘
 */
export function shiftColumn(board: Board, col: number, offset: number): Board {
  const n = board.length;
  const normalizedOffset = ((offset % n) + n) % n;
  const column = board.map((r) => r[col]);
  const newColumn = [
    ...column.slice(n - normalizedOffset),
    ...column.slice(0, n - normalizedOffset),
  ];
  return board.map((r, i) => {
    const newRow = [...r];
    newRow[col] = newColumn[i];
    return newRow;
  });
}

/**
 * 匹配检测：扫描整个棋盘，返回所有 ≥4 个连续相同 ElementType 的坐标集合。
 * 使用 getMatchableType 跳过特殊方块（返回 null 的 Cell 作为匹配中断点）。
 * 使用 Set<string> 存储 "row,col" 格式的坐标，自然处理交叉匹配的合并。
 */
export function findMatches(board: Board): Set<string> {
  const matches = new Set<string>();
  const rows = board.length;
  if (rows === 0) return matches;
  const cols = board[0].length;

  // 水平扫描
  for (let row = 0; row < rows; row++) {
    let count = 1;
    for (let col = 1; col < cols; col++) {
      const currType = getMatchableType(board[row][col]);
      const prevType = getMatchableType(board[row][col - 1]);
      if (currType !== null && prevType !== null && currType === prevType) {
        count++;
      } else {
        if (count >= 4) {
          for (let k = col - count; k < col; k++) {
            matches.add(`${row},${k}`);
          }
        }
        count = 1;
      }
    }
    if (count >= 4) {
      for (let k = cols - count; k < cols; k++) {
        matches.add(`${row},${k}`);
      }
    }
  }

  // 垂直扫描
  for (let col = 0; col < cols; col++) {
    let count = 1;
    for (let row = 1; row < rows; row++) {
      const currType = getMatchableType(board[row][col]);
      const prevType = getMatchableType(board[row - 1][col]);
      if (currType !== null && prevType !== null && currType === prevType) {
        count++;
      } else {
        if (count >= 4) {
          for (let k = row - count; k < row; k++) {
            matches.add(`${k},${col}`);
          }
        }
        count = 1;
      }
    }
    if (count >= 4) {
      for (let k = rows - count; k < rows; k++) {
        matches.add(`${k},${col}`);
      }
    }
  }

  return matches;
}


/**
 * 消除：将匹配坐标处的 Cell 设为 null，其他 Cell 不变。
 * 返回新棋盘（不修改原棋盘）。
 *
 * @param board 当前棋盘
 * @param matches 匹配坐标集合（"row,col" 格式）
 * @returns 新棋盘
 */
export function removeMatches(board: Board, matches: Set<string>): Board {
  return board.map((row, r) =>
    row.map((cell, c) => (matches.has(`${r},${c}`) ? null : cell))
  );
}

/**
 * 处理消除对相邻特殊方块的效果。
 * 扫描被消除格子的上下左右相邻位置：
 * - LockBlock → 替换为随机普通元素 [0, typeCount)
 * - IceBlock → 替换为 innerElement 对应的普通元素
 * - BombBlock → 设为 null（拆除成功），加入 additionalEmpty
 *
 * @param board 当前棋盘
 * @param eliminatedPositions 被消除的坐标集合（"row,col" 格式）
 * @param typeCount 元素种类数
 * @returns 修改后的棋盘和因炸弹拆除产生的额外空位
 */
export function processSpecialBlockEffects(
  board: Board,
  eliminatedPositions: Set<string>,
  typeCount: number
): { board: Board; additionalEmpty: Position[] } {
  const newBoard: Board = board.map(row => [...row]);
  const additionalEmpty: Position[] = [];
  const rows = newBoard.length;
  if (rows === 0) return { board: newBoard, additionalEmpty };
  const cols = newBoard[0].length;

  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // Track which special blocks have already been processed to avoid double-processing
  const processed = new Set<string>();

  for (const key of eliminatedPositions) {
    const [r, c] = key.split(',').map(Number);
    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

      const adjKey = `${nr},${nc}`;
      if (processed.has(adjKey)) continue;

      const cell = newBoard[nr][nc];
      if (!isSpecialBlock(cell)) continue;

      processed.add(adjKey);

      switch (cell.type) {
        case 'lock':
          newBoard[nr][nc] = Math.floor(Math.random() * typeCount);
          break;
        case 'ice':
          newBoard[nr][nc] = cell.innerElement;
          break;
        case 'bomb':
          newBoard[nr][nc] = null;
          additionalEmpty.push({ row: nr, col: nc });
          break;
      }
    }
  }

  return { board: newBoard, additionalEmpty };
}

/**
 * 递减所有 Bomb_Block 的倒计时。
 * 返回新棋盘和是否有炸弹爆炸的标志。
 *
 * @param board 当前棋盘
 * @returns { board, exploded } — 当任一 countdown 减至 0 时 exploded=true
 */
export function tickBombs(board: Board): { board: Board; exploded: boolean } {
  let exploded = false;
  const newBoard: Board = board.map(row =>
    row.map(cell => {
      if (isSpecialBlock(cell) && cell.type === 'bomb') {
        const newCountdown = cell.countdown - 1;
        if (newCountdown <= 0) {
          exploded = true;
        }
        return { ...cell, countdown: newCountdown };
      }
      return cell;
    })
  );
  return { board: newBoard, exploded };
}


/**
 * 递增指定行/列上所有 Lock_Block 的 slideCount。
 * slideCount 达到 2 时替换为随机普通元素 [0, typeCount)。
 * 返回新棋盘（不修改原棋盘）。
 *
 * @param board 当前棋盘
 * @param direction 'row' 或 'column'
 * @param index 行号或列号
 * @param typeCount 元素种类数
 * @returns 新棋盘
 */
export function tickLockSlideCount(board: Board, direction: 'row' | 'column', index: number, typeCount: number): Board {
  const newBoard: Board = board.map(row => [...row]);
  const rows = newBoard.length;
  if (rows === 0) return newBoard;
  const cols = newBoard[0].length;

  if (direction === 'row') {
    for (let col = 0; col < cols; col++) {
      const cell = newBoard[index][col];
      if (isSpecialBlock(cell) && cell.type === 'lock') {
        const newSlideCount = cell.slideCount + 1;
        if (newSlideCount >= 2) {
          newBoard[index][col] = Math.floor(Math.random() * typeCount);
        } else {
          newBoard[index][col] = { ...cell, slideCount: newSlideCount };
        }
      }
    }
  } else {
    for (let row = 0; row < rows; row++) {
      const cell = newBoard[row][index];
      if (isSpecialBlock(cell) && cell.type === 'lock') {
        const newSlideCount = cell.slideCount + 1;
        if (newSlideCount >= 2) {
          newBoard[row][index] = Math.floor(Math.random() * typeCount);
        } else {
          newBoard[row][index] = { ...cell, slideCount: newSlideCount };
        }
      }
    }
  }

  return newBoard;
}

/**
 * 重力下落：每列中非 null 元素下沉到底部，保持相对顺序。
 * 返回新棋盘和下落动画描述。
 *
 * @param board 当前棋盘（可能含 null）
 * @returns 新棋盘和 FallMovement 数组
 */
export function applyGravity(board: Board): { board: Board; movements: FallMovement[] } {
  const rows = board.length;
  if (rows === 0) return { board: [], movements: [] };
  const cols = board[0].length;

  const newBoard: Board = board.map((row) => [...row]);
  const movements: FallMovement[] = [];

  for (let col = 0; col < cols; col++) {
    // Collect non-null elements with their original row positions
    const nonNull: { row: number; value: Cell }[] = [];
    for (let row = 0; row < rows; row++) {
      if (board[row][col] !== null) {
        nonNull.push({ row, value: board[row][col] });
      }
    }

    // Fill column: top with nulls, bottom with non-null elements
    const nullCount = rows - nonNull.length;
    for (let row = 0; row < nullCount; row++) {
      newBoard[row][col] = null;
    }
    for (let i = 0; i < nonNull.length; i++) {
      const newRow = nullCount + i;
      newBoard[newRow][col] = nonNull[i].value;

      // Track movement if position changed
      if (nonNull[i].row !== newRow) {
        const val = nonNull[i].value;
        movements.push({
          from: { row: nonNull[i].row, col },
          to: { row: newRow, col },
          elementType: isNormalElement(val) ? val : -1,
        });
      }
    }
  }

  return { board: newBoard, movements };
}

/**
 * 填充空位：将棋盘中所有 null Cell 填充为随机 ElementType 或特殊方块。
 * 从上到下扫描，返回新棋盘和新生成 Cell 的坐标。
 * 当提供 phase 参数时，根据难度阶段概率生成特殊方块。
 *
 * @param board 当前棋盘（可能含 null）
 * @param typeCount 元素种类数（取值范围 [0, typeCount-1]）
 * @param phase 可选的难度阶段，用于决定是否生成特殊方块
 * @returns 新棋盘和新 Cell 坐标数组
 */
export function fillEmpty(board: Board, typeCount: number, phase?: DifficultyPhase): { board: Board; newCells: Position[] } {
  const newCells: Position[] = [];
  const newBoard: Board = board.map((row, r) =>
    row.map((cell, c) => {
      if (cell === null) {
        newCells.push({ row: r, col: c });
        if (phase) {
          const specialType = rollSpecialBlock(phase);
          if (specialType === 'lock') {
            return { type: 'lock' as const, slideCount: 0 };
          }
          if (specialType === 'ice') {
            return { type: 'ice' as const, innerElement: Math.floor(Math.random() * typeCount) };
          }
          if (specialType === 'bomb') {
            return { type: 'bomb' as const, countdown: 5 };
          }
        }
        return Math.floor(Math.random() * typeCount);
      }
      return cell;
    })
  );

  return { board: newBoard, newCells };
}

/**
 * 计算单次消除的得分。
 * 公式：消除元素数量 × 10 × combo 层级
 *
 * @param matchedCount 消除的元素数量
 * @param comboLevel 当前 combo 层级（≥1）
 * @returns 得分
 */
export function calculateScore(matchedCount: number, comboLevel: number): number {
  return matchedCount * 10 * comboLevel;
}

/** 最大 combo 层级上限，防止极端情况 */
const MAX_COMBO_LEVEL = 10;

/**
 * 完整消除流程：循环执行 匹配 → 消除 → 下落 → 填充，直到无匹配。
 * 记录每步的 EliminationStep（含 combo 层级），返回 ResolveResult。
 *
 * @param board 当前棋盘
 * @param typeCount 元素种类数
 * @returns 消除流程结果（步骤序列、最终棋盘、总得分）
 */
export function resolveBoard(board: Board, typeCount: number, phase?: DifficultyPhase): ResolveResult {
  const steps: EliminationStep[] = [];
  let currentBoard = board;
  let comboLevel = 0;

  while (true) {
    const matchSet = findMatches(currentBoard);
    if (matchSet.size === 0) break;

    comboLevel++;
    const effectiveCombo = Math.min(comboLevel, MAX_COMBO_LEVEL);

    // Convert Set<string> to Position[]
    const matches: Position[] = Array.from(matchSet).map((key) => {
      const [row, col] = key.split(',').map(Number);
      return { row, col };
    });

    const score = calculateScore(matches.length, effectiveCombo);

    currentBoard = removeMatches(currentBoard, matchSet);
    const specialResult = processSpecialBlockEffects(currentBoard, matchSet, typeCount);
    currentBoard = specialResult.board;
    const gravityResult = applyGravity(currentBoard);
    currentBoard = gravityResult.board;
    const fillResult = fillEmpty(currentBoard, typeCount, phase);
    currentBoard = fillResult.board;

    steps.push({
      matches,
      movements: gravityResult.movements,
      newCells: fillResult.newCells,
      boardAfter: currentBoard,
      score,
    });
  }

  const totalScore = steps.reduce((sum, step) => sum + step.score, 0);

  return {
    steps,
    finalBoard: currentBoard,
    totalScore,
  };
}
