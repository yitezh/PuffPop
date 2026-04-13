/**
 * 成语大侦探 — 微信小游戏入口
 */
import { canvas } from './js/renderer';
import { registerScene, navigateTo, getCurrentScene } from './js/scene-manager';
import { createHomeScene } from './js/scenes/home';
import { createStageSelectScene } from './js/scenes/stage-select';
import { createLevelSelectScene } from './js/scenes/level-select';
import { createGameScene } from './js/scenes/game';
import { createCollectionScene } from './js/scenes/collection';

// Register all scenes
registerScene('home', createHomeScene);
registerScene('stageSelect', createStageSelectScene);
registerScene('levelSelect', createLevelSelectScene);
registerScene('game', createGameScene);
registerScene('collection', createCollectionScene);

// Touch event handling
canvas.addEventListener('touchstart', (e: any) => {
  // Prevent default to avoid scrolling
});

canvas.addEventListener('touchend', (e: any) => {
  const touch = e.changedTouches[0];
  if (!touch) return;
  const scene = getCurrentScene();
  if (scene?.onTouchEnd) {
    scene.onTouchEnd({ x: touch.clientX, y: touch.clientY });
  }
});

// Start the app
navigateTo('home');
