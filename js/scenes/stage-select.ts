/**
 * 学段选择场景
 */
import { clear, text, roundRect, hitTest, W, H, C, gradientBg, strokeRoundRect } from '../renderer';
import { navigateTo, navigateBack, Scene } from '../scene-manager';
import { loadLevelModeProgress, loadCollection } from '../../miniprogram/utils/storage';
import { getStageTemplates } from '../../miniprogram/utils/level-templates';
import { SchoolStage } from '../../miniprogram/utils/types';

const STAGES: Array<{ key: SchoolStage; name: string; totalIdioms: number }> = [
  { key: 'primary', name: '小学篇', totalIdioms: 483 },
  { key: 'middle', name: '初中篇', totalIdioms: 678 },
  { key: 'high', name: '高中篇', totalIdioms: 519 },
];

const CARD_W = W - 48;
const CARD_H = 90;
const CARD_GAP = 16;
const CARD_X = 24;
const CARD_R = 14;
let cardsStartY = 0;

interface StageData {
  key: SchoolStage;
  name: string;
  passed: number;
  total: number;
  collected: number;
  totalIdioms: number;
}

let stageData: StageData[] = [];

export function createStageSelectScene(): Scene {
  return {
    onEnter() {
      const progress = loadLevelModeProgress();
      const collection = loadCollection();

      stageData = STAGES.map(s => {
        const sp = progress.stageProgress[s.key];
        const templates = getStageTemplates(s.key);
        let collected = 0;
        for (const k in collection.idioms) {
          if (collection.idioms[k].stage === s.key) collected++;
        }
        return {
          key: s.key, name: s.name,
          passed: sp.passedLevels.length,
          total: templates.templates.length,
          collected, totalIdioms: s.totalIdioms,
        };
      });
    },

    render() {
      gradientBg(C.bgLight, '#ede0c8');

      // Back button
      text('← 返回', 16, 50, { size: 15, color: C.inkMuted });

      // Title
      text('选择学段', W / 2, 48, { size: 20, bold: true, color: C.ink, align: 'center' });

      cardsStartY = 100;

      for (let i = 0; i < stageData.length; i++) {
        const s = stageData[i];
        const y = cardsStartY + i * (CARD_H + CARD_GAP);

        roundRect(CARD_X, y, CARD_W, CARD_H, CARD_R, C.paper);
        strokeRoundRect(CARD_X, y, CARD_W, CARD_H, CARD_R, 'rgba(196,148,61,0.2)', 1);

        text(s.name, CARD_X + 16, y + 16, { size: 18, bold: true, color: C.ink });
        text(`关卡 ${s.passed}/${s.total}`, CARD_X + 16, y + 46, { size: 13, color: C.inkMuted });
        text(`已收集 ${s.collected}/${s.totalIdioms}`, CARD_X + CARD_W - 16, y + 46, { size: 13, color: C.inkMuted, align: 'right' });
      }
    },

    onTouchEnd(e) {
      // Back button
      if (hitTest(e.x, e.y, 0, 30, 100, 40)) {
        navigateBack();
        return;
      }

      for (let i = 0; i < stageData.length; i++) {
        const y = cardsStartY + i * (CARD_H + CARD_GAP);
        if (hitTest(e.x, e.y, CARD_X, y, CARD_W, CARD_H)) {
          navigateTo('levelSelect', { stage: stageData[i].key });
          return;
        }
      }
    },
  };
}
