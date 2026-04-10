# 技术设计文档 — 成语大侦探（Idiom Detective）

## Overview

本设计文档描述「成语大侦探」从旧版水果滑动三消到「释义猜词 + 点选消除」的全面重构方案。核心变更包括：

1. **玩法重构**：从滑动行列消除改为点选 4 字组成成语
2. **关卡参数模板化**：不手工配置每关用哪些成语，而是用参数模板 + 随机生成，每关只定义参数（棋盘大小、目标成语数、inkCoverage、干扰字策略、限时、生命数、提示次数），成语从对应学段列表随机抽取
3. **线索面板 + 墨块覆盖**：线索面板同时展示释义/典故文本和被不规则墨块遮挡的成语原文
4. **三学段体系**：小学/初中/高中，每学段 5~10 关参数模板，引擎根据模板自动生成关卡内容
5. **成语收集册**：取代星级评价，作为核心激励系统

### 与旧版的关键差异

| 维度 | 旧版 | 新版 |
|------|------|------|
| 核心操作 | 滑动行/列对齐三消 | 阅读线索 → 回忆成语 → 点选 4 字 |
| 棋盘数据 | `Board = Cell[][]`（数字/特殊方块） | `LevelBoard = LevelCell[][]`（汉字格子） |
| 关卡配置 | 手工 JSON 配置每关成语 | 参数模板 + 随机生成 |
| 消除条件 | ≥4 连续相同元素 | 按正确字序点选 4 字匹配目标成语 |
| 填充机制 | 消除后下落 + 填充 | 消除后格子变空，不填充 |
| 难度控制 | 特殊方块（锁定/冰冻/炸弹） | 线索类型 + 干扰字策略 + inkCoverage |

## Architecture

### 整体架构

```mermaid
graph TB
    subgraph Pages
        Index[首页<br/>pages/index]
        StageSelect[学段选择页<br/>pages/stage-select]
        LevelSelect[关卡列表页<br/>pages/level-select]
        GamePage[游戏页<br/>pages/game]
        Collection[收集册页<br/>pages/collection]
    end

    subgraph Components
        CluePanel[clue-panel<br/>线索面板]
        GameBoard[game-board<br/>棋盘组件]
        GameCell[game-cell<br/>格子组件]
        IdiomReveal[idiom-reveal<br/>成语展示弹窗]
        ScorePanel[score-panel<br/>状态面板]
        ResultDialog[result-dialog<br/>结果弹窗]
    end

    subgraph Engine["核心引擎 (utils/)"]
        LevelEngine[level-engine.ts<br/>关卡引擎]
        LevelTemplate[level-templates.ts<br/>关卡参数模板]
        FillerGen[filler-generator.ts<br/>干扰字生成]
        Storage[storage.ts<br/>存储模块]
        Types[types.ts<br/>类型定义]
    end

    subgraph Data["数据文件"]
        PrimaryList[小学列表.json]
        MiddleList[初中列表.json]
        HighList[高中列表.json]
    end

    Index --> StageSelect
    StageSelect --> LevelSelect
    LevelSelect --> GamePage
    Index --> Collection

    GamePage --> CluePanel
    GamePage --> GameBoard
    GamePage --> IdiomReveal
    GamePage --> ScorePanel
    GamePage --> ResultDialog
    GameBoard --> GameCell

    GamePage --> LevelEngine
    LevelEngine --> LevelTemplate
    LevelEngine --> FillerGen
    LevelEngine --> Types
    GamePage --> Storage

    LevelEngine --> PrimaryList
    LevelEngine --> MiddleList
    LevelEngine --> HighList
```

### 导航流程

```
首页 (index)
├── 关卡模式 → 学段选择页 (stage-select)
│   ├── 小学篇 → 关卡列表页 (level-select?stage=primary)
│   │   └── 关卡 N → 游戏页 (game?stage=primary&level=N)
│   ├── 初中篇 → 关卡列表页 (level-select?stage=middle)
│   │   └── 关卡 N → 游戏页 (game?stage=middle&level=N)
│   └── 高中篇 → 关卡列表页 (level-select?stage=high)
│       └── 关卡 N → 游戏页 (game?stage=high&level=N)
└── 成语收集册 → 收集册页 (collection)
```

