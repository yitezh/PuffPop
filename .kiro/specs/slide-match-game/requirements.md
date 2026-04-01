# 需求文档：滑动消除小游戏

## 简介

在现有微信小程序项目中开发一个滑动消除小游戏。游戏核心玩法为：在 N×N 网格上，玩家通过整行或整列循环滑动来排列元素，当 ≥3 个相同元素在水平或垂直方向连成一线时触发消除。与传统三消游戏不同，本游戏的滑动操作是整行/整列的循环移动，而非两个相邻元素的交换。

## 术语表

- **Game_Board**：游戏棋盘，由 N×N 个格子组成的二维网格
- **Cell**：格子，棋盘中的单个位置，包含一个元素
- **Element**：元素，格子中显示的图标（如水果、动物等），用于匹配消除
- **Element_Type**：元素类型，元素的种类（如苹果、香蕉、猫、狗等）
- **Row_Slide**：行滑动，将某一行的所有元素沿水平方向循环移动
- **Column_Slide**：列滑动，将某一列的所有元素沿垂直方向循环移动
- **Cyclic_Shift**：循环移位，元素移出一端后从另一端重新进入（如 A B C D → B C D A）
- **Match**：匹配，≥3 个相同元素在水平或垂直方向连续排列
- **Elimination**：消除，匹配成功后移除匹配的元素并填充新元素
- **Score**：分数，玩家通过消除获得的累计得分
- **Game_Page**：游戏页面，承载滑动消除游戏的微信小程序页面
- **Touch_Gesture**：触摸手势，玩家在屏幕上的滑动操作
- **Grid_Size**：网格尺寸，棋盘的行列数 N（默认为 6）
- **Slide_Direction**：滑动方向，行滑动为左/右，列滑动为上/下
- **Combo**：连击，一次滑动操作触发多次连续消除
- **Fill**：填充，消除后空位由新随机元素补充的过程
- **Level**：关卡，游戏中的一个独立阶段，包含特定的通关目标和限制条件
- **Level_Config**：关卡配置，定义某一关卡的目标分数、步数限制、Element_Type 种类数等参数
- **Level_Goal**：关卡目标，玩家在该关卡中需要达成的条件（如达到目标分数或消除指定数量的特定 Element_Type）
- **Level_Select_Page**：关卡选择页面，展示所有关卡及其解锁状态的界面
- **Level_Progress**：关卡进度，记录玩家已通关的最高关卡编号及各关卡的最佳成绩

## 需求

### 需求 1：游戏棋盘初始化

**用户故事：** 作为玩家，我希望进入游戏时看到一个随机生成的棋盘，以便开始游戏。

#### 验收标准

1. WHEN Game_Page 加载完成, THE Game_Board SHALL 生成一个 Grid_Size × Grid_Size 的网格（默认 Grid_Size 为 6）
2. WHEN Game_Board 初始化时, THE Game_Board SHALL 为每个 Cell 随机分配一个 Element_Type
3. THE Game_Board SHALL 支持至少 5 种不同的 Element_Type
4. WHEN Game_Board 初始化完成后, THE Game_Board SHALL 确保初始状态不包含任何已存在的 Match（≥3 个相同元素连续排列）
5. THE Game_Board SHALL 在屏幕上以等间距网格形式渲染所有 Cell 和 Element

### 需求 2：触摸手势识别

**用户故事：** 作为玩家，我希望通过在棋盘上滑动手指来操作行或列，以便进行游戏。

#### 验收标准

1. WHEN 玩家在某一行的 Cell 上水平滑动, THE Game_Board SHALL 识别该操作为 Row_Slide
2. WHEN 玩家在某一列的 Cell 上垂直滑动, THE Game_Board SHALL 识别该操作为 Column_Slide
3. THE Game_Board SHALL 根据 Touch_Gesture 的主方向（水平或垂直）判定 Slide_Direction
4. WHEN Touch_Gesture 的水平位移和垂直位移差值小于 10px, THE Game_Board SHALL 忽略该手势（视为无效操作）

### 需求 3：整行/整列循环滑动

**用户故事：** 作为玩家，我希望滑动操作能让整行或整列的元素循环移动，以便创造匹配机会。

#### 验收标准

