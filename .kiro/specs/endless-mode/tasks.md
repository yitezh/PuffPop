# 实施计划：无尽模式（Endless Mode）

## 概述

将现有滑动消除小游戏从关卡制改造为无尽/生存模式。按照类型扩展 → 难度管理器 → 引擎修改 → 存储层 → UI 组件 → 页面逻辑 → 清理的顺序增量实施，每步构建在前一步基础上。

## 任务

- [x] 1. 扩展类型系统和辅助函数
  - [x] 1.1 在 `miniprogram/utils/types.ts` 中新增 `SpecialBlockType`、`LockBlock`、`IceBlock`、`BombBlock`、`SpecialBlock` 类型定义，修改 `Cell` 为 `ElementType | SpecialBlock | null`
    - 新增 `DifficultyPhase` 接口（typeCount、lockProbability、iceProbability、bombProbability）
    - 新增 `EndlessGameState` 接口（board、score、elapsedTime）
    - _需求: 2.1, 2.2, 3.1, 4.1, 14.1_
  - [x] 1.2 在 `miniprogram/utils/types.ts` 中新增辅助函数 `isNormalElement`、`isSpecialBlock`、`getMatchableType`
    - `isNormalElement(cell)`: 判断 Cell 是否为普通元素（typeof cell === 'number'）
    - `isSpecialBlock(cell)`: 判断 Cell 是否为特殊方块（cell !== null && typeof cell === 'object'）
    - `getMatchableType(cell)`: 获取可匹配的元素类型，特殊方块返回 null
    - _需求: 5.2, 6.2, 8.2_

- [x] 2. 实现难度管理器
  - [x] 2.1 创建 `miniprogram/utils/difficulty-manager.ts`，实现 `getDifficultyPhase(elapsedSeconds)` 纯函数
    - [0, 60) → typeCount=4，所有特殊方块概率为 0
    - [60, 120) → typeCount=5，lockProbability=0.10，其余为 0
    - [120, 180) → typeCount=6，lockProbability=0.10，iceProbability=0.08，bombProbability=0
    - ≥180 → typeCount=6，lockProbability=0.10，iceProbability=0.08，bombProbability=0.05
    - _需求: 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4, 4.5_
  - [x] 2.2 在 `miniprogram/utils/difficulty-manager.ts` 中实现 `rollSpecialBlock(phase)` 函数
    - 根据 DifficultyPhase 中的概率随机决定是否生成特殊方块
    - 返回 `SpecialBlockType | null`
    - _需求: 4.2, 4.3, 4.4, 4.5_
  - [ ]* 2.3 编写属性测试：难度阶段参数正确映射
    - **Property 3: 难度阶段参数正确映射**
    - **验证: 需求 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4**
  - [ ]* 2.4 编写属性测试：特殊方块总生成概率不超过 20%
    - **Property 4: 特殊方块总生成概率不超过 20%**
    - **验证: 需求 4.5**

- [x] 3. 检查点 - 确保类型和难度管理器测试通过
  - 确保所有测试通过，如有问题请询问用户。

- [x] 4. 修改游戏引擎（匹配检测与特殊方块效果）
  - [x] 4.1 修改 `miniprogram/utils/game-engine.ts` 中的 `findMatches`，使用 `getMatchableType` 跳过特殊方块
    - 特殊方块作为匹配中断点，即使两侧有相同元素也不构成连续匹配
    - _需求: 5.2, 6.2, 8.1, 8.2_
  - [ ]* 4.2 编写属性测试：匹配检测跳过所有特殊方块
    - **Property 5: 匹配检测跳过所有特殊方块**
    - **验证: 需求 5.2, 6.2, 8.2**
  - [x] 4.3 新增 `processSpecialBlockEffects(board, eliminatedPositions, typeCount)` 函数
    - 扫描被消除格子的上下左右相邻位置
    - Lock_Block 相邻消除 → 替换为随机普通元素
    - Ice_Block 相邻消除 → 替换为 innerElement 对应的普通元素
    - Bomb_Block 相邻消除 → 设为 null（拆除成功）
    - 返回 `{ board, additionalEmpty }`
    - _需求: 5.4, 5.6, 6.4, 6.5, 7.5, 7.6, 8.3, 8.4_
  - [ ]* 4.4 编写属性测试：相邻消除解锁 Lock_Block
    - **Property 7: 相邻消除解锁 Lock_Block**
    - **验证: 需求 5.4, 5.6**
  - [ ]* 4.5 编写属性测试：相邻消除破碎 Ice_Block 并显露底层元素
    - **Property 9: 相邻消除破碎 Ice_Block 并显露底层元素**
    - **验证: 需求 6.4, 6.5**
  - [ ]* 4.6 编写属性测试：相邻消除拆除 Bomb_Block 并置空
    - **Property 12: 相邻消除拆除 Bomb_Block 并置空**
    - **验证: 需求 7.5, 7.6**
  - [x] 4.7 新增 `tickBombs(board)` 函数，递减所有 Bomb_Block 的 countdown
    - 返回 `{ board, exploded }` — 当任一 countdown 减至 0 时 exploded=true
    - _需求: 7.3, 7.4_
  - [ ]* 4.8 编写属性测试：炸弹倒计时递减与爆炸检测
    - **Property 10: 炸弹倒计时递减与爆炸检测**
    - **验证: 需求 7.3, 7.4**
  - [x] 4.9 新增 `tickLockSlideCount(board, direction, index, typeCount)` 函数
    - 递增指定行/列上所有 Lock_Block 的 slideCount
    - slideCount 达到 2 时替换为随机普通元素
    - _需求: 5.5, 5.6_
  - [ ]* 4.10 编写属性测试：滑动计数达到 2 次解锁 Lock_Block
    - **Property 8: 滑动计数达到 2 次解锁 Lock_Block**
    - **验证: 需求 5.5, 5.6**

