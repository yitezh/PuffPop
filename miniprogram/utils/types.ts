/** 元素类型，用数字编号表示（0 ~ typeCount-1） */
export type ElementType = number;

/** 特殊方块类型 */
export type SpecialBlockType = 'lock' | 'ice' | 'bomb';

/** 锁定方块 */
export interface LockBlock {
  type: 'lock';
  slideCount: number;  // 被滑动经过的累计次数，达到 2 时解锁
}

/** 冰冻方块 */
export interface IceBlock {
  type: 'ice';
  innerElement: ElementType;  // 底层元素类型
}

/** 炸弹方块 */
export interface BombBlock {
  type: 'bomb';
  countdown: number;  // 倒计时，初始值 5，每次有效滑动 -1，到 0 游戏结束
}

/** 特殊方块联合类型 */
export type SpecialBlock = LockBlock | IceBlock | BombBlock;

/** 棋盘中的单个格子，null 表示空位（消除后待填充） */
export type Cell = ElementType | SpecialBlock | null;

/** 棋盘：二维数组，board[row][col] */
export type Board = Cell[][];

/** 坐标位置 */
export interface Position {
  row: number;
  col: number;
}

/** 下落动画描述 */
export interface FallMovement {
  from: Position;
  to: Position;
  elementType: ElementType;
}

/** 单次消除步骤的结果 */
export interface EliminationStep {
  matches: Position[];          // 被消除的格子坐标
  movements: FallMovement[];    // 下落动画
  newCells: Position[];         // 新生成的格子坐标
  boardAfter: Board;            // 该步骤完成后的棋盘
  score: number;                // 该步骤获得的分数
}

/** 完整消除流程结果（可能包含多次 combo） */
export interface ResolveResult {
  steps: EliminationStep[];     // 每一步消除的详情
  finalBoard: Board;            // 最终棋盘
  totalScore: number;           // 总得分（含 combo 加成）
}

/** 滑动操作 */
export interface SlideAction {
  direction: 'row' | 'column';
  index: number;                // 行号或列号
  offset: number;               // 移位格数（正数为右/下，负数为左/上）
}

/** 旧版关卡配置（无尽模式），重命名以兼容旧代码 */
export interface EndlessLevelConfig {
  levelId: number;              // 关卡编号，从 1 开始
  gridSize: number;             // 网格尺寸 N
  typeCount: number;            // 元素种类数
  targetScore: number;          // 目标分数
  maxMoves: number;             // 步数限制
}

/** 游戏状态（用于序列化/反序列化） */
export interface GameState {
  board: Board;
  score: number;
  remainingMoves: number;
  levelId: number;
  comboLevel: number;           // 当前 combo 层级（用于中途恢复）
}

/** 单个关卡的完成记录 */
export interface LevelResult {
  bestScore: number;
  stars: number;                // 1-3 星
}

/** 关卡进度（所有关卡的完成情况） */
export interface LevelProgress {
  highestUnlocked: number;      // 已解锁的最高关卡编号
  results: Record<number, LevelResult>;  // levelId → 完成记录
}

/** 难度阶段配置 */
export interface DifficultyPhase {
  typeCount: number;           // 当前元素种类数
  lockProbability: number;     // 锁定方块生成概率
  iceProbability: number;      // 冰冻方块生成概率
  bombProbability: number;     // 炸弹方块生成概率
}

/** 无尽模式游戏状态（用于序列化/反序列化） */
export interface EndlessGameState {
  board: Board;
  score: number;
  elapsedTime: number;         // 已用时间（秒）
}

/** 判断 Cell 是否为普通元素 */
export function isNormalElement(cell: Cell): cell is ElementType {
  return typeof cell === 'number';
}

/** 判断 Cell 是否为特殊方块 */
export function isSpecialBlock(cell: Cell): cell is SpecialBlock {
  return cell !== null && typeof cell === 'object';
}

/** 获取 Cell 的可匹配元素类型（用于匹配检测），特殊方块返回 null */
export function getMatchableType(cell: Cell): ElementType | null {
  if (typeof cell === 'number') return cell;
  return null;  // 特殊方块不参与匹配
}

