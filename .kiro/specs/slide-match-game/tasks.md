# 实施计划：滑动消除小游戏

## 概述

基于设计文档，将滑动消除小游戏的实现拆分为增量式编码任务。每个任务在前一个任务基础上构建，确保无孤立代码。使用 TypeScript + LESS 开发，Jest + fast-check 进行测试。

## 任务

- [x] 1. 搭建项目基础结构与类型定义
  - [x] 1.1 创建 `miniprogram/utils/types.ts`，定义所有核心类型
    - 定义 `ElementType`、`Cell`、`Board`、`Position`、`FallMovement`、`EliminationStep`、`ResolveResult`、`SlideAction`、`LevelConfig`、`GameState`、`LevelResult`、`LevelProgress` 等类型和接口
    - _需求: 1.1, 1.2, 3.1-3.4, 4.1-4.5, 5.1-5.5, 6.1-6.2, 7.1, 9.1-9.5, 10.1-10.2_

  - [x] 1.2 配置 Jest + fast-check 测试环境
    - 安装 `jest`、`ts-jest`、`@types/jest`、`fast-check` 依赖
    - 创建 `jest.config.js` 配置文件，设置 TypeScript 转换
    - 创建 `tests/` 目录结构：`tests/game-engine.test.ts`、`tests/level-config.test.ts`、`tests/storage.test.ts`
    - _需求: 全部（测试基础设施）_

- [x] 2. 实现核心游戏引擎 - 棋盘初始化与循环移位
  - [x] 2.1 实现 `miniprogram/utils/game-engine.ts` 中的 `createBoard` 函数
    - 逐格填充 + 回避策略，确保生成的棋盘无初始匹配
    - 支持 gridSize 和 typeCount 参数
    - _需求: 1.1, 1.2, 1.3, 1.4_

  - [ ]* 2.2 编写属性测试：棋盘初始化尺寸与元素有效性
    - **Property 1: 棋盘初始化尺寸与元素有效性**
    - 使用 `fc.integer` 生成随机 gridSize (3-10) 和 typeCount (2-10)
    - 验证棋盘行列数正确、每个 Cell 值在 [0, typeCount-1] 范围内
    - **验证: 需求 1.1, 1.2**

  - [ ]* 2.3 编写属性测试：棋盘初始化无匹配
    - **Property 2: 棋盘初始化无匹配**
    - 对 `createBoard` 生成的棋盘调用 `findMatches`，验证返回空集合
    - **验证: 需求 1.4**

  - [x] 2.4 实现 `shiftRow` 和 `shiftColumn` 循环移位函数
    - 行循环移位：正数为右移，负数为左移
    - 列循环移位：正数为下移，负数为上移
    - 使用 `((offset % n) + n) % n` 归一化偏移量
    - _需求: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 2.5 编写属性测试：循环移位往返一致性
    - **Property 4: 循环移位往返一致性**
    - 验证 shiftRow(shiftRow(board, row, offset), row, -offset) 恢复原始棋盘
    - 验证 shiftColumn 同理
    - 验证移位 gridSize 整数倍为恒等操作
    - **验证: 需求 3.1, 3.2, 3.3, 3.4**

