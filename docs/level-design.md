# 成语消消乐 — 关卡模式设计文档

> 版本：v1.0  
> 最后更新：2025-01

---

## 一、整体架构

### 1.1 导航结构

```
首页
├── 关卡模式（主入口）
│   ├── 小学篇 ── 关卡 1 ~ 100
│   ├── 初中篇 ── 关卡 1 ~ 120
│   └── 高中篇 ── 关卡 1 ~ 150（后续开放）
└── 无尽模式（保留，独立入口）
```

- 一级页面：**学段选择页**（3 个卡片：小学 / 初中 / 高中）
- 二级页面：**关卡列表页**（进入某学段后，展示该学段所有关卡）
- 三级页面：**游戏页**（进入具体关卡）

### 1.2 学段解锁机制

| 学段 | 解锁条件 | 成语库来源 | 成语数量 |
|------|----------|-----------|---------|
| 小学篇 | 默认解锁 | `小学列表.json` | 483 条 |
| 初中篇 | 小学篇累计获得 ≥150 颗星 | `初中列表.json` | 678 条 |
| 高中篇 | 初中篇累计获得 ≥200 颗星 | 从 `idiom_clean.json` 筛选 | 待定（约 500~800 条） |

设计理由：
- 星星门槛约为总星数的 50%，保证玩家充分体验前一学段但不要求全三星
- 小学 100 关 × 3 星 = 300 星，门槛 150 星 = 50%
- 初中 120 关 × 3 星 = 360 星，门槛 200 星 ≈ 56%

### 1.3 关卡内解锁规则

- 每个学段的第 1 关默认解锁
- 通关（≥1 星）即解锁下一关
- 不要求连续通关才能解锁（即获得 1 星即可推进）

---

## 二、关卡规划

### 2.1 小学篇（100 关）

面向人群：成语基础薄弱的玩家，以常用、高频、语义透明的成语为主。

#### 分区设计

| 区间 | 关卡范围 | 主题 | 棋盘 | 目标成语数 | 步数 | 干扰字策略 | 障碍 |
|------|---------|------|------|-----------|------|-----------|------|
| 新手村 | 1 ~ 10 | 数字成语 | 4×4 | 1 | 20 | random | 无 |
| 入门期 | 11 ~ 25 | 动物成语 | 5×5 | 1~2 | 18~20 | random | 无 |
| 成长期 | 26 ~ 50 | 自然/身体 | 5×5 | 2 | 15~18 | random→similar | 无 |
| 进阶期 | 51 ~ 75 | 品德/情感 | 6×6 | 2~3 | 15~18 | similar | 墨迹遮挡（少量） |
| 挑战期 | 76 ~ 100 | 综合 | 6×6 | 3 | 12~15 | similar→phonetic | 墨迹遮挡 |

#### 难度曲线

```
难度
  ▲
  │          ╱╲    ╱╲    ╱╲
  │        ╱    ╲╱    ╲╱    ╲╱╲  ← 锯齿形上升
  │      ╱                      ╲
  │    ╱
  │  ╱   ← 平缓起步
  │╱
  └──────────────────────────────► 关卡
  1   10   25   50   75   100
```

- 每 5 关设置一个"放松关"（步数多 +3，目标成语少 1 个），缓解压力
- 每 10 关设置一个"里程碑关"（特殊主题，如"十二生肖专题"），增加仪式感

### 2.2 初中篇（120 关）

面向人群：有一定成语基础的玩家，成语难度提升，引入更多策略元素。

| 区间 | 关卡范围 | 棋盘 | 目标成语数 | 步数 | 干扰字策略 | 障碍 |
|------|---------|------|-----------|------|-----------|------|
| 过渡期 | 1 ~ 15 | 5×5 | 2 | 18~20 | similar | 无 |
| 发展期 | 16 ~ 40 | 6×6 | 2~3 | 15~18 | similar | 墨迹遮挡 |
| 深入期 | 41 ~ 80 | 6×6 | 3 | 12~16 | phonetic | 墨迹遮挡 + 古卷残页 |
| 精通期 | 81 ~ 120 | 7×7 | 3~4 | 12~15 | phonetic | 墨迹遮挡 + 古卷残页 |