1. WHEN 玩家对某一行执行 Row_Slide 向右滑动 1 格, THE Game_Board SHALL 将该行所有 Element 向右循环移位 1 位（最右侧 Element 移至最左侧）
2. WHEN 玩家对某一行执行 Row_Slide 向左滑动 1 格, THE Game_Board SHALL 将该行所有 Element 向左循环移位 1 位（最左侧 Element 移至最右侧）
3. WHEN 玩家对某一列执行 Column_Slide 向下滑动 1 格, THE Game_Board SHALL 将该列所有 Element 向下循环移位 1 位（最底部 Element 移至最顶部）
4. WHEN 玩家对某一列执行 Column_Slide 向上滑动 1 格, THE Game_Board SHALL 将该列所有 Element 向上循环移位 1 位（最顶部 Element 移至最底部）
5. THE Game_Board SHALL 根据 Touch_Gesture 的滑动距离计算移位格数（每滑动一个 Cell 宽度/高度对应移位 1 格）
6. WHEN 滑动过程中, THE Game_Board SHALL 实时显示 Element 的移动动画，使玩家能预览滑动效果


### 需求 4：匹配检测

**用户故事：** 作为玩家，我希望滑动后系统能自动检测匹配，以便触发消除。

#### 验收标准

1. WHEN 一次 Row_Slide 或 Column_Slide 完成后, THE Game_Board SHALL 扫描整个棋盘检测所有 Match
2. THE Game_Board SHALL 检测水平方向上 ≥3 个连续相同 Element_Type 的 Match
3. THE Game_Board SHALL 检测垂直方向上 ≥3 个连续相同 Element_Type 的 Match
4. WHEN 同一次扫描中存在多个 Match, THE Game_Board SHALL 同时标记所有匹配的 Cell
5. WHEN 水平 Match 和垂直 Match 存在交叉（共享 Cell）, THE Game_Board SHALL 将交叉部分合并为一个 Match 组进行处理

### 需求 5：消除与填充

**用户故事：** 作为玩家，我希望匹配的元素被消除后有新元素填充空位，以便游戏持续进行。

#### 验收标准

1. WHEN Match 被检测到, THE Game_Board SHALL 移除所有匹配 Cell 中的 Element 并播放消除动画
2. WHEN Element 被消除后, THE Game_Board SHALL 将消除位置上方的 Element 向下移动以填补空位
3. WHEN 空位被上方 Element 填补后仍存在空 Cell, THE Game_Board SHALL 在顶部空 Cell 中生成新的随机 Element
4. WHEN Fill 完成后, THE Game_Board SHALL 重新执行 Match 检测（处理 Combo 情况）
5. WHEN 连续 Fill 后不再检测到新的 Match, THE Game_Board SHALL 结束本次消除流程并等待玩家下一次操作

### 需求 6：计分系统

**用户故事：** 作为玩家，我希望每次消除都能获得分数，以便追踪游戏表现。

#### 验收标准

1. WHEN 一组 Match 被消除, THE Game_Page SHALL 根据消除的 Element 数量增加 Score（每个 Element 计 10 分）
2. WHEN Combo 发生时, THE Game_Page SHALL 对第 N 次连续消除应用 N 倍分数乘数
3. THE Game_Page SHALL 在棋盘上方持续显示当前 Score
4. WHEN Score 更新时, THE Game_Page SHALL 播放分数变化动画

### 需求 7：游戏流程控制

**用户故事：** 作为玩家，我希望有完整的游戏流程（开始、进行中、结束），并能根据关卡目标判断通关或失败，以便获得完整的游戏体验。

#### 验收标准

1. WHEN 玩家从 Level_Select_Page 选择某一 Level 进入 Game_Page, THE Game_Page SHALL 根据该 Level 的 Level_Config 初始化 Game_Board、Score（设为 0）和剩余步数
2. THE Game_Page SHALL 在棋盘上方显示当前 Level 编号、Level_Goal 和剩余步数
3. WHEN 玩家执行一次有效的 Row_Slide 或 Column_Slide, THE Game_Page SHALL 将剩余步数减 1
4. WHEN 玩家在剩余步数 > 0 时达成 Level_Goal, THE Game_Page SHALL 判定为通关并显示通关结算界面（包含本关 Score 和星级评价）
5. WHEN 剩余步数为 0 且 Level_Goal 未达成, THE Game_Page SHALL 判定为失败并显示失败界面
6. THE Game_Page SHALL 在通关结算界面提供"下一关"按钮和"返回关卡选择"按钮
7. THE Game_Page SHALL 在失败界面提供"重新挑战"按钮和"返回关卡选择"按钮
8. WHEN 玩家点击"重新挑战"按钮, THE Game_Page SHALL 以相同 Level_Config 重新初始化游戏
9. WHEN 玩家点击"下一关"按钮, THE Game_Page SHALL 加载下一个 Level 的 Level_Config 并初始化游戏

