# 需求文档

## 简介

「成语大侦探」（Idiom Detective）是一款基于微信小程序的成语益智游戏，核心玩法为「释义猜词 + 点选消除」。游戏从旧版的水果滑动三消玩法全面重构为成语文化主题的点选消除游戏。屏幕上方的线索面板同时展示成语释义/典故文本和被不规则墨块遮挡的成语原文（墨块为自由形状色块，不与单个字符对齐，通过墨块间的缝隙可窥见部分笔画），玩家根据线索回忆成语，然后在棋盘上按正确字序依次点击 4 个汉字完成消除。消除后墨块动画消散、在线索面板中揭示完整成语文字，同时弹窗展示拼音、释义、出处等详细信息，找出所有目标成语即通关。游戏分为小学篇、初中篇、高中篇三个学段，每个学段有独立的关卡列表、线索类型和墨块覆盖率难度，核心激励系统为成语收集册。

## 术语表

- **Level_Engine**: 关卡模式的核心游戏引擎模块（`level-engine.ts`），负责棋盘生成、点选验证、消除逻辑、通关判定等纯函数逻辑，替代旧版 `game-engine.ts` 的关卡模式功能
- **Game_Board**: 游戏棋盘组件（`game-board`），渲染 N×N 网格，处理格子点击事件，管理选中状态高亮
- **Game_Cell**: 游戏格子组件（`game-cell`），渲染单个汉字格子，支持 normal、selected、eliminating、empty 等状态
- **Clue_Panel**: 线索面板组件（`clue-panel`，新增），展示当前成语的释义/典故文本和不规则墨块遮挡的成语原文（4字）、进度指示
- **Idiom_Reveal**: 成语信息展示弹窗组件（`idiom-reveal`，新增），消除成语后弹出展示拼音、释义、出处（线索面板中的墨块同时消散揭示原文）
- **Score_Panel**: 状态面板组件（`score-panel`），展示剩余生命（❤️）和剩余时间（限时关卡）
- **Result_Dialog**: 结果弹窗组件（`result-dialog`），通关或失败时展示新收集的成语
- **Stage_Select_Page**: 学段选择页面（`stage-select`，新增），展示小学/初中/高中三个学段卡片
- **Level_Select_Page**: 关卡列表页面（`level-select`），展示某学段的所有关卡及通关状态
- **Game_Page**: 游戏页面（`game`），核心游戏交互页面
- **Collection_Page**: 成语收集册页面（`collection`，新增），展示已收集的成语
- **Storage_Module**: 存储模块（`storage.ts`），负责关卡进度、游戏状态、收集册数据的持久化
- **Filler_Generator**: 干扰字生成模块（`filler-generator.ts`，新增），实现 random/similar/phonetic/radical 四种干扰字策略
- **LevelBoard**: 关卡模式棋盘数据结构，二维数组 `LevelCell[][]`，每个 LevelCell 包含汉字、所属成语、消除状态等属性
- **LevelConfig**: 关卡配置数据结构，包含棋盘大小、线索列表、限时、最大错误次数（maxWrongAttempts）、干扰字策略等
- **SchoolStage**: 学段标识类型，取值为 `'primary'`（小学）、`'middle'`（初中）、`'high'`（高中）
- **ClueType**: 线索类型，取值为 `'definition'`（释义，用于小学/初中）、`'origin'`（典故出处，用于高中）
- **InkCoverage**: 墨块覆盖率参数（number, 0.0~1.0），控制线索面板中成语原文上方不规则墨块的覆盖程度，0.0 表示完全可见，1.0 表示完全遮挡
- **IdiomCollection**: 成语收集册数据结构，记录已收集成语的拼音、释义、出处、首次收集时间、收集次数


## 需求

### 需求 1：关卡模式类型定义

**用户故事：** 作为开发者，我希望有一套完整的关卡模式 TypeScript 类型定义，以便所有模块共享一致的数据契约。

#### 验收条件

