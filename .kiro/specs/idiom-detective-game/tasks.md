# Implementation Plan: 成语大侦探（Idiom Detective）

## Overview

将现有微信小程序从水果滑动三消重构为「释义猜词 + 点选消除」成语游戏。按基础设施 → 引擎 → 组件 → 页面 → 集成的顺序实现，保留旧版代码向后兼容。

## Tasks

- [x] 1. 扩展类型定义与基础数据结构
  - [x] 1.1 在 `utils/types.ts` 中新增关卡模式类型定义
    - 新增 `SchoolStage`、`FillerStrategy`、`ClueType`、`IdiomEntry`、`ClueConfig`、`FillerStrategyConfig`、`LevelCell`、`LevelBoard`、`LevelGameState`、`StageProgress`、`LevelModeProgress`、`StageInfo`、`CollectedIdiom`、`IdiomCollection`、`HintType`、`HintAction` 类型
    - 保留旧版 `LevelConfig`（重命名为 `EndlessLevelConfig`）并新增关卡模式 `LevelConfig`
    - `ClueType` 为 `'definition' | 'origin'`，不含 `definitionWithPinyin` 或 `definitionOnly`
    - `ClueConfig` 包含 `idiomWord`、`clueType`、`clueText`、`inkCoverage`，不含 `pinyinInitials`、`blurLevel`、`maskedCharIndices`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 1.2 编写类型定义的属性测试
    - **Property 15: inkCoverage range per stage**
    - **Validates: Requirements 18.1, 18.2, 18.3, 18.4**

- [x] 2. 实现关卡参数模板
  - [x] 2.1 创建 `utils/level-templates.ts`
    - 定义 `LevelTemplate` 和 `StageTemplates` 接口
    - 实现小学篇 8 关模板（gridSize 4→6, idiomCount 1→3, inkCoverage 0.30→0.50）
    - 实现初中篇 8 关模板（gridSize 5→7, idiomCount 2→4, inkCoverage 0.60→0.80）
    - 实现高中篇 8 关模板（gridSize 6→8, idiomCount 2→5, inkCoverage 0.80→0.95）
    - 导出 `getTemplate(stage, levelId)` 和 `getStageTemplates(stage)` 函数
    - _Requirements: 11.4, 18.1, 18.2, 18.3, 18.4_

  - [ ]* 2.2 编写关卡模板的属性测试
    - **Property 15: inkCoverage range per stage**
    - 验证每个学段所有模板的 inkCoverage 在对应范围内
    - **Validates: Requirements 18.1, 18.2, 18.3, 18.4**

- [x] 3. 实现干扰字生成模块
  - [x] 3.1 创建 `utils/filler-generator.ts`
    - 实现 `generateFillers(targetChars, strategy, count, idiomDict)` 主函数
    - 实现 `random` 策略：从内置常用汉字表中选取
    - 实现 `similar`/`phonetic`/`radical` 策略（初期可降级为 random + 映射表占位）
    - 实现 `validateAndFixConflicts(board, targetIdioms, idiomDict)` 冲突校验
    - 支持 `FillerStrategyConfig.secondary` 混合策略
    - _Requirements: 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9_

  - [ ]* 3.2 编写干扰字生成的属性测试
    - **Property 2: Filler count correctness**
    - **Property 3: No accidental idiom formation**
    - **Validates: Requirements 2.3, 2.9**

- [x] 4. 实现关卡引擎核心逻辑
  - [x] 4.1 创建 `utils/level-engine.ts` — 棋盘生成
    - 实现 `generateLevel(template, idiomList, idiomDict)` 生成完整 LevelConfig 和 LevelBoard
    - 实现成语随机抽取（过滤已用成语、随机打乱、取前 N 个）
    - 实现棋盘字符放置（目标字符随机散布 + 干扰字填充）
    - 实现 `generatePinyinInitials(pinyin)` 拼音首字母生成
    - _Requirements: 2.1, 2.2, 11.1, 11.2, 11.3, 11.5_

  - [ ]* 4.2 编写棋盘生成的属性测试
    - **Property 1: Board generation invariants**
    - **Validates: Requirements 2.1, 2.2**

  - [x] 4.3 实现 `utils/level-engine.ts` — 点选验证与消除
    - 实现 `validateSelection(board, selectedCells, currentIdiom, idiomDict)` 验证点选结果
    - 实现 `eliminateCells(board, positions)` 消除格子
    - 正确匹配返回 `{ valid: true, idiomWord }`
    - 合法成语但非当前目标返回 `{ valid: false, reason: 'wrong_idiom' }`
    - 非成语返回 `{ valid: false, reason: 'not_idiom' }`
    - _Requirements: 3.4, 3.5, 3.6, 3.7_

  - [ ]* 4.4 编写点选验证的属性测试
    - **Property 4: Selection state management**
    - **Property 5: Correct selection eliminates cells**
    - **Property 6: Incorrect selection increments wrong attempts**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.5, 3.6, 3.7**

  - [x] 4.5 实现 `utils/level-engine.ts` — 通关判定与提示
    - 实现 `checkLevelStatus(state)` 判定通关/失败（passed / failed-timeout / failed-noLives）
    - 实现 `getHintAction(state, clueConfig)` 获取提示动作（第一层减少墨块 / 第二层高亮首字）
    - 实现关卡解锁逻辑（通关后 highestUnlocked = levelId + 1）
    - _Requirements: 6.1, 6.3, 6.4, 6.6, 10.2, 10.3_

  - [ ]* 4.6 编写通关判定的属性测试
    - **Property 7: Level status determination**
    - **Property 8: Level unlock progression**
    - **Validates: Requirements 6.1, 6.3, 6.4, 6.6, 8.6**

