/**
 * 场景管理器 — 替代小程序的页面路由
 */

export interface Scene {
  /** 进入场景时调用，传入参数 */
  onEnter(params?: any): void;
  /** 渲染当前帧 */
  render(): void;
  /** 触摸开始 */
  onTouchStart?(e: { x: number; y: number }): void;
  /** 触摸结束 */
  onTouchEnd?(e: { x: number; y: number }): void;
  /** 离开场景时调用 */
  onLeave?(): void;
}

const sceneStack: Array<{ scene: Scene; params?: any }> = [];
let currentScene: Scene | null = null;

/** 注册的场景工厂 */
const sceneFactories: Record<string, () => Scene> = {};

export function registerScene(name: string, factory: () => Scene) {
  sceneFactories[name] = factory;
}

/** 导航到新场景（压栈） */
export function navigateTo(name: string, params?: any) {
  if (currentScene?.onLeave) currentScene.onLeave();
  const factory = sceneFactories[name];
  if (!factory) { console.error('Scene not found:', name); return; }
  const scene = factory();
  sceneStack.push({ scene, params });
  currentScene = scene;
  scene.onEnter(params);
  scene.render();
}

/** 返回上一个场景 */
export function navigateBack() {
  if (sceneStack.length <= 1) return;
  if (currentScene?.onLeave) currentScene.onLeave();
  sceneStack.pop();
  const prev = sceneStack[sceneStack.length - 1];
  currentScene = prev.scene;
  prev.scene.onEnter(prev.params);
  prev.scene.render();
}

/** 替换当前场景（不压栈） */
export function replaceTo(name: string, params?: any) {
  if (currentScene?.onLeave) currentScene.onLeave();
  sceneStack.pop();
  const factory = sceneFactories[name];
  if (!factory) { console.error('Scene not found:', name); return; }
  const scene = factory();
  sceneStack.push({ scene, params });
  currentScene = scene;
  scene.onEnter(params);
  scene.render();
}

/** 获取当前场景 */
export function getCurrentScene(): Scene | null {
  return currentScene;
}
