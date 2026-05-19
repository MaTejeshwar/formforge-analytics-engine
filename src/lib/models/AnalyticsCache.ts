import mongoose, { Schema, Document } from 'mongoose';

export interface IDailyTrend {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface IAnalyticsCache extends Document {
  formId: mongoose.Types.ObjectId;
  responseCount: number;
  completionRate: number;
  averageRatings: Record<string, number>; // maps fieldId to average number
  sliderAverages: Record<string, number>; // maps fieldId to average number
  optionFrequencies: Record<string, Record<string, number>>; // maps fieldId to option -> frequency count
  sentimentSummary: {
    averageScore: number;
    positiveCount: number;
    negativeCount: number;
    neutralCount: number;
  };
  dailyResponseTrend: IDailyTrend[];
  updatedAt: Date;
}

const AnalyticsCacheSchema = new Schema<IAnalyticsCache>({
  formId: { type: Schema.Types.ObjectId, ref: 'Form', required: true, unique: true, index: true },
  responseCount: { type: Number, default: 0 },
  completionRate: { type: Number, default: 0 },
  averageRatings: { type: Schema.Types.Mixed, default: {} },
  sliderAverages: { type: Schema.Types.Mixed, default: {} },
  optionFrequencies: { type: Schema.Types.Mixed, default: {} },
  sentimentSummary: {
    averageScore: { type: Number, default: 0 },
    positiveCount: { type: Number, default: 0 },
    negativeCount: { type: Number, default: 0 },
    neutralCount: { type: Number, default: 0 },
  },
  dailyResponseTrend: [
    {
      date: { type: String, required: true },
      count: { type: Number, required: true },
    },
  ],
  updatedAt: { type: Date, default: Date.now },
});

export const AnalyticsCache = mongoose.models.AnalyticsCache || mongoose.model<IAnalyticsCache>('AnalyticsCache', AnalyticsCacheSchema);
