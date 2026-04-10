import { getTemplate, getStageTemplates, LevelTemplate, StageTemplates } from '@/utils/level-templates';
import { SchoolStage } from '@/utils/types';

const ALL_STAGES: SchoolStage[] = ['primary', 'middle', 'high'];

describe('level-templates', () => {
  describe('getStageTemplates', () => {
    it.each(ALL_STAGES)('returns StageTemplates for stage "%s"', (stage) => {
      const st = getStageTemplates(stage);
      expect(st.stage).toBe(stage);
      expect(st.templates.length).toBe(8);
    });

    it('primary clueType is definition', () => {
      expect(getStageTemplates('primary').clueType).toBe('definition');
    });

    it('middle clueType is definition', () => {
      expect(getStageTemplates('middle').clueType).toBe('definition');
    });

    it('high clueType is origin', () => {
      expect(getStageTemplates('high').clueType).toBe('origin');
    });
  });

  describe('getTemplate', () => {
    it('returns correct template by stage and levelId', () => {
      const t = getTemplate('primary', 1);
      expect(t).toBeDefined();
      expect(t!.levelId).toBe(1);
      expect(t!.gridSize).toBe(4);
    });

    it('returns undefined for non-existent levelId', () => {
      expect(getTemplate('primary', 99)).toBeUndefined();
    });
  });

  describe('primary templates (gridSize 4→6, idiomCount 1→3, inkCoverage 0.30→0.50)', () => {
    const templates = getStageTemplates('primary').templates;

    it('levelIds are 1 through 8', () => {
      expect(templates.map(t => t.levelId)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    it('gridSize ranges from 4 to 6', () => {
      for (const t of templates) {
        expect(t.gridSize).toBeGreaterThanOrEqual(4);
        expect(t.gridSize).toBeLessThanOrEqual(6);
      }
    });

    it('idiomCount ranges from 1 to 3', () => {
      for (const t of templates) {
        expect(t.idiomCount).toBeGreaterThanOrEqual(1);
        expect(t.idiomCount).toBeLessThanOrEqual(3);
      }
    });

    it('inkCoverage is within [0.30, 0.50]', () => {
      for (const t of templates) {
        expect(t.inkCoverage).toBeGreaterThanOrEqual(0.30);
        expect(t.inkCoverage).toBeLessThanOrEqual(0.50);
      }
    });

    it('last level is a milestone', () => {
      expect(templates[7].isMilestone).toBe(true);
    });
  });

  describe('middle templates (gridSize 5→7, idiomCount 2→4, inkCoverage 0.60→0.80)', () => {
    const templates = getStageTemplates('middle').templates;

    it('levelIds are 1 through 8', () => {
      expect(templates.map(t => t.levelId)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    it('gridSize ranges from 5 to 7', () => {
      for (const t of templates) {
        expect(t.gridSize).toBeGreaterThanOrEqual(5);
        expect(t.gridSize).toBeLessThanOrEqual(7);
      }
    });

    it('idiomCount ranges from 2 to 4', () => {
      for (const t of templates) {
        expect(t.idiomCount).toBeGreaterThanOrEqual(2);
        expect(t.idiomCount).toBeLessThanOrEqual(4);
      }
    });

    it('inkCoverage is within [0.60, 0.80]', () => {
      for (const t of templates) {
        expect(t.inkCoverage).toBeGreaterThanOrEqual(0.60);
        expect(t.inkCoverage).toBeLessThanOrEqual(0.80);
      }
    });

    it('last level is a milestone', () => {
      expect(templates[7].isMilestone).toBe(true);
    });
  });

  describe('high templates (gridSize 6→8, idiomCount 2→5, inkCoverage 0.80→0.95)', () => {
    const templates = getStageTemplates('high').templates;

    it('levelIds are 1 through 8', () => {
      expect(templates.map(t => t.levelId)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    });

    it('gridSize ranges from 6 to 8', () => {
      for (const t of templates) {
        expect(t.gridSize).toBeGreaterThanOrEqual(6);
        expect(t.gridSize).toBeLessThanOrEqual(8);
      }
    });

    it('idiomCount ranges from 2 to 5', () => {
      for (const t of templates) {
        expect(t.idiomCount).toBeGreaterThanOrEqual(2);
        expect(t.idiomCount).toBeLessThanOrEqual(5);
      }
    });

    it('inkCoverage is within [0.80, 0.95]', () => {
      for (const t of templates) {
        expect(t.inkCoverage).toBeGreaterThanOrEqual(0.80);
        expect(t.inkCoverage).toBeLessThanOrEqual(0.95);
      }
    });

    it('last level is a milestone', () => {
      expect(templates[7].isMilestone).toBe(true);
    });
  });

  describe('all templates have valid fields', () => {
    for (const stage of ALL_STAGES) {
      const templates = getStageTemplates(stage).templates;
      for (const t of templates) {
        it(`${stage} level ${t.levelId}: gridSize in [4,8]`, () => {
          expect(t.gridSize).toBeGreaterThanOrEqual(4);
          expect(t.gridSize).toBeLessThanOrEqual(8);
        });

        it(`${stage} level ${t.levelId}: idiomCount >= 1`, () => {
          expect(t.idiomCount).toBeGreaterThanOrEqual(1);
        });

        it(`${stage} level ${t.levelId}: timeLimit >= 0`, () => {
          expect(t.timeLimit).toBeGreaterThanOrEqual(0);
        });

        it(`${stage} level ${t.levelId}: maxWrongAttempts >= 1`, () => {
          expect(t.maxWrongAttempts).toBeGreaterThanOrEqual(1);
        });

        it(`${stage} level ${t.levelId}: hintCount >= 0`, () => {
          expect(t.hintCount).toBeGreaterThanOrEqual(0);
        });

        it(`${stage} level ${t.levelId}: inkCoverage in [0.0, 1.0]`, () => {
          expect(t.inkCoverage).toBeGreaterThanOrEqual(0.0);
          expect(t.inkCoverage).toBeLessThanOrEqual(1.0);
        });

        it(`${stage} level ${t.levelId}: idiomCount*4 fits in gridSize^2`, () => {
          expect(t.idiomCount * 4).toBeLessThanOrEqual(t.gridSize * t.gridSize);
        });
      }
    }
  });
});