### 2.3 高中篇（150 关，后续开放）

面向人群：成语爱好者，包含生僻成语、文言典故类成语。

| 区间 | 关卡范围 | 棋盘 | 目标成语数 | 步数 | 干扰字策略 | 障碍 |
|------|---------|------|-----------|------|-----------|------|
| 回顾期 | 1 ~ 20 | 6×6 | 2~3 | 16~18 | phonetic | 墨迹遮挡 |
| 攻坚期 | 21 ~ 60 | 7×7 | 3~4 | 14~16 | phonetic | 墨迹 + 古卷残页 |
| 大师期 | 61 ~ 110 | 7×7 | 4 | 12~14 | phonetic + radical | 墨迹 + 古卷残页 |
| 殿堂期 | 111 ~ 150 | 8×8 | 4~5 | 12~15 | phonetic + radical | 全障碍 |

---

## 三、难度控制手段（不使用特殊方块）

### 3.1 干扰字策略

干扰字是棋盘上除目标成语汉字外的填充字，其选择直接影响辨识难度。

#### 策略分级

| 策略 | 代号 | 描述 | 示例（目标：一心一意） | 难度 |
|------|------|------|----------------------|------|
| 随机干扰 | `random` | 从常用汉字中随机选取，与目标成语无关 | 花、树、山、河… | ★☆☆☆ |
| 形近干扰 | `similar` | 选取与目标成语中汉字字形相近的字 | 心→必、忄→忆；意→忘、思 | ★★☆☆ |
| 同音干扰 | `phonetic` | 选取与目标成语中汉字同音或近音的字 | 一→衣、已；心→新、辛；意→义、亿 | ★★★☆ |
| 偏旁干扰 | `radical` | 选取与目标成语中汉字同偏旁的字 | 心→忍、忘、思、念；意→想、感、愿 | ★★★★ |

#### 混合策略

高难度关卡可混合使用多种干扰策略：

```typescript
// Example: 70% phonetic + 30% radical
fillerStrategy: {
  phonetic: 0.7,
  radical: 0.3
}
```

#### 干扰字数据来源

- `random`：从 3500 常用汉字表中随机选取
- `similar`：需要预建"形近字映射表"（约 500 组常见形近字）
- `phonetic`：基于成语拼音字段，查找同音字（可从 `idiom_clean.json` 中提取所有汉字的拼音映射）
- `radical`：基于偏旁部首分组（可使用 Unicode CJK 部首数据）

### 3.2 棋盘大小变化

| 棋盘 | 总格数 | 适合场景 | 设计考量 |
|------|--------|---------|---------|
| 4×4 | 16 格 | 新手教学，1 个四字成语 + 0 个干扰字（刚好放下） | 极简，让玩家理解核心玩法 |
| 5×5 | 25 格 | 早期关卡，1~2 个成语 + 适量干扰字 | 空间适中，策略初现 |
| 6×6 | 36 格 | 中期关卡，2~3 个成语 + 较多干扰字 | 需要更多空间推理 |
| 7×7 | 49 格 | 后期关卡，3~4 个成语 + 大量干扰字 | 高策略深度 |
| 8×8 | 64 格 | 高中殿堂期，4~5 个成语 | 最大挑战 |

> 注意：4×4 棋盘放 1 个四字成语时，16 格中 4 格是成语字，12 格是干扰字。玩家需要通过滑动将 4 个字排成一行或一列。

### 3.3 步数限制

步数是核心难度杠杆。设计原则：

- **最优解步数**：通过算法计算将目标成语排列到位的最少步数
- **给定步数** = 最优解步数 × 倍率系数 + 缓冲值

| 星级目标 | 倍率建议 |
|---------|---------|
| 3 星 | 最优解 × 1.2 + 2 |
| 2 星 | 最优解 × 1.5 + 3 |
| 1 星 | 最优解 × 2.0 + 5 |

实际关卡的 `maxMoves` 应设为 1 星标准（即玩家在此步数内完成即通关）。

> 后续实现时，可以先用较宽松的步数，通过 playtest 数据逐步调优。

### 3.4 成语难度本身