- [x] 3. 实现核心游戏引擎 - 匹配检测与消除填充
  - [x] 3.1 实现 `findMatches` 匹配检测函数
    - 水平扫描：检测每行中 ≥3 个连续相同 ElementType
    - 垂直扫描：检测每列中 ≥3 个连续相同 ElementType
    - 返回所有匹配 Cell 的坐标集合（使用 `Set<string>` 存储 "row,col"）
    - 处理交叉匹配（T 形、L 形等）的合并
    - _需求: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 3.2 编写属性测试：匹配检测完备性
    - **Property 5: 匹配检测完备性**
    - 构造含已知匹配的随机棋盘，验证 findMatches 返回的坐标包含所有匹配位置
    - **验证: 需求 4.2, 4.3, 4.4**

  - [x] 3.3 实现 `removeMatches`、`applyGravity`、`fillEmpty` 函数
    - `removeMatches`：将匹配坐标处的 Cell 设为 null
    - `applyGravity`：每列中非 null 元素下沉，保持相对顺序，返回下落动画描述
    - `fillEmpty`：顶部空 Cell 填充新随机元素
    - _需求: 5.1, 5.2, 5.3_

  - [ ]* 3.4 编写属性测试：消除正确性
    - **Property 6: 消除正确性**
    - 验证 removeMatches 仅将匹配坐标设为 null，不改变其他 Cell
    - **验证: 需求 5.1**

  - [ ]* 3.5 编写属性测试：重力下落与填充完整性
    - **Property 7: 重力下落与填充完整性**
    - 验证 applyGravity 后每列无 null 在非 null 之上
    - 验证 fillEmpty 后棋盘无 null Cell
    - **验证: 需求 5.2, 5.3**

  - [x] 3.6 实现 `resolveBoard` 完整消除流程函数
    - 循环执行：匹配 → 消除 → 下落 → 填充，直到无匹配
    - 记录每步的 EliminationStep（含 combo 层级）
    - 返回 ResolveResult（步骤序列、最终棋盘、总得分）
    - _需求: 5.4, 5.5_

  - [ ]* 3.7 编写属性测试：消除流程终止性
    - **Property 8: 消除流程终止性**
    - 验证 resolveBoard 返回的 finalBoard 上 findMatches 返回空集合
    - **验证: 需求 5.4, 5.5**

  - [x] 3.8 实现 `calculateScore` 计分函数
    - 公式：`count * 10 * comboLevel`
    - _需求: 6.1, 6.2_

  - [ ]* 3.9 编写属性测试：计分公式
    - **Property 9: 计分公式**
    - 验证 calculateScore(count, N) === count * 10 * N
    - **验证: 需求 6.1, 6.2**

- [x] 4. 检查点 - 确保核心引擎测试通过
  - 确保所有测试通过，如有问题请询问用户。

- [x] 5. 实现关卡配置与存储模块
  - [x] 5.1 实现 `miniprogram/utils/level-config.ts`
    - 实现 `generateLevelConfig` 函数，按设计文档中的公式化难度递增策略生成关卡配置
    - 实现 `getLevelConfig`、`getAllLevelConfigs` 函数
    - 实现 `calculateStars` 星级评价函数
    - _需求: 10.1, 10.2, 10.3, 10.8_

  - [ ]* 5.2 编写属性测试：关卡配置有效性与难度递增
    - **Property 12: 关卡配置有效性与难度递增**
    - 验证连续关卡至少在一个维度上更难
    - 验证所有必需字段为正整数
    - **验证: 需求 10.2, 10.3**

  - [ ]* 5.3 编写属性测试：星级评价计算
    - **Property 14: 星级评价计算**
    - 验证 ratio ≥ 2.0 → 3 星，1.5 ≤ ratio < 2.0 → 2 星，1.0 ≤ ratio < 1.5 → 1 星
    - **验证: 需求 10.8**

  - [x] 5.4 实现 `miniprogram/utils/storage.ts`
    - 实现 `saveGameState`、`loadGameState`、`clearGameState` 函数
    - 实现 `saveLevelProgress`、`loadLevelProgress`、`updateLevelResult` 函数
    - 实现 `serializeGameState`、`deserializeGameState` 序列化/反序列化函数
    - 处理反序列化失败的错误情况（返回 null 或默认值）
    - _需求: 9.1, 9.2, 9.3, 9.4, 10.10, 10.11_

  - [ ]* 5.5 编写属性测试：GameState 序列化往返一致性
    - **Property 11: GameState 序列化往返一致性**
    - 生成随机 GameState，验证 deserialize(serialize(state)) 等价于原始 state
    - **验证: 需求 9.5**

  - [ ]* 5.6 编写属性测试：LevelProgress 序列化往返一致性
    - **Property 15: LevelProgress 序列化往返一致性**
    - 生成随机 LevelProgress，验证序列化后再反序列化产生等价对象
    - **验证: 需求 10.12**

  - [ ]* 5.7 编写属性测试：关卡解锁状态逻辑
    - **Property 13: 关卡解锁状态逻辑**
    - 验证关卡状态（已完成/可挑战/锁定）与 highestUnlocked 的关系
    - **验证: 需求 10.5, 10.9**

