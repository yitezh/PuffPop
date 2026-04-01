# 设计文档：无尽模式（Endless Mode）

## 概述

本设计将现有滑动消除小游戏从关卡制改造为无尽/生存模式。核心变更包括：

1. **移除关卡系统**：删除 `level-select` 页面和 `level-config` 模块，首页直接进入游戏
2. **扩展 Cell 类型**：在现有 `ElementType | null` 基础上新增 Lock、Ice、Bomb 三种特殊方块
3. **难度管理器**：基于 `Elapsed_Time` 驱动的阶段系统，控制元素种类数和特殊方块生成概率
4. **修改游戏引擎**：`findMatches` 跳过特殊方块、`fillEmpty` 支持特殊方块生成、新增特殊方块效果处理
5. **计时器系统**：替代原有步数限制，驱动难度递增
6. **UI 适配**：game-cell 渲染特殊方块、score-panel 显示时间、result-dialog 适配无尽模式

## 架构

### 整体架构变更

```mermaid
graph TD
    subgraph 现有架构
        A[index 首页] --> B[level-select 关卡选择]
        B --> C[game 游戏页]
        C --> D[game-engine]
        C --> E[level-config]
        C --> F[storage]
    end

    subgraph 无尽模式架构
        A2[index 首页] --> C2[game 游戏页]
        C2 --> D2[game-engine 扩展]
        C2 --> G[difficulty-manager 新增]
        C2 --> F2[storage 修改]
        C2 --> H[timer 计时器]
    end
```

### 模块依赖关系

```mermaid
graph LR
    GamePage --> GameEngine
    GamePage --> DifficultyManager
    GamePage --> Storage
    GameEngine --> Types
    DifficultyManager --> Types
    Storage --> Types
    GameBoard --> GameCell
    GamePage --> GameBoard
    GamePage --> ScorePanel
    GamePage --> ResultDialog
```

### 关键设计决策

1. **Cell 类型采用联合类型而非继承**：使用 TypeScript 判别联合（discriminated union）表示普通元素和特殊方块，保持与现有 Board 二维数组结构兼容
2. **难度管理器为纯函数模块**：不持有状态，接收 `elapsedTime` 返回当前阶段参数，便于测试
3. **特殊方块效果在 resolveBoard 流程中处理**：在每轮消除后、重力下落前，扫描被消除格子的相邻位置处理特殊方块效果
4. **保持 Board 类型为 `Cell[][]`**：扩展 Cell 类型定义，不改变 Board 的结构

## 组件与接口

### 新增模块：`miniprogram/utils/difficulty-manager.ts`

```typescript
/** 获取当前难度阶段参数 */
function getDifficultyPhase(elapsedSeconds: number): DifficultyPhase

/** 判断填充时是否生成特殊方块，返回特殊方块类型或 null */
function rollSpecialBlock(phase: DifficultyPhase): SpecialBlockType | null
```

### 修改模块：`miniprogram/utils/game-engine.ts`

```typescript
/** 修改：匹配检测跳过特殊方块 */
function findMatches(board: Board): Set<string>

/** 修改：填充空位时根据难度阶段生成特殊方块 */
function fillEmpty(board: Board, typeCount: number, phase?: DifficultyPhase): { board: Board; newCells: Position[] }

/** 新增：处理消除对相邻特殊方块的效果 */
function processSpecialBlockEffects(board: Board, eliminatedPositions: Set<string>, typeCount: number): { board: Board; additionalEmpty: Position[] }

/** 新增：递减所有炸弹倒计时 */
function tickBombs(board: Board): { board: Board; exploded: boolean }

/** 新增：递增指定行/列上所有锁定方块的滑动计数 */
function tickLockSlideCount(board: Board, direction: 'row' | 'column', index: number, typeCount: number): Board

/** 修改：resolveBoard 集成特殊方块处理 */
function resolveBoard(board: Board, typeCount: number, phase?: DifficultyPhase): ResolveResult
```

### 修改模块：`miniprogram/utils/storage.ts`

