export const SKIN_TYPES = ['oily', 'dry', 'combination', 'normal', 'sensitive'] as const;
export type SkinType = (typeof SKIN_TYPES)[number];

export const DEPTHS = ['fair', 'light', 'medium', 'wheatish', 'deep', 'rich'] as const;
export type Depth = (typeof DEPTHS)[number];

export const UNDERTONES = ['warm', 'cool', 'neutral'] as const;
export type Undertone = (typeof UNDERTONES)[number];

export const CONCERNS = [
  'acne',
  'dark-spots',
  'dullness',
  'fine-lines',
  'dehydration',
] as const;
export type ConcernId = (typeof CONCERNS)[number];

export const FINISHES = ['matte', 'satin', 'cream', 'dewy', 'mineral'] as const;
export type Finish = (typeof FINISHES)[number];

export const PERIODS = ['AM', 'PM'] as const;
export type Period = (typeof PERIODS)[number];

export const TIERS = ['budget', 'luxury'] as const;
export type Tier = (typeof TIERS)[number];

export const DISCLAIMER_VERSION = '2026-12-01';
export const WELLNESS_DISCLAIMER =
  'GlowLog is a wellness tool, not medical advice. It does not diagnose, treat, or cure any condition.';
