/**
 * 手势识别 - 单元测试
 * 覆盖: classifyGesture 方向分类
 * 需求: 2.1, 2.2, 2.3, 2.4
 */
import { classifyGesture } from '../miniprogram/utils/game-engine';

describe('classifyGesture', () => {
  it('should return "row" when horizontal displacement dominates by >= 10px', () => {
    expect(classifyGesture(50, 10)).toBe('row');
    expect(classifyGesture(-30, 5)).toBe('row');
    expect(classifyGesture(20, 10)).toBe('row');
  });

  it('should return "column" when vertical displacement dominates by >= 10px', () => {
    expect(classifyGesture(10, 50)).toBe('column');
    expect(classifyGesture(5, -30)).toBe('column');
    expect(classifyGesture(10, 20)).toBe('column');
  });

  it('should return "none" when difference < 10px', () => {
    expect(classifyGesture(5, 5)).toBe('none');
    expect(classifyGesture(15, 10)).toBe('none');
    expect(classifyGesture(10, 15)).toBe('none');
    expect(classifyGesture(0, 0)).toBe('none');
    expect(classifyGesture(0, 9)).toBe('none');
    expect(classifyGesture(9, 0)).toBe('none');
  });

  it('should return "row" at exactly 10px difference boundary (horizontal)', () => {
    // abs(20) - abs(10) = 10 → 'row'
    expect(classifyGesture(20, 10)).toBe('row');
    expect(classifyGesture(10, 0)).toBe('row');
  });

  it('should return "column" at exactly 10px difference boundary (vertical)', () => {
    // abs(20) - abs(10) = 10 → 'column'
    expect(classifyGesture(10, 20)).toBe('column');
    expect(classifyGesture(0, 10)).toBe('column');
  });

  it('should return "none" at 9px difference (just below threshold)', () => {
    // abs(19) - abs(10) = 9 → 'none'
    expect(classifyGesture(19, 10)).toBe('none');
    expect(classifyGesture(10, 19)).toBe('none');
  });

  it('should handle negative displacements correctly', () => {
    expect(classifyGesture(-50, -10)).toBe('row');
    expect(classifyGesture(-10, -50)).toBe('column');
    expect(classifyGesture(-5, -5)).toBe('none');
  });

  it('should handle mixed sign displacements', () => {
    expect(classifyGesture(50, -10)).toBe('row');
    expect(classifyGesture(-10, 50)).toBe('column');
  });
});