// ============================================================
// 关卡模式类型定义（成语大侦探）
// ============================================================

/** 学段标识 */
export type SchoolStage = 'primary' | 'middle' | 'high';

/** 干扰字策略 */
export type FillerStrategy = 'random' | 'similar' | 'phonetic' | 'radical';

/** 线索类型：释义 或 典故出处 */
export type ClueType = 'definition' | 'origin';

/** 成语词条 */
export interface IdiomEntry {
  word: string;                 // 成语文字（4字）
  pinyin: string;               // 拼音
  explanation: string;          // 释义
  origin?: string;              // 典故/出处
}

/** 线索配置 */
export interface ClueConfig {
  idiomWord: string;            // 目标成语
  clueType: ClueType;          // 线索类型
  clueText: string;            // 线索文本（释义或典故）
  inkCoverage: number;         // 墨块覆盖率 0.0~1.0
}

/** 干扰字策略配置 */
export interface FillerStrategyConfig {
  primary: FillerStrategy;
  secondary?: {
    strategy: FillerStrategy;
    weight: number;             // 使用次要策略的概率 0.0~1.0
  };
}

/** 关卡模式棋盘格子 */
export interface LevelCell {
  char: string;                 // 汉字字符
  idiomId?: string;             // 所属成语（干扰字无此字段）
  charIndex?: number;           // 在成语中的位置 0~3（干扰字无此字段）
  eliminated: boolean;          // 是否已消除
}

/** 关卡模式棋盘 */
export type LevelBoard = LevelCell[][];

/** 关卡配置（关卡模式） */
export interface LevelConfig {
  levelId: number;              // 关卡编号
  stage: SchoolStage;           // 所属学段
  gridSize: number;             // 棋盘大小 4~8
  clues: ClueConfig[];          // 线索列表
  timeLimit: number;            // 限时秒数，0=无限时
  maxWrongAttempts: number;     // 最大错误次数（生命数）
  hintCount: number;            // 提示次数
  fillerStrategy: FillerStrategyConfig;
  title?: string;               // 关卡标题
  isMilestone?: boolean;        // 是否为里程碑关卡
}

/** 关卡模式游戏状态 */
export interface LevelGameState {
  stage: SchoolStage;
  levelId: number;
  board: LevelBoard;
  elapsedTime: number;          // 已用时间（秒）
  remainingTime: number;        // 剩余时间（秒）
  wrongAttempts: number;        // 错误次数
  hintsRemaining: number;       // 剩余提示次数
  currentClueIndex: number;     // 当前线索索引
  matchedIdioms: string[];      // 已匹配的成语列表
  selectedCells: Position[];    // 当前选中的格子
}

/** 单个学段的进度 */
export interface StageProgress {
  highestUnlocked: number;      // 已解锁的最高关卡编号
  passedLevels: number[];       // 已通关的关卡编号列表
}

/** 关卡模式总进度 */
export interface LevelModeProgress {
  unlockedStages: SchoolStage[];                    // 已解锁的学段
  stageProgress: Record<SchoolStage, StageProgress>; // 各学段进度
}

/** 学段信息（用于 UI 展示） */
export interface StageInfo {
  stage: SchoolStage;
  name: string;                 // 显示名称（如"小学篇"）
  unlocked: boolean;
  totalLevels: number;
  passedLevels: number;
  collectedIdioms: number;
  totalIdioms: number;
}

/** 已收集的成语 */
export interface CollectedIdiom {
  word: string;
  pinyin: string;
  explanation: string;
  origin?: string;
  firstCollectedAt: number;     // 首次收集时间戳
  collectedCount: number;       // 收集次数
  stage: SchoolStage;           // 收集时所在学段
}

/** 成语收集册 */
export interface IdiomCollection {
  idioms: Record<string, CollectedIdiom>;  // word → CollectedIdiom
  totalCount: number;
}

/** 提示类型 */
export type HintType = 'reduceInk' | 'highlightFirst';

/** 提示动作 */
export interface HintAction {
  type: HintType;
  /** reduceInk: 新的 inkCoverage 值；highlightFirst: 首字在棋盘上的位置 */
  payload: number | Position;
}
