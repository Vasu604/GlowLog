import { Schema, model, type Types } from 'mongoose';
import type { Period } from '../shared/types';

export interface RoutineStep {
  order: number;
  category: 'cleanser' | 'serum' | 'moisturizer' | 'sunscreen';
  productRef: Types.ObjectId | null;
  label: string;
  reminderTime: string | null;
}

export interface RoutineDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  period: Period;
  tier: 'budget' | 'luxury';
  steps: RoutineStep[];
  createdAt: Date;
  updatedAt: Date;
}

const routineSchema = new Schema<RoutineDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    period: { type: String, enum: ['AM', 'PM'], required: true },
    tier: { type: String, enum: ['budget', 'luxury'], default: 'budget' },
    steps: [
      {
        order: { type: Number, required: true },
        category: { type: String, required: true },
        productRef: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
        label: { type: String, required: true },
        reminderTime: { type: String, default: null },
      },
    ],
  },
  { timestamps: true },
);

routineSchema.index({ userId: 1, period: 1 }, { unique: true });

export const Routine = model<RoutineDocument>('Routine', routineSchema);
