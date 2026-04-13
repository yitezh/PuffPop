/**
 * 关卡列表场景
 */
import { clear, text, roundRect, hitTest, W, H, C, gradientBg } from '../renderer';
import { navigateTo, navigateBack, Scene } from '../scene-manager';
import { loadLevelModeProgress } from '../../miniprogram/utils/storage';
import { getStageTemplates } from '../../miniprogram/utils/level-templates';
import { SchoolStage } from '../../miniprogram/utils/types';

const COLS = 4;
const CELL_SIZE = 60;
const CELL_GAP = 16;
const GRID_X_START = (W - (COLS * CELL_SIZE + (COLS - 1) * CELL_GAP)) / 2;

interface LevelItem { levelId: number; status: 'passed' | 'unlocked' | 'locked'; title?: string; }

let stage: SchoolStage = 'primary';
let levels: LevelItem[] = [];
let gridStartY = 0;

const STAGE_NAMES: Record<SchoolStage, string> = { primary: '小学篇', middle: '初中篇', high: '高中篇' };

export function createLevelSelectScene(): Scene {
  return {
    onEnter(params?: { stage: SchoolStage }) {
      stage = params?.stage || 'primary';
      const progress = loadLevelModeProgress();
      const sp = progress.stageProgress[stage];
      const templates = getStageTemplates(stage);
      const passedSet = new Set(sp.passedLevels);
      const highest = Math.max(sp.highestUnlocked, 1);

      levels = templates.templates.map(t => ({
        levelId: t.levelId,
        status: passedSet.has(t.levelId) ? 'passed' : t.levelId <= highest ? 'unlocked' : 'locked',
        title: t.title,
      }));
    },

    render() {
      gradientBg(C.bgLight, '#ede0c8');

      text('← 返回', 16, 50, { size: 15, color: C.inkMuted });
      text(STAGE_NAMES[stage], W / 2, 48, { size: 20, bold: true, color: C.ink, align: 'center' });

      gridStartY = 110;

      for (let i = 0; i < levels.length; i++) {
        const lv = levels[i];
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const x = GRID_X_START + col * (CELL_SIZE + CELL_GAP);
        const y = gridStartY + row * (CELL_SIZE + CELL_GAP);

        if (lv.status === 'passed') {
          roundRect(x, y, CELL_SIZE, CELL_SIZE, CELL_SIZE / 2, C.cinnabar);
          text('✓', x + CELL_SIZE / 2, y + CELL_SIZE / 2, { size: 22, bold: true, color: C.white, align: 'center', baseline: 'middle' });
        } else if (lv.status === 'unlocked') {
          roundRect(x, y, CELL_SIZE, CELL_SIZE, CELL_SIZE / 2, C.paper);
          text(String(lv.levelId), x + CELL_SIZE / 2, y + CELL_SIZE / 2, { size: 18, bold: true, color: C.ink, align: 'center', baseline: 'middle' });
        } else {
          roundRect(x, y, CELL_SIZE, CELL_SIZE, CELL_SIZE / 2, 'rgba(200,190,175,0.5)');
          text('🔒', x + CELL_SIZE / 2, y + CELL_SIZE / 2, { size: 18, align: 'center', baseline: 'middle' });
        }
      }
    },

    onTouchEnd(e) {
      if (hitTest(e.x, e.y, 0, 30, 100, 40)) { navigateBack(); return; }

      for (let i = 0; i < levels.length; i++) {
        const lv = levels[i];
        if (lv.status === 'locked') continue;
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const x = GRID_X_START + col * (CELL_SIZE + CELL_GAP);
        const y = gridStartY + row * (CELL_SIZE + CELL_GAP);
        if (hitTest(e.x, e.y, x, y, CELL_SIZE, CELL_SIZE)) {
          navigateTo('game', { stage, levelId: lv.levelId });
          return;
        }
      }
    },
  };
}