- [x] 5. Checkpoint — 核心引擎完成
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. 扩展存储模块
  - [x] 6.1 在 `utils/storage.ts` 中新增关卡模式存储函数
    - 实现 `serializeLevelModeProgress` / `deserializeLevelModeProgress`（纯函数）
    - 实现 `serializeLevelGameState` / `deserializeLevelGameState`（纯函数，含字段校验）
    - 实现 `saveLevelModeProgress` / `loadLevelModeProgress`（wx API 封装）
    - 实现 `saveLevelGameState` / `loadLevelGameState` / `clearLevelGameState`
    - 实现 `addToCollection(idiom, stage)` / `loadCollection()`
    - 反序列化失败返回 null，不抛异常
    - 保留旧版无尽模式存储函数不删除
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 9.1_

  - [ ]* 6.2 编写存储模块的属性测试
    - **Property 12: LevelModeProgress serialization round-trip**
    - **Property 13: LevelGameState serialization round-trip**
    - **Property 14: Invalid state deserialization returns null**
    - **Validates: Requirements 12.4, 12.5, 12.6**

- [x] 7. 改造 game-cell 组件
  - [x] 7.1 扩展 `components/game-cell/` 支持关卡模式
    - 新增 `mode`（'endless' | 'level'）、`char`、`cellState`、`selectionOrder`、`eliminated` 属性
    - level 模式下渲染汉字字符（从 `char` 字段）
    - 实现 `selected` 状态高亮边框 + 序号覆盖层（①②③④）
    - 实现 `eliminated` 状态空格子淡色背景
    - 实现消除动画（normal → eliminating → empty 过渡）
    - 保留 endless 模式渲染逻辑不变
    - _Requirements: 17.1, 17.2, 17.3, 17.4_

- [x] 8. 改造 game-board 组件
  - [x] 8.1 扩展 `components/game-board/` 支持点选模式
    - 新增 `mode`（'slide' | 'tap'）、`levelBoard`、`selectedCells` 属性
    - tap 模式下渲染 LevelBoard，每个 LevelCell 对应一个 game-cell
    - 新增 `cellTap` 事件（携带 row, col）
    - 按点击顺序在选中格子上显示序号（①②③④）
    - 支持 4×4 到 8×8 网格，自动调整格子大小适应屏幕宽度
    - 保留 slide 模式滑动逻辑不变
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

- [x] 9. 新建 clue-panel 组件
  - [x] 9.1 创建 `components/clue-panel/` 线索面板组件
    - 接受属性：`clueText`、`clueType`、`idiomText`、`inkCoverage`、`revealed`、`currentIndex`、`totalCount`
    - 并排渲染线索文本区域和墨块覆盖的成语文字区域
    - 使用 Canvas 2D 绘制不规则墨色色块（贝塞尔曲线 + 随机旋转椭圆）
    - `inkCoverage` 控制墨块数量和大小
    - `revealed = true` 时显示完整成语文字无墨块
    - 实现墨块消散动画（逐个淡出 + 缩小）
    - 显示进度指示器"第 N / M 个成语"
    - 支持多行线索文本可滚动溢出
    - 纯展示组件，不发出事件
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9_

- [x] 10. 新建 idiom-reveal 组件
  - [x] 10.1 创建 `components/idiom-reveal/` 成语展示弹窗组件
    - 接受属性：`idiom`、`pinyin`、`explanation`、`origin`（可选）、`visible`
    - `visible = true` 时显示模态遮罩层 + 成语信息卡片
    - 展示成语文字、拼音、释义、出处（如有）
    - 点击"继续"按钮发出 `continue` 事件
    - 实现入场动画（淡入 + 缩放效果）
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 5.1, 5.2_

- [x] 11. 改造 score-panel 组件
  - [x] 11.1 扩展 `components/score-panel/` 支持关卡模式
    - 新增 `mode`（'endless' | 'level'）、`lives`、`maxLives`、`remainingTime`、`showTimer` 属性
    - level 模式下以心形图标（❤️）显示剩余生命
    - 生命减少时播放心形移除动画
    - `showTimer = true` 时显示倒计时（每秒递减）
    - 保留 endless 模式显示逻辑不变
    - _Requirements: 13.2, 13.3_

