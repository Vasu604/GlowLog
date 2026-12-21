import { Schema, model, type Types } from 'mongoose';

export const BREAKOUT_AREAS = ['forehead', 'nose', 'cheek', 'chin', 'jaw'] as const;
export type BreakoutArea = (typeof BREAKOUT_AREAS)[number];

export const BREAKOUT_TRIGGERS = [
  'new-product',
  'dairy',
  'period',
  'stress',
  'poor-sleep',
  'sun',
] as const;
export type BreakoutTrigger = (typeof BREAKOUT_TRIGGERS)[number];

export const RED_FLAGS = ['pain', 'bleeding', 'changing-mole', 'spreading-rash'] as const;
export type RedFlag = (typeof RED_FLAGS)[number];

export interface BreakoutLogDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  date: string;
  area: BreakoutArea;
  severity: number;
  triggers: BreakoutTrigger[];
  redFlags: RedFlag[];
  createdAt: Date;
  updatedAt: Date;
}

const breakoutLogSchema = new Schema<BreakoutLogDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true },
    area: { type: String, enum: BREAKOUT_AREAS, required: true },
    severity: { type: Number, required: true, min: 1, max: 5 },
    triggers: { type: [String], enum: BREAKOUT_TRIGGERS, default: [] },
    redFlags: { type: [String], enum: RED_FLAGS, default: [] },
  },
  { timestamps: true },
);

breakoutLogSchema.index({ userId: 1, date: -1 });

export const BreakoutLog = model<BreakoutLogDocument>('BreakoutLog', breakoutLogSchema);
