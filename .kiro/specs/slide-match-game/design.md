# 技术设计文档：滑动消除小游戏

## 概述

本设计文档描述在现有微信小程序项目中实现滑动消除小游戏的技术方案。游戏核心玩法为：在 N×N 网格上，玩家通过整行或整列循环滑动来排列元素，当 ≥3 个相同元素在水平或垂直方向连成一线时触发消除。

项目基于微信小程序 Skyline 渲染引擎 + glass-easel 组件框架，使用 TypeScript + LESS 开发。

### 关键设计决策

1. **纯逻辑层与视图层分离**：核心游戏逻辑（循环移位、匹配检测、消除填充）封装为纯函数，放在 `utils/` 下，便于单元测试和属性测试。
2. **Skyline worklet 动画**：利用 Skyline 渲染引擎的 `wx.worklet` 和 `shared` 值实现高性能滑动跟手动画，避免 JS 线程与渲染线程通信延迟。
3. **本地缓存持久化**：使用 `wx.setStorageSync` / `wx.getStorageSync` 存储游戏状态和关卡进度，JSON 序列化/反序列化。
4. **关卡配置数据驱动**：关卡参数以静态配置数组形式存储，通过公式化难度递增策略生成，支持至少 30 关。

## 架构

### 整体架构图

```mermaid
graph TB
    subgraph Pages
        LSP[Level Select Page<br/>关卡选择页]
        GP[Game Page<br/>游戏页]
    end

    subgraph Components
        GB[GameBoard 组件<br/>棋盘渲染 + 手势处理]
        GC[GameCell 组件<br/>单个格子渲染]
        SP[ScorePanel 组件<br/>分数/步数/目标显示]
        RD[ResultDialog 组件<br/>通关/失败弹窗]
    end

    subgraph Utils
        GE[game-engine.ts<br/>核心游戏逻辑]
        LC[level-config.ts<br/>关卡配置]
        ST[storage.ts<br/>本地缓存管理]
    end

    LSP --> GP
    GP --> GB
    GP --> SP
    GP --> RD
    GB --> GC
    GP --> GE
    GP --> LC
    GP --> ST
    LSP --> LC
    LSP --> ST
```

### 页面导航流程

```mermaid
flowchart LR
    Index[首页] -->|点击开始游戏| LSP[关卡选择页]
    LSP -->|选择关卡| GP[游戏页]
    GP -->|通关 - 下一关| GP
    GP -->|通关/失败 - 返回| LSP
    GP -->|重新挑战| GP
```

### 文件结构

```
miniprogram/
├── pages/
│   ├── level-select/          # 关卡选择页
│   │   ├── level-select.ts
│   │   ├── level-select.wxml
│   │   ├── level-select.less
│   │   └── level-select.json
│   └── game/                  # 游戏页
│       ├── game.ts
│       ├── game.wxml
│       ├── game.less
│       └── game.json
├── components/
│   ├── game-board/            # 棋盘组件
│   │   ├── game-board.ts
│   │   ├── game-board.wxml
│   │   ├── game-board.less
│   │   └── game-board.json
│   ├── game-cell/             # 格子组件
│   │   ├── game-cell.ts
│   │   ├── game-cell.wxml
│   │   ├── game-cell.less
│   │   └── game-cell.json
│   ├── score-panel/           # 分数面板组件
│   │   └── ...
│   └── result-dialog/         # 结算弹窗组件
│       └── ...
└── utils/
    ├── game-engine.ts         # 核心游戏逻辑（纯函数）
    ├── level-config.ts        # 关卡配置数据
    ├── storage.ts             # 本地缓存读写
    └── types.ts               # 类型定义
```

## 组件与接口

### 1. 核心游戏引擎 (`utils/game-engine.ts`)

纯函数模块，不依赖微信 API，可独立测试。

```typescript
// 棋盘初始化：生成无初始匹配的随机棋盘
function createBoard(size: number, typeCount: number): Board;

// 循环移位
function shiftRow(board: Board, row: number, offset: number): Board;
function shiftColumn(board: Board, col: number, offset: number): Board;

// 匹配检测：返回所有匹配的 Cell 坐标集合
function findMatches(board: Board): Set<string>;

// 消除：移除匹配的 Cell，返回新棋盘（被消除位置标记为 null）
function removeMatches(board: Board, matches: Set<string>): Board;

// 填充：上方元素下落 + 顶部生成新元素
function applyGravity(board: Board): { board: Board; movements: FallMovement[] };
function fillEmpty(board: Board, typeCount: number): { board: Board; newCells: Position[] };

// 计分
function calculateScore(matchedCount: number, comboLevel: number): number;

// 完整消除流程：匹配 → 消除 → 下落 → 填充 → 重复，直到无匹配
function resolveBoard(board: Board, typeCount: number): ResolveResult;

// 序列化/反序列化
function serializeGameState(state: GameState): string;
function deserializeGameState(json: string): GameState | null;
```