- [x] 12. 改造 result-dialog 组件
  - [x] 12.1 扩展 `components/result-dialog/` 支持关卡模式
    - 通关界面：展示新收集的成语列表 + "下一关"按钮
    - 失败界面：展示失败原因（超时/生命耗尽）+ "再试一次"按钮
    - 保留 endless 模式结果展示不变
    - _Requirements: 6.2, 6.5_

- [x] 13. Checkpoint — 组件层完成
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. 改造游戏页面
  - [x] 14.1 改造 `pages/game/game` 支持关卡模式
    - 从 URL 参数读取 `stage` 和 `level`，调用 `generateLevel` 生成关卡
    - 页面布局：导航栏（返回 + 标题 + 提示按钮）→ clue-panel → game-board → score-panel
    - 实现点选交互流程：cellTap → 更新 selectedCells → 满 4 个自动验证
    - 正确消除：消除动画 → 墨块消散 → idiom-reveal 弹窗 → addToCollection → 下一条线索
    - 错误处理：wrongAttempts++ → 错误反馈 → 清空 selectedCells
    - 实现倒计时逻辑（timeLimit > 0 时启动，idiom-reveal 可见时暂停）
    - 实现提示按钮（hintsRemaining > 0 启用，两层提示逻辑）
    - 通关/失败时显示 result-dialog 并停止倒计时
    - idiom-reveal 可见时阻止棋盘交互
    - 页面隐藏/卸载时保存 LevelGameState，加载时恢复
    - 保留旧版无尽模式逻辑（通过 mode 参数切换）
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.8, 5.1, 5.2, 5.3, 5.4, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 10.1, 10.2, 10.3, 10.4, 12.2, 12.3, 13.1, 13.4, 13.5_

- [x] 15. 新建学段选择页面
  - [x] 15.1 创建 `pages/stage-select/stage-select`
    - 显示三张学段卡片：小学篇、初中篇、高中篇
    - 每张卡片展示解锁状态、已通关关卡数、成语收集进度（"已收集 N/M 个成语"）
    - 小学篇默认解锁
    - 点击已解锁学段 → 导航到 level-select 页面
    - 点击未解锁学段 → 显示解锁条件提示
    - 从 storage 加载 LevelModeProgress 获取解锁状态和进度
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [x] 16. 改造关卡列表页面
  - [x] 16.1 改造 `pages/level-select/level-select`
    - 从 URL 参数读取 `stage`，加载对应学段模板列表
    - 显示所有关卡状态：passed / unlocked / locked
    - 顶部显示收集进度条（已收集/总数）
    - 点击 unlocked 或 passed 关卡 → 导航到 game 页面
    - 点击 locked 关卡 → 无响应
    - 第 1 关默认解锁
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 17. 新建成语收集册页面
  - [x] 17.1 创建 `pages/collection/collection`
    - 显示所有已收集成语（拼音、释义、出处）
    - 支持按"已收集"/"未收集"筛选
    - 显示总收集数量和各学段收集数量
    - 收集数达 50 倍数时触发里程碑庆祝动画
    - 从 storage 加载 IdiomCollection 数据
    - _Requirements: 9.2, 9.3, 9.4, 9.5_

- [x] 18. 改造首页与路由配置
  - [x] 18.1 改造 `pages/index/index` 首页
    - 添加"关卡模式"主入口按钮 → 导航到 stage-select 页面
    - 添加"成语收集册"入口 → 导航到 collection 页面
    - 保留旧版入口（如有）
    - _Requirements: 7.1_

  - [x] 18.2 更新 `app.json` 路由配置
    - 新增页面路径：`pages/stage-select/stage-select`、`pages/level-select/level-select`、`pages/collection/collection`
    - 确保 `pages/game/game` 已存在
    - _Requirements: 7.1, 7.3_

- [x] 19. Checkpoint — 页面层完成
  - Ensure all tests pass, ask the user if questions arise.

- [x] 20. 集成与端到端验证
  - [x] 20.1 编写关卡引擎集成测试
    - 测试完整流程：generateLevel → validateSelection → eliminateCells → checkLevelStatus
    - 测试通关流程：依次消除所有目标成语 → status = passed → highestUnlocked 更新
    - 测试失败流程：wrongAttempts 达到 maxWrongAttempts → status = failed
    - 测试存储集成：saveLevelGameState → loadLevelGameState 恢复
    - _Requirements: 3.4, 3.5, 6.1, 6.4, 6.6, 12.2, 12.3_

  - [ ]* 20.2 编写棋盘生成的属性测试（集成级）
    - **Property 1: Board generation invariants**
    - **Property 2: Filler count correctness**
    - **Property 10: Pinyin initials generation**
    - **Validates: Requirements 2.1, 2.2, 2.3, 11.3**

- [x] 21. Final checkpoint — 全部完成
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- 旧版滑动三消代码保留不删除，通过 `mode` 属性切换新旧模式
- `similar`/`phonetic`/`radical` 干扰字策略初期可降级为 random + 映射表占位，后续迭代完善
- 成语库 JSON 文件已就绪，无需额外数据准备
- Property tests use fast-check library, following existing test setup in jest.config.js
