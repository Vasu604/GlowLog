import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export interface RefreshTokenAttrs {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: Types.ObjectId | null;
  userAgent: string | null;
}

export interface RefreshTokenDocument extends RefreshTokenAttrs {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const refreshTokenSchema = new Schema<RefreshTokenDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    replacedByTokenId: { type: Schema.Types.ObjectId, ref: 'RefreshToken', default: null },
    userAgent: { type: String, default: null },
  },
  { timestamps: true },
);

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
refreshTokenSchema.index({ userId: 1, revokedAt: 1 });

export type RefreshTokenHydrated = HydratedDocument<RefreshTokenDocument>;

export const RefreshToken = model<RefreshTokenDocument>('RefreshToken', refreshTokenSchema);