1. THE Level_Engine SHALL 在 `utils/types.ts` 中定义以下类型：`SchoolStage`、`FillerStrategy`、`ClueType`、`IdiomEntry`、`ClueConfig`、`FillerStrategyConfig`、`LevelConfig`、`LevelCell`、`LevelBoard`、`LevelGameState`、`StageProgress`、`LevelModeProgress`、`StageInfo`、`CollectedIdiom`、`IdiomCollection`、`HintType`、`HintAction`
2. THE `ClueType` 类型 SHALL 为 `'definition'` 和 `'origin'` 的联合类型（`'definitionWithPinyin'` 和 `'definitionOnly'` 值 SHALL NOT 存在）
3. THE `ClueConfig` 类型 SHALL 包含以下字段：`idiomWord`（string）、`clueType`（ClueType）、`clueText`（string）、`inkCoverage`（number，0.0~1.0，控制不规则墨块覆盖成语文字的比例）；`ClueConfig` 类型 SHALL NOT 包含 `pinyinInitials` 字段、`blurLevel` 字段或 `maskedCharIndices` 字段
4. THE `LevelCell` 类型 SHALL 包含以下字段：`char`（string）、`idiomId`（可选 string）、`charIndex`（可选 number 0~3）、`eliminated`（boolean）
5. THE `LevelConfig` 类型 SHALL 包含以下字段：`levelId`（number）、`stage`（SchoolStage）、`gridSize`（number 4~8）、`clues`（ClueConfig[]）、`timeLimit`（number，0 表示无限时）、`maxWrongAttempts`（number）、`hintCount`（number）、`fillerStrategy`（FillerStrategyConfig）、`title`（可选 string）、`isMilestone`（可选 boolean）
6. THE `LevelGameState` 类型 SHALL 包含以下字段：`stage`、`levelId`、`board`（LevelBoard）、`elapsedTime`、`remainingTime`、`wrongAttempts`（number）、`hintsRemaining`、`currentClueIndex`、`matchedIdioms`（string[]）、`selectedCells`（Position[]）


### 需求 2：棋盘生成

**用户故事：** 作为玩家，我希望游戏棋盘能正确生成目标成语字符和干扰字符，以便每个关卡都可玩且公平。

#### 验收条件

1. WHEN 关卡初始化时，THE Level_Engine SHALL 创建一个 `gridSize × gridSize` 的 LevelBoard，将所有目标成语字符随机放置在棋盘上
2. WHEN 放置目标成语字符时，THE Level_Engine SHALL 为每个字符分配其 `idiomId` 和 `charIndex`（0~3），对应该字符在成语中的位置
3. WHEN 填充剩余空格时，THE Filler_Generator SHALL 根据 LevelConfig 中指定的 `fillerStrategy` 生成干扰字符
4. WHEN `fillerStrategy.primary` 为 `'random'` 时，THE Filler_Generator SHALL 从与目标成语无关的常用汉字集中选取字符
5. WHEN `fillerStrategy.primary` 为 `'similar'` 时，THE Filler_Generator SHALL 选取与目标成语字符视觉相似的字符
6. WHEN `fillerStrategy.primary` 为 `'phonetic'` 时，THE Filler_Generator SHALL 选取与目标成语字符读音相同或相近的字符
7. WHEN `fillerStrategy.primary` 为 `'radical'` 时，THE Filler_Generator SHALL 选取与目标成语字符相同偏旁部首的字符
8. WHEN 指定了 `fillerStrategy.secondary` 时，THE Filler_Generator SHALL 按照 `secondary.weight` 定义的比例使用次要策略生成部分干扰字符
9. 对于所有生成的棋盘，解析棋盘提取所有 4 字符组合并与成语词典比对，SHALL 不产生超出预期目标成语之外的意外有效成语（干扰字冲突验证）

### 需求 3：点选交互

**用户故事：** 作为玩家，我希望通过点击棋盘上的字符来组成成语，以便进行核心的猜词消除玩法。

#### 验收条件

1. WHEN 玩家点击 Game_Board 上一个未消除的格子时，THE Game_Board SHALL 将该格子添加到 `selectedCells` 列表中，并以序号（①②③④）高亮显示该格子
2. WHEN 玩家点击一个已选中的格子时，THE Game_Board SHALL 将该格子从 `selectedCells` 列表中移除，并取消其序号高亮
3. WHEN 玩家点击一个已消除（空）的格子时，THE Game_Board SHALL 忽略该点击，不产生任何状态变化
4. WHEN `selectedCells` 列表恰好达到 4 个格子时，THE Level_Engine SHALL 自动验证所选的 4 个字符按选择顺序是否组成当前目标成语（对应 `currentClueIndex` 的成语）
5. WHEN 所选的 4 个字符按正确顺序匹配当前目标成语时，THE Level_Engine SHALL 将这 4 个格子标记为 `eliminated = true` 并触发消除动画
6. WHEN 所选的 4 个字符组成了一个有效成语但不是当前目标成语时，THE Level_Engine SHALL 将 `wrongAttempts` 加 1，显示反馈消息"这个成语存在，但不是当前线索的答案哦"，并清空 `selectedCells` 列表
7. WHEN 所选的 4 个字符未组成任何有效成语时，THE Level_Engine SHALL 将 `wrongAttempts` 加 1，显示反馈消息"这不是一个成语，再想想"，并清空 `selectedCells` 列表


