import { SchoolStage, ClueType, FillerStrategyConfig } from './types';

/** 关卡参数模板 — 定义一关的所有参数，但不指定具体成语 */
export interface LevelTemplate {
  levelId: number;
  gridSize: number;               // 棋盘大小 4~8
  idiomCount: number;             // 目标成语数量
  timeLimit: number;              // 限时秒数，0=无限时
  maxWrongAttempts: number;       // 最大错误次数（生命数）
  hintCount: number;              // 提示次数
  fillerStrategy: FillerStrategyConfig;
  inkCoverage: number;            // 墨块覆盖率 0.0~1.0
  title?: string;
  isMilestone?: boolean;
}

/** 学段模板集合 */
export interface StageTemplates {
  stage: SchoolStage;
  clueType: ClueType;             // 该学段统一的线索类型
  templates: LevelTemplate[];     // 该学段的所有关卡模板
}

/** 小学篇 8 关模板（gridSize 4→6, idiomCount 1→3, inkCoverage 0.30→0.50） */
const PRIMARY_TEMPLATES: LevelTemplate[] = [
  { levelId: 1, gridSize: 4, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.30, title: '初识成语' },
  { levelId: 2, gridSize: 4, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.35 },
  { levelId: 3, gridSize: 5, idiomCount: 1, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.38 },
  { levelId: 4, gridSize: 5, idiomCount: 2, timeLimit: 0, maxWrongAttempts: 5, hintCount: 2,
    fillerStrategy: { primary: 'random' }, inkCoverage: 0.40 },
  { levelId: 5, gridSize: 5, idiomCount: 2, timeLimit: 120, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.43 },
  { levelId: 6, gridSize: 6, idiomCount: 2, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.45 },
  { levelId: 7, gridSize: 6, idiomCount: 3, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.48 },
  { levelId: 8, gridSize: 6, idiomCount: 3, timeLimit: 60, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic' }, inkCoverage: 0.50, isMilestone: true },
];

/** 初中篇 8 关模板（gridSize 5→7, idiomCount 2→4, inkCoverage 0.60→0.80） */
const MIDDLE_TEMPLATES: LevelTemplate[] = [
  { levelId: 1, gridSize: 5, idiomCount: 2, timeLimit: 120, maxWrongAttempts: 4, hintCount: 2,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.60 },
  { levelId: 2, gridSize: 5, idiomCount: 2, timeLimit: 120, maxWrongAttempts: 4, hintCount: 2,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.63 },
  { levelId: 3, gridSize: 6, idiomCount: 2, timeLimit: 100, maxWrongAttempts: 4, hintCount: 1,
    fillerStrategy: { primary: 'similar' }, inkCoverage: 0.66 },
  { levelId: 4, gridSize: 6, idiomCount: 3, timeLimit: 100, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic' }, inkCoverage: 0.70 },
  { levelId: 5, gridSize: 6, idiomCount: 3, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic' }, inkCoverage: 0.73 },
  { levelId: 6, gridSize: 7, idiomCount: 3, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic', secondary: { strategy: 'radical', weight: 0.3 } }, inkCoverage: 0.75 },
  { levelId: 7, gridSize: 7, idiomCount: 4, timeLimit: 80, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic', secondary: { strategy: 'radical', weight: 0.3 } }, inkCoverage: 0.78 },
  { levelId: 8, gridSize: 7, idiomCount: 4, timeLimit: 70, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical' }, inkCoverage: 0.80, isMilestone: true },
];

/** 高中篇 8 关模板（gridSize 6→8, idiomCount 2→5, inkCoverage 0.80→0.95） */
const HIGH_TEMPLATES: LevelTemplate[] = [
  { levelId: 1, gridSize: 6, idiomCount: 2, timeLimit: 100, maxWrongAttempts: 3, hintCount: 2,
    fillerStrategy: { primary: 'phonetic' }, inkCoverage: 0.80 },
  { levelId: 2, gridSize: 6, idiomCount: 3, timeLimit: 100, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'phonetic' }, inkCoverage: 0.82 },
  { levelId: 3, gridSize: 7, idiomCount: 3, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical' }, inkCoverage: 0.85 },
  { levelId: 4, gridSize: 7, idiomCount: 3, timeLimit: 90, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical', secondary: { strategy: 'similar', weight: 0.3 } }, inkCoverage: 0.87 },
  { levelId: 5, gridSize: 7, idiomCount: 4, timeLimit: 80, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical', secondary: { strategy: 'similar', weight: 0.4 } }, inkCoverage: 0.89 },
  { levelId: 6, gridSize: 8, idiomCount: 4, timeLimit: 80, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical', secondary: { strategy: 'phonetic', weight: 0.3 } }, inkCoverage: 0.91 },
  { levelId: 7, gridSize: 8, idiomCount: 5, timeLimit: 70, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical', secondary: { strategy: 'phonetic', weight: 0.4 } }, inkCoverage: 0.93 },
  { levelId: 8, gridSize: 8, idiomCount: 5, timeLimit: 60, maxWrongAttempts: 3, hintCount: 1,
    fillerStrategy: { primary: 'radical', secondary: { strategy: 'phonetic', weight: 0.5 } }, inkCoverage: 0.95, isMilestone: true },
];

/** 所有学段模板 */
const ALL_STAGE_TEMPLATES: Record<SchoolStage, StageTemplates> = {
  primary: { stage: 'primary', clueType: 'definition', templates: PRIMARY_TEMPLATES },
  middle:  { stage: 'middle',  clueType: 'definition', templates: MIDDLE_TEMPLATES },
  high:    { stage: 'high',    clueType: 'origin',     templates: HIGH_TEMPLATES },
};

/**
 * 获取指定学段和关卡的模板
 * @returns 对应的 LevelTemplate，若 levelId 不存在则返回 undefined
 */
export function getTemplate(stage: SchoolStage, levelId: number): LevelTemplate | undefined {
  const stageTemplates = ALL_STAGE_TEMPLATES[stage];
  return stageTemplates.templates.find(t => t.levelId === levelId);
}

/**
 * 获取指定学段的全部模板集合
 */
export function getStageTemplates(stage: SchoolStage): StageTemplates {
  return ALL_STAGE_TEMPLATES[stage];
}
