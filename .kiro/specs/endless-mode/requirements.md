# 需求文档：无尽模式（Endless Mode）

## 简介

将现有滑动消除小游戏从关卡制改造为无尽/生存模式。移除关卡选择页面和关卡进度系统，改为单一的无尽游戏模式：玩家从首页直接进入游戏，随着游戏时间推移难度逐步提升（元素种类增加、特殊方块出现），以分数为核心目标，直到游戏结束。游戏结束后展示最终得分、存活时间，并支持本地最高分记录。

## 术语表

- **Game_Board**：游戏棋盘，由 N×N 个格子组成的二维网格
- **Cell**：格子，棋盘中的单个位置，可包含普通元素或特殊方块
- **Element**：元素，格子中显示的图标（如水果 emoji），用于匹配消除
- **Element_Type**：元素类型，元素的种类编号（0 ~ typeCount-1）
- **Row_Slide**：行滑动，将某一行的所有元素沿水平方向循环移动
- **Column_Slide**：列滑动，将某一列的所有元素沿垂直方向循环移动
- **Match**：匹配，≥4 个相同元素在水平或垂直方向连续排列
- **Elimination**：消除，匹配成功后移除匹配的元素并填充新元素
- **Score**：分数，玩家通过消除获得的累计得分
- **Elapsed_Time**：已用时间，从游戏开始到当前时刻经过的秒数
- **Difficulty_Phase**：难度阶段，根据 Elapsed_Time 划分的游戏阶段（早期/中期/后期）
- **Type_Count**：元素种类数，当前阶段可出现的 Element_Type 数量
- **Lock_Block**：锁定方块（🔒），不可参与匹配消除的特殊方块
- **Ice_Block**：冰冻方块（🧊），覆盖在普通元素上的双层结构特殊方块
- **Bomb_Block**：炸弹方块（💣），带有倒计时的特殊方块
- **Slide_Count**：滑动计数，Lock_Block 被滑动经过的累计次数
- **Ice_Layer**：冰层，Ice_Block 的外层覆盖，需要一次相邻消除才能破碎
- **Bomb_Countdown**：炸弹倒计时，Bomb_Block 的剩余计数，每次玩家滑动减 1
- **Adjacent_Elimination**：相邻消除，在某个方块的上下左右相邻格子发生的消除事件
- **High_Score**：最高分，存储在本地缓存中的历史最高得分
- **Game_Over**：游戏结束，因炸弹爆炸或其他条件导致游戏终止
- **Combo**：连击，一次滑动操作触发多次连续消除
- **Home_Page**：首页，游戏的入口页面
- **Game_Page**：游戏页面，承载无尽模式游戏的页面
- **Result_Screen**：结算界面，游戏结束后展示得分和存活时间的界面
- **Special_Block**：特殊方块，Lock_Block、Ice_Block、Bomb_Block 的统称

## 需求

### 需求 1：移除关卡系统，改为无尽模式入口

**用户故事：** 作为玩家，我希望从首页直接开始游戏，无需选择关卡，以便快速进入游戏。

#### 验收标准

1. WHEN 玩家在 Home_Page 点击"开始游戏"按钮, THE Home_Page SHALL 直接跳转至 Game_Page 并以无尽模式初始化游戏
2. THE Home_Page SHALL 在"开始游戏"按钮下方显示当前 High_Score（若存在）
3. THE Game_Page SHALL 在初始化时将 Score 设为 0、Elapsed_Time 设为 0，并以早期阶段参数生成 Game_Board

### 需求 2：游戏棋盘初始化（无尽模式）

**用户故事：** 作为玩家，我希望进入游戏时看到一个适合无尽模式的随机棋盘，以便开始游戏。

#### 验收标准

1. WHEN Game_Page 以无尽模式初始化时, THE Game_Board SHALL 生成一个 7×7 的网格
2. WHEN Game_Board 初始化时, THE Game_Board SHALL 为每个 Cell 随机分配一个 Element_Type，初始 Type_Count 为 4
3. WHEN Game_Board 初始化完成后, THE Game_Board SHALL 确保初始状态不包含任何已存在的 Match（≥4 个相同元素连续排列）
4. THE Game_Board SHALL 在初始化时不生成任何 Special_Block