### 需求 4：线索系统

**用户故事：** 作为玩家，我希望看到帮助我猜测目标成语的线索，以便进行核心的"阅读线索 → 回忆成语 → 寻找字符"游戏循环。

#### 验收条件

1. WHEN 关卡开始时，THE Clue_Panel SHALL 并排显示两个元素：第一个目标成语的线索文本（释义或典故文本），以及按 ClueConfig `inkCoverage` 参数配置的不规则墨色色块覆盖的成语 4 字原文
2. THE Clue_Panel SHALL 将墨块渲染为不与单个字符边界对齐的自由形状不规则色块；墨块之间的缝隙 SHALL 透出底层文字的片段（部分笔画、偏旁部首或跨越两个字符的部分），营造自然的"古纸墨渍"视觉效果
3. WHEN ClueConfig `inkCoverage` 接近 0.0 时，THE Clue_Panel SHALL 显示最少的墨块覆盖，使大部分成语文字通过墨块间的缝隙可见
4. WHEN ClueConfig `inkCoverage` 接近 1.0 时，THE Clue_Panel SHALL 显示接近完全的墨块覆盖，几乎看不到缝隙中的文字
5. WHEN 线索类型为 `'definition'` 时，THE Clue_Panel SHALL 显示成语的释义文本作为线索文本
6. WHEN 线索类型为 `'origin'` 时，THE Clue_Panel SHALL 显示成语的典故/出处文本作为线索文本
7. THE Clue_Panel SHALL 显示进度指示器，格式为"第 N / M 个成语"，其中 N 为当前线索编号（从 1 开始），M 为关卡中目标成语的总数
8. WHEN 目标成语被成功消除时，THE Clue_Panel SHALL 播放墨块消散动画以在线索区域揭示完整的成语文字，然后前进到有序线索列表中的下一条线索并更新进度指示器
9. WHEN 所有目标成语都已被消除时，THE Clue_Panel SHALL 不再显示更多线索

### 需求 5：消除后成语展示

**用户故事：** 作为玩家，我希望在消除成语后看到该成语的完整信息，以便学习和欣赏成语的含义和出处。

#### 验收条件

1. WHEN 目标成语被成功消除时，THE Clue_Panel SHALL 首先播放墨块消散动画以在线索区域揭示完整的成语文字，然后 THE Idiom_Reveal 组件 SHALL 显示一个弹窗，展示成语的完整文字、拼音、释义和出处（如有）
2. THE Idiom_Reveal 组件 SHALL 保持可见直到玩家点击"继续"按钮；该组件 SHALL NOT 自动关闭
3. WHILE Idiom_Reveal 组件可见且关卡的时间限制大于 0 时，THE Game_Page SHALL 暂停倒计时
4. WHEN 玩家点击 Idiom_Reveal 组件上的"继续"按钮时，THE Game_Page SHALL 恢复倒计时并进入下一条线索或触发关卡完成流程

### 需求 6：关卡通关与失败

**用户故事：** 作为玩家，我希望有明确的胜负条件和反馈，以便了解何时完成或未通过关卡。

#### 验收条件

1. WHEN 关卡中所有目标成语都已被消除（所有线索已消耗）时，THE Level_Engine SHALL 将关卡状态设为"passed"
2. WHEN 关卡状态为"passed"时，THE Result_Dialog SHALL 显示通关界面，展示新收集的成语和"下一关"按钮
3. WHEN 倒计时归零且仍有未消除的目标成语时，THE Level_Engine SHALL 将关卡状态设为"failed"，原因为"timeout"
4. WHEN `wrongAttempts` 达到 `maxWrongAttempts` 时，THE Level_Engine SHALL 将关卡状态设为"failed"，原因为"noLives"
5. WHEN 关卡状态为"failed"时，THE Result_Dialog SHALL 显示失败界面，展示失败原因和"再试一次"按钮
6. WHEN 关卡通过时，THE Level_Engine SHALL 通过更新 `StageProgress.highestUnlocked` 解锁同一学段的下一关


