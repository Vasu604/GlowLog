import { Schema, model, type Types } from 'mongoose';

export interface SkinScanDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  imageKey: string;
  thumbnailKey: string | null;
  lighting: {
    luminance: number;
    rbRatio: number;
    tooDark: boolean;
    tooYellow: boolean;
  };
  sampledHex: string;
  scores: {
    overall: number;
    hydration: number;
    evenness: number;
  };
  provider: string;
  providerRaw: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const skinScanSchema = new Schema<SkinScanDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    imageKey: { type: String, required: true },
    thumbnailKey: { type: String, default: null },
    lighting: {
      luminance: { type: Number, required: true },
      rbRatio: { type: Number, required: true },
      tooDark: { type: Boolean, required: true },
      tooYellow: { type: Boolean, required: true },
    },
    sampledHex: { type: String, required: true },
    scores: {
      overall: { type: Number, required: true },
      hydration: { type: Number, required: true },
      evenness: { type: Number, required: true },
    },
    provider: { type: String, required: true },
    providerRaw: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

skinScanSchema.index({ userId: 1, createdAt: -1 });

export const SkinScan = model<SkinScanDocument>('SkinScan', skinScanSchema);
