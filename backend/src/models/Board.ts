import mongoose, { Schema, model, Types } from 'mongoose';

export interface IBoard {
  title: string;
  userId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const BoardSchema = new Schema<IBoard>(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  },
  { timestamps: true }
);

export const Board = model<IBoard>('Board', BoardSchema);