import { Schema, model, type Types } from 'mongoose';
import type { Period } from '../shared/types';

export interface RoutineLogDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  period: Period;
  completedOrders: number[];
  createdAt: Date;
  updatedAt: Date;
}

const routineLogSchema = new Schema<RoutineLogDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    period: { type: String, enum: ['AM', 'PM'], required: true },
    completedOrders: { type: [Number], default: [] },
  },
  { timestamps: true },
);

routineLogSchema.index({ userId: 1, date: 1, period: 1 }, { unique: true });

export const RoutineLog = model<RoutineLogDocument>('RoutineLog', routineLogSchema);
