import { Schema, model, type Types } from 'mongoose';
import type { Depth, Undertone } from '../shared/types';

export interface ToneProfileDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  sampledHex: string;
  depth: Depth;
  visualUndertone: Undertone;
  quizUndertone: Undertone;
  undertone: Undertone;
  manualOverride: boolean;
  vein: string;
  jewelry: string;
  sun: string;
  createdAt: Date;
  updatedAt: Date;
}

const toneProfileSchema = new Schema<ToneProfileDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    sampledHex: { type: String, required: true },
    depth: {
      type: String,
      enum: ['fair', 'light', 'medium', 'wheatish', 'deep', 'rich'],
      required: true,
    },
    visualUndertone: { type: String, enum: ['warm', 'cool', 'neutral'], required: true },
    quizUndertone: { type: String, enum: ['warm', 'cool', 'neutral'], required: true },
    undertone: { type: String, enum: ['warm', 'cool', 'neutral'], required: true },
    manualOverride: { type: Boolean, default: false },
    vein: { type: String, required: true },
    jewelry: { type: String, required: true },
    sun: { type: String, required: true },
  },
  { timestamps: true },
);

export const ToneProfile = model<ToneProfileDocument>('ToneProfile', toneProfileSchema);
