import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { connectDatabase, disconnectDatabase } from './db/connect';
import { ColorMatrixEntry } from './models/ColorMatrixEntry';
import { Ingredient } from './models/Ingredient';
import { Product } from './models/Product';
import { Remedy } from './models/Remedy';
import { logger } from './config/logger';

interface RemedySeed {
  slug: string;
  name: string;
  ingredients: string[];
  steps: string[];
  warnings: string[];
  concerns: Array<'acne' | 'dark-spots' | 'dullness' | 'fine-lines' | 'dehydration'>;
  skinTypes: Array<'oily' | 'dry' | 'combination' | 'normal' | 'sensitive'>;
  sampleData: boolean;
}

interface ProductSeed {
  slug: string;
  name: string;
  brand: string;
  tier: 'budget' | 'luxury';
  category: 'cleanser' | 'serum' | 'moisturizer' | 'sunscreen';
  priceINR: number;
  ingredients: string[];
  skinTypes: Array<'oily' | 'dry' | 'combination' | 'normal' | 'sensitive'>;
  concerns: Array<'acne' | 'dark-spots' | 'dullness' | 'fine-lines' | 'dehydration'>;
  finish: string;
  licenseSource: string;
  sampleData: boolean;
}

interface IngredientSeed {
  inci: string;
  aliases: string[];
  function: string;
  irritancy: 'low' | 'moderate' | 'high';
  conflictsWith: string[];
  note: string;
  sampleData: boolean;
}

interface ColorSeed {
  depth: 'fair' | 'light' | 'medium' | 'wheatish' | 'deep' | 'rich';
  undertone: 'warm' | 'cool' | 'neutral';
  skinType: 'oily' | 'dry' | 'combination' | 'normal' | 'sensitive';
  lip: string[];
  blush: string[];
  foundationFinish: string;
  outfit: string[];
  sampleData: boolean;
}

async function loadJson<T>(fileName: string): Promise<T> {
  const filePath = path.join(__dirname, '..', 'seed', fileName);
  const raw = await readFile(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

async function seed(): Promise<void> {
  await connectDatabase();
  await Remedy.syncIndexes();
  await Product.syncIndexes();
  await ColorMatrixEntry.syncIndexes();
  await Ingredient.syncIndexes();
  const remedies = await loadJson<RemedySeed[]>('remedies.json');
  const products = await loadJson<ProductSeed[]>('products.json');
  const colors = await loadJson<ColorSeed[]>('color-matrix.json');
  const ingredients = await loadJson<IngredientSeed[]>('ingredients.json');

  for (const remedy of remedies) {
    await Remedy.updateOne({ slug: remedy.slug }, { $set: remedy }, { upsert: true });
  }
  for (const product of products) {
    await Product.updateOne({ slug: product.slug }, { $set: product }, { upsert: true });
  }
  for (const entry of colors) {
    await ColorMatrixEntry.updateOne(
      { depth: entry.depth, undertone: entry.undertone, skinType: entry.skinType },
      { $set: entry },
      { upsert: true },
    );
  }

  for (const ingredient of ingredients) {
    await Ingredient.updateOne({ inci: ingredient.inci }, { $set: ingredient }, { upsert: true });
  }

  logger.info(
    {
      remedies: remedies.length,
      products: products.length,
      colors: colors.length,
      ingredients: ingredients.length,
    },
    'Seed complete (sample data)',
  );
  await disconnectDatabase();
}

seed().catch((error: unknown) => {
  logger.error({ err: error }, 'Seed failed');
  process.exit(1);
});