- [x] 6. 实现游戏胜负判定与手势分类逻辑
  - [x] 6.1 在 `game-engine.ts` 中实现游戏胜负判定函数
    - score ≥ targetScore 且 remainingMoves > 0 → 通关
    - remainingMoves = 0 且 score < targetScore → 失败
    - offset 为 0 或 gridSize 整数倍时不消耗步数
    - _需求: 7.3, 7.4, 7.5_

  - [ ]* 6.2 编写属性测试：游戏胜负判定
    - **Property 10: 游戏胜负判定**
    - 验证通关和失败条件互斥且覆盖所有终局情况
    - **验证: 需求 7.4, 7.5**

  - [x] 6.3 实现手势方向分类函数 `classifyGesture`
    - 根据水平位移和垂直位移差值判定方向
    - 差值 < 10px 判定为无效手势
    - _需求: 2.1, 2.2, 2.3, 2.4_

  - [ ]* 6.4 编写属性测试：手势方向分类
    - **Property 3: 手势方向分类**
    - 生成随机 dx, dy，验证分类结果正确
    - **验证: 需求 2.1, 2.2, 2.3, 2.4**

- [x] 7. 检查点 - 确保所有工具函数和属性测试通过
  - 确保所有测试通过，如有问题请询问用户。

- [x] 8. 实现 UI 组件 - GameCell 与 ScorePanel
  - [x] 8.1 创建 `miniprogram/components/game-cell/` 组件
    - 创建 `game-cell.ts`、`game-cell.wxml`、`game-cell.less`、`game-cell.json`
    - Properties：`elementType: number`、`size: number`
    - 根据 elementType 显示对应 emoji 图标
    - 支持消除动画（缩小消失）和出现动画（下落进入）的 CSS class
    - _需求: 1.5, 8.2, 8.3_

  - [x] 8.2 创建 `miniprogram/components/score-panel/` 组件
    - 创建 `score-panel.ts`、`score-panel.wxml`、`score-panel.less`、`score-panel.json`
    - Properties：`score`、`targetScore`、`remainingMoves`、`levelId`
    - 显示当前关卡编号、目标分数、剩余步数、当前分数
    - 分数变化时的 CSS transition 动画
    - _需求: 6.3, 6.4, 7.2_

- [x] 9. 实现 UI 组件 - GameBoard
  - [x] 9.1 创建 `miniprogram/components/game-board/` 组件
    - 创建 `game-board.ts`、`game-board.wxml`、`game-board.less`、`game-board.json`
    - Properties：`board: Board`、`cellSize: number`、`disabled: boolean`
    - 以等间距网格形式渲染所有 GameCell 子组件
    - _需求: 1.5_

  - [x] 9.2 实现 GameBoard 手势处理逻辑
    - 监听 `touchstart`、`touchmove`、`touchend` 事件
    - 在 touchstart 记录起始坐标和格子位置
    - 在 touchmove 中计算偏移量，通过 CSS transform 驱动实时跟手动画
    - 在 touchend 中取整偏移为格数，触发 `slide` 事件
    - disabled 为 true 时忽略所有手势
    - _需求: 2.1, 2.2, 2.3, 2.4, 3.5, 3.6, 8.1, 8.4_

- [x] 10. 实现 UI 组件 - ResultDialog
  - [x] 10.1 创建 `miniprogram/components/result-dialog/` 组件
    - 创建 `result-dialog.ts`、`result-dialog.wxml`、`result-dialog.less`、`result-dialog.json`
    - Properties：`visible`、`success`、`score`、`stars`、`levelId`
    - 通关界面：显示分数、星级评价、"下一关"和"返回关卡选择"按钮
    - 失败界面：显示"重新挑战"和"返回关卡选择"按钮
    - Events：`retry`、`next`、`back`
    - _需求: 7.4, 7.5, 7.6, 7.7_

