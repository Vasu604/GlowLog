import { Schema, model, type Types } from 'mongoose';
import type { Depth, SkinType, Undertone } from '../shared/types';

export interface ColorMatrixDocument {
  _id: Types.ObjectId;
  depth: Depth;
  undertone: Undertone;
  skinType: SkinType;
  lip: string[];
  blush: string[];
  foundationFinish: string;
  outfit: string[];
  sampleData: boolean;
}

const colorMatrixSchema = new Schema<ColorMatrixDocument>({
  depth: { type: String, required: true },
  undertone: { type: String, required: true },
  skinType: { type: String, required: true },
  lip: { type: [String], default: [] },
  blush: { type: [String], default: [] },
  foundationFinish: { type: String, required: true },
  outfit: { type: [String], default: [] },
  sampleData: { type: Boolean, default: true },
});

colorMatrixSchema.index({ depth: 1, undertone: 1, skinType: 1 }, { unique: true });

export const ColorMatrixEntry = model<ColorMatrixDocument>('ColorMatrixEntry', colorMatrixSchema);