- [x] 5. 修改游戏引擎（重力、填充、resolveBoard）
  - [x] 5.1 修改 `applyGravity`，使其正确处理 SpecialBlock 类型（非 null 的对象类型也应下落）
    - _需求: 9.2_
  - [ ]* 5.2 编写属性测试：重力下落保持特殊方块完整性
    - **Property 13: 重力下落保持特殊方块**
    - **验证: 需求 9.2**
  - [x] 5.3 修改 `fillEmpty`，新增可选参数 `phase?: DifficultyPhase`，支持根据难度阶段生成特殊方块
    - 调用 `rollSpecialBlock(phase)` 决定生成普通元素还是特殊方块
    - Bomb_Block 初始 countdown=5，Ice_Block 的 innerElement 随机生成
    - _需求: 4.2, 4.3, 4.4, 7.2, 9.3_
  - [ ]* 5.4 编写属性测试：新生成的 Bomb_Block 倒计时初始值为 5
    - **Property 11: 新生成的 Bomb_Block 倒计时初始值为 5**
    - **验证: 需求 7.2**
  - [ ]* 5.5 编写属性测试：fillEmpty 填充所有空位
    - **Property 14: fillEmpty 填充所有空位**
    - **验证: 需求 9.3**
  - [x] 5.6 修改 `resolveBoard`，新增可选参数 `phase?: DifficultyPhase`，集成 `processSpecialBlockEffects` 到消除循环中
    - 在每轮 removeMatches 后、applyGravity 前调用 processSpecialBlockEffects
    - 将 phase 传递给 fillEmpty
    - _需求: 8.3, 8.4, 9.1, 9.4, 9.5_
  - [ ]* 5.7 编写属性测试：resolveBoard 终止时无剩余匹配
    - **Property 15: resolveBoard 终止时无剩余匹配**
    - **验证: 需求 9.5**
  - [ ]* 5.8 编写属性测试：行列移位保持特殊方块完整性
    - **Property 6: 行列移位保持特殊方块完整性**
    - **验证: 需求 5.3, 6.3, 7.7**

- [x] 6. 检查点 - 确保所有引擎测试通过
  - 确保所有测试通过，如有问题请询问用户。

- [x] 7. 修改存储层
  - [x] 7.1 在 `miniprogram/utils/storage.ts` 中新增 `serializeEndlessState` 和 `deserializeEndlessState` 函数
    - 序列化/反序列化 EndlessGameState（含特殊方块的棋盘、分数、已用时间）
    - 反序列化对无效 JSON 或缺少必要字段返回 null
    - _需求: 14.1, 14.2, 14.3, 14.4, 14.5_
  - [x] 7.2 在 `miniprogram/utils/storage.ts` 中新增 `saveHighScore`、`loadHighScore` 函数
    - `saveHighScore(score)`: 存储最高分到本地缓存
    - `loadHighScore()`: 读取最高分，无效时返回 0
    - _需求: 13.1, 13.2, 13.3, 13.4_
  - [x] 7.3 新增 `saveEndlessState`、`loadEndlessState`、`clearEndlessState` 函数（调用 wx API）
    - _需求: 14.1, 14.2, 14.4_
  - [ ]* 7.4 编写属性测试：无尽模式游戏状态序列化往返一致性
    - **Property 18: 无尽模式游戏状态序列化往返一致性**
    - **验证: 需求 14.1, 14.2, 14.3, 14.5**
  - [ ]* 7.5 编写属性测试：最高分序列化往返一致性
    - **Property 19: 最高分序列化往返一致性**
    - **验证: 需求 13.1, 13.2, 13.4**