### 2. 关卡配置 (`utils/level-config.ts`)

```typescript
// 获取指定关卡配置
function getLevelConfig(levelId: number): LevelConfig;

// 获取所有关卡配置（用于关卡选择页）
function getAllLevelConfigs(): LevelConfig[];

// 计算星级评价
function calculateStars(score: number, goalScore: number): 1 | 2 | 3;
```

### 3. 本地缓存管理 (`utils/storage.ts`)

```typescript
// 游戏状态存取
function saveGameState(state: GameState): void;
function loadGameState(): GameState | null;
function clearGameState(): void;

// 关卡进度存取
function saveLevelProgress(progress: LevelProgress): void;
function loadLevelProgress(): LevelProgress;
function updateLevelResult(levelId: number, score: number, stars: number): void;
```

### 4. GameBoard 组件

负责棋盘渲染和手势处理。

**Properties（外部传入）：**
- `board: Board` — 当前棋盘数据
- `cellSize: number` — 格子尺寸（px）
- `disabled: boolean` — 是否禁止操作（动画播放中）

**Events（向外触发）：**
- `slide` — 玩家完成一次有效滑动，携带 `{ direction: 'row' | 'column', index: number, offset: number }`

**内部逻辑：**
- 监听 `touchstart` / `touchmove` / `touchend` 事件
- 在 `touchmove` 中计算滑动方向和偏移量，通过 worklet shared 值驱动实时跟手动画
- 在 `touchend` 中根据偏移量取整为格数，触发 `slide` 事件

### 5. GameCell 组件

单个格子的渲染。

**Properties：**
- `elementType: number` — 元素类型编号
- `size: number` — 格子尺寸

**渲染：**
- 根据 `elementType` 显示对应的 emoji 或图标
- 支持消除动画（缩小消失）和出现动画（从上方下落）

### 6. ScorePanel 组件

**Properties：**
- `score: number`
- `targetScore: number`
- `remainingMoves: number`
- `levelId: number`

### 7. ResultDialog 组件

**Properties：**
- `visible: boolean`
- `success: boolean`
- `score: number`
- `stars: number` (1-3)
- `levelId: number`

**Events：**
- `retry` — 重新挑战
- `next` — 下一关
- `back` — 返回关卡选择

### 8. Game Page

游戏页面作为状态管理中心，协调各组件。

**核心职责：**
- 接收关卡参数，初始化游戏状态
- 处理 GameBoard 的 `slide` 事件，调用 game-engine 执行循环移位 → 匹配 → 消除 → 填充
- 管理动画序列（消除动画 → 下落动画 → 检测下一轮）
- 判断通关/失败条件
- 页面 `onHide` / `onUnload` 时保存游戏状态

### 9. Level Select Page

**核心职责：**
- 从 `level-config.ts` 加载所有关卡配置
- 从 `storage.ts` 加载关卡进度
- 以网格形式展示关卡列表（已完成/可挑战/锁定三种状态）
- 点击已解锁关卡跳转至游戏页，传递 `levelId`


## 数据模型

### 类型定义 (`utils/types.ts`)

