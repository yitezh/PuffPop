/**
 * 成语收集册场景
 */
import { clear, text, roundRect, hitTest, W, H, C, gradientBg } from '../renderer';
import { navigateBack, Scene } from '../scene-manager';
import { loadCollection } from '../../miniprogram/utils/storage';
import { CollectedIdiom } from '../../miniprogram/utils/types';

let idioms: CollectedIdiom[] = [];
let totalCount = 0;
let scrollY = 0;

export function createCollectionScene(): Scene {
  return {
    onEnter() {
      const collection = loadCollection();
      idioms = Object.values(collection.idioms).sort((a, b) => b.firstCollectedAt - a.firstCollectedAt);
      totalCount = collection.totalCount;
      scrollY = 0;
    },

    render() {
      gradientBg(C.bgLight, '#ede0c8');

      text('← 返回', 16, 50, { size: 15, color: C.inkMuted });
      text('成语收集册', W / 2, 48, { size: 20, bold: true, color: C.ink, align: 'center' });

      text(`📖 已收集 ${totalCount} 个成语`, W / 2, 90, { size: 16, bold: true, color: C.ink, align: 'center' });

      if (idioms.length === 0) {
        text('还没有收集到成语哦，快去闯关吧！', W / 2, H * 0.4, { size: 14, color: C.inkHint, align: 'center' });
        return;
      }

      const startY = 130;
      const cardH = 80;
      const cardGap = 12;
      const cardW = W - 32;
      const cardX = 16;

      for (let i = 0; i < idioms.length; i++) {
        const idiom = idioms[i];
        const y = startY + i * (cardH + cardGap) - scrollY;
        if (y + cardH < 0 || y > H) continue;

        roundRect(cardX, y, cardW, cardH, 12, C.paper);
        text(idiom.word, cardX + 14, y + 14, { size: 18, bold: true, color: C.ink });
        text(idiom.pinyin, cardX + 14 + 90, y + 18, { size: 12, color: C.inkHint });
        text(idiom.explanation, cardX + 14, y + 44, { size: 13, color: C.inkLight, maxWidth: cardW - 28 });
      }
    },

    onTouchEnd(e) {
      if (hitTest(e.x, e.y, 0, 30, 100, 40)) { navigateBack(); }
    },
  };
}