### 页面路由配置

`app.json` 新增页面：

```json
{
  "pages": [
    "pages/index/index",
    "pages/stage-select/stage-select",
    "pages/level-select/level-select",
    "pages/game/game",
    "pages/collection/collection"
  ]
}
```

## Components and Interfaces

### 模块职责划分

#### 1. `utils/types.ts` — 类型定义扩展

在现有类型基础上新增关卡模式所需的全部类型。保留旧版无尽模式类型不删除（向后兼容）。

#### 2. `utils/level-templates.ts` — 关卡参数模板（新建）

核心设计决策：**不手工配置每关用哪些成语**，而是定义参数模板数组，引擎根据模板自动生成关卡内容。

```typescript
/** 关卡参数模板 — 定义一关的所有参数，但不指定具体成语 */
export interface LevelTemplate {
  levelId: number;
  gridSize: number;               // 棋盘大小 4~8
  idiomCount: number;             // 目标成语数量
  timeLimit: number;              // 限时秒数，0=无限时
  maxWrongAttempts: number;       // 最大错误次数（生命数）
  hintCount: number;              // 提示次数
  fillerStrategy: FillerStrategyConfig;
  inkCoverage: number;            // 墨块覆盖率 0.0~1.0
  title?: string;
  isMilestone?: boolean;
}

/** 学段模板集合 */
export interface StageTemplates {
  stage: SchoolStage;
  clueType: ClueType;             // 该学段统一的线索类型
  templates: LevelTemplate[];     // 该学段的所有关卡模板
}
```

每个学段先定义 5~10 个模板，后期通过调参数扩展。

#### 3. `utils/level-engine.ts` — 关卡引擎（新建）

纯函数模块，不依赖 wx API。核心职责：

- `generateLevel(template, idiomList, idiomDict)` — 根据模板 + 成语列表生成完整 LevelConfig 和 LevelBoard
- `validateSelection(board, selectedCells, currentIdiom, idiomDict)` — 验证点选结果
- `eliminateCells(board, positions)` — 消除格子
- `checkLevelStatus(state)` — 判定通关/失败
- `getHintAction(state, clueConfig)` — 获取提示动作
- `generatePinyinInitials(pinyin)` — 从拼音生成首字母

#### 4. `utils/filler-generator.ts` — 干扰字生成（新建）

- `generateFillers(targetChars, strategy, count, idiomDict)` — 生成干扰字
- `validateNoConflict(allChars, targetIdioms, idiomDict)` — 冲突校验
- 内置常用汉字表（random 策略）
- 形近字/同音字/偏旁映射表（后续扩展，初期 similar/phonetic/radical 可降级为 random）

#### 5. `utils/storage.ts` — 存储模块扩展

新增关卡模式存储函数，保留旧版无尽模式函数：

- `saveLevelModeProgress(progress)` / `loadLevelModeProgress()`
- `saveLevelGameState(state)` / `loadLevelGameState(stage, levelId)`
- `clearLevelGameState(stage, levelId)`
- `addToCollection(idiom, stage)` / `loadCollection()`
- 序列化/反序列化纯函数（可测试）

### 组件接口设计

#### clue-panel（新增）

```typescript
// Properties
{
  clueText: string;           // 线索文本（释义或典故）
  clueType: ClueType;         // 'definition' | 'origin'
  idiomText: string;          // 被墨块覆盖的 4 字成语
  inkCoverage: number;        // 0.0~1.0 墨块覆盖率
  revealed: boolean;          // 墨块是否已消散
  currentIndex: number;       // 当前第 N 个（0-based）
  totalCount: number;         // 总共 M 个
}
// Events: 无（纯展示组件）
```

墨块实现方案：
- 使用 Canvas 2D 绘制不规则墨色色块覆盖在成语文字上方
- `inkCoverage` 控制墨块数量和大小：coverage 越高，墨块越多越大，缝隙越少
- 墨块形状通过随机贝塞尔曲线生成，不与单个字符边界对齐
- 消散动画：墨块逐个淡出 + 缩小，露出底层文字

#### idiom-reveal（新增）

```typescript
// Properties
{
  idiom: string;
  pinyin: string;
  explanation: string;
  origin?: string;
  visible: boolean;
}
// Events
{
  continue: void;             // 玩家点击"继续"
}
```

