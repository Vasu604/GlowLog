import { findIngredientConflicts } from '../src/shared/conflicts';
import { analyzeIngredientList } from '../src/shared/ingredients';
import { finishRulesFor } from '../src/shared/finish';
import { scoreQuiz } from '../src/shared/quiz';
import { combineUndertone, depthFromRgb, visualUndertoneFromRgb } from '../src/shared/tone';

describe('quiz scoring', () => {
  it('classifies dry skin from dry answers', () => {
    const result = scoreQuiz(['flaky', 'tight-dry', 'rarely', 'mild', 'small-tzone']);
    expect(result.skinType).toBe('dry');
  });

  it('classifies oily skin from oily answers', () => {
    const result = scoreQuiz(['very-oily', 'oily-all', 'always', 'never-reacts', 'visible-all']);
    expect(result.skinType).toBe('oily');
  });

  it('classifies combination from T-zone answers', () => {
    const result = scoreQuiz(['combination-cheeks', 'shiny-tzone', 'often-tzone', 'mild', 'large-tzone']);
    expect(result.skinType).toBe('combination');
  });
});

describe('undertone logic', () => {
  it('maps medium luminance to medium depth', () => {
    expect(depthFromRgb({ r: 180, g: 140, b: 110 })).toBe('medium');
  });

  it('detects warm visual undertone', () => {
    expect(visualUndertoneFromRgb({ r: 190, g: 140, b: 110 })).toBe('warm');
  });

  it('combines visual and quiz undertone', () => {
    expect(
      combineUndertone('warm', { vein: 'green', jewelry: 'gold', sun: 'tans' }),
    ).toBe('warm');
  });
});

describe('finish rules', () => {
  it('uses satin and powder notes for combination skin', () => {
    expect(finishRulesFor('combination').notes).toContain('Satin');
  });

  it('uses mineral finish for sensitive skin', () => {
    expect(finishRulesFor('sensitive').foundation).toBe('mineral');
  });
});

describe('ingredient conflicts', () => {
  it('flags retinol and AHA together', () => {
    const conflicts = findIngredientConflicts(['retinol', 'aha', 'glycerin']);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]?.message).toMatch(/Retinol and AHA/);
  });
});

describe('ingredient analyzer', () => {
  it('marks fragrance lists as caution', () => {
    const result = analyzeIngredientList('Aqua, Glycerin, Parfum, Retinol', ['retinol']);
    expect(result.fit).toBe('Caution');
    expect(result.flags.some((flag) => flag.toLowerCase().includes('fragrance'))).toBe(true);
  });
});
