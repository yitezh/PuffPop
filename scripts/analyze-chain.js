/**
 * Idiom Chain (成语接龙) Feasibility Analysis Script
 *
 * Analyzes the idiom database to determine:
 * 1. How many idiom pairs can chain (last char = first char of next)
 * 2. How many pairs with homophone chaining (same pinyin)
 * 3. Longest possible chain
 * 4. Whether there are enough chains for 100+ levels
 *
 * Usage: node scripts/analyze-chain.js
 */

const fs = require('fs');
const path = require('path');

// ============================================================
// 1. Load idiom data
// ============================================================

const primaryPath = path.join(__dirname, '..', 'miniprogram', '小学列表.json');
const middlePath = path.join(__dirname, '..', 'miniprogram', '初中列表.json');

const primaryIdioms = JSON.parse(fs.readFileSync(primaryPath, 'utf-8'));
const middleIdioms = JSON.parse(fs.readFileSync(middlePath, 'utf-8'));

console.log(`\n========================================`);
console.log(`  成语接龙链 可行性分析报告`);
console.log(`========================================\n`);

console.log(`成语库统计：`);
console.log(`  小学列表：${primaryIdioms.length} 条`);
console.log(`  初中列表：${middleIdioms.length} 条`);

// Filter to 4-char idioms only
const primary4 = primaryIdioms.filter(i => i.word.length === 4);
const middle4 = middleIdioms.filter(i => i.word.length === 4);
const all4 = [...primary4, ...middle4];

// Deduplicate by word
const seen = new Set();
const unique4 = [];
for (const idiom of all4) {
  if (!seen.has(idiom.word)) {
    seen.add(idiom.word);
    unique4.push(idiom);
  }
}

console.log(`  四字成语（去重后）：${unique4.length} 条`);
console.log(`  小学四字成语：${primary4.length} 条`);
console.log(`  初中四字成语：${middle4.length} 条`);

// ============================================================
// 2. Helper: Extract pinyin initial (without tone)
// ============================================================

/**
 * Remove tone marks from pinyin and return base pinyin syllable.
 * e.g. "yī" -> "yi", "jǐng" -> "jing", "wā" -> "wa"
 */
function removeTone(pinyinSyllable) {
  const toneMap = {
    'ā': 'a', 'á': 'a', 'ǎ': 'a', 'à': 'a',
    'ē': 'e', 'é': 'e', 'ě': 'e', 'è': 'e',
    'ī': 'i', 'í': 'i', 'ǐ': 'i', 'ì': 'i',
    'ō': 'o', 'ó': 'o', 'ǒ': 'o', 'ò': 'o',
    'ū': 'u', 'ú': 'u', 'ǔ': 'u', 'ù': 'u',
    'ǖ': 'v', 'ǘ': 'v', 'ǚ': 'v', 'ǜ': 'v',
    'ü': 'v',
  };
  let result = '';
  for (const ch of pinyinSyllable) {
    result += toneMap[ch] || ch;
  }
  return result.toLowerCase();
}

/**
 * Get the first and last pinyin syllable (without tone) from a full pinyin string.
 * e.g. "jǐng dǐ zhī wā" -> { first: "jing", last: "wa" }
 */
function getPinyinFirstLast(pinyinStr) {
  const parts = pinyinStr.trim().split(/\s+/);
  return {
    first: removeTone(parts[0]),
    last: removeTone(parts[parts.length - 1]),
  };
}

// ============================================================
// 3. Exact character chaining analysis
// ============================================================

console.log(`\n----------------------------------------`);
console.log(`  一、精确字接龙分析（末字 = 首字）`);
console.log(`----------------------------------------\n`);