### 需求 8：滑动动画与视觉反馈

**用户故事：** 作为玩家，我希望游戏有流畅的动画效果，以便获得良好的视觉体验。

#### 验收标准

1. WHEN Row_Slide 或 Column_Slide 执行时, THE Game_Board SHALL 以不超过 300ms 的过渡动画展示 Element 的循环移位
2. WHEN Match 被消除时, THE Game_Board SHALL 播放消除动画（如缩小消失），动画时长不超过 400ms
3. WHEN 新 Element 填充空位时, THE Game_Board SHALL 播放下落动画，动画时长不超过 300ms
4. WHILE 消除动画或填充动画播放中, THE Game_Board SHALL 禁止玩家进行新的 Touch_Gesture 操作

### 需求 9：游戏状态序列化与反序列化

**用户故事：** 作为玩家，我希望退出游戏后能恢复之前的进度，以便继续未完成的游戏。

#### 验收标准

1. WHEN 玩家离开 Game_Page 或小程序进入后台, THE Game_Page SHALL 将当前游戏状态（Game_Board、Score、剩余步数、当前 Level 编号）序列化为 JSON 格式并存储至本地缓存
2. WHEN 玩家重新进入 Game_Page, THE Game_Page SHALL 从本地缓存读取并反序列化游戏状态
3. WHEN 反序列化的游戏状态有效, THE Game_Page SHALL 恢复 Game_Board、Score、剩余步数和当前 Level 至离开时的状态
4. IF 本地缓存中无有效游戏状态, THEN THE Game_Page SHALL 显示游戏开始界面
5. FOR ALL 有效的游戏状态对象，序列化后再反序列化 SHALL 产生等价的游戏状态对象（往返一致性）

### 需求 10：关卡系统

**用户故事：** 作为玩家，我希望游戏有多个关卡可供挑战，每个关卡有不同的目标和难度，以便获得持续的游戏动力和成就感。

#### 验收标准

1. THE Game_Board SHALL 支持至少 30 个 Level，每个 Level 拥有独立的 Level_Config
2. THE Level_Config SHALL 包含以下参数：目标分数、步数限制、Grid_Size、Element_Type 种类数和关卡编号
3. WHEN Level 编号递增时, THE Level_Config SHALL 通过以下方式之一或组合提升难度：减少步数限制、增加 Element_Type 种类数、提高目标分数、增大 Grid_Size
4. WHEN 玩家进入 Level_Select_Page, THE Level_Select_Page SHALL 以网格或列表形式展示所有 Level 及其解锁状态
5. THE Level_Select_Page SHALL 将已通关的 Level 标记为已完成（显示星级评价），将下一个未通关的 Level 标记为可挑战，将后续 Level 标记为锁定
6. WHEN 玩家点击已解锁的 Level, THE Level_Select_Page SHALL 跳转至 Game_Page 并传递对应的 Level_Config
7. WHEN 玩家点击锁定状态的 Level, THE Level_Select_Page SHALL 显示提示信息告知玩家需先通过前置关卡
8. WHEN 玩家通关某一 Level, THE Game_Page SHALL 根据 Score 与 Level_Goal 的比值计算星级评价（1 至 3 星）
9. WHEN 玩家通关某一 Level 且该 Level 为当前最高已解锁关卡, THE Level_Select_Page SHALL 解锁下一个 Level
10. THE Level_Select_Page SHALL 从本地缓存读取 Level_Progress 以展示各关卡的通关状态和最佳成绩
11. WHEN 玩家通关或刷新某一 Level 的最佳成绩, THE Game_Page SHALL 将更新后的 Level_Progress 序列化为 JSON 格式并存储至本地缓存
12. FOR ALL 有效的 Level_Progress 对象，序列化后再反序列化 SHALL 产生等价的 Level_Progress 对象（往返一致性）