成语的内在难度由以下因素决定：

| 因素 | 低难度 | 高难度 |
|------|--------|--------|
| 使用频率 | 日常口语常用（一心一意） | 书面语/文言（鞠躬尽瘁） |
| 语义透明度 | 字面意思即本意（大吃一惊） | 需要典故知识（刻舟求剑） |
| 字形复杂度 | 笔画少、常见字（大小多少） | 笔画多、生僻字（鞠、瘁、翼） |
| 重复字 | 有重复字更易辨识（一心一意） | 四字各不同（居安思危） |

#### 成语难度评分公式（建议）

```
difficulty = 0.4 × frequency_score + 0.3 × transparency_score + 0.2 × stroke_score + 0.1 × uniqueness_score
```

- `frequency_score`：基于语料库词频，1~5 分
- `transparency_score`：语义透明度，1~5 分（需人工标注或 LLM 辅助）
- `stroke_score`：平均笔画数映射到 1~5 分
- `uniqueness_score`：四字中不重复字数，1~4 映射到 1~5 分

> 初期可简化为：小学列表 = 难度 1~2，初中列表 = 难度 2~4，高中列表 = 难度 3~5

### 3.5 主题障碍机制

取代锁定/冰冻/炸弹，设计贴合成语文化主题的障碍。

#### 3.5.1 墨迹遮挡（Ink Blot）

**设计目标**：增加辨识难度，模拟古籍墨渍污损的意境。

**玩法描述**：
- 部分格子被"墨迹"覆盖，玩家看不到底下的汉字
- 当墨迹格子的相邻格子（上下左右）参与了一次成功的成语消除时，墨迹被"擦去"，露出底下的汉字
- 墨迹格子本身的汉字不参与匹配检测（因为玩家看不到）
- 墨迹被擦去后，该格子变为普通格子，正常参与后续匹配

**视觉表现**：
- 格子上覆盖一层水墨晕染效果，中间隐约可见字的轮廓（增加猜测乐趣）
- 擦去时播放"墨渍消散"动画

**数值参数**：
- 出现时机：小学篇第 51 关起，初中篇第 16 关起
- 数量：每关 1~4 个墨迹格子
- 墨迹格子不会覆盖目标成语的关键字（保证可解性）

**技术实现**：
- Cell 增加 `inkBlot: boolean` 属性
- 匹配检测时跳过 `inkBlot === true` 的格子
- 消除回调中检查被消除格子的相邻位置，清除墨迹标记

#### 3.5.2 古卷残页（Faded Character）

**设计目标**：考验玩家对汉字的辨识能力，模拟古籍残损。

**玩法描述**：
- 部分格子的汉字只显示一半（左半/右半/上半/下半），模拟古卷残损
- 玩家需要根据可见部分推断完整汉字
- 残页格子的汉字正常参与匹配检测（系统知道完整字，只是显示不完整）
- 当该格子被滑动经过 1 次后，完整汉字显现

**视觉表现**：
- 格子背景为泛黄的古纸纹理
- 汉字通过 CSS clip-path 只显示一半
- 显现时播放"古卷展开"动画

**数值参数**：
- 出现时机：初中篇第 41 关起，高中篇第 21 关起
- 数量：每关 2~6 个残页格子
- 残页方向随机（左/右/上/下各 25%）

**技术实现**：
- Cell 增加 `faded: 'none' | 'left' | 'right' | 'top' | 'bottom'` 属性
- 渲染时根据 `faded` 值应用对应的 CSS clip-path
- 滑动回调中将经过的残页格子的 `faded` 重置为 `'none'`

#### 3.5.3 障碍机制对比（vs 旧特殊方块）

| 维度 | 旧方块（锁定/冰冻/炸弹） | 新障碍（墨迹/古卷残页） |
|------|------------------------|----------------------|
| 主题契合度 | ❌ 与成语文化无关 | ✅ 古籍、书法意境 |
| 难度来源 | 操作限制（步数浪费） | 认知挑战（辨识、推理） |
| 玩家感受 | 被惩罚感 | 探索发现感 |
| 教育价值 | 无 | 锻炼汉字辨识能力 |
| 压力类型 | 时间压力（炸弹） | 智力挑战（无时间压力） |