```typescript
/** 元素类型，用数字编号表示（0 ~ typeCount-1） */
type ElementType = number;

/** 棋盘中的单个格子，null 表示空位（消除后待填充） */
type Cell = ElementType | null;

/** 棋盘：二维数组，board[row][col] */
type Board = Cell[][];

/** 坐标位置 */
interface Position {
  row: number;
  col: number;
}

/** 下落动画描述 */
interface FallMovement {
  from: Position;
  to: Position;
  elementType: ElementType;
}

/** 单次消除步骤的结果 */
interface EliminationStep {
  matches: Position[];          // 被消除的格子坐标
  movements: FallMovement[];    // 下落动画
  newCells: Position[];         // 新生成的格子坐标
  boardAfter: Board;            // 该步骤完成后的棋盘
  score: number;                // 该步骤获得的分数
}

/** 完整消除流程结果（可能包含多次 combo） */
interface ResolveResult {
  steps: EliminationStep[];     // 每一步消除的详情
  finalBoard: Board;            // 最终棋盘
  totalScore: number;           // 总得分（含 combo 加成）
}

/** 滑动操作 */
interface SlideAction {
  direction: 'row' | 'column';
  index: number;                // 行号或列号
  offset: number;               // 移位格数（正数为右/下，负数为左/上）
}

/** 关卡配置 */
interface LevelConfig {
  levelId: number;              // 关卡编号，从 1 开始
  gridSize: number;             // 网格尺寸 N
  typeCount: number;            // 元素种类数
  targetScore: number;          // 目标分数
  maxMoves: number;             // 步数限制
}

/** 游戏状态（用于序列化/反序列化） */
interface GameState {
  board: Board;
  score: number;
  remainingMoves: number;
  levelId: number;
  comboLevel: number;           // 当前 combo 层级（用于中途恢复）
}

/** 单个关卡的完成记录 */
interface LevelResult {
  bestScore: number;
  stars: number;                // 1-3 星
}

/** 关卡进度（所有关卡的完成情况） */
interface LevelProgress {
  highestUnlocked: number;      // 已解锁的最高关卡编号
  results: Record<number, LevelResult>;  // levelId → 完成记录
}
```

### 关卡配置数据结构与难度递增策略

关卡配置以静态数组形式定义，通过公式化策略生成 30+ 关卡：

```typescript
// 难度递增策略
// 关卡 1-10：入门期
//   gridSize = 5, typeCount = 4-5, maxMoves = 25-20, targetScore 递增
// 关卡 11-20：成长期
//   gridSize = 6, typeCount = 5-6, maxMoves = 20-15, targetScore 递增
// 关卡 21-30：挑战期
//   gridSize = 6-7, typeCount = 6-7, maxMoves = 15-12, targetScore 递增

function generateLevelConfig(levelId: number): LevelConfig {
  if (levelId <= 10) {
    return {
      levelId,
      gridSize: 5,
      typeCount: 4 + Math.floor((levelId - 1) / 5),  // 4 或 5
      targetScore: 200 + (levelId - 1) * 50,          // 200 ~ 650
      maxMoves: 25 - Math.floor((levelId - 1) / 2),   // 25 ~ 21
    };
  } else if (levelId <= 20) {
    return {
      levelId,
      gridSize: 6,
      typeCount: 5 + Math.floor((levelId - 11) / 5),  // 5 或 6
      targetScore: 800 + (levelId - 11) * 80,          // 800 ~ 1520
      maxMoves: 20 - Math.floor((levelId - 11) / 2),   // 20 ~ 16
    };
  } else {
    return {
      levelId,
      gridSize: 6 + Math.floor((levelId - 21) / 5),   // 6 或 7
      typeCount: 6 + Math.floor((levelId - 21) / 5),   // 6 或 7
      targetScore: 1600 + (levelId - 21) * 100,        // 1600 ~ 2500
      maxMoves: 15 - Math.floor((levelId - 21) / 3),   // 15 ~ 12
    };
  }
}
```

### 星级评价计算

```typescript
function calculateStars(score: number, goalScore: number): 1 | 2 | 3 {
  const ratio = score / goalScore;
  if (ratio >= 2.0) return 3;
  if (ratio >= 1.5) return 2;
  return 1;
}
```

### 核心算法设计

#### 1. 棋盘初始化（无初始匹配）

采用逐格填充 + 回溯策略：

```
对于每个位置 (row, col)：
  1. 随机选择一个 ElementType
  2. 检查该位置是否会与左侧 2 个或上方 2 个形成 ≥3 匹配
  3. 如果会匹配，排除该类型重新随机
  4. 重复直到找到不会产生匹配的类型
```

这保证了 O(N²) 时间复杂度内生成无匹配棋盘。

#### 2. 循环移位算法

```
shiftRow(board, row, offset):
  n = board[row].length
  normalizedOffset = ((offset % n) + n) % n
  newRow = board[row] 的后 normalizedOffset 个元素 + 前 (n - normalizedOffset) 个元素
  返回替换了该行的新 board

shiftColumn(board, col, offset):
  类似，但操作的是 board[*][col] 这一列
```

#### 3. 匹配检测算法

```
findMatches(board):
  matches = 空集合
  
  // 水平扫描
  对于每一行 row：
    连续计数 count = 1
    对于每一列 col（从 1 开始）：
      如果 board[row][col] == board[row][col-1] 且不为 null：
        count++
      否则：
        如果 count >= 3：将 (row, col-count) 到 (row, col-1) 加入 matches
        count = 1
    行末检查：如果 count >= 3，加入 matches
  
  // 垂直扫描（类似）
  
  返回 matches
```

