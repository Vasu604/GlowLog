import { Schema, model, type Types } from 'mongoose';

export interface PushTokenDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  token: string;
  platform: 'ios' | 'android' | 'web';
  createdAt: Date;
  updatedAt: Date;
}

const pushTokenSchema = new Schema<PushTokenDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    token: { type: String, required: true, unique: true },
    platform: { type: String, enum: ['ios', 'android', 'web'], required: true },
  },
  { timestamps: true },
);

export const PushToken = model<PushTokenDocument>('PushToken', pushTokenSchema);