---

## 四、星级评价系统

### 4.1 评价维度

星级评价基于**剩余步数**，简洁直观：

| 星级 | 条件 | 含义 |
|------|------|------|
| ⭐⭐⭐ | 剩余步数 ≥ `maxMoves × 0.5` | 高效通关，成语知识扎实 |
| ⭐⭐ | 剩余步数 ≥ `maxMoves × 0.2` | 顺利通关 |
| ⭐ | 剩余步数 ≥ 0 且所有目标成语已消除 | 勉强通关 |
| 失败 | 步数用尽但未消除所有目标成语 | 未通关 |

### 4.2 分数计算

```
关卡分数 = 基础分 + 成语消除分 + 剩余步数奖励 + Combo 奖励

基础分 = 100 × 关卡编号系数（1 + levelId × 0.01）
成语消除分 = 每个成语 200 分
剩余步数奖励 = 剩余步数 × 50
Combo 奖励 = 连续消除 combo × 100
```

### 4.3 星级奖励

| 星级 | 奖励 |
|------|------|
| ⭐ | 解锁下一关 |
| ⭐⭐ | 解锁下一关 + 成语收集册记录 |
| ⭐⭐⭐ | 解锁下一关 + 成语收集册记录 + "学霸"标记 |

---

## 五、具体关卡配置示例

### 5.1 小学篇前 5 关

#### 第 1 关 —— "初识成语"

```
棋盘：4×4
目标成语：["一心一意"]
步数限制：20
干扰字策略：random
障碍：无
设计意图：教学关，让玩家理解"滑动行/列 → 排列成语 → 消除"的核心循环
成语选取理由：含重复字"一"，降低辨识难度
```

棋盘示意（初始状态示例）：
```
┌───┬───┬───┬───┐
│ 山 │ 一 │ 花 │ 水 │
├───┼───┼───┼───┤
│ 心 │ 鸟 │ 风 │ 月 │
├───┼───┼───┼───┤
│ 云 │ 一 │ 雨 │ 石 │
├───┼───┼───┼───┤
│ 意 │ 天 │ 地 │ 火 │
└───┴───┴───┴───┘
目标：将"一心一意"排成连续一行或一列
```

#### 第 2 关 —— "再接再厉"

```
棋盘：4×4
目标成语：["十全十美"]
步数限制：20
干扰字策略：random
障碍：无
设计意图：巩固核心操作，含重复字"十"
```

#### 第 3 关 —— "三字经"

```
棋盘：4×4
目标成语：["七上八下"]
步数限制：18
干扰字策略：random
障碍：无
设计意图：数字成语，字面意思直观，但无重复字，略增难度
```

#### 第 4 关 —— "小试牛刀"

```
棋盘：5×5
目标成语：["大惊小怪"]
步数限制：18
干扰字策略：random
障碍：无
设计意图：首次引入 5×5 棋盘，干扰字增多，但成语本身简单
```

#### 第 5 关 —— "双喜临门"（里程碑关）

```
棋盘：5×5
目标成语：["一目了然", "百发百中"]
步数限制：25
干扰字策略：random
障碍：无
设计意图：首次出现 2 个目标成语，步数给足，让玩家适应多目标
特殊标记：里程碑关，通关后展示"恭喜解锁双成语挑战！"
```

### 5.2 初中篇前 5 关

#### 第 1 关 —— "温故知新"

```
棋盘：5×5
目标成语：["举一反三", "开卷有益"]
步数限制：20
干扰字策略：similar
障碍：无
设计意图：初中篇开篇，难度与小学篇后期持平，平滑过渡
```

#### 第 2 关 —— "学海无涯"

```
棋盘：5×5
目标成语：["聚精会神"]
步数限制：16
干扰字策略：similar
障碍：无
设计意图：单成语但步数收紧 + 形近干扰字，考验精准操作
干扰字示例：精→睛、清；神→伸、申；聚→取、骤
```

#### 第 3 关 —— "知行合一"

```
棋盘：5×5
目标成语：["居安思危", "苦尽甘来"]
步数限制：20
干扰字策略：similar
障碍：无
设计意图：两个无重复字的成语，8 个目标字 + 17 个干扰字
```

