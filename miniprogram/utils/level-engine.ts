import {
  SchoolStage,
  ClueType,
  IdiomEntry,
  ClueConfig,
  LevelCell,
  LevelBoard,
  LevelConfig,
  LevelGameState,
  StageProgress,
  HintAction,
  Position,
} from './types';

// ============================================================
// 点选验证类型
// ============================================================

export type ValidationResult =
  | { valid: true; idiomWord: string }
  | { valid: false; reason: 'not_idiom' | 'wrong_idiom'; message: string };
import { LevelTemplate } from './level-templates';
import { generateFillers, validateAndFixConflicts } from './filler-generator';

// ============================================================
// 内部辅助函数
// ============================================================

/**
 * Fisher-Yates 洗牌算法（原地打乱数组）
 */
function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 生成 gridSize × gridSize 的所有坐标位置
 */
function getAllPositions(gridSize: number): Position[] {
  const positions: Position[] = [];
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      positions.push({ row, col });
    }
  }
  return positions;
}

/**
 * 创建空的 LevelBoard（gridSize × gridSize）
 */
function createEmptyLevelBoard(gridSize: number): LevelBoard {
  const board: LevelBoard = [];
  for (let row = 0; row < gridSize; row++) {
    const rowArr: LevelCell[] = [];
    for (let col = 0; col < gridSize; col++) {
      rowArr.push({ char: '', eliminated: false });
    }
    board.push(rowArr);
  }
  return board;
}

// ============================================================
// 成语随机抽取
// ============================================================

/**
 * 从成语列表中随机抽取指定数量的成语
 *
 * @param idiomList - 完整成语列表
 * @param count - 需要抽取的数量
 * @param usedIdioms - 已使用过的成语集合（可选，用于过滤）
 * @returns 抽取的成语条目数组
 */
export function pickIdioms(
  idiomList: IdiomEntry[],
  count: number,
  usedIdioms?: Set<string>
): IdiomEntry[] {
  // 1. 过滤掉已用过的成语
  const available = usedIdioms
    ? idiomList.filter(e => !usedIdioms.has(e.word))
    : [...idiomList];

  // 2. 随机打乱
  shuffle(available);

  // 3. 取前 count 个
  return available.slice(0, count);
}

// ============================================================
// 拼音首字母生成
// ============================================================

/**
 * 从拼音字符串中提取每个音节的首字母并大写拼接
 *
 * @example generatePinyinInitials("yī xīn yī yì") → "YXYY"
 * @example generatePinyinInitials("huà shé tiān zú") → "HSTZ"
 */
export function generatePinyinInitials(pinyin: string): string {
  if (!pinyin || !pinyin.trim()) return '';

  return pinyin
    .trim()
    .split(/\s+/)
    .map(syllable => syllable.charAt(0).toUpperCase())
    .join('');
}

// ============================================================
// 棋盘生成
// ============================================================

/**
 * 根据模板和成语列表生成完整的关卡配置和棋盘
 *
 * @param template - 关卡参数模板
 * @param stage - 学段标识
 * @param clueType - 线索类型
 * @param idiomList - 该学段的完整成语列表
 * @param idiomDict - 成语词典（用于冲突校验）
 * @param usedIdioms - 已使用过的成语集合（可选）
 * @returns 关卡配置和棋盘
 */
export function generateLevel(
  template: LevelTemplate,
  stage: SchoolStage,
  clueType: ClueType,
  idiomList: IdiomEntry[],
  idiomDict: Set<string>,
  usedIdioms?: Set<string>
): { config: LevelConfig; board: LevelBoard } {
  const { gridSize, idiomCount } = template;

  // 1. 随机抽取成语
  const idioms = pickIdioms(idiomList, idiomCount, usedIdioms);

  // 2. 创建空棋盘
  const board = createEmptyLevelBoard(gridSize);

  // 3. 收集所有目标字符
  const targetChars: Array<{ char: string; idiomWord: string; charIndex: number }> = [];
  for (const idiom of idioms) {
    const chars = [...idiom.word];
    chars.forEach((ch, idx) => {
      targetChars.push({ char: ch, idiomWord: idiom.word, charIndex: idx });
    });
  }

  // 4. 收集所有位置并随机打乱
  const allPositions = getAllPositions(gridSize);
  shuffle(allPositions);

  // 5. 放置目标字符
  for (let i = 0; i < targetChars.length; i++) {
    const pos = allPositions[i];
    const tc = targetChars[i];
    board[pos.row][pos.col] = {
      char: tc.char,
      idiomId: tc.idiomWord,
      charIndex: tc.charIndex,
      eliminated: false,
    };
  }

  // 6. 生成干扰字填充剩余位置
  const fillerCount = gridSize * gridSize - targetChars.length;
  const targetCharSet = targetChars.map(tc => tc.char);
  const fillers = generateFillers(targetCharSet, template.fillerStrategy, fillerCount, idiomDict);

  let fillerIdx = 0;
  for (let i = targetChars.length; i < allPositions.length; i++) {
    const pos = allPositions[i];
    board[pos.row][pos.col] = {
      char: fillers[fillerIdx++],
      eliminated: false,
    };
  }

  // 7. 冲突校验 — 确保干扰字不与目标字意外组成其他合法成语
  validateAndFixConflicts(board, idioms.map(i => i.word), idiomDict);

  // 8. 构建线索配置
  const clues: ClueConfig[] = idioms.map(idiom => ({
    idiomWord: idiom.word,
    clueType,
    clueText: clueType === 'origin'
      ? (idiom.origin || idiom.explanation)
      : idiom.explanation,
    inkCoverage: template.inkCoverage,
  }));

  // 9. 构建关卡配置
  const config: LevelConfig = {
    levelId: template.levelId,
    stage,
    gridSize,
    clues,
    timeLimit: template.timeLimit,
    maxWrongAttempts: template.maxWrongAttempts,
    hintCount: template.hintCount,
    fillerStrategy: template.fillerStrategy,
    title: template.title,
    isMilestone: template.isMilestone,
  };

  return { config, board };
}