function analyzeExactChaining(idioms, label) {
  // Build maps: lastChar -> [idioms], firstChar -> [idioms]
  const byFirstChar = new Map();
  const byLastChar = new Map();

  for (const idiom of idioms) {
    const word = idiom.word;
    const firstChar = word[0];
    const lastChar = word[word.length - 1];

    if (!byFirstChar.has(firstChar)) byFirstChar.set(firstChar, []);
    byFirstChar.get(firstChar).push(idiom);

    if (!byLastChar.has(lastChar)) byLastChar.set(lastChar, []);
    byLastChar.get(lastChar).push(idiom);
  }

  // Count chainable pairs
  let pairCount = 0;
  const chainablePairs = [];

  for (const idiom of idioms) {
    const lastChar = idiom.word[idiom.word.length - 1];
    const nextIdioms = byFirstChar.get(lastChar) || [];
    for (const next of nextIdioms) {
      if (next.word !== idiom.word) {
        pairCount++;
        if (chainablePairs.length < 20) {
          chainablePairs.push(`${idiom.word} → ${next.word}`);
        }
      }
    }
  }

  // Count idioms that CAN chain to at least one other
  let canChainOut = 0;
  let canChainIn = 0;
  for (const idiom of idioms) {
    const lastChar = idiom.word[idiom.word.length - 1];
    const firstChar = idiom.word[0];
    const nextIdioms = (byFirstChar.get(lastChar) || []).filter(n => n.word !== idiom.word);
    const prevIdioms = (byLastChar.get(firstChar) || []).filter(n => n.word !== idiom.word);
    if (nextIdioms.length > 0) canChainOut++;
    if (prevIdioms.length > 0) canChainIn++;
  }

  console.log(`【${label}】（${idioms.length} 条四字成语）`);
  console.log(`  可接龙对数（A末字=B首字）：${pairCount}`);
  console.log(`  能接出去的成语数：${canChainOut} / ${idioms.length} (${(canChainOut/idioms.length*100).toFixed(1)}%)`);
  console.log(`  能被接上的成语数：${canChainIn} / ${idioms.length} (${(canChainIn/idioms.length*100).toFixed(1)}%)`);
  console.log(`  示例接龙对：`);
  chainablePairs.slice(0, 10).forEach(p => console.log(`    ${p}`));

  return { byFirstChar, byLastChar, pairCount, canChainOut, canChainIn };
}

const primaryExact = analyzeExactChaining(primary4, '小学列表');
console.log('');
const middleExact = analyzeExactChaining(middle4, '初中列表');
console.log('');
const allExact = analyzeExactChaining(unique4, '合并列表');

// ============================================================
// 4. Homophone chaining analysis (same pinyin, no tone)
// ============================================================

console.log(`\n----------------------------------------`);
console.log(`  二、同音接龙分析（末字拼音 = 首字拼音）`);
console.log(`----------------------------------------\n`);

function analyzeHomophoneChaining(idioms, label) {
  // Build map: firstPinyin -> [idioms]
  const byFirstPinyin = new Map();

  for (const idiom of idioms) {
    const { first } = getPinyinFirstLast(idiom.pinyin);
    if (!byFirstPinyin.has(first)) byFirstPinyin.set(first, []);
    byFirstPinyin.get(first).push(idiom);
  }

  let pairCount = 0;
  let exactPairCount = 0;
  const homoOnlyPairs = [];

  for (const idiom of idioms) {
    const { last } = getPinyinFirstLast(idiom.pinyin);
    const lastChar = idiom.word[idiom.word.length - 1];
    const nextIdioms = byFirstPinyin.get(last) || [];
    for (const next of nextIdioms) {
      if (next.word !== idiom.word) {
        pairCount++;
        // Check if this is homophone-only (not exact char match)
        if (next.word[0] !== lastChar && homoOnlyPairs.length < 20) {
          homoOnlyPairs.push(`${idiom.word}(${lastChar}) → ${next.word}(${next.word[0]}) [${last}]`);
        }
        if (next.word[0] === lastChar) exactPairCount++;
      }
    }
  }

  let canChainOut = 0;
  for (const idiom of idioms) {
    const { last } = getPinyinFirstLast(idiom.pinyin);
    const nextIdioms = (byFirstPinyin.get(last) || []).filter(n => n.word !== idiom.word);
    if (nextIdioms.length > 0) canChainOut++;
  }

  console.log(`【${label}】`);
  console.log(`  同音可接龙对数：${pairCount}`);
  console.log(`  其中精确字匹配：${exactPairCount}`);
  console.log(`  纯同音新增对数：${pairCount - exactPairCount}`);
  console.log(`  能接出去的成语数：${canChainOut} / ${idioms.length} (${(canChainOut/idioms.length*100).toFixed(1)}%)`);
  console.log(`  同音接龙示例（非精确字匹配）：`);
  homoOnlyPairs.slice(0, 10).forEach(p => console.log(`    ${p}`));

  return { byFirstPinyin, pairCount };
}