#### 第 4 关 —— "拨云见日"

```
棋盘：6×6
目标成语：["刻骨铭心", "雷厉风行"]
步数限制：22
干扰字策略：similar
障碍：无
设计意图：首次引入 6×6 棋盘，空间更大，需要更多空间推理
```

#### 第 5 关 —— "书山有路"（里程碑关）

```
棋盘：6×6
目标成语：["井底之蛙", "举世闻名", "空前绝后"]
步数限制：30
干扰字策略：similar
障碍：墨迹遮挡 × 2
设计意图：里程碑关，首次引入墨迹遮挡障碍，但步数充裕
墨迹位置：覆盖 2 个干扰字格子（不影响目标成语字）
```

---

## 六、数据结构设计

### 6.1 核心类型定义（TypeScript）

```typescript
// ============================================================
// Level Mode Type Definitions
// File: miniprogram/utils/types.ts (additions)
// ============================================================

/** School stage identifier */
export type SchoolStage = 'primary' | 'middle' | 'high';

/** Filler character strategy type */
export type FillerStrategy = 'random' | 'similar' | 'phonetic' | 'radical';

/** Faded direction for ancient scroll obstacle */
export type FadedDirection = 'none' | 'left' | 'right' | 'top' | 'bottom';

/** Obstacle type identifiers */
export type ObstacleType = 'inkBlot' | 'faded';

/** Idiom entry from the idiom database */
export interface IdiomEntry {
  word: string;           // e.g. "一心一意"
  pinyin: string;         // e.g. "yī xīn yī yì"
  explanation: string;    // e.g. "只有一个心眼儿..."
  difficulty?: number;    // 1~5, optional computed difficulty score
}

/** Obstacle configuration for a level */
export interface ObstacleConfig {
  inkBlotCount: number;           // Number of ink blot cells (0 = disabled)
  fadedCount: number;             // Number of faded character cells (0 = disabled)
}

/** Mixed filler strategy with weights */
export interface FillerStrategyConfig {
  /** Primary strategy */
  primary: FillerStrategy;
  /** Optional secondary strategy with weight (0~1) */
  secondary?: {
    strategy: FillerStrategy;
    weight: number;               // Proportion of filler chars using this strategy
  };
}

/** Star rating thresholds for a level */
export interface StarThresholds {
  threeStar: number;              // Minimum remaining moves for 3 stars (as ratio of maxMoves)
  twoStar: number;               // Minimum remaining moves for 2 stars (as ratio of maxMoves)
}

/** Single level configuration */
export interface LevelConfig {
  levelId: number;                // Level number within the stage (1-based)
  stage: SchoolStage;             // Which school stage this level belongs to
  gridSize: number;               // Board dimension (4~8)
  targetIdioms: string[];         // Target idiom words to be matched, e.g. ["一心一意", "十全十美"]
  maxMoves: number;               // Maximum allowed moves
  fillerStrategy: FillerStrategyConfig;  // How to generate filler characters
  obstacles: ObstacleConfig;      // Obstacle settings
  starThresholds: StarThresholds; // Star rating criteria
  title?: string;                 // Optional level title, e.g. "初识成语"
  isMilestone?: boolean;          // Whether this is a milestone level
}

/** Extended cell type for level mode (replaces old SpecialBlock system) */
export interface LevelCell {
  char: string;                   // The Chinese character displayed
  idiomId?: string;               // Which target idiom this char belongs to (undefined = filler)
  charIndex?: number;             // Position index within the idiom (0~3)
  inkBlot: boolean;               // Whether covered by ink blot
  faded: FadedDirection;          // Whether character is partially hidden
}

/** Level mode board: 2D array of LevelCell */
export type LevelBoard = LevelCell[][];

/** Level mode game state (for serialization) */
export interface LevelGameState {
  stage: SchoolStage;
  levelId: number;
  board: LevelBoard;
  score: number;
  remainingMoves: number;
  matchedIdioms: string[];        // Already matched idiom words
  comboLevel: number;
}

/** Per-level result record */
export interface LevelResult {
  bestScore: number;
  stars: number;                  // 0~3
}

/** Progress for a single school stage */
export interface StageProgress {
  highestUnlocked: number;        // Highest unlocked level in this stage
  totalStars: number;             // Sum of best stars across all levels
  results: Record<number, LevelResult>;  // levelId → result
}

/** Overall level mode progress */
export interface LevelModeProgress {
  primary: StageProgress;
  middle: StageProgress;
  high: StageProgress;
  unlockedStages: SchoolStage[];  // Which stages are unlocked
}

/** Stage metadata for the stage selection page */
export interface StageInfo {
  stage: SchoolStage;
  displayName: string;            // "小学篇" / "初中篇" / "高中篇"
  totalLevels: number;
  unlockCondition: string;        // Human-readable unlock description
  requiredStars: number;          // Stars needed from previous stage to unlock
  isUnlocked: boolean;
  completedLevels: number;
  totalStars: number;
}
```