// ============================================================
// 点选验证
// ============================================================

/**
 * 验证玩家点选的格子是否组成当前目标成语
 *
 * @param board - 当前棋盘
 * @param selectedCells - 玩家按顺序选中的格子位置列表
 * @param currentIdiomWord - 当前目标成语
 * @param idiomDict - 成语词典（用于判断是否为合法成语）
 * @returns 验证结果
 */
export function validateSelection(
  board: LevelBoard,
  selectedCells: Position[],
  currentIdiomWord: string,
  idiomDict: Set<string>
): ValidationResult {
  if (selectedCells.length !== 4) {
    return { valid: false, reason: 'not_idiom', message: '请选择4个字' };
  }

  // 检查选中的 4 个字是否恰好是当前目标成语的 4 个字（不要求顺序）
  const selectedChars = selectedCells.map(pos => board[pos.row][pos.col]);
  const targetChars = [...currentIdiomWord];

  // 检查每个选中格子是否属于当前目标成语
  const allBelongToTarget = selectedChars.every(
    cell => cell.idiomId === currentIdiomWord
  );
  if (allBelongToTarget) {
    return { valid: true, idiomWord: currentIdiomWord };
  }

  // 按选择顺序拼接，检查是否组成其他成语
  const word = selectedChars.map(c => c.char).join('');
  if (idiomDict.has(word)) {
    return {
      valid: false,
      reason: 'wrong_idiom',
      message: '这个成语存在，但不是当前线索的答案哦',
    };
  }

  // 也检查排序后是否匹配（不按顺序选的情况）
  const sortedSelected = [...selectedChars].map(c => c.char).sort().join('');
  const sortedTarget = [...targetChars].sort().join('');
  if (sortedSelected === sortedTarget) {
    return { valid: true, idiomWord: currentIdiomWord };
  }

  return {
    valid: false,
    reason: 'not_idiom',
    message: '这不是一个成语，再想想',
  };
}

// ============================================================
// 消除格子
// ============================================================

/**
 * 将指定位置的格子标记为已消除
 *
 * @param board - 当前棋盘（会被原地修改）
 * @param positions - 需要消除的格子位置列表
 */
export function eliminateCells(board: LevelBoard, positions: Position[]): void {
  for (const pos of positions) {
    board[pos.row][pos.col].eliminated = true;
  }
}

// ============================================================
// 通关判定
// ============================================================

/** 关卡状态类型 */
export type LevelStatus = 'playing' | 'passed' | { failed: 'timeout' | 'noLives' };

/**
 * 判定当前关卡状态：通关、失败或进行中
 *
 * @param state - 当前关卡游戏状态
 * @param config - 关卡配置
 * @returns 关卡状态
 */
export function checkLevelStatus(state: LevelGameState, config: LevelConfig): LevelStatus {
  // 所有目标成语已匹配 → 通关
  if (state.matchedIdioms.length >= config.clues.length) {
    return 'passed';
  }

  // 错误次数达到上限 → 生命耗尽失败
  if (state.wrongAttempts >= config.maxWrongAttempts) {
    return { failed: 'noLives' };
  }

  // 限时关卡且时间耗尽 → 超时失败
  if (config.timeLimit > 0 && state.remainingTime <= 0) {
    return { failed: 'timeout' };
  }

  return 'playing';
}

// ============================================================
// 提示系统
// ============================================================

/**
 * 获取提示动作
 *
 * @param state - 当前关卡游戏状态
 * @param board - 当前棋盘
 * @param clueConfig - 当前线索配置
 * @param hintUsedForCurrentIdiom - 当前成语是否已使用过第一层提示
 * @returns 提示动作
 */
export function getHintAction(
  state: LevelGameState,
  board: LevelBoard,
  clueConfig: ClueConfig,
  hintUsedForCurrentIdiom: boolean
): HintAction {
  if (!hintUsedForCurrentIdiom) {
    // 第一层提示：减少墨块覆盖率（减半）
    return {
      type: 'reduceInk',
      payload: clueConfig.inkCoverage * 0.5,
    };
  }

  // 第二层提示：高亮首字位置
  // 在棋盘上找到当前成语 charIndex=0 的格子位置
  const idiomWord = clueConfig.idiomWord;
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];
      if (cell.idiomId === idiomWord && cell.charIndex === 0) {
        return {
          type: 'highlightFirst',
          payload: { row, col },
        };
      }
    }
  }

  // 兜底：如果找不到（理论上不应发生），返回减少墨块
  return {
    type: 'reduceInk',
    payload: clueConfig.inkCoverage * 0.5,
  };
}

// ============================================================
// 关卡解锁逻辑
// ============================================================

/**
 * 更新学段进度：解锁下一关并记录通关
 *
 * @param progress - 当前学段进度
 * @param levelId - 刚通关的关卡编号
 * @returns 更新后的学段进度
 */
export function updateUnlockProgress(progress: StageProgress, levelId: number): StageProgress {
  const newProgress = {
    highestUnlocked: progress.highestUnlocked,
    passedLevels: [...progress.passedLevels],
  };

  // 解锁下一关
  if (levelId >= newProgress.highestUnlocked) {
    newProgress.highestUnlocked = levelId + 1;
  }

  // 记录通关
  if (!newProgress.passedLevels.includes(levelId)) {
    newProgress.passedLevels.push(levelId);
  }

  return newProgress;
}