### 需求 7：三学段导航

**用户故事：** 作为玩家，我希望在三个学段（小学/初中/高中）之间导航并有清晰的进度展示，以便选择适合自己水平的关卡。

#### 验收条件

1. THE Stage_Select_Page SHALL 显示三张学段卡片："小学篇"（primary）、"初中篇"（middle）、"高中篇"（high），每张卡片展示该学段的解锁状态、已通关关卡数和成语收集进度（如"已收集 87/483 个成语"）
2. THE Stage_Select_Page SHALL 默认为所有玩家显示"小学篇"学段为已解锁状态
3. WHEN 玩家点击一张已解锁的学段卡片时，THE Stage_Select_Page SHALL 导航到该学段的 Level_Select_Page
4. WHEN 玩家点击一张未解锁的学段卡片时，THE Stage_Select_Page SHALL 显示解锁条件提示消息（如"通关小学篇最后一关即可解锁"）
5. WHEN 玩家通关"小学篇"学段的最后一关时，THE Storage_Module SHALL 将 `'middle'` 添加到 `LevelModeProgress.unlockedStages`
6. WHEN 玩家通关"初中篇"学段的最后一关时，THE Storage_Module SHALL 将 `'high'` 添加到 `LevelModeProgress.unlockedStages`

### 需求 8：关卡选择与解锁

**用户故事：** 作为玩家，我希望看到某个学段的所有关卡并了解哪些已完成、哪些可以挑战，以便追踪我的进度。

#### 验收条件

1. THE Level_Select_Page SHALL 显示所选学段的所有关卡，展示每个关卡的状态："passed"（已通关）、"unlocked"（可挑战但未通关）或"locked"（未解锁）
2. THE Level_Select_Page SHALL 在顶部显示收集进度条，展示当前学段已收集成语数占总数的比例
3. WHEN 玩家点击一个已解锁或已通关的关卡时，THE Level_Select_Page SHALL 携带对应的 LevelConfig 导航到 Game_Page
4. WHEN 玩家点击一个未解锁的关卡时，THE Level_Select_Page SHALL 不产生导航
5. THE Level_Select_Page SHALL 默认显示每个学段的第 1 关为已解锁状态
6. WHEN 玩家通过第 N 关时，THE Storage_Module SHALL 将该学段的 `StageProgress.highestUnlocked` 设为至少 N+1

### 需求 9：成语收集册

**用户故事：** 作为玩家，我希望有一本收集册记录我发现的所有成语，以便获得长期的游戏动力和学习激励。

#### 验收条件

1. WHEN 目标成语被成功消除时，THE Storage_Module SHALL 在 `IdiomCollection.idioms` 中添加或更新该成语，包含成语文字、拼音、释义、出处（如有）、首次收集时间戳、递增的收集次数以及收集时所在的学段
2. THE Collection_Page SHALL 显示所有已收集的成语及其拼音、释义和出处（如有）
3. THE Collection_Page SHALL 支持按"已收集"和"未收集"进行筛选
4. WHEN 已收集成语总数达到 50 的倍数时，THE Collection_Page SHALL 触发里程碑庆祝动画
5. THE Collection_Page SHALL 显示总收集数量和各学段的收集数量


### 需求 10：提示系统

**用户故事：** 作为玩家，我希望有一个两层提示系统在我卡关时提供帮助，以便在不过度受挫的情况下继续推进。

#### 验收条件

1. THE Game_Page SHALL 显示一个提示按钮，当 `hintsRemaining > 0` 时启用，当 `hintsRemaining = 0` 时禁用
2. WHEN 玩家对当前成语首次激活提示时，THE Level_Engine SHALL 提供第一层提示，减少 Clue_Panel 中成语文字上的墨块覆盖（如移除部分墨块以揭示更多底层文字），并将 `hintsRemaining` 减 1
3. WHEN 玩家激活提示且当前成语的第一层提示已被使用时，THE Level_Engine SHALL 提供第二层棋盘提示，高亮显示当前目标成语第一个字符（charIndex = 0）在棋盘上的位置持续 2 秒，并将 `hintsRemaining` 减 1
4. WHEN `hintsRemaining` 达到 0 时，THE Game_Page SHALL 禁用提示按钮并显示无剩余提示的视觉指示