analyzeHomophoneChaining(primary4, '小学列表');
console.log('');
analyzeHomophoneChaining(middle4, '初中列表');
console.log('');
analyzeHomophoneChaining(unique4, '合并列表');

// ============================================================
// 5. Longest chain analysis (DFS with memoization)
// ============================================================

console.log(`\n----------------------------------------`);
console.log(`  三、最长接龙链分析`);
console.log(`----------------------------------------\n`);

function findLongestChain(idioms, mode = 'exact', maxSearchTime = 10000) {
  const byKey = new Map(); // key -> [idiom words]

  for (const idiom of idioms) {
    let key;
    if (mode === 'exact') {
      key = idiom.word[0]; // first char
    } else {
      key = getPinyinFirstLast(idiom.pinyin).first; // first pinyin
    }
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(idiom);
  }

  function getNextKey(idiom) {
    if (mode === 'exact') {
      return idiom.word[idiom.word.length - 1];
    } else {
      return getPinyinFirstLast(idiom.pinyin).last;
    }
  }

  let bestChain = [];
  let searchCount = 0;
  const startTime = Date.now();

  // DFS with pruning
  function dfs(chain, used) {
    searchCount++;
    if (Date.now() - startTime > maxSearchTime) return; // time limit

    if (chain.length > bestChain.length) {
      bestChain = [...chain];
    }

    // Early termination for very long chains
    if (chain.length >= 15) return;

    const lastIdiom = chain[chain.length - 1];
    const nextKey = getNextKey(lastIdiom);
    const candidates = byKey.get(nextKey) || [];

    for (const next of candidates) {
      if (!used.has(next.word)) {
        used.add(next.word);
        chain.push(next);
        dfs(chain, used);
        chain.pop();
        used.delete(next.word);
        if (Date.now() - startTime > maxSearchTime) return;
      }
    }
  }

  // Try starting from each idiom
  for (const idiom of idioms) {
    if (Date.now() - startTime > maxSearchTime) break;
    const used = new Set([idiom.word]);
    dfs([idiom], used);
  }

  return { bestChain, searchCount };
}

// Exact chaining - primary
console.log(`精确字接龙 - 小学列表（搜索中...）`);
let result = findLongestChain(primary4, 'exact', 8000);
console.log(`  搜索节点数：${result.searchCount}`);
console.log(`  最长链长度：${result.bestChain.length}`);
console.log(`  最长链：${result.bestChain.map(i => i.word).join(' → ')}`);

console.log('');

// Exact chaining - all
console.log(`精确字接龙 - 合并列表（搜索中...）`);
result = findLongestChain(unique4, 'exact', 8000);
console.log(`  搜索节点数：${result.searchCount}`);
console.log(`  最长链长度：${result.bestChain.length}`);
console.log(`  最长链：${result.bestChain.map(i => i.word).join(' → ')}`);

console.log('');

// Homophone chaining - primary
console.log(`同音接龙 - 小学列表（搜索中...）`);
result = findLongestChain(primary4, 'homophone', 8000);
console.log(`  搜索节点数：${result.searchCount}`);
console.log(`  最长链长度：${result.bestChain.length}`);
console.log(`  最长链：${result.bestChain.map(i => i.word).join(' → ')}`);

