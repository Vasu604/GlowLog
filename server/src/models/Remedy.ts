import { Schema, model, type Types } from 'mongoose';
import type { ConcernId, SkinType } from '../shared/types';

export interface RemedyDocument {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  ingredients: string[];
  steps: string[];
  warnings: string[];
  concerns: ConcernId[];
  skinTypes: SkinType[];
  sampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const remedySchema = new Schema<RemedyDocument>(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    ingredients: { type: [String], default: [] },
    steps: { type: [String], default: [] },
    warnings: { type: [String], default: [] },
    concerns: { type: [String], default: [] },
    skinTypes: { type: [String], default: [] },
    sampleData: { type: Boolean, default: true },
  },
  { timestamps: true },
);

remedySchema.index({ concerns: 1 });
remedySchema.index({ skinTypes: 1 });

export const Remedy = model<RemedyDocument>('Remedy', remedySchema);
