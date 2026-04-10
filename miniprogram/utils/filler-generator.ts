import { FillerStrategy, FillerStrategyConfig, LevelBoard, LevelCell } from './types';

// ============================================================
// 内置常用汉字表（约 200 个高频汉字，用于 random 策略）
// ============================================================
const COMMON_CHARS =
  '人大中国时出会上生到作地方学行就有年得说过去能对着事来不也还个好子里下自后心前所道然体' +
  '天高头面长本开实家发成部多已经全力二三十同主起真最手明日月水火山石田土金木禾米竹丝' +
  '马牛羊鸟鱼虫花草树林风云雨雪光色声音气味形影动静远近深浅轻重快慢新旧老少男女父母' +
  '兄弟姐妹朋友师生王李张刘陈杨黄赵周吴徐孙胡何郭林罗梁宋唐许邓冯曹彭曾萧田董潘袁';

// ============================================================
// 形近字映射表（占位，后续扩展）
// ============================================================
const SIMILAR_MAP: Record<string, string[]> = {
  '人': ['入', '八'],
  '大': ['太', '犬', '夫'],
  '日': ['目', '曰', '白'],
  '土': ['士', '干', '工'],
  '天': ['夫', '夭', '无'],
  '木': ['本', '末', '未'],
  '田': ['由', '甲', '申'],
  '王': ['玉', '主', '丰'],
  '目': ['日', '自', '白'],
  '己': ['已', '巳', '乙'],
  '千': ['干', '于', '午'],
  '牛': ['午', '生', '半'],
  '刀': ['力', '九', '几'],
  '手': ['毛', '千', '干'],
  '心': ['必', '忄', '小'],
  '水': ['永', '冰', '泉'],
  '火': ['灭', '灯', '炎'],
  '山': ['出', '岁', '岩'],
  '石': ['右', '左', '布'],
  '月': ['用', '同', '肉'],
};

// ============================================================
// 同音字映射表（占位，后续扩展）
// ============================================================
const PHONETIC_MAP: Record<string, string[]> = {
  '一': ['衣', '依', '医'],
  '不': ['布', '步', '部'],
  '人': ['仁', '忍', '任'],
  '大': ['达', '答', '打'],
  '上': ['尚', '赏', '伤'],
  '中': ['忠', '钟', '终'],
  '生': ['声', '升', '胜'],
  '天': ['添', '田', '甜'],
  '地': ['弟', '帝', '递'],
  '出': ['初', '除', '处'],
  '心': ['新', '信', '星'],
  '水': ['睡', '税', '谁'],
  '火': ['活', '或', '货'],
  '山': ['善', '扇', '闪'],
  '风': ['丰', '封', '峰'],
  '花': ['华', '化', '画'],
  '明': ['名', '命', '鸣'],
  '长': ['常', '场', '唱'],
  '高': ['告', '搞', '稿'],
  '行': ['形', '型', '兴'],
};

// ============================================================
// 偏旁部首映射表（占位，后续扩展）
// ============================================================
const RADICAL_MAP: Record<string, string[]> = {
  '氵': ['江', '河', '湖', '海', '洋', '流', '波', '泉', '池', '沙'],
  '木': ['林', '森', '树', '枝', '根', '桥', '板', '松', '柳', '梅'],
  '口': ['吃', '喝', '叫', '吹', '呼', '唱', '咬', '吐', '呢', '吗'],
  '亻': ['他', '你', '们', '作', '住', '位', '体', '何', '但', '信'],
  '扌': ['打', '拉', '拿', '抓', '推', '拍', '抱', '挑', '提', '搬'],
  '心': ['想', '思', '念', '忘', '忙', '怕', '快', '慢', '情', '意'],
  '讠': ['说', '话', '语', '读', '认', '让', '记', '许', '论', '诗'],
  '女': ['妈', '姐', '妹', '姑', '婆', '娘', '嫁', '妇', '奶', '她'],
  '火': ['灯', '炎', '烧', '烤', '煮', '炒', '烟', '灰', '炉', '焰'],
  '土': ['地', '场', '城', '坐', '块', '坡', '堆', '填', '墙', '坑'],
};

// 将偏旁映射表展平为 char → radical-siblings 的映射
const CHAR_TO_RADICAL_SIBLINGS: Record<string, string[]> = {};
for (const [, chars] of Object.entries(RADICAL_MAP)) {
  for (const ch of chars) {
    CHAR_TO_RADICAL_SIBLINGS[ch] = chars.filter(c => c !== ch);
  }
}

// ============================================================
// 内部辅助函数
// ============================================================

/**
 * 从常用汉字表中随机选取一个不在 excludeChars 中的字符
 */
function pickFromCommonChars(excludeChars: string[]): string {
  const excludeSet = new Set(excludeChars);
  // 过滤掉需要排除的字符
  const available = [...COMMON_CHARS].filter(ch => !excludeSet.has(ch));
  if (available.length === 0) {
    // 极端情况：所有常用字都被排除，直接从常用字表随机选
    return COMMON_CHARS[Math.floor(Math.random() * COMMON_CHARS.length)];
  }
  return available[Math.floor(Math.random() * available.length)];
}

/**
 * 选取与目标字符视觉相似的字符（形近字）
 * 初期降级：尝试从映射表中查找，找不到则回退到 random
 */
function pickSimilarChar(targetChars: string[]): string {
  // 随机选一个目标字符，尝试找其形近字
  const target = targetChars[Math.floor(Math.random() * targetChars.length)];
  const similars = SIMILAR_MAP[target];
  if (similars && similars.length > 0) {
    const picked = similars[Math.floor(Math.random() * similars.length)];
    // 确保不与目标字符重复
    if (!targetChars.includes(picked)) {
      return picked;
    }
  }
  // 降级为 random
  return pickFromCommonChars(targetChars);
}