console.log('');

// Homophone chaining - all
console.log(`同音接龙 - 合并列表（搜索中...）`);
result = findLongestChain(unique4, 'homophone', 8000);
console.log(`  搜索节点数：${result.searchCount}`);
console.log(`  最长链长度：${result.bestChain.length}`);
console.log(`  最长链：${result.bestChain.map(i => i.word).join(' → ')}`);

// ============================================================
// 6. Chain distribution analysis (for level design)
// ============================================================

console.log(`\n----------------------------------------`);
console.log(`  四、接龙链分布分析（关卡设计参考）`);
console.log(`----------------------------------------\n`);

function analyzeChainDistribution(idioms, mode = 'exact') {
  const byKey = new Map();

  for (const idiom of idioms) {
    let key;
    if (mode === 'exact') {
      key = idiom.word[0];
    } else {
      key = getPinyinFirstLast(idiom.pinyin).first;
    }
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(idiom);
  }

  function getNextKey(idiom) {
    if (mode === 'exact') {
      return idiom.word[idiom.word.length - 1];
    } else {
      return getPinyinFirstLast(idiom.pinyin).last;
    }
  }

  // Find all chains of length 2, 3, 4, 5
  const chainsByLength = { 2: [], 3: [], 4: [], 5: [] };
  const maxCollect = 50; // max chains to collect per length

  function collectChains(chain, used, targetLen) {
    if (chain.length === targetLen) {
      if (chainsByLength[targetLen].length < maxCollect) {
        chainsByLength[targetLen].push(chain.map(i => i.word));
      }
      return;
    }

    const lastIdiom = chain[chain.length - 1];
    const nextKey = getNextKey(lastIdiom);
    const candidates = byKey.get(nextKey) || [];

    for (const next of candidates) {
      if (!used.has(next.word)) {
        used.add(next.word);
        chain.push(next);
        collectChains(chain, used, targetLen);
        chain.pop();
        used.delete(next.word);
        if (chainsByLength[targetLen].length >= maxCollect) return;
      }
    }
  }

  for (const targetLen of [2, 3, 4, 5]) {
    for (const idiom of idioms) {
      if (chainsByLength[targetLen].length >= maxCollect) break;
      const used = new Set([idiom.word]);
      collectChains([idiom], used, targetLen);
    }
  }

  return chainsByLength;
}

console.log(`【精确字接龙 - 合并列表】链分布：`);
const exactDist = analyzeChainDistribution(unique4, 'exact');
for (const len of [2, 3, 4, 5]) {
  console.log(`  长度 ${len} 的链：找到 ${exactDist[len].length} 条（上限50）`);
  exactDist[len].slice(0, 3).forEach(c => console.log(`    ${c.join(' → ')}`));
}

console.log('');

console.log(`【同音接龙 - 合并列表】链分布：`);
const homoDist = analyzeChainDistribution(unique4, 'homophone');
for (const len of [2, 3, 4, 5]) {
  console.log(`  长度 ${len} 的链：找到 ${homoDist[len].length} 条（上限50）`);
  homoDist[len].slice(0, 3).forEach(c => console.log(`    ${c.join(' → ')}`));
}

// ============================================================
// 7. Shared character analysis (for board layout)
// ============================================================

console.log(`\n----------------------------------------`);
console.log(`  五、共用字分析（棋盘布局参考）`);
console.log(`----------------------------------------\n`);

