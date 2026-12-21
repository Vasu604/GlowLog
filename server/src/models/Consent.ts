import { Schema, model, type Types } from 'mongoose';

export interface ConsentDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  photoStorage: boolean;
  cloudAnalysis: boolean;
  deleteMyDataAcknowledged: boolean;
  disclaimerAccepted: boolean;
  disclaimerVersion: string;
  acceptedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const consentSchema = new Schema<ConsentDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    photoStorage: { type: Boolean, required: true },
    cloudAnalysis: { type: Boolean, required: true },
    deleteMyDataAcknowledged: { type: Boolean, required: true },
    disclaimerAccepted: { type: Boolean, required: true },
    disclaimerVersion: { type: String, required: true },
    acceptedAt: { type: Date, required: true },
  },
  { timestamps: true },
);

consentSchema.index({ userId: 1, acceptedAt: -1 });

export const Consent = model<ConsentDocument>('Consent', consentSchema);
