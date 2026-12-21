export interface IngredientConflict {
  a: string;
  b: string;
  message: string;
}

const CONFLICTS: IngredientConflict[] = [
  {
    a: 'retinol',
    b: 'aha',
    message: 'Retinol and AHA can irritate if used on the same night. Alternate evenings.',
  },
  {
    a: 'retinol',
    b: 'bha',
    message: 'Retinol and BHA are a strong pair. Use on alternate nights unless a professional advised otherwise.',
  },
  {
    a: 'vitamin-c',
    b: 'aha',
    message: 'Vitamin C and AHA may sting together. Keep vitamin C in AM and acids in PM.',
  },
  {
    a: 'benzoyl-peroxide',
    b: 'retinol',
    message: 'Benzoyl peroxide can deactivate retinol. Separate AM and PM use.',
  },
];

function normalize(tag: string): string {
  return tag.trim().toLowerCase().replace(/\s+/g, '-');
}

export function findIngredientConflicts(ingredients: string[]): IngredientConflict[] {
  const set = new Set(ingredients.map(normalize));
  return CONFLICTS.filter((rule) => set.has(rule.a) && set.has(rule.b));
}
