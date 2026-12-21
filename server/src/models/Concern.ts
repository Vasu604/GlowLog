import { Schema, model, type Types } from 'mongoose';
import type { ConcernId } from '../shared/types';

export interface ConcernDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  concerns: ConcernId[];
  createdAt: Date;
  updatedAt: Date;
}

const concernSchema = new Schema<ConcernDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    concerns: {
      type: [String],
      enum: ['acne', 'dark-spots', 'dullness', 'fine-lines', 'dehydration'],
      default: [],
    },
  },
  { timestamps: true },
);

export const Concern = model<ConcernDocument>('Concern', concernSchema);