### 需求 11：关卡数据与成语列表

**用户故事：** 作为开发者，我希望有结构化的关卡配置数据和成语列表，以便关卡能正确加载和运行。

#### 验收条件

1. THE 系统 SHALL 从三个 JSON 文件加载成语数据：`小学列表.json`（483 条）、`初中列表.json`（678 条）和 `高中列表.json`（约 500~800 条）
2. THE 系统 SHALL 解析每条成语数据，至少包含以下字段：`word`（string）、`pinyin`（string）、`explanation`（string），以及可选的 `origin`（string）
3. WHEN 为提示系统生成拼音首字母时，THE Level_Engine SHALL 从 `pinyin` 字段中提取每个拼音音节的首字母并以大写形式拼接（如"yī xīn yī yì" → "YXYY"）
4. THE 系统 SHALL 从结构化 JSON 数据文件加载关卡配置，每个学段一个文件，每个文件包含一个 LevelConfig 对象数组
5. IF 关卡配置引用了一个在对应学段成语列表中不存在的成语词条，THEN THE Level_Engine SHALL 报告配置错误并阻止该关卡加载

### 需求 12：关卡模式存储与持久化

**用户故事：** 作为玩家，我希望我的进度、游戏状态和收集册能被保存，以便跨会话继续游戏。

#### 验收条件

1. THE Storage_Module SHALL 将 `LevelModeProgress`（包括各学段进度和成语收集册）序列化并持久化到微信本地存储
2. WHEN Game_Page 在活跃关卡期间被隐藏或卸载时，THE Storage_Module SHALL 保存当前 `LevelGameState`（包括 `wrongAttempts`），以便玩家稍后恢复
3. WHEN Game_Page 加载且存在所请求关卡的已保存 `LevelGameState` 时，THE Game_Page SHALL 恢复游戏状态并从玩家离开的位置继续
4. IF 已保存的 `LevelGameState` 反序列化验证失败（缺少字段、数据损坏），THEN THE Storage_Module SHALL 丢弃无效状态并返回 null，使关卡重新开始
5. 对于 `LevelModeProgress` 的所有序列化和反序列化操作，序列化后再反序列化 SHALL 产生与原始对象等价的对象（往返属性）
6. 对于 `LevelGameState` 的所有序列化和反序列化操作，序列化后再反序列化 SHALL 产生与原始对象等价的对象（往返属性）


### 需求 13：游戏页面布局与流程

**用户故事：** 作为玩家，我希望游戏页面布局清晰直观，以便专注于游戏玩法而不感到困惑。

#### 验收条件

1. THE Game_Page SHALL 从上到下按以下顺序排列组件：导航栏（包含返回按钮、关卡标题和提示按钮）、Clue_Panel、Game_Board、Score_Panel
2. THE Score_Panel SHALL 以心形图标（❤️）显示剩余生命，心形数量等于 `maxWrongAttempts - wrongAttempts`；WHEN `wrongAttempts` 增加时，THE Score_Panel SHALL 以简短动画移除一颗心
3. WHILE 关卡的 `timeLimit > 0` 时，THE Score_Panel SHALL 在剩余生命之外额外显示一个每秒递减的倒计时
4. WHEN Idiom_Reveal 组件可见时，THE Game_Page SHALL 阻止与 Game_Board 的任何交互（不注册点击）
5. WHEN 关卡完成或失败时，THE Game_Page SHALL 显示 Result_Dialog 遮罩层并停止倒计时

### 需求 14：线索面板组件

**用户故事：** 作为开发者，我希望有一个可复用的 clue-panel 组件，以便线索展示逻辑被封装且保持一致。

#### 验收条件