### 6.2 关卡配置示例（JSON）

```json
{
  "levelId": 1,
  "stage": "primary",
  "gridSize": 4,
  "targetIdioms": ["一心一意"],
  "maxMoves": 20,
  "fillerStrategy": {
    "primary": "random"
  },
  "obstacles": {
    "inkBlotCount": 0,
    "fadedCount": 0
  },
  "starThresholds": {
    "threeStar": 0.5,
    "twoStar": 0.2
  },
  "title": "初识成语",
  "isMilestone": false
}
```

### 6.3 存储结构

```typescript
// Storage keys
const LEVEL_MODE_PROGRESS_KEY = 'LEVEL_MODE_PROGRESS';
const LEVEL_GAME_STATE_KEY = 'LEVEL_GAME_STATE';

// Default progress
const DEFAULT_STAGE_PROGRESS: StageProgress = {
  highestUnlocked: 1,
  totalStars: 0,
  results: {},
};

const DEFAULT_LEVEL_MODE_PROGRESS: LevelModeProgress = {
  primary: { ...DEFAULT_STAGE_PROGRESS },
  middle: { ...DEFAULT_STAGE_PROGRESS },
  high: { ...DEFAULT_STAGE_PROGRESS },
  unlockedStages: ['primary'],
};
```

---

## 七、棋盘生成算法（概要）

### 7.1 生成流程

```
输入：LevelConfig（目标成语列表、棋盘大小、干扰字策略、障碍配置）
输出：LevelBoard（初始棋盘）

1. 放置目标成语字
   a. 对每个目标成语，将 4 个字随机散布到棋盘空位上
   b. 确保同一成语的 4 个字不在同一行/列上连续排列（否则开局就能消除）
   c. 记录每个字的 idiomId 和 charIndex

2. 填充干扰字
   a. 根据 fillerStrategy 选择干扰字生成方式
   b. 对每个空位，按策略生成一个干扰字
   c. 确保干扰字不会与目标成语字意外组成合法成语（查字典验证）

3. 应用障碍
   a. 随机选择 inkBlotCount 个格子标记为墨迹遮挡（仅选干扰字格子）
   b. 随机选择 fadedCount 个格子标记为古卷残页（可选目标字或干扰字）

4. 可解性验证
   a. 验证通过有限步数的滑动操作，可以将每个目标成语的 4 个字排成一行或一列
   b. 如果不可解，回到步骤 1 重新生成（最多重试 N 次）
```

### 7.2 成语匹配检测（替代旧的 findMatches）

```typescript
/**
 * Scan the board for complete idiom matches.
 * A match occurs when 4 consecutive cells in a row or column
 * form a valid idiom (in correct character order).
 *
 * @param board - Current level board
 * @param idiomDict - Set of valid idiom strings for quick lookup
 * @returns Array of matched idioms with their cell positions
 */
function findIdiomMatches(
  board: LevelBoard,
  idiomDict: Set<string>
): Array<{ idiom: string; positions: Position[] }>;
```

核心逻辑：
1. 水平扫描：对每行，取每个长度为 4 的连续窗口，拼接字符，查字典
2. 垂直扫描：对每列，取每个长度为 4 的连续窗口，拼接字符，查字典
3. 跳过 `inkBlot === true` 的格子（墨迹遮挡的字不参与匹配）
4. 匹配成功时返回成语文本和 4 个格子的坐标