#### game-board 改造

新增点选模式支持，保留旧版滑动模式代码（通过 `mode` 属性切换）：

```typescript
// 新增 Properties
{
  mode: 'slide' | 'tap';     // 交互模式
  levelBoard: LevelCell[][];  // 关卡模式棋盘数据
  selectedCells: Position[];  // 当前选中的格子
}
// 新增 Events
{
  cellTap: { row: number, col: number };  // 格子点击事件
}
```

#### game-cell 改造

新增关卡模式渲染支持：

```typescript
// 新增 Properties
{
  mode: 'endless' | 'level';  // 渲染模式
  char: string;                // 汉字字符
  cellState: 'normal' | 'selected' | 'eliminating' | 'empty';
  selectionOrder: number;      // 选中序号 0=未选中, 1~4=序号
  eliminated: boolean;
}
```

#### score-panel 改造

```typescript
// 新增 Properties
{
  mode: 'endless' | 'level';
  lives: number;               // 剩余生命数（❤️）
  maxLives: number;
  remainingTime: number;       // 剩余秒数
  showTimer: boolean;          // 是否显示计时器
}
```

## Data Models

### 关卡参数模板设计

核心设计决策：**参数模板 + 随机生成**，不手工配置每关用哪些成语。

#### 模板结构

```typescript
// 小学篇模板示例（5~10 关）
const PRIMARY_TEMPLATES: LevelTemplate[] = [
  // 新手村
  { levelId: 1, gridSize: 4, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.3, title: '初识成语' },
  { levelId: 2, gridSize: 4, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.35 },
  // 入门期
  { levelId: 3, gridSize: 5, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.4 },
  { levelId: 4, gridSize: 5, idiomCount: 2, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.4 },
  // 成长期
  { levelId: 5, gridSize: 5, idiomCount: 2, timeLimit: 120, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.45 },
  // 进阶期
  { levelId: 6, gridSize: 6, idiomCount: 2, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.5 },
  { levelId: 7, gridSize: 6, idiomCount: 3, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.5 },
  // 挑战期
  { levelId: 8, gridSize: 6, idiomCount: 3, timeLimit: 60, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic' }, inkCoverage: 0.5 },
];
```

#### 关卡生成流程

```mermaid
sequenceDiagram
    participant P as Game Page
    participant E as Level Engine
    participant T as Level Templates
    participant D as 成语列表 JSON

    P->>E: generateLevel(stage, levelId)
    E->>T: getTemplate(stage, levelId)
    T-->>E: LevelTemplate
    E->>D: loadIdiomList(stage)
    D-->>E: IdiomEntry[]
    E->>E: 随机抽取 idiomCount 个成语
    E->>E: 生成 ClueConfig[]（含 inkCoverage）
    E->>E: 创建空棋盘 gridSize × gridSize
    E->>E: 随机放置目标成语字符
    E->>E: 生成干扰字填充剩余格子
    E->>E: 冲突校验（干扰字不组成意外成语）
    E-->>P: { levelConfig, board }
```

#### 成语随机抽取规则

```typescript
function pickIdioms(
  idiomList: IdiomEntry[],
  count: number,
  usedIdioms: Set<string>  // 本次游戏会话中已用过的成语
): IdiomEntry[] {
  // 1. 过滤掉已用过的成语
  const available = idiomList.filter(e => !usedIdioms.has(e.word));
  // 2. 随机打乱
  shuffle(available);
  // 3. 取前 count 个
  return available.slice(0, count);
}
```

### 棋盘随机生成算法

