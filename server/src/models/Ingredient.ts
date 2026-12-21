import { Schema, model, type Types } from 'mongoose';

export interface IngredientDocument {
  _id: Types.ObjectId;
  inci: string;
  aliases: string[];
  function: string;
  irritancy: 'low' | 'moderate' | 'high';
  conflictsWith: string[];
  note: string;
  sampleData: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ingredientSchema = new Schema<IngredientDocument>(
  {
    inci: { type: String, required: true, unique: true },
    aliases: { type: [String], default: [] },
    function: { type: String, required: true },
    irritancy: { type: String, enum: ['low', 'moderate', 'high'], required: true },
    conflictsWith: { type: [String], default: [] },
    note: { type: String, required: true },
    sampleData: { type: Boolean, default: true },
  },
  { timestamps: true },
);

ingredientSchema.index({ aliases: 1 });

export const Ingredient = model<IngredientDocument>('Ingredient', ingredientSchema);
