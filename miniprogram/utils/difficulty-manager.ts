import { DifficultyPhase, SpecialBlockType } from './types';

/**
 * 根据已用时间返回当前难度阶段参数（纯函数）
 *
 * - [0, 60)   → typeCount=4，所有特殊方块概率为 0
 * - [60, 120) → typeCount=5，lockProbability=0.10，其余为 0
 * - [120, 180) → typeCount=6，lockProbability=0.10，iceProbability=0.08，bombProbability=0
 * - ≥180      → typeCount=6，lockProbability=0.10，iceProbability=0.08，bombProbability=0.05
 */
export function getDifficultyPhase(elapsedSeconds: number): DifficultyPhase {
  if (elapsedSeconds < 60) {
    return { typeCount: 4, lockProbability: 0, iceProbability: 0, bombProbability: 0 };
  }
  if (elapsedSeconds < 120) {
    return { typeCount: 5, lockProbability: 0.10, iceProbability: 0, bombProbability: 0 };
  }
  if (elapsedSeconds < 180) {
    return { typeCount: 6, lockProbability: 0.10, iceProbability: 0.08, bombProbability: 0 };
  }
  return { typeCount: 6, lockProbability: 0.10, iceProbability: 0.08, bombProbability: 0.05 };
}

/**
 * 根据难度阶段的概率随机决定是否生成特殊方块
 *
 * 按 lock → ice → bomb 顺序依次检查概率区间：
 * - [0, lockProbability) → 'lock'
 * - [lockProbability, lockProbability + iceProbability) → 'ice'
 * - [lockProbability + iceProbability, lockProbability + iceProbability + bombProbability) → 'bomb'
 * - 其余 → null（生成普通元素）
 */
export function rollSpecialBlock(phase: DifficultyPhase): SpecialBlockType | null {
  const roll = Math.random();

  if (roll < phase.lockProbability) {
    return 'lock';
  }
  if (roll < phase.lockProbability + phase.iceProbability) {
    return 'ice';
  }
  if (roll < phase.lockProbability + phase.iceProbability + phase.bombProbability) {
    return 'bomb';
  }
  return null;
}
