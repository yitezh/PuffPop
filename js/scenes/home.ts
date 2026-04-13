/**
 * 首页场景 — 游戏入口
 */
import { clear, text, roundRect, hitTest, W, H, C, gradientBg } from '../renderer';
import { navigateTo, Scene } from '../scene-manager';

const BTN_W = 220;
const BTN_H = 50;
const BTN_R = 25;
const BTN_GAP = 20;

let btnStartY = 0;
let btnCollectionY = 0;

export function createHomeScene(): Scene {
  return {
    onEnter() {},

    render() {
      gradientBg(C.bgLight, '#ede0c8');

      // Title
      text('📚 成语大侦探', W / 2, H * 0.25, { size: 32, bold: true, color: C.ink, align: 'center' });
      text('释义猜词，点选消除', W / 2, H * 0.25 + 48, { size: 14, color: C.inkHint, align: 'center' });

      // Start button
      const btnX = (W - BTN_W) / 2;
      btnStartY = H * 0.5;
      roundRect(btnX, btnStartY, BTN_W, BTN_H, BTN_R, C.cinnabar);
      text('开始闯关', W / 2, btnStartY + BTN_H / 2, { size: 17, bold: true, color: C.white, align: 'center', baseline: 'middle' });

      // Collection button
      btnCollectionY = btnStartY + BTN_H + BTN_GAP;
      roundRect(btnX, btnCollectionY, BTN_W, BTN_H, BTN_R, C.gold);
      text('📖 成语收集册', W / 2, btnCollectionY + BTN_H / 2, { size: 17, bold: true, color: C.white, align: 'center', baseline: 'middle' });
    },

    onTouchEnd(e) {
      const btnX = (W - BTN_W) / 2;
      if (hitTest(e.x, e.y, btnX, btnStartY, BTN_W, BTN_H)) {
        navigateTo('stageSelect');
      } else if (hitTest(e.x, e.y, btnX, btnCollectionY, BTN_W, BTN_H)) {
        navigateTo('collection');
      }
    },
  };
}