/**
 * 选取与目标字符读音相同或相近的字符（同音字）
 * 初期降级：尝试从映射表中查找，找不到则回退到 random
 */
function pickPhoneticChar(targetChars: string[]): string {
  const target = targetChars[Math.floor(Math.random() * targetChars.length)];
  const phonetics = PHONETIC_MAP[target];
  if (phonetics && phonetics.length > 0) {
    const picked = phonetics[Math.floor(Math.random() * phonetics.length)];
    if (!targetChars.includes(picked)) {
      return picked;
    }
  }
  return pickFromCommonChars(targetChars);
}

/**
 * 选取与目标字符相同偏旁部首的字符
 * 初期降级：尝试从映射表中查找，找不到则回退到 random
 */
function pickRadicalChar(targetChars: string[]): string {
  const target = targetChars[Math.floor(Math.random() * targetChars.length)];
  const siblings = CHAR_TO_RADICAL_SIBLINGS[target];
  if (siblings && siblings.length > 0) {
    const picked = siblings[Math.floor(Math.random() * siblings.length)];
    if (!targetChars.includes(picked)) {
      return picked;
    }
  }
  return pickFromCommonChars(targetChars);
}

/**
 * 根据策略选取单个干扰字符
 */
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

// ============================================================
// 公开 API
// ============================================================

/**
 * 生成干扰字符列表
 *
 * @param targetChars - 目标成语中的所有字符（用于排除和策略参考）
 * @param strategy - 干扰字策略配置（含主策略和可选次要策略）
 * @param count - 需要生成的干扰字数量
 * @param _idiomDict - 成语词典（预留，用于后续冲突检测优化）
 * @returns 干扰字符数组
 */
export function generateFillers(
  targetChars: string[],
  strategy: FillerStrategyConfig,
  count: number,
  _idiomDict: Set<string>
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


// ============================================================
// 冲突校验
// ============================================================

/**
 * 获取棋盘上所有未消除格子的字符及其位置
 */
function getAllCharsOnBoard(board: LevelBoard): Map<string, Array<{ row: number; col: number }>> {
  const charMap = new Map<string, Array<{ row: number; col: number }>>();
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const cell = board[row][col];
      if (cell && !cell.eliminated) {
        const positions = charMap.get(cell.char) || [];
        positions.push({ row, col });
        charMap.set(cell.char, positions);
      }
    }
  }
  return charMap;
}

/**
 * 检查棋盘上是否存在意外的有效成语（不在目标成语列表中）
 *
 * 优化策略：遍历成语词典，检查每个成语的 4 个字符是否都存在于棋盘上。
 * 如果都存在且该成语不在目标列表中，则为冲突。
 *
 * @returns 冲突成语字符串，或 null 表示无冲突
 */
function findConflictIdiom(
  charMap: Map<string, Array<{ row: number; col: number }>>,
  targetIdioms: string[],
  idiomDict: Set<string>
): string | null {
  const targetSet = new Set(targetIdioms);

  for (const idiom of idiomDict) {
    if (targetSet.has(idiom)) continue;

    const chars = [...idiom];
    if (chars.length !== 4) continue;

    // 检查棋盘上是否有这 4 个字符（考虑重复字符需要足够多的位置）
    const charCount = new Map<string, number>();
    for (const ch of chars) {
      charCount.set(ch, (charCount.get(ch) || 0) + 1);
    }

    let allPresent = true;
    for (const [ch, needed] of charCount) {
      const positions = charMap.get(ch);
      if (!positions || positions.length < needed) {
        allPresent = false;
        break;
      }
    }

    if (allPresent) {
      return idiom;
    }
  }

  return null;
}

/**
 * 替换冲突中的一个干扰字（非目标成语字符的格子）
 */
function replaceConflictFiller(
  board: LevelBoard,
  conflictIdiom: string,
  targetIdioms: string[]
): void {
  const targetCharsSet = new Set<string>();
  for (const idiom of targetIdioms) {
    for (const ch of idiom) {
      targetCharsSet.add(ch);
    }
  }

  const conflictChars = [...conflictIdiom];

  // 找到冲突成语中属于干扰字的一个字符，替换它
  for (const ch of conflictChars) {
    for (let row = 0; row < board.length; row++) {
      for (let col = 0; col < board[row].length; col++) {
        const cell = board[row][col];
        if (
          cell &&
          !cell.eliminated &&
          cell.char === ch &&
          !cell.idiomId // 是干扰字（没有 idiomId）
        ) {
          // 替换为一个不在冲突成语中的常用字
          const allTargetAndConflict = [...targetCharsSet, ...conflictChars];
          cell.char = pickFromCommonChars(allTargetAndConflict);
          return;
        }
      }
    }
  }
}

/**
 * 校验并修复棋盘上的意外成语冲突
 *
 * 检查棋盘上所有字符是否能组成目标列表之外的有效成语。
 * 如果发现冲突，替换冲突中的一个干扰字并重试，最多重试 maxRetries 次。
 *
 * @param board - 关卡棋盘（会被原地修改）
 * @param targetIdioms - 目标成语列表
 * @param idiomDict - 成语词典
 * @param maxRetries - 最大重试次数，默认 10
 */
export function validateAndFixConflicts(
  board: LevelBoard,
  targetIdioms: string[],
  idiomDict: Set<string>,
  maxRetries = 10
): void {
  for (let retry = 0; retry < maxRetries; retry++) {
    const charMap = getAllCharsOnBoard(board);
    const conflict = findConflictIdiom(charMap, targetIdioms, idiomDict);
    if (!conflict) return; // 无冲突

    // 替换冲突中的一个干扰字
    replaceConflictFiller(board, conflict, targetIdioms);
  }
}