### 需求 3：时间驱动的难度递增——元素种类

**用户故事：** 作为玩家，我希望游戏难度随时间推移逐步提升，以便获得持续的挑战感。

#### 验收标准

1. WHILE Elapsed_Time 在 0 至 60 秒之间, THE Game_Board SHALL 使用 4 种 Element_Type 生成新元素
2. WHILE Elapsed_Time 在 60 至 120 秒之间, THE Game_Board SHALL 使用 5 种 Element_Type 生成新元素
3. WHILE Elapsed_Time 超过 120 秒, THE Game_Board SHALL 使用 6 种 Element_Type 生成新元素
4. WHEN Type_Count 从当前值增加时, THE Game_Board SHALL 仅在填充新空位时使用新增的 Element_Type（已有元素保持不变）

### 需求 4：时间驱动的难度递增——特殊方块生成

**用户故事：** 作为玩家，我希望随着游戏时间推移出现特殊方块，以便增加游戏策略深度。

#### 验收标准

1. WHILE Elapsed_Time 未超过 60 秒, THE Game_Board SHALL 不生成任何 Special_Block
2. WHILE Elapsed_Time 超过 60 秒, THE Game_Board SHALL 在填充新空位时以一定概率生成 Lock_Block
3. WHILE Elapsed_Time 超过 120 秒, THE Game_Board SHALL 在填充新空位时以一定概率生成 Ice_Block
4. WHILE Elapsed_Time 超过 180 秒, THE Game_Board SHALL 在填充新空位时以一定概率生成 Bomb_Block
5. THE Game_Board SHALL 确保每次填充时 Special_Block 的生成概率不超过 20%，以保证棋盘可玩性

### 需求 5：Lock_Block 行为

**用户故事：** 作为玩家，我希望锁定方块能阻碍匹配但可以通过策略解锁，以便增加游戏挑战。

#### 验收标准

1. THE Game_Board SHALL 将 Lock_Block 渲染为 🔒 图标
2. WHEN 匹配检测执行时, THE Game_Board SHALL 跳过 Lock_Block 所在的 Cell（Lock_Block 不参与任何 Match 的形成）
3. WHEN 玩家执行 Row_Slide 或 Column_Slide 时, THE Game_Board SHALL 将 Lock_Block 随所在行或列一起循环移动（与普通元素相同）
4. WHEN 一次 Elimination 发生在 Lock_Block 的上下左右相邻 Cell 中, THE Game_Board SHALL 将该 Lock_Block 解锁
5. WHEN Lock_Block 的 Slide_Count 累计达到 2 次, THE Game_Board SHALL 将该 Lock_Block 解锁
6. WHEN Lock_Block 被解锁时, THE Game_Board SHALL 将该 Cell 替换为一个随机 Element（使用当前 Type_Count）

### 需求 6：Ice_Block 行为

**用户故事：** 作为玩家，我希望冰冻方块需要多次消除才能清除，以便增加游戏深度。

#### 验收标准

1. THE Game_Board SHALL 将 Ice_Block 渲染为冰层覆盖的元素图标（如 🧊🍎），显示底层 Element_Type
2. WHEN 匹配检测执行时, THE Game_Board SHALL 跳过 Ice_Block 所在的 Cell（Ice_Block 不参与任何 Match 的形成）
3. WHEN 玩家执行 Row_Slide 或 Column_Slide 时, THE Game_Board SHALL 将 Ice_Block 随所在行或列一起循环移动
4. WHEN 一次 Elimination 发生在 Ice_Block 的上下左右相邻 Cell 中, THE Game_Board SHALL 移除该 Ice_Block 的 Ice_Layer，使底层 Element 显露为普通元素
5. WHEN Ice_Layer 被移除后, THE Cell SHALL 作为普通 Element 参与后续的 Match 检测和 Elimination

### 需求 7：Bomb_Block 行为

**用户故事：** 作为玩家，我希望炸弹方块带来紧迫感，需要及时处理否则游戏结束，以便增加游戏紧张度。