```typescript
/** 新增：无尽模式游戏状态序列化/反序列化 */
function serializeEndlessState(state: EndlessGameState): string
function deserializeEndlessState(json: string): EndlessGameState | null

/** 新增：最高分存取 */
function saveHighScore(score: number): void
function loadHighScore(): number
```

### 修改组件：`miniprogram/components/game-cell/`

- 扩展 `elementType` 属性，新增 `blockType` 属性（`'normal' | 'lock' | 'ice' | 'bomb'`）
- 新增 `countdown` 属性（炸弹倒计时）
- 新增 `innerType` 属性（冰冻方块底层元素类型）

### 修改组件：`miniprogram/components/score-panel/`

- 移除 `targetScore`、`remainingMoves`、`levelId` 属性
- 新增 `elapsedTime` 属性（格式化为"分:秒"显示）

### 修改组件：`miniprogram/components/result-dialog/`

- 移除 `success`、`stars`、`levelId` 属性
- 新增 `elapsedTime`、`isNewRecord` 属性
- 移除"下一关"按钮，改为"再来一局"和"返回首页"

## 数据模型

### 扩展 Cell 类型（`miniprogram/utils/types.ts`）

```typescript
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

/** 扩展后的 Cell 类型 */
export type Cell = ElementType | SpecialBlock | null;
```

### 难度阶段（`miniprogram/utils/types.ts`）

```typescript
/** 难度阶段配置 */
export interface DifficultyPhase {
  typeCount: number;           // 当前元素种类数
  lockProbability: number;     // 锁定方块生成概率
  iceProbability: number;      // 冰冻方块生成概率
  bombProbability: number;     // 炸弹方块生成概率
}
```

### 无尽模式游戏状态（`miniprogram/utils/types.ts`）

```typescript
/** 无尽模式游戏状态（用于序列化/反序列化） */
export interface EndlessGameState {
  board: Board;
  score: number;
  elapsedTime: number;         // 已用时间（秒）
}
```

### 难度阶段映射表

| 时间范围 | typeCount | Lock 概率 | Ice 概率 | Bomb 概率 |
|---------|-----------|----------|---------|----------|
| 0-60s   | 4         | 0%       | 0%      | 0%       |
| 60-120s | 5         | 10%      | 0%      | 0%       |
| 120-180s| 6         | 10%      | 8%      | 0%       |
| >180s   | 6         | 10%      | 8%      | 5%       |

### Cell 类型判断辅助函数

```typescript
/** 判断 Cell 是否为普通元素 */
export function isNormalElement(cell: Cell): cell is ElementType {
  return typeof cell === 'number';
}

/** 判断 Cell 是否为特殊方块 */
export function isSpecialBlock(cell: Cell): cell is SpecialBlock {
  return cell !== null && typeof cell === 'object';
}

/** 获取 Cell 的显示元素类型（用于匹配检测） */
export function getMatchableType(cell: Cell): ElementType | null {
  if (typeof cell === 'number') return cell;
  return null;  // 特殊方块不参与匹配
}
```


## 正确性属性（Correctness Properties）

*属性（Property）是指在系统所有有效执行中都应成立的特征或行为——本质上是对系统应做什么的形式化陈述。属性是人类可读规格说明与机器可验证正确性保证之间的桥梁。*

### Property 1: 初始棋盘仅包含有效范围内的普通元素

*For any* 由 `createBoard(gridSize, typeCount)` 生成的棋盘，所有 Cell 都应为 `[0, typeCount)` 范围内的普通元素（数字类型），不包含任何 `SpecialBlock` 或 `null`。

**Validates: Requirements 2.2, 2.4**

### Property 2: 初始棋盘无预存匹配

*For any* 由 `createBoard(gridSize, typeCount)` 生成的棋盘，`findMatches(board)` 应返回空集合。

**Validates: Requirements 2.3**

### Property 3: 难度阶段参数正确映射

