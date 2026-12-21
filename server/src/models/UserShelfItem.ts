import { Schema, model, type Types } from 'mongoose';

export interface UserShelfItemDocument {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  productId: Types.ObjectId | null;
  name: string;
  ingredients: string[];
  openedAt: Date | null;
  paoMonths: number;
  createdAt: Date;
  updatedAt: Date;
}

const userShelfItemSchema = new Schema<UserShelfItemDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
    name: { type: String, required: true },
    ingredients: { type: [String], default: [] },
    openedAt: { type: Date, default: null },
    paoMonths: { type: Number, default: 6 },
  },
  { timestamps: true },
);

export const UserShelfItem = model<UserShelfItemDocument>('UserShelfItem', userShelfItemSchema);
