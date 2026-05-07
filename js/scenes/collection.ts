/**
 * 成语收集册场景 — 支持学段分类筛选
 */
import { text, roundRect, hitTest, W, H, C, gradientBg } from '../renderer';
import { navigateBack, Scene } from '../scene-manager';
import { loadCollection } from '../../miniprogram/utils/storage';
import { CollectedIdiom, SchoolStage } from '../../miniprogram/utils/types';

const FILTERS: Array<{ key: 'all' | SchoolStage; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'primary', label: '小学' },
  { key: 'middle', label: '初中' },
  { key: 'high', label: '高中' },
];

const PAD = 16;
const TAB_H = 34;
const TAB_GAP = 10;
const CARD_H = 80;
const CARD_GAP = 10;

let allIdioms: CollectedIdiom[] = [];
let filtered: CollectedIdiom[] = [];
let totalCount = 0;
let activeFilter: 'all' | SchoolStage = 'all';
let stageCounts: Record<string, number> = {};
let tabY = 0;
let listStartY = 0;

function applyFilter() {
  if (activeFilter === 'all') {
    filtered = allIdioms;
  } else {
    filtered = allIdioms.filter(i => i.stage === activeFilter);
  }
}

export function createCollectionScene(): Scene {
  return {
    onEnter() {
      const collection = loadCollection();
      allIdioms = Object.values(collection.idioms).sort((a, b) => b.firstCollectedAt - a.firstCollectedAt);
      totalCount = collection.totalCount;
      activeFilter = 'all';

      stageCounts = { all: totalCount, primary: 0, middle: 0, high: 0 };
      for (const idiom of allIdioms) {
        if (stageCounts[idiom.stage] !== undefined) stageCounts[idiom.stage]++;
      }

      applyFilter();
    },

    render() {
      gradientBg(C.bgLight, '#ede0c8');

      // Back
      text('← 返回', PAD, 50, { size: 15, color: C.inkMuted });
      text('成语收集册', W / 2, 48, { size: 20, bold: true, color: C.ink, align: 'center' });

      // Summary
      text(`📖 已收集 ${totalCount} 个成语`, W / 2, 88, { size: 16, bold: true, color: C.ink, align: 'center' });

      // Filter tabs
      tabY = 118;
      const tabW = (W - PAD * 2 - TAB_GAP * (FILTERS.length - 1)) / FILTERS.length;

      for (let i = 0; i < FILTERS.length; i++) {
        const f = FILTERS[i];
        const tx = PAD + i * (tabW + TAB_GAP);
        const isActive = activeFilter === f.key;
        const count = stageCounts[f.key] || 0;

        if (isActive) {
          roundRect(tx, tabY, tabW, TAB_H, 8, C.cinnabar);
          text(`${f.label} ${count}`, tx + tabW / 2, tabY + TAB_H / 2, { size: 13, bold: true, color: C.white, align: 'center', baseline: 'middle' });
        } else {
          roundRect(tx, tabY, tabW, TAB_H, 8, C.paper);
          text(`${f.label} ${count}`, tx + tabW / 2, tabY + TAB_H / 2, { size: 13, color: C.inkMuted, align: 'center', baseline: 'middle' });
        }
      }

      // List
      listStartY = tabY + TAB_H + 16;
      const cardW = W - PAD * 2;

      if (filtered.length === 0) {
        text('还没有收集到成语哦，快去闯关吧！', W / 2, listStartY + 60, { size: 14, color: C.inkHint, align: 'center' });
        return;
      }

      for (let i = 0; i < filtered.length; i++) {
        const idiom = filtered[i];
        const y = listStartY + i * (CARD_H + CARD_GAP);
        if (y > H) break; // simple culling

        roundRect(PAD, y, cardW, CARD_H, 12, C.paper);
        text(idiom.word, PAD + 14, y + 14, { size: 18, bold: true, color: C.ink });
        text(idiom.pinyin, PAD + 100, y + 18, { size: 12, color: C.inkHint });

        // Stage badge
        const stageLabel = idiom.stage === 'primary' ? '小学' : idiom.stage === 'middle' ? '初中' : '高中';
        const badgeX = PAD + cardW - 60;
        roundRect(badgeX, y + 10, 46, 22, 6, 'rgba(196,148,61,0.15)');
        text(stageLabel, badgeX + 23, y + 21, { size: 11, color: C.gold, align: 'center', baseline: 'middle' });

        text(idiom.explanation, PAD + 14, y + 46, { size: 13, color: C.inkLight, maxWidth: cardW - 28 });
      }
    },

    onTouchEnd(e) {
      // Back
      if (hitTest(e.x, e.y, 0, 30, 100, 40)) { navigateBack(); return; }

      // Filter tabs
      const tabW = (W - PAD * 2 - TAB_GAP * (FILTERS.length - 1)) / FILTERS.length;
      for (let i = 0; i < FILTERS.length; i++) {
        const tx = PAD + i * (tabW + TAB_GAP);
        if (hitTest(e.x, e.y, tx, tabY, tabW, TAB_H)) {
          activeFilter = FILTERS[i].key;
          applyFilter();
          this.render();
          return;
        }
      }
    },
  };
}
