import mongoose, { Schema, Document } from 'mongoose';

export interface IResponse extends Document {
  formId: mongoose.Types.ObjectId;
  answers: Record<string, string | string[] | number>; // maps fieldId to answer value
  submittedBy?: mongoose.Types.ObjectId;
  sentiment?: {
    score: number; // overall score (e.g. -5 to 5 or -1 to 1)
    label: 'positive' | 'negative' | 'neutral';
  };
  createdAt: Date;
}

const ResponseSchema = new Schema<IResponse>(
  {
    formId: { type: Schema.Types.ObjectId, ref: 'Form', required: true, index: true },
    answers: { type: Schema.Types.Mixed, required: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: false, index: true },
    sentiment: {
      score: { type: Number, default: 0 },
      label: { type: String, enum: ['positive', 'negative', 'neutral'], default: 'neutral' },
    },
    createdAt: { type: Date, default: Date.now, index: true },
  }
);

export const Response = mongoose.models.Response || mongoose.model<IResponse>('Response', ResponseSchema);
