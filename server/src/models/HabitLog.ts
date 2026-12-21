import { Schema, model, type Types } from 'mongoose';

export interface HabitLogDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  sleepHours: number;
  waterGlasses: number;
  stress: number;
  sunMinutes: number;
  spfUsed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const habitLogSchema = new Schema<HabitLogDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    sleepHours: { type: Number, required: true, min: 0, max: 24 },
    waterGlasses: { type: Number, required: true, min: 0, max: 30 },
    stress: { type: Number, required: true, min: 1, max: 5 },
    sunMinutes: { type: Number, required: true, min: 0, max: 600 },
    spfUsed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

habitLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export const HabitLog = model<HabitLogDocument>('HabitLog', habitLogSchema);
