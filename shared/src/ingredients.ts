import { findIngredientConflicts, type IngredientConflict } from './conflicts';

export type Irritancy = 'low' | 'moderate' | 'high';
export type FitLevel = 'Good' | 'Caution';

export interface IngredientRecord {
  inci: string;
  aliases: string[];
  function: string;
  irritancy: Irritancy;
  note: string;
}

export const INGREDIENT_TABLE: IngredientRecord[] = [
  {
    inci: 'fragrance',
    aliases: ['parfum', 'perfume', 'fragrance'],
    function: 'scent',
    irritancy: 'high',
    note: 'Contains fragrance, may irritate sensitive skin',
  },
  {
    inci: 'retinol',
    aliases: ['retinol', 'retinyl-palmitate', 'retinal'],
    function: 'retinoid',
    irritancy: 'moderate',
    note: 'Retinoid — keep to PM and patch test',
  },
  {
    inci: 'aha',
    aliases: ['glycolic-acid', 'lactic-acid', 'aha'],
    function: 'exfoliant',
    irritancy: 'moderate',
    note: 'AHA exfoliant — avoid stacking with retinoids the same night',
  },
  {
    inci: 'bha',
    aliases: ['salicylic-acid', 'bha'],
    function: 'exfoliant',
    irritancy: 'moderate',
    note: 'BHA can dry sensitive skin',
  },
  {
    inci: 'vitamin-c',
    aliases: ['ascorbic-acid', 'vitamin-c', 'ascorbyl'],
    function: 'antioxidant',
    irritancy: 'low',
    note: 'Vitamin C is usually AM-friendly',
  },
  {
    inci: 'niacinamide',
    aliases: ['niacinamide'],
    function: 'barrier',
    irritancy: 'low',
    note: 'Generally well tolerated',
  },
  {
    inci: 'alcohol-denat',
    aliases: ['alcohol-denat', 'denatured-alcohol'],
    function: 'solvent',
    irritancy: 'high',
    note: 'Drying alcohol may sting dehydrated skin',
  },
  {
    inci: 'essential-oil',
    aliases: ['linalool', 'limonene', 'essential-oil'],
    function: 'fragrance-component',
    irritancy: 'moderate',
    note: 'Fragrance components can bother reactive skin',
  },
  {
    inci: 'zinc-oxide',
    aliases: ['zinc-oxide'],
    function: 'uv-filter',
    irritancy: 'low',
    note: 'Mineral UV filter',
  },
  {
    inci: 'glycerin',
    aliases: ['glycerin', 'glycerol'],
    function: 'humectant',
    irritancy: 'low',
    note: 'Hydrating humectant',
  },
];

function normalizeToken(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function tokenizeIngredientList(text: string): string[] {
  return text
    .split(/[\n,;•]+/)
    .map((part) => normalizeToken(part))
    .filter((part) => part.length > 1);
}

export function matchIngredient(token: string): IngredientRecord | undefined {
  const normalized = normalizeToken(token);
  return INGREDIENT_TABLE.find(
    (row) => row.inci === normalized || row.aliases.some((alias) => normalized.includes(alias) || alias.includes(normalized)),
  );
}

export interface IngredientAnalysis {
  productName: string;
  tokens: string[];
  matched: IngredientRecord[];
  fit: FitLevel;
  flags: string[];
  conflicts: IngredientConflict[];
}

export function analyzeIngredientList(text: string, shelfIngredients: string[] = []): IngredientAnalysis {
  const tokens = tokenizeIngredientList(text);
  const matched = tokens
    .map((token) => matchIngredient(token))
    .filter((row): row is IngredientRecord => Boolean(row));
  const unique = [...new Map(matched.map((row) => [row.inci, row])).values()];
  const flags = unique.filter((row) => row.irritancy !== 'low').map((row) => row.note);
  const conflicts = findIngredientConflicts([...unique.map((row) => row.inci), ...shelfIngredients]);
  const caution = unique.some((row) => row.irritancy === 'high') || conflicts.length > 0;
  return {
    productName: 'Scanned product',
    tokens,
    matched: unique,
    fit: caution ? 'Caution' : 'Good',
    flags,
    conflicts,
  };
}