```typescript
function generateLevelBoard(
  template: LevelTemplate,
  idioms: IdiomEntry[],
  clueType: ClueType,
  idiomDict: Set<string>
): { board: LevelBoard; config: LevelConfig } {

  const { gridSize, idiomCount } = template;
  const board: LevelBoard = createEmptyLevelBoard(gridSize);

  // 1. 收集所有目标字符
  const targetChars: Array<{ char: string; idiomWord: string; charIndex: number }> = [];
  for (const idiom of idioms) {
    const chars = [...idiom.word];
    chars.forEach((ch, idx) => {
      targetChars.push({ char: ch, idiomWord: idiom.word, charIndex: idx });
    });
  }

  // 2. 收集所有空位并随机打乱
  const allPositions = getAllPositions(gridSize);
  shuffle(allPositions);

  // 3. 放置目标字符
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

  // 4. 生成干扰字填充剩余位置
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

  // 5. 冲突校验 — 确保干扰字不与目标字意外组成其他合法成语
  // 如果冲突，替换冲突干扰字并重试（最多 10 次）
  validateAndFixConflicts(board, idioms.map(i => i.word), idiomDict);

  // 6. 构建 LevelConfig
  const clues: ClueConfig[] = idioms.map(idiom => ({
    idiomWord: idiom.word,
    clueType,
    clueText: clueType === 'origin' ? (idiom.origin || idiom.explanation) : idiom.explanation,
    inkCoverage: template.inkCoverage,
  }));

  const config: LevelConfig = {
    levelId: template.levelId,
    stage: template.stage,
    gridSize,
    clues,
    timeLimit: template.timeLimit,
    maxWrongAttempts: template.maxWrongAttempts,
    hintCount: template.hintCount,
    fillerStrategy: template.fillerStrategy,
    title: template.title,
    isMilestone: template.isMilestone,
  };

  return { board, config };
}
```

### 点选验证逻辑

```typescript
type ValidationResult =
  | { valid: true; idiomWord: string }
  | { valid: false; reason: 'not_idiom' | 'wrong_idiom'; message: string };

function validateSelection(
  board: LevelBoard,
  selectedCells: Position[],
  currentIdiomWord: string,
  idiomDict: Set<string>
): ValidationResult {
  if (selectedCells.length !== 4) {
    return { valid: false, reason: 'not_idiom', message: '请选择4个字' };
  }

  // 按选择顺序拼接字符
  const word = selectedCells
    .map(pos => board[pos.row][pos.col].char)
    .join('');

  if (word === currentIdiomWord) {
    return { valid: true, idiomWord: word };
  }

  if (idiomDict.has(word)) {
    return {
      valid: false,
      reason: 'wrong_idiom',
      message: '这个成语存在，但不是当前线索的答案哦',
    };
  }

  return {
    valid: false,
    reason: 'not_idiom',
    message: '这不是一个成语，再想想',
  };
}
```

### 干扰字生成策略

```typescript
function generateFillers(
  targetChars: string[],
  strategy: FillerStrategyConfig,
  count: number,
  idiomDict: Set<string>
): string[] {
  const result: string[] = [];

  for (let i = 0; i < count; i++) {
    const useSecondary = strategy.secondary
      && Math.random() < strategy.secondary.weight;

    const strat = useSecondary
      ? strategy.secondary!.strategy
      : strategy.primary;

    result.push(getFillerChar(strat, targetChars));
  }

  return result;
}

function getFillerChar(strategy: FillerStrategy, targetChars: string[]): string {
  switch (strategy) {
    case 'random':
      return pickFromCommonChars(targetChars);
    case 'similar':
      return pickSimilarChar(targetChars);
    case 'phonetic':
      return pickPhoneticChar(targetChars);
    case 'radical':
      return pickRadicalChar(targetChars);
  }
}
```

干扰字防冲突校验：

```typescript
function validateAndFixConflicts(
  board: LevelBoard,
  targetIdioms: string[],
  idiomDict: Set<string>,
  maxRetries = 10
): void {
  for (let retry = 0; retry < maxRetries; retry++) {
    const allChars = getAllCharsOnBoard(board);
    const conflict = findConflictIdiom(allChars, targetIdioms, idiomDict);
    if (!conflict) return; // 无冲突

    // 替换冲突中的一个干扰字
    replaceConflictFiller(board, conflict, targetIdioms);
  }
}

// 优化：只检查以成语库中某个成语首字开头的组合
function findConflictIdiom(
  allChars: Map<string, Position[]>,
  targetIdioms: string[],
  idiomDict: Set<string>
): string | null {
  // 遍历成语字典中的首字
  // 检查棋盘上是否存在该首字
  // 如果存在，检查棋盘上是否能组成该成语的全部 4 字
  // 如果能且不在 targetIdioms 中，返回冲突成语
  // ...
  return null;
}
```

### 墨块覆盖实现方案

