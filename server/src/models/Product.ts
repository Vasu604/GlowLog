import { Schema, model, type Types } from 'mongoose';
import type { ConcernId, Finish, SkinType, Tier } from '../shared/types';

export interface ProductDocument {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  brand: string;
  tier: Tier;
  category: 'cleanser' | 'serum' | 'moisturizer' | 'sunscreen';
  priceINR: number;
  ingredients: string[];
  skinTypes: SkinType[];
  concerns: ConcernId[];
  finish: Finish | 'n/a';
  licenseSource: string;
  sampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDocument>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    tier: { type: String, enum: ['budget', 'luxury'], required: true },
    category: {
      type: String,
      enum: ['cleanser', 'serum', 'moisturizer', 'sunscreen'],
      required: true,
    },
    priceINR: { type: Number, required: true },
    ingredients: { type: [String], default: [] },
    skinTypes: { type: [String], default: [] },
    concerns: { type: [String], default: [] },
    finish: { type: String, default: 'n/a' },
    licenseSource: { type: String, required: true },
    sampleData: { type: Boolean, default: true },
  },
  { timestamps: true },
);

productSchema.index({ tier: 1, category: 1 });
productSchema.index({ skinTypes: 1 });
productSchema.index({ concerns: 1 });

export const Product = model<ProductDocument>('Product', productSchema);