#### 4. 消除与填充流程

```
resolveBoard(board, typeCount):
  steps = []
  comboLevel = 0
  
  循环：
    matches = findMatches(board)
    如果 matches 为空：跳出循环
    
    comboLevel++
    score = calculateScore(matches.size, comboLevel)
    board = removeMatches(board, matches)
    { board, movements } = applyGravity(board)
    { board, newCells } = fillEmpty(board, typeCount)
    
    steps.push({ matches, movements, newCells, boardAfter: board, score })
  
  返回 { steps, finalBoard: board, totalScore: sum(steps.score) }
```

### 手势处理方案

```mermaid
sequenceDiagram
    participant User as 玩家
    participant GB as GameBoard
    participant Page as Game Page
    participant Engine as game-engine

    User->>GB: touchstart (记录起始坐标和格子位置)
    User->>GB: touchmove (计算偏移，驱动跟手动画)
    Note over GB: 判断主方向（水平/垂直）<br/>偏移差 < 10px 则忽略
    User->>GB: touchend (取整偏移为格数)
    GB->>Page: triggerEvent('slide', { direction, index, offset })
    Page->>Engine: shiftRow/shiftColumn
    Page->>Engine: resolveBoard
    Engine-->>Page: ResolveResult (消除步骤序列)
    Page->>GB: 依次播放消除/下落动画
    Note over GB: 动画期间 disabled = true
    GB-->>Page: 动画完成
    Page->>Page: 更新分数、步数、判断通关/失败
```

### 动画实现方案

利用 Skyline 渲染引擎的特性：

1. **滑动跟手动画**：使用 `wx.createSelectorQuery` 获取格子位置，在 `touchmove` 中通过 CSS `transform: translate()` 实时更新位置。滑动结束后以 300ms `transition` 动画吸附到最近格位。

2. **消除动画**：对匹配的格子应用 CSS `transform: scale(0)` + `opacity: 0`，配合 400ms `transition`。

3. **下落动画**：对需要下移的格子应用 CSS `transform: translateY()`，300ms `transition`。新生成的格子从棋盘顶部外侧下落进入。

4. **分数动画**：分数变化时使用 CSS `transition` 实现数字滚动效果。

5. **动画序列控制**：Game Page 维护一个动画队列，通过 `setTimeout` 或 `Promise` 链式执行：消除动画(400ms) → 下落动画(300ms) → 检测下一轮 combo。动画期间设置 `disabled = true` 禁止玩家操作。

### 状态管理

Game Page 作为状态管理中心，维护以下状态：

```typescript
// Game Page data
{
  board: Board,              // 当前棋盘
  score: number,             // 当前分数
  remainingMoves: number,    // 剩余步数
  levelConfig: LevelConfig,  // 当前关卡配置
  isAnimating: boolean,      // 是否正在播放动画
  gameStatus: 'playing' | 'won' | 'lost',  // 游戏状态
  showResult: boolean,       // 是否显示结算弹窗
  stars: number,             // 星级评价
}
```

状态流转：
1. `onLoad` → 检查是否有缓存的游戏状态 → 有则恢复，无则根据 `levelId` 初始化
2. 玩家滑动 → 更新 `board`、`score`、`remainingMoves` → 检查通关/失败
3. `onHide` / `onUnload` → 序列化当前状态到本地缓存
4. 通关 → 更新关卡进度到本地缓存，清除游戏状态缓存


## 正确性属性

*属性是指在系统所有有效执行中都应成立的特征或行为——本质上是关于系统应该做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### Property 1: 棋盘初始化尺寸与元素有效性

*For any* 有效的 gridSize (≥ 3) 和 typeCount (≥ 2)，`createBoard(gridSize, typeCount)` 生成的棋盘应满足：恰好有 gridSize 行、每行恰好有 gridSize 列，且每个 Cell 的值在 [0, typeCount-1] 范围内（非 null）。

**Validates: Requirements 1.1, 1.2**

### Property 2: 棋盘初始化无匹配

*For any* 有效的 gridSize 和 typeCount，`createBoard(gridSize, typeCount)` 生成的棋盘上调用 `findMatches` 应返回空集合（无 ≥3 连续相同元素）。

**Validates: Requirements 1.4**

### Property 3: 手势方向分类