线索面板中成语原文上方的墨块覆盖使用 Canvas 2D 实现：

```
┌─────────────────────────────────────────────┐
│  线索文本区域          │  成语文字区域        │
│                       │  ┌──┬──┬──┬──┐      │
│  "比喻做多余的事，     │  │画│蛇│添│足│      │
│   反而弄巧成拙。"      │  └──┴──┴──┴──┘      │
│                       │  ↑ 上方覆盖墨块       │
│                       │  (Canvas 2D 绘制)     │
└─────────────────────────────────────────────┘
```

墨块生成算法：

```typescript
interface InkBlob {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  rotation: number;
  opacity: number;
}

function generateInkBlobs(
  width: number,
  height: number,
  coverage: number  // 0.0~1.0
): InkBlob[] {
  // coverage 越高 → 墨块越多越大 → 缝隙越少
  const blobCount = Math.floor(3 + coverage * 8);  // 3~11 个墨块
  const blobs: InkBlob[] = [];

  for (let i = 0; i < blobCount; i++) {
    blobs.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radiusX: (0.15 + coverage * 0.25) * width * (0.5 + Math.random()),
      radiusY: (0.2 + coverage * 0.3) * height * (0.5 + Math.random()),
      rotation: Math.random() * Math.PI,
      opacity: 0.85 + Math.random() * 0.15,
    });
  }

  return blobs;
}
```

Canvas 绘制：
- 每个墨块用 `ellipse()` + 随机旋转绘制
- 填充色为深墨色 `rgba(20, 15, 10, opacity)`
- 边缘用 `shadowBlur` 模拟墨渍晕染
- 消散动画：逐个墨块 `opacity` 从 1→0 + `scale` 从 1→0.3，间隔 100ms

### 存储方案

```typescript
// Storage Keys
const LEVEL_MODE_PROGRESS_KEY = 'LEVEL_MODE_PROGRESS';
const LEVEL_GAME_STATE_PREFIX = 'LEVEL_GAME_STATE_';  // + stage_levelId
const IDIOM_COLLECTION_KEY = 'IDIOM_COLLECTION';

// 序列化/反序列化（纯函数，可测试）
export function serializeLevelModeProgress(p: LevelModeProgress): string;
export function deserializeLevelModeProgress(json: string): LevelModeProgress | null;
export function serializeLevelGameState(s: LevelGameState): string;
export function deserializeLevelGameState(json: string): LevelGameState | null;

// wx API 封装
export function saveLevelModeProgress(progress: LevelModeProgress): void {
  wx.setStorageSync(LEVEL_MODE_PROGRESS_KEY, serializeLevelModeProgress(progress));
}

export function loadLevelModeProgress(): LevelModeProgress {
  try {
    const json = wx.getStorageSync(LEVEL_MODE_PROGRESS_KEY);
    if (!json) return DEFAULT_LEVEL_MODE_PROGRESS;
    return deserializeLevelModeProgress(json) ?? DEFAULT_LEVEL_MODE_PROGRESS;
  } catch {
    return DEFAULT_LEVEL_MODE_PROGRESS;
  }
}

export function saveLevelGameState(state: LevelGameState): void {
  const key = `${LEVEL_GAME_STATE_PREFIX}${state.stage}_${state.levelId}`;
  wx.setStorageSync(key, serializeLevelGameState(state));
}

export function loadLevelGameState(stage: SchoolStage, levelId: number): LevelGameState | null {
  try {
    const key = `${LEVEL_GAME_STATE_PREFIX}${stage}_${levelId}`;
    const json = wx.getStorageSync(key);
    if (!json) return null;
    return deserializeLevelGameState(json);
  } catch {
    return null;
  }
}
```

### 核心数据流