#### 验收标准

1. THE Game_Board SHALL 将 Bomb_Block 渲染为 💣 图标并显示当前 Bomb_Countdown 数值
2. WHEN Bomb_Block 生成时, THE Game_Board SHALL 将 Bomb_Countdown 初始值设为 5
3. WHEN 玩家执行一次有效的 Row_Slide 或 Column_Slide, THE Game_Board SHALL 将棋盘上所有 Bomb_Block 的 Bomb_Countdown 减 1
4. WHEN 任意 Bomb_Block 的 Bomb_Countdown 达到 0, THE Game_Page SHALL 立即触发 Game_Over
5. WHEN 一次 Elimination 发生在 Bomb_Block 的上下左右相邻 Cell 中, THE Game_Board SHALL 移除该 Bomb_Block（视为拆除成功）
6. WHEN Bomb_Block 被拆除时, THE Game_Board SHALL 将该 Cell 设为空位并参与后续的重力下落和填充流程
7. WHEN 玩家执行 Row_Slide 或 Column_Slide 时, THE Game_Board SHALL 将 Bomb_Block 随所在行或列一起循环移动

### 需求 8：匹配检测（兼容特殊方块）

**用户故事：** 作为玩家，我希望匹配检测能正确处理特殊方块，以便游戏逻辑一致。

#### 验收标准

1. WHEN 一次 Row_Slide 或 Column_Slide 完成后, THE Game_Board SHALL 扫描整个棋盘检测所有 Match（≥4 个连续相同 Element_Type）
2. THE Game_Board SHALL 在匹配检测时将 Lock_Block、Ice_Block 和 Bomb_Block 视为匹配中断点（不参与匹配序列）
3. WHEN Match 被检测到, THE Game_Board SHALL 检查每个被消除 Cell 的上下左右相邻 Cell 是否包含 Special_Block，并触发对应的解锁/破冰/拆弹效果
4. WHEN 同一次消除中多个 Match 同时存在, THE Game_Board SHALL 同时处理所有 Match 及其对 Special_Block 的影响

### 需求 9：消除与填充（兼容特殊方块）

**用户故事：** 作为玩家，我希望消除和填充流程能正确处理特殊方块，以便游戏持续进行。

#### 验收标准

1. WHEN Match 被检测到, THE Game_Board SHALL 移除所有匹配 Cell 中的 Element 并播放消除动画
2. WHEN Element 被消除后, THE Game_Board SHALL 将消除位置上方的 Element（包括 Special_Block）向下移动以填补空位
3. WHEN 空位被填补后仍存在空 Cell, THE Game_Board SHALL 在顶部空 Cell 中根据当前 Difficulty_Phase 生成新的随机 Element 或 Special_Block
4. WHEN Fill 完成后, THE Game_Board SHALL 重新执行 Match 检测（处理 Combo 情况）
5. WHEN 连续 Fill 后不再检测到新的 Match, THE Game_Board SHALL 结束本次消除流程并等待玩家下一次操作

### 需求 10：计分系统（无尽模式）

**用户故事：** 作为玩家，我希望每次消除都能获得分数，以便追踪游戏表现。

#### 验收标准

1. WHEN 一组 Match 被消除, THE Game_Page SHALL 根据消除的 Element 数量增加 Score（每个 Element 计 10 分）
2. WHEN Combo 发生时, THE Game_Page SHALL 对第 N 次连续消除应用 N 倍分数乘数
3. WHEN Bomb_Block 被成功拆除, THE Game_Page SHALL 额外奖励 50 分
4. THE Game_Page SHALL 在棋盘上方持续显示当前 Score 和 Elapsed_Time
5. WHEN Score 更新时, THE Game_Page SHALL 播放分数变化动画

### 需求 11：游戏计时器

**用户故事：** 作为玩家，我希望能看到游戏已进行的时间，以便了解当前难度阶段和存活时长。

#### 验收标准

