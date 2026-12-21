import type { Finish, SkinType } from './types';

export interface FinishRules {
  foundation: Finish;
  blush: Finish;
  notes: string;
}

export function finishRulesFor(skinType: SkinType): FinishRules {
  if (skinType === 'oily') {
    return {
      foundation: 'satin',
      blush: 'matte',
      notes: 'Satin foundation, powder blush',
    };
  }
  if (skinType === 'dry') {
    return {
      foundation: 'dewy',
      blush: 'cream',
      notes: 'Dewy foundation, cream blush',
    };
  }
  if (skinType === 'sensitive') {
    return {
      foundation: 'mineral',
      blush: 'mineral',
      notes: 'Fragrance-free mineral finish',
    };
  }
  if (skinType === 'combination') {
    return {
      foundation: 'satin',
      blush: 'satin',
      notes: 'Satin foundation, powder blush',
    };
  }
  return {
    foundation: 'satin',
    blush: 'cream',
    notes: 'Satin foundation, cream blush',
  };
}
