import mongoose, { Schema, model, Types } from 'mongoose';

export interface IColumn {
  title: string;
  boardId: Types.ObjectId;
  order: number;
  createdAt: Date;
}

const ColumnSchema = new Schema<IColumn>(
  {
    title: { type: String, required: true, trim: true },
    boardId: { type: Schema.Types.ObjectId, ref: 'Board', required: true, index: true },
    order: { type: Number, required: true, min: 0 },
  },
  { timestamps: false } // createdAt added manually or via board sync if needed
);

// Compound index for fast column ordering per board
ColumnSchema.index({ boardId: 1, order: 1 });

export const Column = model<IColumn>('Column', ColumnSchema);