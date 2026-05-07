/**
 * Canvas 2D 渲染工具
 * 封装常用绘制操作，适配微信小游戏 Canvas
 */

const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
const { windowWidth, windowHeight, pixelRatio } = wx.getSystemInfoSync();

// Set canvas to screen size
canvas.width = windowWidth * pixelRatio;
canvas.height = windowHeight * pixelRatio;
ctx.scale(pixelRatio, pixelRatio);

/** Screen dimensions in logical pixels */
export const W = windowWidth;
export const H = windowHeight;
export const DPR = pixelRatio;

/** Theme colors */
export const C = {
  bgLight: '#f5ead6',
  bgDark: '#2c1810',
  bgDarkGrad1: '#3b2a1a',
  bgDarkGrad2: '#1e120a',
  paper: '#fffdf5',
  paperDim: 'rgba(245,234,214,0.12)',
  ink: '#2c1810',
  inkLight: '#4a3728',
  inkMuted: '#6b5744',
  inkHint: '#9a8a74',
  cinnabar: '#8b2500',
  cinnabarLight: '#a63d20',
  gold: '#c4943d',
  goldLight: '#d4a853',
  white: '#ffffff',
  red: '#e85d3a',
  green: '#3a5a40',
};

export function clear(color = C.bgLight) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
}

export function fillRect(x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(x: number, y: number, w: number, h: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.fill();
}

export function strokeRoundRect(x: number, y: number, w: number, h: number, r: number, color: string, lineWidth = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.stroke();
}

export function text(str: string, x: number, y: number, opts: {
  size?: number; color?: string; align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline; bold?: boolean; maxWidth?: number;
} = {}) {
  const { size = 16, color = C.ink, align = 'left', baseline = 'top', bold = false, maxWidth } = opts;
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (maxWidth) {
    ctx.fillText(str, x, y, maxWidth);
  } else {
    ctx.fillText(str, x, y);
  }
}

/** Measure text width */
export function measureText(str: string, size = 16, bold = false): number {
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  return ctx.measureText(str).width;
}

/** Draw multi-line text with word wrap */
export function wrapText(str: string, x: number, y: number, maxWidth: number, opts: {
  size?: number; color?: string; bold?: boolean; lineHeight?: number;
} = {}): number {
  const { size = 16, color = C.ink, bold = false, lineHeight = 1.6 } = opts;
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  const lh = size * lineHeight;
  let curY = y;
  let line = '';

  for (const ch of str) {
    const testLine = line + ch;
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, curY);
      line = ch;
      curY += lh;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, curY);
  return curY + lh - y; // return total height used
}

/** Draw a gradient background (vertical) */
export function gradientBg(c1: string, c2: string, c3?: string) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, c1);
  if (c3) {
    grad.addColorStop(0.5, c2);
    grad.addColorStop(1, c3);
  } else {
    grad.addColorStop(1, c2);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

/** Check if point (px, py) is inside rect */
export function hitTest(px: number, py: number, x: number, y: number, w: number, h: number): boolean {
  return px >= x && px <= x + w && py >= y && py <= y + h;
}

export { canvas, ctx };
