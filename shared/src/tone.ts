import type { Depth, Undertone } from './types';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export type VeinAnswer = 'blue-purple' | 'green' | 'mixed';
export type JewelryAnswer = 'silver' | 'gold' | 'both';
export type SunAnswer = 'burns' | 'tans' | 'both';

export interface UndertoneQuiz {
  vein: VeinAnswer;
  jewelry: JewelryAnswer;
  sun: SunAnswer;
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const to = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): Rgb {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    throw new Error('HEX must be 6 digits');
  }
  return {
    r: Number.parseInt(clean.slice(0, 2), 16),
    g: Number.parseInt(clean.slice(2, 4), 16),
    b: Number.parseInt(clean.slice(4, 6), 16),
  };
}

export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function depthFromRgb(rgb: Rgb): Depth {
  const luma = relativeLuminance(rgb);
  if (luma >= 200) return 'fair';
  if (luma >= 175) return 'light';
  if (luma >= 145) return 'medium';
  if (luma >= 115) return 'wheatish';
  if (luma >= 80) return 'deep';
  return 'rich';
}

export function visualUndertoneFromRgb(rgb: Rgb): Undertone {
  const warmth = rgb.r - rgb.b;
  const greenBias = rgb.g - (rgb.r + rgb.b) / 2;
  if (warmth >= 18 && greenBias < 12) return 'warm';
  if (warmth <= 6) return 'cool';
  return 'neutral';
}

function quizUndertone(quiz: UndertoneQuiz): Undertone {
  let warm = 0;
  let cool = 0;
  if (quiz.vein === 'green') warm += 2;
  if (quiz.vein === 'blue-purple') cool += 2;
  if (quiz.jewelry === 'gold') warm += 2;
  if (quiz.jewelry === 'silver') cool += 2;
  if (quiz.sun === 'tans') warm += 2;
  if (quiz.sun === 'burns') cool += 2;
  if (warm - cool >= 2) return 'warm';
  if (cool - warm >= 2) return 'cool';
  return 'neutral';
}

export function combineUndertone(visual: Undertone, quiz: UndertoneQuiz): Undertone {
  const fromQuiz = quizUndertone(quiz);
  if (visual === fromQuiz) return visual;
  if (visual === 'neutral') return fromQuiz;
  if (fromQuiz === 'neutral') return visual;
  return 'neutral';
}

export const DEPTH_LABELS: Record<Depth, string> = {
  fair: 'Fair',
  light: 'Light',
  medium: 'Medium',
  wheatish: 'Wheatish/Tan',
  deep: 'Deep',
  rich: 'Rich',
};
