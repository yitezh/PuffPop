import { SchoolStage, ClueType, FillerStrategyConfig } from './types';

export interface LevelTemplate {
  levelId: number;
  gridSize: number;
  idiomCount: number;
  timeLimit: number;
  maxWrongAttempts: number;
  hintCount: number;
  fillerStrategy: FillerStrategyConfig;
  inkCoverage: number;
  inkMode?: 'char' | 'blob';
  title?: string;
  isMilestone?: boolean;
}

export interface StageTemplates {
  stage: SchoolStage;
  clueType: ClueType;
  templates: LevelTemplate[];
}

// ============================================================
// 生成 50 关模板的工具函数
// ============================================================

type FillerType = 'random' | 'similar' | 'phonetic' | 'radical';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function pickFiller(t: number): FillerStrategyConfig {
  if (t < 0.25) return { primary: 'random' };
  if (t < 0.5) return { primary: 'similar' };
  if (t < 0.75) return { primary: 'phonetic' };
  return { primary: 'radical', secondary: { strategy: 'phonetic', weight: 0.3 } };
}

function generateTemplates(opts: {
  gridMin: number; gridMax: number;
  idiomMin: number; idiomMax: number;
  timeLimitStart: number; timeLimitEnd: number;
  noTimeBefore?: number;
  livesStart: number; livesEnd: number;
  hintStart: number; hintEnd: number;
  inkStart: number; inkEnd: number;
  inkMode?: 'char' | 'blob';
  charToBlob?: number; // 第几关开始从 char 切换到 blob（仅小学用）
}): LevelTemplate[] {
  const templates: LevelTemplate[] = [];
  const N = 100;
  const noTimeBefore = opts.noTimeBefore || 0;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1); // 0~1
    const levelId = i + 1;

    const gridSize = Math.round(lerp(opts.gridMin, opts.gridMax, t));
    const idiomCount = Math.max(1, Math.round(lerp(opts.idiomMin, opts.idiomMax, t)));
    let timeLimit = 0;
    if (levelId > noTimeBefore) {
      const timedT = (levelId - noTimeBefore) / (N - noTimeBefore);
      timeLimit = Math.round(lerp(opts.timeLimitStart, opts.timeLimitEnd, timedT));
    }
    const maxWrongAttempts = Math.max(2, Math.round(lerp(opts.livesStart, opts.livesEnd, t)));
    const hintCount = Math.max(0, Math.round(lerp(opts.hintStart, opts.hintEnd, t)));

    let inkMode = opts.inkMode || 'blob' as 'char' | 'blob';
    let inkCoverage: number;

    if (opts.charToBlob && levelId <= opts.charToBlob) {
      inkMode = 'char';
      inkCoverage = t < 0.3 ? 2 : 3;
    } else {
      inkMode = 'blob';
      inkCoverage = parseFloat(lerp(opts.inkStart, opts.inkEnd, t).toFixed(2));
    }

    // Ensure idiomCount * 4 fits in gridSize^2
    const maxIdioms = Math.floor((gridSize * gridSize) / 4);
    const safeIdiomCount = Math.min(idiomCount, maxIdioms);

    templates.push({
      levelId,
      gridSize,
      idiomCount: safeIdiomCount,
      timeLimit,
      maxWrongAttempts,
      hintCount,
      fillerStrategy: pickFiller(t),
      inkCoverage,
      inkMode,
      isMilestone: levelId === N || levelId % 20 === 0,
    });
  }
  return templates;
}

// ============================================================
// 三个学段各 50 关
// ============================================================

/** 小学篇 100 关：前30关按字遮挡，后70关按百分比遮挡 */
const PRIMARY_TEMPLATES = generateTemplates({
  gridMin: 4, gridMax: 6,
  idiomMin: 1, idiomMax: 3,
  timeLimitStart: 0, timeLimitEnd: 90,
  noTimeBefore: 40,  // 前40关不限时
  livesStart: 5, livesEnd: 3,
  hintStart: 2, hintEnd: 1,
  inkStart: 0.65, inkEnd: 0.85,
  charToBlob: 30,
});
PRIMARY_TEMPLATES[0].title = '初识成语';

/** 初中篇 100 关 */
const MIDDLE_TEMPLATES = generateTemplates({
  gridMin: 5, gridMax: 7,
  idiomMin: 2, idiomMax: 4,
  timeLimitStart: 180, timeLimitEnd: 60,
  noTimeBefore: 10,
  livesStart: 4, livesEnd: 3,
  hintStart: 2, hintEnd: 1,
  inkStart: 0.75, inkEnd: 0.92,
});

/** 高中篇 100 关 */
const HIGH_TEMPLATES = generateTemplates({
  gridMin: 6, gridMax: 8,
  idiomMin: 2, idiomMax: 5,
  timeLimitStart: 150, timeLimitEnd: 50,
  noTimeBefore: 5,
  livesStart: 3, livesEnd: 2,
  hintStart: 2, hintEnd: 0,
  inkStart: 0.85, inkEnd: 1.00,
});

const ALL_STAGE_TEMPLATES: Record<SchoolStage, StageTemplates> = {
  primary: { stage: 'primary', clueType: 'definition', templates: PRIMARY_TEMPLATES },
  middle:  { stage: 'middle',  clueType: 'definition', templates: MIDDLE_TEMPLATES },
  high:    { stage: 'high',    clueType: 'definition', templates: HIGH_TEMPLATES },
};

export function getTemplate(stage: SchoolStage, levelId: number): LevelTemplate | undefined {
  return ALL_STAGE_TEMPLATES[stage].templates.find(t => t.levelId === levelId);
}

export function getStageTemplates(stage: SchoolStage): StageTemplates {
  return ALL_STAGE_TEMPLATES[stage];
}