*For any* 非负整数 `elapsedSeconds`，`getDifficultyPhase(elapsedSeconds)` 返回的 `typeCount` 和特殊方块概率应符合以下规则：
- `[0, 60)` → typeCount=4，所有特殊方块概率为 0
- `[60, 120)` → typeCount=5，lockProbability > 0，iceProbability=0，bombProbability=0
- `[120, 180)` → typeCount=6，lockProbability > 0，iceProbability > 0，bombProbability=0
- `≥180` → typeCount=6，lockProbability > 0，iceProbability > 0，bombProbability > 0

**Validates: Requirements 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4**

### Property 4: 特殊方块总生成概率不超过 20%

*For any* 非负整数 `elapsedSeconds`，`getDifficultyPhase(elapsedSeconds)` 返回的 `lockProbability + iceProbability + bombProbability` 应不超过 0.20。

**Validates: Requirements 4.5**

### Property 5: 匹配检测跳过所有特殊方块

*For any* 包含特殊方块（Lock、Ice、Bomb）的棋盘，`findMatches(board)` 返回的匹配坐标集合中不应包含任何特殊方块所在的位置，且特殊方块应作为匹配中断点（即使两侧有相同元素也不构成连续匹配）。

**Validates: Requirements 5.2, 6.2, 8.2**

### Property 6: 行列移位保持特殊方块完整性

*For any* 包含特殊方块的棋盘，执行 `shiftRow` 或 `shiftColumn` 后，特殊方块的数量和内部状态（slideCount、innerElement、countdown）应保持不变，仅位置发生循环移位。

**Validates: Requirements 5.3, 6.3, 7.7**

### Property 7: 相邻消除解锁 Lock_Block

*For any* 棋盘中的 Lock_Block，若其上下左右相邻位置中有任一位置在消除集合中，则 `processSpecialBlockEffects` 应将该 Lock_Block 替换为 `[0, typeCount)` 范围内的随机普通元素。

**Validates: Requirements 5.4, 5.6**

### Property 8: 滑动计数达到 2 次解锁 Lock_Block

*For any* Lock_Block，当其 `slideCount` 累计达到 2 时，`tickLockSlideCount` 应将该 Cell 替换为 `[0, typeCount)` 范围内的随机普通元素。

**Validates: Requirements 5.5, 5.6**

### Property 9: 相邻消除破碎 Ice_Block 并显露底层元素

*For any* 棋盘中的 Ice_Block（含 `innerElement`），若其上下左右相邻位置中有任一位置在消除集合中，则 `processSpecialBlockEffects` 应将该 Cell 替换为 `innerElement` 对应的普通元素（数字类型）。

**Validates: Requirements 6.4, 6.5**

### Property 10: 炸弹倒计时递减与爆炸检测

*For any* 包含 Bomb_Block 的棋盘，`tickBombs` 应将所有 Bomb_Block 的 `countdown` 减 1，且当且仅当任一 Bomb_Block 的 `countdown` 减至 0 时返回 `exploded=true`。

**Validates: Requirements 7.3, 7.4**

### Property 11: 新生成的 Bomb_Block 倒计时初始值为 5

*For any* 由 `fillEmpty` 在 bombProbability > 0 的阶段生成的 Bomb_Block，其 `countdown` 应为 5。

**Validates: Requirements 7.2**

### Property 12: 相邻消除拆除 Bomb_Block 并置空

*For any* 棋盘中的 Bomb_Block，若其上下左右相邻位置中有任一位置在消除集合中，则 `processSpecialBlockEffects` 应将该 Cell 设为 `null`。

**Validates: Requirements 7.5, 7.6**

### Property 13: 重力下落保持特殊方块

*For any* 包含 null 和特殊方块的棋盘，`applyGravity` 后特殊方块的数量和内部状态应保持不变，仅位置可能因下落而改变。

**Validates: Requirements 9.2**

### Property 14: fillEmpty 填充所有空位

*For any* 包含 null 的棋盘，`fillEmpty` 执行后棋盘中不应存在任何 null Cell。

**Validates: Requirements 9.3**

### Property 15: resolveBoard 终止时无剩余匹配

