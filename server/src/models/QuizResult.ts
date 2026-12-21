import { Schema, model, type Types } from 'mongoose';
import type { SkinType } from '../shared/types';

export interface QuizResultDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  answers: string[];
  skinType: SkinType;
  scores: Record<SkinType, number>;
  createdAt: Date;
  updatedAt: Date;
}

const quizResultSchema = new Schema<QuizResultDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    answers: { type: [String], required: true },
    skinType: {
      type: String,
      enum: ['oily', 'dry', 'combination', 'normal', 'sensitive'],
      required: true,
    },
    scores: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

quizResultSchema.index({ userId: 1, createdAt: -1 });

export const QuizResult = model<QuizResultDocument>('QuizResult', quizResultSchema);