1. WHEN 游戏开始时, THE Game_Page SHALL 启动一个计时器，每秒更新 Elapsed_Time
2. THE Game_Page SHALL 在棋盘上方以"分:秒"格式持续显示 Elapsed_Time
3. WHILE 游戏处于 Game_Over 状态, THE Game_Page SHALL 停止计时器
4. WHEN Elapsed_Time 达到难度阶段切换点（60 秒、120 秒、180 秒）, THE Game_Page SHALL 显示难度提升提示动画

### 需求 12：游戏结束与结算

**用户故事：** 作为玩家，我希望游戏结束后能看到最终成绩并选择重新开始，以便持续游玩。

#### 验收标准

1. WHEN Game_Over 被触发, THE Game_Page SHALL 停止计时器并禁止玩家操作
2. WHEN Game_Over 被触发, THE Result_Screen SHALL 显示最终 Score 和存活 Elapsed_Time
3. WHEN 最终 Score 超过当前 High_Score, THE Result_Screen SHALL 显示"新纪录"提示并更新 High_Score
4. THE Result_Screen SHALL 提供"再来一局"按钮和"返回首页"按钮
5. WHEN 玩家点击"再来一局"按钮, THE Game_Page SHALL 重新以无尽模式初始化游戏
6. WHEN 玩家点击"返回首页"按钮, THE Game_Page SHALL 跳转回 Home_Page

### 需求 13：最高分持久化

**用户故事：** 作为玩家，我希望最高分能被保存，以便下次打开游戏时查看历史最佳成绩。

#### 验收标准

1. WHEN 游戏结束且最终 Score 超过当前 High_Score, THE Game_Page SHALL 将新的 High_Score 序列化为 JSON 格式并存储至本地缓存
2. WHEN Home_Page 加载时, THE Home_Page SHALL 从本地缓存读取并反序列化 High_Score
3. IF 本地缓存中无有效 High_Score 数据, THEN THE Home_Page SHALL 显示 High_Score 为 0
4. FOR ALL 有效的 High_Score 数据，序列化后再反序列化 SHALL 产生等价的数值（往返一致性）

### 需求 14：游戏状态序列化与反序列化（无尽模式）

**用户故事：** 作为玩家，我希望退出游戏后能恢复之前的进度，以便继续未完成的游戏。

#### 验收标准

1. WHEN 玩家离开 Game_Page 或小程序进入后台, THE Game_Page SHALL 将当前游戏状态（Game_Board 含 Special_Block 状态、Score、Elapsed_Time、当前 Difficulty_Phase）序列化为 JSON 格式并存储至本地缓存
2. WHEN 玩家重新进入 Game_Page, THE Game_Page SHALL 从本地缓存读取并反序列化游戏状态
3. WHEN 反序列化的游戏状态有效, THE Game_Page SHALL 恢复 Game_Board（含所有 Special_Block 的状态）、Score、Elapsed_Time 和 Difficulty_Phase 至离开时的状态
4. IF 本地缓存中无有效游戏状态, THEN THE Game_Page SHALL 以无尽模式重新初始化游戏
5. FOR ALL 有效的无尽模式游戏状态对象，序列化后再反序列化 SHALL 产生等价的游戏状态对象（往返一致性）

### 需求 15：滑动动画与视觉反馈

**用户故事：** 作为玩家，我希望游戏有流畅的动画效果，以便获得良好的视觉体验。

#### 验收标准

1. WHEN Row_Slide 或 Column_Slide 执行时, THE Game_Board SHALL 以不超过 300ms 的过渡动画展示 Element 和 Special_Block 的循环移位
2. WHEN Match 被消除时, THE Game_Board SHALL 播放消除动画（如缩小消失），动画时长不超过 400ms
3. WHEN 新 Element 或 Special_Block 填充空位时, THE Game_Board SHALL 播放下落动画，动画时长不超过 300ms
4. WHILE 消除动画或填充动画播放中, THE Game_Board SHALL 禁止玩家进行新的滑动操作
5. WHEN Lock_Block 被解锁时, THE Game_Board SHALL 播放解锁动画
6. WHEN Ice_Layer 被破碎时, THE Game_Board SHALL 播放碎冰动画
7. WHEN Bomb_Block 的 Bomb_Countdown 减少时, THE Game_Board SHALL 播放倒计时变化动画
