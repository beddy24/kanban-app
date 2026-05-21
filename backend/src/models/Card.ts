import mongoose, { Schema, model, Types } from 'mongoose';

export interface ICard {
  title: string;
  description?: string;
  columnId: Types.ObjectId;
  order: number;
  labels?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CardSchema = new Schema<ICard>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, maxlength: 2000 },
    columnId: { type: Schema.Types.ObjectId, ref: 'Column', required: true, index: true },
    order: { type: Number, required: true, min: 0 },
    labels: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

// Compound index for fast card ordering per column
CardSchema.index({ columnId: 1, order: 1 });

export const Card = model<ICard>('Card', CardSchema);