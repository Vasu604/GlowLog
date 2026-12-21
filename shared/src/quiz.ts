import type { SkinType } from './types';

export type QuizAnswerId =
  | 'tight-dry'
  | 'comfortable'
  | 'shiny-tzone'
  | 'oily-all'
  | 'flaky'
  | 'balanced'
  | 'combination-cheeks'
  | 'very-oily'
  | 'rarely'
  | 'sometimes'
  | 'often-tzone'
  | 'always'
  | 'never-reacts'
  | 'mild'
  | 'frequent'
  | 'stings'
  | 'small-tzone'
  | 'medium-pores'
  | 'large-tzone'
  | 'visible-all';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: Array<{ id: QuizAnswerId; label: string }>;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt: 'By midday, where do you notice shine?',
    options: [
      { id: 'flaky', label: 'Nowhere — it feels dry or flaky' },
      { id: 'balanced', label: 'A little, evenly' },
      { id: 'combination-cheeks', label: 'Forehead and nose only' },
      { id: 'very-oily', label: 'Most of the face' },
    ],
  },
  {
    id: 'q2',
    prompt: 'How does your skin feel 1 hour after washing?',
    options: [
      { id: 'tight-dry', label: 'Tight and dry' },
      { id: 'comfortable', label: 'Comfortable' },
      { id: 'shiny-tzone', label: 'Slightly shiny in T-zone' },
      { id: 'oily-all', label: 'Oily all over' },
    ],
  },
  {
    id: 'q3',
    prompt: 'How often do you see clogged pores or blackheads?',
    options: [
      { id: 'rarely', label: 'Rarely' },
      { id: 'sometimes', label: 'Sometimes' },
      { id: 'often-tzone', label: 'Often in the T-zone' },
      { id: 'always', label: 'Often all over' },
    ],
  },
  {
    id: 'q4',
    prompt: 'How does your skin react to new products?',
    options: [
      { id: 'never-reacts', label: 'Almost never reacts' },
      { id: 'mild', label: 'Mild, occasional tightness' },
      { id: 'frequent', label: 'Often red or itchy' },
      { id: 'stings', label: 'Stings or burns easily' },
    ],
  },
  {
    id: 'q5',
    prompt: 'How visible are your pores?',
    options: [
      { id: 'small-tzone', label: 'Barely visible' },
      { id: 'medium-pores', label: 'Visible on the nose' },
      { id: 'large-tzone', label: 'Visible on the T-zone' },
      { id: 'visible-all', label: 'Visible across the face' },
    ],
  },
];

type WeightMap = Record<SkinType, number>;

const WEIGHTS: Record<QuizAnswerId, WeightMap> = {
  'tight-dry': { oily: 0, dry: 3, combination: 0, normal: 0, sensitive: 1 },
  comfortable: { oily: 0, dry: 0, combination: 0, normal: 3, sensitive: 0 },
  'shiny-tzone': { oily: 1, dry: 0, combination: 3, normal: 0, sensitive: 0 },
  'oily-all': { oily: 3, dry: 0, combination: 1, normal: 0, sensitive: 0 },
  flaky: { oily: 0, dry: 3, combination: 0, normal: 0, sensitive: 1 },
  balanced: { oily: 0, dry: 0, combination: 0, normal: 3, sensitive: 0 },
  'combination-cheeks': { oily: 1, dry: 0, combination: 3, normal: 0, sensitive: 0 },
  'very-oily': { oily: 3, dry: 0, combination: 1, normal: 0, sensitive: 0 },
  rarely: { oily: 0, dry: 1, combination: 0, normal: 2, sensitive: 0 },
  sometimes: { oily: 1, dry: 0, combination: 1, normal: 1, sensitive: 0 },
  'often-tzone': { oily: 1, dry: 0, combination: 3, normal: 0, sensitive: 0 },
  always: { oily: 3, dry: 0, combination: 1, normal: 0, sensitive: 0 },
  'never-reacts': { oily: 1, dry: 0, combination: 0, normal: 2, sensitive: 0 },
  mild: { oily: 0, dry: 1, combination: 1, normal: 1, sensitive: 1 },
  frequent: { oily: 0, dry: 1, combination: 0, normal: 0, sensitive: 3 },
  stings: { oily: 0, dry: 1, combination: 0, normal: 0, sensitive: 4 },
  'small-tzone': { oily: 0, dry: 2, combination: 0, normal: 2, sensitive: 0 },
  'medium-pores': { oily: 1, dry: 0, combination: 1, normal: 1, sensitive: 0 },
  'large-tzone': { oily: 1, dry: 0, combination: 3, normal: 0, sensitive: 0 },
  'visible-all': { oily: 3, dry: 0, combination: 1, normal: 0, sensitive: 0 },
};

export interface QuizScoreResult {
  skinType: SkinType;
  scores: Record<SkinType, number>;
}

export function scoreQuiz(answers: QuizAnswerId[]): QuizScoreResult {
  if (answers.length !== QUIZ_QUESTIONS.length) {
    throw new Error('Quiz requires exactly 5 answers');
  }

  const scores: Record<SkinType, number> = {
    oily: 0,
    dry: 0,
    combination: 0,
    normal: 0,
    sensitive: 0,
  };

  for (const answer of answers) {
    const weights = WEIGHTS[answer];
    if (!weights) {
      throw new Error(`Unknown quiz answer: ${answer}`);
    }
    (Object.keys(scores) as SkinType[]).forEach((type) => {
      scores[type] += weights[type];
    });
  }

  const ranked = (Object.entries(scores) as Array<[SkinType, number]>).sort((a, b) => {
    if (b[1] !== a[1]) {
      return b[1] - a[1];
    }
    if (a[0] === 'sensitive') return -1;
    if (b[0] === 'sensitive') return 1;
    return a[0].localeCompare(b[0]);
  });

  const winner = ranked[0];
  if (!winner) {
    throw new Error('Unable to score quiz');
  }

  return { skinType: winner[0], scores };
}