> 注意：成语必须按正确的字序排列。"一心一意"有效，"意一心一"无效。

### 7.3 关于非四字成语的处理

成语库中存在少量非四字成语（如"百闻不如一见"为 6 字）。处理策略：

- **关卡模式中仅使用四字成语**：在加载成语库时过滤 `word.length === 4` 的条目
- 非四字成语可保留在收集册中作为"彩蛋"或"知识拓展"展示
- 后续如需支持非四字成语，需要扩展匹配窗口大小和棋盘设计

---

## 八、页面结构变更

### 8.1 新增页面

| 页面 | 路径 | 功能 |
|------|------|------|
| 学段选择页 | `/pages/stage-select/stage-select` | 展示三个学段卡片，显示进度和解锁状态 |
| 关卡列表页 | `/pages/level-select/level-select` | 展示某学段的所有关卡，显示星级和锁定状态 |

### 8.2 现有页面修改

| 页面 | 修改内容 |
|------|---------|
| 首页 (`index`) | 增加"关卡模式"入口按钮，导航到学段选择页 |
| 游戏页 (`game`) | 支持关卡模式参数（`stage` + `levelId`），区分关卡模式和无尽模式的逻辑 |
| 结果弹窗 (`result-dialog`) | 关卡模式下显示星级评价、成语释义、"下一关"按钮 |

### 8.3 导航流程

```
首页 → [关卡模式] → 学段选择页 → [选择学段] → 关卡列表页 → [选择关卡] → 游戏页
                                                                              ↓
                                                                         结果弹窗
                                                                         ├── [重试] → 重新开始当前关
                                                                         ├── [下一关] → 进入下一关
                                                                         └── [返回] → 关卡列表页
```

---

## 九、成语收集册（附加功能建议）

### 9.1 概述

每次成功消除一个成语，该成语被记录到玩家的"成语收集册"中。收集册按学段分类，展示：

- 成语文本
- 拼音
- 释义
- 首次消除时间
- 消除次数

### 9.2 激励作用

- 收集进度条（如"小学篇：已收集 87/483 个成语"）
- 收集里程碑奖励（每收集 50 个成语解锁一个主题皮肤）
- 分享功能（"我已掌握 200 个成语！"分享到微信朋友圈）

### 9.3 数据结构

```typescript
export interface CollectedIdiom {
  word: string;
  firstCollectedAt: number;     // timestamp
  collectedCount: number;
  stage: SchoolStage;           // Which stage it was first collected in
}

export interface IdiomCollection {
  idioms: Record<string, CollectedIdiom>;  // word → record
  totalCount: number;
}
```

---

## 十、实施优先级

| 优先级 | 任务 | 涉及文件 |
|--------|------|---------|
| P0 | 定义新类型（LevelConfig, LevelCell, LevelBoard 等） | `types.ts` |
| P0 | 实现关卡模式棋盘生成算法 | 新建 `level-engine.ts` |
| P0 | 实现成语匹配检测（替代 findMatches） | `level-engine.ts` |
| P0 | 创建关卡配置数据（至少小学篇前 20 关） | 新建 `levels/primary.ts` |
| P1 | 学段选择页 UI | 新建 `pages/stage-select/` |
| P1 | 关卡列表页 UI | 完善 `pages/level-select/` |
| P1 | 游戏页适配关卡模式 | `pages/game/game.ts` |
| P1 | 关卡进度存储 | `storage.ts` |
| P2 | 墨迹遮挡障碍实现 | `level-engine.ts` + `game-cell` 组件 |
| P2 | 古卷残页障碍实现 | `level-engine.ts` + `game-cell` 组件 |
| P2 | 干扰字策略（similar/phonetic/radical） | 新建 `filler-strategy.ts` |
| P3 | 成语收集册 | 新建 `pages/collection/` |
| P3 | 初中篇关卡配置 | 新建 `levels/middle.ts` |
| P3 | 高中篇成语筛选和关卡配置 | 新建 `levels/high.ts` |