*For any* 触摸手势，若水平位移与垂直位移之差的绝对值 ≥ 10px，则系统应将主方向较大的分类为对应的 Row_Slide（水平主导）或 Column_Slide（垂直主导）；若差值 < 10px，则应判定为无效手势。

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 4: 循环移位往返一致性

*For any* 棋盘、任意行号/列号和任意偏移量 offset，对同一行/列先移位 offset 再移位 -offset（或先移位 offset 再移位 gridSize - offset）应恢复原始棋盘。等价地，移位 gridSize 的整数倍应为恒等操作。

**Validates: Requirements 3.1, 3.2, 3.3, 3.4**

### Property 5: 匹配检测完备性

*For any* 棋盘，若棋盘中存在水平或垂直方向上 ≥3 个连续相同 Element_Type 的序列，则 `findMatches` 返回的坐标集合应包含该序列中的所有坐标。反之，返回集合中的每个坐标都应属于某个 ≥3 连续匹配。

**Validates: Requirements 4.2, 4.3, 4.4**

### Property 6: 消除正确性

*For any* 棋盘和匹配坐标集合，`removeMatches(board, matches)` 应将所有匹配坐标处的 Cell 设为 null，且不改变其他 Cell 的值。

**Validates: Requirements 5.1**

### Property 7: 重力下落与填充完整性

*For any* 含有 null Cell 的棋盘，执行 `applyGravity` 后每列中所有非 null 元素应沉到底部（不存在 null 在非 null 之上的情况），且非 null 元素的相对顺序保持不变。再执行 `fillEmpty` 后棋盘中不应存在任何 null Cell。

**Validates: Requirements 5.2, 5.3**

### Property 8: 消除流程终止性

*For any* 棋盘和 typeCount，`resolveBoard(board, typeCount)` 返回的 `finalBoard` 上调用 `findMatches` 应返回空集合。

**Validates: Requirements 5.4, 5.5**

### Property 9: 计分公式

*For any* 消除元素数量 count (≥ 3) 和 combo 层级 N (≥ 1)，`calculateScore(count, N)` 应等于 `count * 10 * N`。

**Validates: Requirements 6.1, 6.2**

### Property 10: 游戏胜负判定

*For any* 分数 score、目标分数 targetScore 和剩余步数 remainingMoves：若 score ≥ targetScore 且 remainingMoves > 0，则判定为通关；若 remainingMoves = 0 且 score < targetScore，则判定为失败。两个条件互斥且覆盖所有终局情况。

**Validates: Requirements 7.4, 7.5**

### Property 11: GameState 序列化往返一致性

*For any* 有效的 GameState 对象，`deserializeGameState(serializeGameState(state))` 应产生与原始 state 等价的对象（所有字段值相同）。

**Validates: Requirements 9.5**

### Property 12: 关卡配置有效性与难度递增

*For any* 两个连续关卡 levelId 和 levelId+1 的 LevelConfig，后者应在以下至少一个维度上更难：步数更少、元素种类更多、目标分数更高、或网格更大。且每个 LevelConfig 的所有必需字段（levelId, gridSize, typeCount, targetScore, maxMoves）均为正整数。

**Validates: Requirements 10.2, 10.3**

### Property 13: 关卡解锁状态逻辑

*For any* 有效的 LevelProgress，关卡状态应满足：编号 ≤ highestUnlocked 且在 results 中有记录的关卡为"已完成"，编号 = highestUnlocked + 1 的关卡为"可挑战"（若 highestUnlocked < 总关卡数），编号 > highestUnlocked + 1 的关卡为"锁定"。通关当前最高已解锁关卡后，highestUnlocked 应递增 1。

**Validates: Requirements 10.5, 10.9**

### Property 14: 星级评价计算

*For any* 分数 score > 0 和目标分数 goalScore > 0，`calculateStars(score, goalScore)` 的返回值应在 {1, 2, 3} 中，且满足：ratio ≥ 2.0 → 3 星，1.5 ≤ ratio < 2.0 → 2 星，1.0 ≤ ratio < 1.5 → 1 星（其中 ratio = score / goalScore）。

**Validates: Requirements 10.8**

### Property 15: LevelProgress 序列化往返一致性

*For any* 有效的 LevelProgress 对象，序列化为 JSON 后再反序列化应产生等价的对象。

**Validates: Requirements 10.12**

## 错误处理

### 手势处理错误

| 场景 | 处理方式 |
|------|---------|
| 滑动位移差 < 10px | 忽略手势，不执行任何操作 |
| 动画播放中收到新手势 | 忽略手势（`isAnimating = true` 时拒绝输入） |
| 触摸点不在棋盘区域内 | 忽略手势 |