*For any* 棋盘，`resolveBoard` 返回的 `finalBoard` 上 `findMatches` 应返回空集合。

**Validates: Requirements 9.5**

### Property 16: 计分公式正确性

*For any* 正整数 `matchedCount` 和正整数 `comboLevel`，`calculateScore(matchedCount, comboLevel)` 应返回 `matchedCount × 10 × comboLevel`。

**Validates: Requirements 10.1, 10.2**

### Property 17: 时间格式化

*For any* 非负整数秒数 `seconds`，格式化函数应输出 `"MM:SS"` 格式的字符串，其中 `MM = Math.floor(seconds / 60)`，`SS = seconds % 60`，均补零至两位。

**Validates: Requirements 11.2**

### Property 18: 无尽模式游戏状态序列化往返一致性

*For any* 有效的 `EndlessGameState` 对象（含特殊方块的棋盘、分数、已用时间），`deserializeEndlessState(serializeEndlessState(state))` 应产生与原始 `state` 等价的对象。

**Validates: Requirements 14.1, 14.2, 14.3, 14.5**

### Property 19: 最高分序列化往返一致性

*For any* 非负整数 `score`，存储后再读取应得到相同的数值。

**Validates: Requirements 13.1, 13.2, 13.4**

## 错误处理

### 反序列化失败

- `deserializeEndlessState` 对无效 JSON 或缺少必要字段的数据返回 `null`
- `loadHighScore` 在缓存无效时返回 `0`
- 游戏页面在反序列化失败时重新初始化游戏

### 特殊方块边界情况

- Lock_Block 的 `slideCount` 不应超过 2（达到 2 时立即解锁）
- Bomb_Block 的 `countdown` 不应低于 0（达到 0 时立即触发 Game_Over）
- Ice_Block 的 `innerElement` 必须在有效 `ElementType` 范围内

### 棋盘状态一致性

- `fillEmpty` 确保棋盘无 null Cell
- `resolveBoard` 确保终止时无剩余匹配
- 特殊方块效果处理在消除流程中原子执行，不会产生中间不一致状态

### 计时器异常

- 页面隐藏/销毁时清除计时器，防止内存泄漏
- 计时器回调中检查游戏状态，Game_Over 后不再更新时间

## 测试策略

### 双重测试方法

本特性采用单元测试与属性测试相结合的方式：

- **单元测试（Jest）**：验证具体示例、边界情况和错误条件
- **属性测试（fast-check）**：验证跨所有输入的通用属性

### 属性测试配置

- 使用 `fast-check` 库（已在 `package.json` 中配置）
- 每个属性测试至少运行 100 次迭代
- 每个测试用注释标注对应的设计属性
- 标注格式：**Feature: endless-mode, Property {number}: {property_text}**
- 每个正确性属性由单个属性测试实现

### 单元测试覆盖

单元测试聚焦于：
- 具体示例：初始化参数验证、特定时间点的难度阶段
- 边界情况：空棋盘、全特殊方块棋盘、countdown=1 的炸弹
- 错误条件：无效 JSON 反序列化、缺少字段的游戏状态
- 集成点：resolveBoard 完整流程含特殊方块

### 属性测试覆盖

属性测试聚焦于：
- 难度管理器的阶段映射（Property 3, 4）
- 匹配检测与特殊方块交互（Property 5）
- 移位操作保持特殊方块完整性（Property 6）
- 特殊方块效果处理（Property 7, 8, 9, 10, 12）
- 重力和填充与特殊方块兼容（Property 13, 14）
- 序列化往返一致性（Property 18, 19）

### 自定义生成器

需要为 fast-check 编写以下自定义 Arbitrary：
- `arbBoard(gridSize, typeCount)`：生成包含普通元素和特殊方块的随机棋盘
- `arbLockBlock()`：生成随机 LockBlock
- `arbIceBlock(typeCount)`：生成随机 IceBlock
- `arbBombBlock()`：生成随机 BombBlock
- `arbDifficultyPhase()`：生成随机 DifficultyPhase
- `arbEndlessGameState()`：生成随机 EndlessGameState