// For chains of length 2-3, analyze the shared characters
console.log(`精确接龙链中的共用字情况：`);
for (const len of [2, 3]) {
  const chains = exactDist[len];
  if (chains.length === 0) continue;
  console.log(`\n  长度 ${len} 的链：`);
  chains.slice(0, 5).forEach(chain => {
    const sharedChars = [];
    for (let i = 0; i < chain.length - 1; i++) {
      const current = chain[i];
      const next = chain[i + 1];
      const shared = current[current.length - 1]; // last char of current = first char of next
      sharedChars.push(shared);
    }
    const totalChars = chain.length * 4;
    const uniqueChars = totalChars - sharedChars.length; // shared chars are counted once
    console.log(`    ${chain.join(' → ')}`);
    console.log(`      共用字：${sharedChars.join(', ')}  总字数：${totalChars}  去重后：${uniqueChars}`);
  });
}

// ============================================================
// 8. First/Last character frequency analysis
// ============================================================

console.log(`\n----------------------------------------`);
console.log(`  六、首字/末字频率分析`);
console.log(`----------------------------------------\n`);

function analyzeCharFrequency(idioms) {
  const firstCharFreq = new Map();
  const lastCharFreq = new Map();

  for (const idiom of idioms) {
    const first = idiom.word[0];
    const last = idiom.word[idiom.word.length - 1];
    firstCharFreq.set(first, (firstCharFreq.get(first) || 0) + 1);
    lastCharFreq.set(last, (lastCharFreq.get(last) || 0) + 1);
  }

  // Find chars that appear as both first and last (good for chaining)
  const bridgeChars = [];
  for (const [char, firstCount] of firstCharFreq) {
    const lastCount = lastCharFreq.get(char) || 0;
    if (lastCount > 0) {
      bridgeChars.push({ char, asFirst: firstCount, asLast: lastCount, total: firstCount + lastCount });
    }
  }
  bridgeChars.sort((a, b) => b.total - a.total);

  console.log(`  桥接字（既是首字又是末字）：${bridgeChars.length} 个`);
  console.log(`  Top 20 桥接字：`);
  bridgeChars.slice(0, 20).forEach(b => {
    console.log(`    "${b.char}" — 作为首字：${b.asFirst}次，作为末字：${b.asLast}次`);
  });

  // Dead-end analysis: chars that appear as last char but never as first char
  const deadEnds = [];
  for (const [char, count] of lastCharFreq) {
    if (!firstCharFreq.has(char)) {
      deadEnds.push({ char, count });
    }
  }
  deadEnds.sort((a, b) => b.count - a.count);

  console.log(`\n  死胡同字（只作末字，不作首字）：${deadEnds.length} 个`);
  console.log(`  Top 10 死胡同字：`);
  deadEnds.slice(0, 10).forEach(d => {
    console.log(`    "${d.char}" — 出现 ${d.count} 次作为末字`);
  });

  return { bridgeChars, deadEnds };
}

console.log(`【合并列表】`);
analyzeCharFrequency(unique4);

// ============================================================
// 9. Summary and recommendations
// ============================================================

console.log(`\n========================================`);
console.log(`  总结与建议`);
console.log(`========================================\n`);

console.log(`1. 精确字接龙：`);
console.log(`   - 可用接龙对数量有限，但足以支撑短链（2-3条成语）关卡`);
console.log(`   - 长链（5+）较难找到，不适合作为唯一玩法`);
console.log(`\n2. 同音接龙：`);
console.log(`   - 大幅增加可用组合，使长链成为可能`);
console.log(`   - 但同音接龙对玩家来说辨识难度更高`);
console.log(`\n3. 关卡设计建议：`);
console.log(`   - 短链模式（2-3条）：精确字接龙，适合入门`);
console.log(`   - 中链模式（3-4条）：混合精确+同音，适合进阶`);
console.log(`   - 长链模式（5+条）：同音接龙为主，适合挑战`);
console.log(`\n4. 棋盘布局：`);
console.log(`   - 2条成语链：共用1字，总计7个字 → 适合5×5棋盘`);
console.log(`   - 3条成语链：共用2字，总计10个字 → 适合6×6棋盘`);
console.log(`   - 4条成语链：共用3字，总计13个字 → 适合7×7棋盘`);

console.log(`\n分析完成！\n`);