### 数据错误

| 场景 | 处理方式 |
|------|---------|
| 本地缓存中 GameState 反序列化失败 | 返回 null，Game Page 显示新游戏界面 |
| 本地缓存中 LevelProgress 反序列化失败 | 返回默认进度（highestUnlocked = 1，无完成记录） |
| LevelConfig 中 levelId 超出范围 | 返回最后一关的配置 |
| 棋盘初始化时无法找到不产生匹配的元素 | 理论上不会发生（typeCount ≥ 2 时总能找到），但设置最大重试次数（100 次）后随机选择 |

### 游戏逻辑边界

| 场景 | 处理方式 |
|------|---------|
| 循环移位 offset 为 0 | 不执行移位，不消耗步数 |
| 循环移位 offset 为 gridSize 的整数倍 | 等同于不移位，不消耗步数 |
| 消除后 combo 链过长 | 设置最大 combo 层级上限（如 10），防止极端情况 |

## 测试策略

### 双重测试方法

本项目采用单元测试 + 属性测试的双重策略：

- **单元测试**：验证具体示例、边界情况和错误条件
- **属性测试**：验证跨所有输入的通用属性

两者互补，缺一不可。

### 属性测试配置

- **测试库**：使用 [fast-check](https://github.com/dubzzz/fast-check) 作为属性测试框架
- **测试运行器**：Jest（通过 `miniprogram-simulate` 或直接测试纯函数）
- **每个属性测试最少运行 100 次迭代**
- **每个属性测试必须以注释引用设计文档中的属性编号**
- **标签格式**：`Feature: slide-match-game, Property {number}: {property_text}`

### 属性测试覆盖

每个正确性属性对应一个属性测试：

| 属性 | 测试目标函数 | 生成器 |
|------|-------------|--------|
| P1: 棋盘初始化 | `createBoard` | 随机 gridSize (3-10), typeCount (2-10) |
| P2: 无初始匹配 | `createBoard` + `findMatches` | 同上 |
| P3: 手势方向分类 | `classifyGesture` | 随机 dx, dy |
| P4: 循环移位往返 | `shiftRow` / `shiftColumn` | 随机棋盘 + 行/列号 + offset |
| P5: 匹配检测完备性 | `findMatches` | 随机棋盘（含已知匹配） |
| P6: 消除正确性 | `removeMatches` | 随机棋盘 + 匹配集合 |
| P7: 重力与填充 | `applyGravity` + `fillEmpty` | 含 null 的随机棋盘 |
| P8: 消除流程终止 | `resolveBoard` | 随机棋盘 |
| P9: 计分公式 | `calculateScore` | 随机 count, comboLevel |
| P10: 胜负判定 | 判定逻辑函数 | 随机 score, targetScore, remainingMoves |
| P11: GameState 往返 | `serialize` / `deserialize` | 随机 GameState |
| P12: 关卡配置递增 | `getLevelConfig` | 连续 levelId 对 |
| P13: 解锁状态逻辑 | 状态计算函数 | 随机 LevelProgress |
| P14: 星级评价 | `calculateStars` | 随机 score, goalScore |
| P15: LevelProgress 往返 | `serialize` / `deserialize` | 随机 LevelProgress |

### 单元测试覆盖

单元测试聚焦于具体示例和边界情况：

- **棋盘初始化**：验证 6×6 默认棋盘、最小棋盘 (3×3)
- **循环移位**：验证具体的移位示例（如 [A,B,C,D] 右移 1 → [D,A,B,C]）
- **匹配检测**：验证 T 形、L 形、十字形等特殊匹配模式
- **消除填充**：验证多层 combo 的具体场景
- **手势识别**：验证恰好 10px 差值的边界情况
- **序列化**：验证空状态、损坏 JSON 的处理
- **关卡配置**：验证第 1 关和第 30 关的具体参数
- **星级评价**：验证边界比值（恰好 1.5、恰好 2.0）

### 测试文件结构

```
tests/
├── game-engine.test.ts        # 核心引擎的单元测试 + 属性测试
├── level-config.test.ts       # 关卡配置的单元测试 + 属性测试
├── storage.test.ts            # 序列化/反序列化的属性测试
└── gesture.test.ts            # 手势识别的属性测试
```

每个属性测试必须由单个 `fc.assert(fc.property(...))` 调用实现，对应设计文档中的一个正确性属性。