- [x] 11. 实现游戏页面
  - [x] 11.1 创建 `miniprogram/pages/game/` 页面
    - 创建 `game.ts`、`game.wxml`、`game.less`、`game.json`
    - 注册 GameBoard、ScorePanel、ResultDialog 组件
    - 在 `app.json` 中注册游戏页面路由
    - _需求: 7.1_

  - [x] 11.2 实现游戏页面状态管理与初始化逻辑
    - 在 `onLoad` 中接收 levelId 参数，加载 LevelConfig
    - 检查本地缓存是否有保存的游戏状态，有则恢复，无则初始化新游戏
    - 维护 data：board、score、remainingMoves、levelConfig、isAnimating、gameStatus、showResult、stars
    - _需求: 7.1, 9.2, 9.3, 9.4_

  - [x] 11.3 实现游戏页面滑动处理与消除流程
    - 处理 GameBoard 的 `slide` 事件
    - 调用 shiftRow/shiftColumn 执行循环移位
    - 调用 resolveBoard 执行完整消除流程
    - 按动画序列依次播放：消除动画(400ms) → 下落动画(300ms) → 检测下一轮 combo
    - 动画期间设置 isAnimating = true 禁止操作
    - 更新分数和剩余步数
    - _需求: 3.1-3.6, 5.1-5.5, 6.1-6.4, 7.3, 8.1-8.4_

  - [x] 11.4 实现游戏页面通关/失败判定与结算
    - 每次消除流程结束后检查通关/失败条件
    - 通关时计算星级评价，更新关卡进度到本地缓存
    - 显示 ResultDialog（通关或失败）
    - 处理"重新挑战"、"下一关"、"返回关卡选择"按钮事件
    - _需求: 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 10.8, 10.9, 10.11_

  - [x] 11.5 实现游戏状态持久化
    - 在 `onHide` 和 `onUnload` 中序列化并保存当前游戏状态到本地缓存
    - 通关或失败后清除游戏状态缓存
    - _需求: 9.1_

- [x] 12. 检查点 - 确保游戏页面功能完整
  - 确保所有测试通过，如有问题请询问用户。

- [x] 13. 实现关卡选择页面
  - [x] 13.1 创建 `miniprogram/pages/level-select/` 页面
    - 创建 `level-select.ts`、`level-select.wxml`、`level-select.less`、`level-select.json`
    - 在 `app.json` 中注册关卡选择页面路由
    - _需求: 10.4_

  - [x] 13.2 实现关卡选择页面逻辑
    - 在 `onShow` 中加载所有关卡配置和关卡进度
    - 以网格形式展示所有关卡，区分三种状态：已完成（显示星级）、可挑战、锁定
    - 点击已解锁关卡跳转至游戏页，传递 levelId
    - 点击锁定关卡显示提示信息
    - _需求: 10.4, 10.5, 10.6, 10.7, 10.10_

- [x] 14. 串联首页入口与页面导航
  - [x] 14.1 在首页 `miniprogram/pages/index/` 添加"开始游戏"入口
    - 修改 `index.wxml` 添加开始游戏按钮
    - 修改 `index.ts` 添加跳转到关卡选择页的逻辑
    - 更新 `index.less` 样式
    - _需求: 7.1（页面导航流程）_

- [x] 15. 最终检查点 - 确保所有功能集成完毕
  - 确保所有测试通过，如有问题请询问用户。

## 备注

- 标记 `*` 的任务为可选任务，可跳过以加速 MVP 开发
- 每个任务引用了具体的需求编号以确保可追溯性
- 检查点任务确保增量验证
- 属性测试验证通用正确性属性，单元测试验证具体示例和边界情况
- 所有核心游戏逻辑为纯函数，可独立于微信小程序环境测试