- [x] 8. 修改 UI 组件
  - [x] 8.1 修改 `miniprogram/components/game-cell/`，扩展支持特殊方块渲染
    - 新增 `blockType` 属性（'normal' | 'lock' | 'ice' | 'bomb'）
    - 新增 `countdown` 属性（炸弹倒计时显示）
    - 新增 `innerType` 属性（冰冻方块底层元素类型）
    - Lock_Block 渲染为 🔒，Ice_Block 渲染为 🧊+底层元素，Bomb_Block 渲染为 💣+倒计时
    - 修改 game-cell.wxml 和 game-cell.less 适配新属性
    - _需求: 5.1, 6.1, 7.1, 15.5, 15.6, 15.7_
  - [x] 8.2 修改 `miniprogram/components/score-panel/`，适配无尽模式
    - 移除 `targetScore`、`remainingMoves`、`levelId` 属性
    - 新增 `elapsedTime` 属性，格式化为"分:秒"显示
    - 修改 score-panel.wxml 和 score-panel.less
    - _需求: 10.4, 11.2_
  - [ ]* 8.3 编写属性测试：时间格式化
    - **Property 17: 时间格式化**
    - **验证: 需求 11.2**
  - [x] 8.4 修改 `miniprogram/components/result-dialog/`，适配无尽模式
    - 移除 `success`、`stars`、`levelId` 属性
    - 新增 `elapsedTime`、`isNewRecord` 属性
    - 移除"下一关"按钮，改为"再来一局"和"返回首页"
    - 修改 result-dialog.wxml 和 result-dialog.less
    - _需求: 12.2, 12.3, 12.4, 12.5, 12.6_

- [x] 9. 修改游戏页面
  - [x] 9.1 修改 `miniprogram/pages/game/game.ts`，移除关卡相关逻辑，实现无尽模式初始化
    - 移除 `getLevelConfig`、`calculateStars` 导入和 `levelConfig`、`remainingMoves`、`stars` 数据
    - 新增 `elapsedTime`、`gameStatus`（'playing' | 'gameover'）数据
    - `onLoad` 中尝试恢复 EndlessGameState，否则以 7×7 棋盘、typeCount=4 初始化
    - _需求: 1.1, 1.3, 2.1, 2.2, 2.3, 2.4, 14.2, 14.3, 14.4_
  - [x] 9.2 在 `miniprogram/pages/game/game.ts` 中实现计时器
    - `onLoad` 中启动 `setInterval` 每秒更新 `elapsedTime`
    - `onHide`/`onUnload` 中清除计时器
    - Game_Over 后停止计时器
    - _需求: 11.1, 11.2, 11.3_
  - [x] 9.3 修改 `onSlide` 处理流程，集成特殊方块逻辑
    - 滑动后调用 `tickLockSlideCount` 更新 Lock_Block 滑动计数
    - 调用 `tickBombs` 递减炸弹倒计时，exploded=true 时触发 Game_Over
    - 调用 `resolveBoard` 时传入当前 `DifficultyPhase`
    - _需求: 5.3, 5.5, 7.3, 7.4, 7.7, 8.1, 9.1_
  - [x] 9.4 实现 Game_Over 和结算逻辑
    - 停止计时器，禁止操作
    - 比较分数与 High_Score，更新最高分
    - 显示 result-dialog（传入 elapsedTime、isNewRecord）
    - 实现 `onRetry`（重新初始化）和 `onBack`（返回首页）
    - _需求: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 13.1_
  - [x] 9.5 修改 `miniprogram/pages/game/game.wxml`，适配无尽模式
    - score-panel 传入 `score` 和 `elapsedTime`
    - game-board 传入含特殊方块信息的 board 数据
    - result-dialog 传入 `score`、`elapsedTime`、`isNewRecord`
    - _需求: 10.4, 11.2, 12.2_
  - [x] 9.6 修改 `_saveIfPlaying` 和 `onHide`/`onUnload`，使用 `saveEndlessState` 保存无尽模式状态
    - _需求: 14.1_

- [x] 10. 修改首页和清理关卡系统
  - [x] 10.1 修改 `miniprogram/pages/index/index.ts`，将 `onStartGame` 改为直接跳转 Game_Page（移除 level-select 导航）
    - 新增 `onLoad` 中调用 `loadHighScore` 显示最高分
    - _需求: 1.1, 1.2, 13.2, 13.3_
  - [x] 10.2 修改 `miniprogram/pages/index/index.wxml`，在"开始游戏"按钮下方显示 High_Score
    - _需求: 1.2_
  - [x] 10.3 从 `miniprogram/app.json` 的 pages 数组中移除 `pages/level-select/level-select`
    - _需求: 1.1_
  - [x] 10.4 删除 `miniprogram/pages/level-select/` 目录下所有文件
    - _需求: 1.1_
  - [x] 10.5 删除 `miniprogram/utils/level-config.ts` 和 `tests/level-config.test.ts`
    - _需求: 1.1_

- [x] 11. 最终检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请询问用户。

## 备注

- 标记 `*` 的任务为可选任务，可跳过以加速 MVP 开发
- 每个任务引用了具体的需求编号以确保可追溯性
- 检查点确保增量验证
- 属性测试验证通用正确性属性
- 单元测试验证具体示例和边界情况
- 所有属性测试使用 fast-check 库，测试文件放在 `tests/` 目录下