1. THE Clue_Panel 组件 SHALL 接受以下属性：`clueText`（string）、`clueType`（ClueType）、`idiomText`（string，在墨块覆盖下显示的 4 字成语文本）、`inkCoverage`（number，0.0~1.0，控制墨块覆盖程度）、`revealed`（boolean，墨块是否已消散显示完整文字）、`currentIndex`（number）、`totalCount`（number）
2. THE Clue_Panel SHALL 并排渲染两个区域：线索文本区域（释义或典故）和按 `inkCoverage` 应用不规则墨块覆盖的成语文字区域
3. WHEN `inkCoverage` 大于 0 且 `revealed` 为 `false` 时，THE Clue_Panel SHALL 在成语文字区域上方渲染不规则自由形状的墨色色块，覆盖比例对应 `inkCoverage` 值
4. WHEN `revealed` 为 `true` 时，THE Clue_Panel SHALL 完整显示成语文字，不带任何墨块覆盖
5. THE Clue_Panel SHALL 支持多行线索文本，对过长的典故/出处文本提供可滚动溢出
6. THE Clue_Panel SHALL 不发出任何事件；它是一个由输入属性驱动的纯展示组件

### 需求 15：成语展示组件

**用户故事：** 作为开发者，我希望有一个可复用的 idiom-reveal 组件，以便消除后的成语展示被封装且保持一致。

#### 验收条件

1. THE Idiom_Reveal 组件 SHALL 接受以下属性：`idiom`（string）、`pinyin`（string）、`explanation`（string）、`origin`（可选 string）、`visible`（boolean）
2. WHEN `visible` 设为 `true` 时，THE Idiom_Reveal 组件 SHALL 显示一个包含成语信息的模态遮罩层
3. THE Idiom_Reveal 组件 SHALL 在玩家点击"继续"按钮时发出 `continue` 事件
4. THE Idiom_Reveal 组件 SHALL 在变为可见时显示入场动画（如卷轴展开或淡入效果）

### 需求 16：游戏棋盘适配点选模式

**用户故事：** 作为开发者，我希望现有的 game-board 组件支持点选模式以适配新的成语玩法，以便棋盘处理字符选择而非滑动操作。

#### 验收条件

1. THE Game_Board 组件 SHALL 接受 `LevelBoard` 数据结构并将每个 LevelCell 渲染为一个 Game_Cell
2. WHEN 一个 Game_Cell 被点击时，THE Game_Board SHALL 发出 `cellTap` 事件，携带该格子的行列位置
3. THE Game_Board SHALL 按点击顺序在已选中的格子上显示序号（①②③④）
4. WHEN 格子的 `eliminated` 属性为 `true` 时，THE Game_Board SHALL 将该格子渲染为无字符、无交互的空白区域
5. THE Game_Board SHALL 支持 4×4 到 8×8 的网格尺寸，自动调整格子大小以适应可用屏幕宽度

### 需求 17：游戏格子适配关卡模式

**用户故事：** 作为开发者，我希望现有的 game-cell 组件能渲染汉字并支持关卡模式的所有视觉状态，以便格子正确表示所有游戏状态。

#### 验收条件

1. THE Game_Cell 组件 SHALL 从其 LevelCell 数据的 `char` 字段渲染单个汉字
2. WHEN 格子状态为 `'selected'` 时，THE Game_Cell SHALL 显示高亮边框和序号覆盖层（①②③④）
3. WHEN 格子的 `eliminated` 属性为 `true` 时，THE Game_Cell SHALL 渲染为空格子，带有表示该位置已空出的淡色背景
4. WHEN 格子从未消除状态转变为已消除状态时，THE Game_Cell SHALL 播放消除动画后进入空白状态

### 需求 18：通过墨块覆盖率控制难度

**用户故事：** 作为游戏设计师，我希望墨块覆盖率按学段进行校准，以便难度从简单的视觉猜测自然过渡到依赖线索文本。

#### 验收条件

1. WHEN 为"小学篇"（primary）关卡生成 ClueConfig 时，THE Level_Engine SHALL 将 `inkCoverage` 设置在 0.3~0.5 范围内（低覆盖），使大部分成语文字通过墨块间的缝隙可见
2. WHEN 为"初中篇"（middle）关卡生成 ClueConfig 时，THE Level_Engine SHALL 将 `inkCoverage` 设置在 0.6~0.8 范围内（中等覆盖），仅留下笔画片段通过缝隙可见
3. WHEN 为"高中篇"（high）关卡生成 ClueConfig 时，THE Level_Engine SHALL 将 `inkCoverage` 设置在 0.8~0.95 范围内（高覆盖），使成语文字几乎被完全覆盖，几乎看不到文字
4. 对于所有关卡，THE Level_Engine SHALL 验证 `inkCoverage` 为 0.0~1.0（含）范围内的数字