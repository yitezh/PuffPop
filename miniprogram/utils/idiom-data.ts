/**
 * 成语数据加载模块
 *
 * WeChat Mini Program 的 TS 编译器不支持直接 require JSON 文件，
 * 因此将数据内联到 TS 模块中，通过懒加载避免启动时全部解析。
 */
import { IdiomEntry, SchoolStage } from './types';

let _primaryIdioms: IdiomEntry[] | null = null;
let _middleIdioms: IdiomEntry[] | null = null;
let _highIdioms: IdiomEntry[] | null = null;
let _idiomDict: Set<string> | null = null;

/** 获取指定学段的成语列表 */
export function getIdiomList(stage: SchoolStage): IdiomEntry[] {
  switch (stage) {
    case 'primary':
      if (!_primaryIdioms) _primaryIdioms = require('./data/primary-idioms').default;
      return _primaryIdioms!;
    case 'middle':
      if (!_middleIdioms) _middleIdioms = require('./data/middle-idioms').default;
      return _middleIdioms!;
    case 'high':
      if (!_highIdioms) _highIdioms = require('./data/high-idioms').default;
      return _highIdioms!;
  }
}

/** 获取全局成语词典（所有学段合并） */
export function getIdiomDict(): Set<string> {
  if (!_idiomDict) {
    _idiomDict = new Set<string>();
    for (const stage of ['primary', 'middle', 'high'] as SchoolStage[]) {
      for (const entry of getIdiomList(stage)) {
        _idiomDict.add(entry.word);
      }
    }
  }
  return _idiomDict;
}
