import { Schema, model, type HydratedDocument, type Types } from 'mongoose';

export interface UserAttrs {
  name: string;
  email: string;
  passwordHash: string;
}

export interface UserDocument extends UserAttrs {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });

export type UserHydrated = HydratedDocument<UserDocument>;

export const User = model<UserDocument>('User', userSchema);
