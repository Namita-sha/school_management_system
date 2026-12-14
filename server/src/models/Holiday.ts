import { Schema, model, Types } from 'mongoose';

export interface IHoliday {
  title: string;
  date: Date;
  description?: string;
  createdBy: Types.ObjectId;
}

const holidaySchema = new Schema<IHoliday>(
  {
    title: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    description: { type: String, trim: true, default: '' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

holidaySchema.index({ date: 1 });

export const Holiday = model<IHoliday>('Holiday', holidaySchema);