```mermaid
sequenceDiagram
    participant U as 玩家
    participant GP as Game Page
    participant GB as Game Board
    participant LE as Level Engine
    participant ST as Storage

    Note over GP: 进入关卡
    GP->>LE: generateLevel(stage, levelId)
    LE-->>GP: { config, board }
    GP->>GB: setData({ levelBoard, mode: 'tap' })

    Note over U: 点选格子
    U->>GB: 点击格子 (row, col)
    GB->>GP: cellTap({ row, col })
    GP->>GP: 更新 selectedCells

    Note over GP: 选满 4 个
    GP->>LE: validateSelection(board, selectedCells, currentIdiom, dict)
    alt 正确
        LE-->>GP: { valid: true }
        GP->>GP: 消除动画 + 弹出 idiom-reveal
        GP->>ST: addToCollection(idiom)
        GP->>GP: 推进到下一条线索
    else 错误
        LE-->>GP: { valid: false, message }
        GP->>GP: wrongAttempts++ + 错误反馈
    end

    Note over GP: 离开页面
    GP->>ST: saveLevelGameState(state)
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Board generation invariants

*For any* valid LevelTemplate with gridSize N and idiomCount K, and any idiom list with at least K entries, the generated LevelBoard SHALL have dimensions N×N, contain exactly K×4 cells with non-undefined `idiomId`, and every such cell SHALL have `charIndex` in 0~3 with the 4 chars of each idiom all present on the board.

**Validates: Requirements 2.1, 2.2**

### Property 2: Filler count correctness

*For any* valid LevelTemplate with gridSize N and idiomCount K, the generated board SHALL contain exactly N×N - K×4 filler cells (cells with undefined `idiomId`), and each filler cell SHALL contain a non-empty Chinese character string.

**Validates: Requirements 2.3**

### Property 3: No accidental idiom formation

*For any* generated LevelBoard, extracting all possible 4-character combinations from the board and checking against the idiom dictionary SHALL NOT produce any valid idiom that is not in the target idiom list.

**Validates: Requirements 2.9**

### Property 4: Selection state management

*For any* LevelBoard and selectedCells list: (a) tapping an un-eliminated, unselected cell adds it to selectedCells (length increases by 1); (b) tapping an already-selected cell removes it from selectedCells (length decreases by 1); (c) tapping an eliminated cell leaves selectedCells unchanged.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 5: Correct selection eliminates cells

*For any* LevelBoard with a target idiom at currentClueIndex, selecting the 4 cells containing that idiom's characters in correct order (charIndex 0,1,2,3) SHALL result in all 4 cells being marked `eliminated = true`.

**Validates: Requirements 3.5**

### Property 6: Incorrect selection increments wrong attempts

*For any* LevelBoard and any 4-cell selection that does not match the current target idiom in order, `wrongAttempts` SHALL increase by 1 and `selectedCells` SHALL be cleared. If the 4 chars form a valid idiom (but not the current target), the message SHALL be "这个成语存在，但不是当前线索的答案哦"; otherwise "这不是一个成语，再想想".

**Validates: Requirements 3.6, 3.7**

### Property 7: Level status determination

*For any* LevelGameState: (a) if all target idioms are in `matchedIdioms`, status SHALL be "passed"; (b) if `remainingTime` = 0 and `timeLimit` > 0 and unmatched idioms remain, status SHALL be "failed" with reason "timeout"; (c) if `wrongAttempts` >= `maxWrongAttempts`, status SHALL be "failed" with reason "noLives".

**Validates: Requirements 6.1, 6.3, 6.4**

### Property 8: Level unlock progression

*For any* level N that is passed within a stage, `StageProgress.highestUnlocked` SHALL be at least N+1.

**Validates: Requirements 6.6, 8.6**

### Property 9: Collection update completeness

*For any* idiom that is successfully eliminated, the resulting `IdiomCollection` entry SHALL contain the idiom's `word`, `pinyin`, `explanation`, `origin` (if available), a valid `firstCollectedAt` timestamp, a `collectedCount` >= 1, and the correct `stage`. If the idiom was already collected, `collectedCount` SHALL increase by 1 and `firstCollectedAt` SHALL remain unchanged.

**Validates: Requirements 9.1**

### Property 10: Pinyin initials generation

*For any* valid pinyin string consisting of space-separated syllables, `generatePinyinInitials` SHALL return a string where each character is the uppercase first letter of the corresponding syllable, with length equal to the number of syllables.

**Validates: Requirements 11.3**

### Property 11: Invalid idiom reference detection

*For any* LevelConfig whose `clues` reference an idiom word not present in the corresponding stage's idiom list, the level loading/validation function SHALL report an error and reject the config.

**Validates: Requirements 11.5**

### Property 12: LevelModeProgress serialization round-trip

*For any* valid `LevelModeProgress` object, `deserializeLevelModeProgress(serializeLevelModeProgress(p))` SHALL produce an object equivalent to the original.

**Validates: Requirements 12.5**

### Property 13: LevelGameState serialization round-trip

*For any* valid `LevelGameState` object, `deserializeLevelGameState(serializeLevelGameState(s))` SHALL produce an object equivalent to the original.

**Validates: Requirements 12.6**

### Property 14: Invalid state deserialization returns null

*For any* string that is not valid JSON or does not conform to the `LevelGameState` schema (missing required fields, wrong types), `deserializeLevelGameState` SHALL return `null`.

**Validates: Requirements 12.4**

### Property 15: inkCoverage range per stage

*For any* generated ClueConfig: (a) if stage is 'primary', `inkCoverage` SHALL be in [0.3, 0.5]; (b) if stage is 'middle', `inkCoverage` SHALL be in [0.6, 0.8]; (c) if stage is 'high', `inkCoverage` SHALL be in [0.8, 0.95]; (d) for all stages, `inkCoverage` SHALL be in [0.0, 1.0].

**Validates: Requirements 18.1, 18.2, 18.3, 18.4**

## Error Handling

### 棋盘生成错误

| 错误场景 | 处理方式 |
|---------|---------|
| 成语列表不足（可用成语 < idiomCount） | 降级：减少目标成语数，或从已用成语中重新选取 |
| 干扰字冲突校验失败（超过最大重试次数） | 降级：接受当前棋盘（冲突概率极低），记录警告日志 |
| 成语库 JSON 解析失败 | 显示错误提示，阻止进入关卡 |
| 关卡模板引用不存在的 levelId | 显示"关卡不存在"提示，返回关卡列表页 |

### 游戏状态错误

| 错误场景 | 处理方式 |
|---------|---------|
| 保存的 LevelGameState 反序列化失败 | 丢弃无效状态，重新开始关卡 |
| LevelModeProgress 数据损坏 | 重置为默认进度（primary 解锁，level 1 解锁） |
| 存储空间不足（wx.setStorageSync 失败） | 静默失败，不影响当前游戏，下次进入时重新开始 |

### 用户交互错误

| 错误场景 | 处理方式 |
|---------|---------|
| 点击已消除格子 | 忽略，无反馈 |
| 点击墨迹遮挡格子（旧版设计，新版无此场景） | N/A — 新版墨迹在线索面板，不在棋盘上 |
| 网络断开（收集册同步） | 本地存储优先，网络恢复后不同步（纯本地应用） |

## Testing Strategy

### 测试框架

- 单元测试 + 属性测试：Jest + fast-check
- 测试配置：`jest.config.js`（已有）+ `tsconfig.test.json`（已有）

### 属性测试（Property-Based Testing）

本项目适合 PBT 的模块：
- `level-engine.ts` — 棋盘生成、点选验证、通关判定（纯函数，输入空间大）
- `filler-generator.ts` — 干扰字生成（纯函数，输入空间大）
- `storage.ts` — 序列化/反序列化（经典 round-trip 场景）
- `level-templates.ts` — inkCoverage 范围验证

PBT 配置：
- 每个属性测试最少 100 次迭代
- 使用 fast-check 库
- 每个测试标注对应的设计文档属性编号
- 标签格式：`Feature: idiom-detective-game, Property {N}: {title}`

### 单元测试

单元测试覆盖 PBT 不适合的场景：
- UI 组件渲染（clue-panel、idiom-reveal、game-cell 状态切换）
- 特定交互流程（选满 4 格触发验证、提示按钮状态切换）
- 页面导航逻辑（学段解锁、关卡跳转）
- 动画触发时机（墨块消散、消除动画）

### 测试文件规划

| 测试文件 | 覆盖模块 | 测试类型 |
|---------|---------|---------|
| `tests/level-engine.test.ts` | level-engine.ts | PBT + 单元测试 |
| `tests/filler-generator.test.ts` | filler-generator.ts | PBT + 单元测试 |
| `tests/level-storage.test.ts` | storage.ts（关卡模式部分） | PBT（round-trip）+ 单元测试 |
| `tests/level-templates.test.ts` | level-templates.ts | PBT（inkCoverage 范围）+ 单元测试 |
