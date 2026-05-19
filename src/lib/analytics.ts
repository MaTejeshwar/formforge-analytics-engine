import mongoose from 'mongoose';
import { Form, IFormField } from '@/lib/models/Form';
import { Response } from '@/lib/models/Response';
import { AnalyticsCache, IDailyTrend } from '@/lib/models/AnalyticsCache';

export async function recalculateAnalytics(formId: string | mongoose.Types.ObjectId) {
  const formObjectId = new mongoose.Types.ObjectId(formId.toString());

  // 1. Fetch the form details
  const form = await Form.findById(formObjectId);
  if (!form) return null;

  // 2. Fetch all responses for this form
  const responses = await Response.find({ formId: formObjectId });
  const responseCount = responses.length;

  if (responseCount === 0) {
    // Return empty analytics state
    return await AnalyticsCache.findOneAndUpdate(
      { formId: formObjectId },
      {
        formId: formObjectId,
        responseCount: 0,
        completionRate: 0,
        averageRatings: {},
        sliderAverages: {},
        optionFrequencies: {},
        sentimentSummary: { averageScore: 0, positiveCount: 0, negativeCount: 0, neutralCount: 0 },
        dailyResponseTrend: [],
        updatedAt: new Date(),
      },
      { upsert: true, new: true }
    );
  }

  // 3. Initialize metrics
  const totalFieldsCount = form.fields.length;
  let totalAnsweredFields = 0;

  const averageRatings: Record<string, number> = {};
  const ratingCounts: Record<string, number> = {};

  const sliderAverages: Record<string, number> = {};
  const sliderCounts: Record<string, number> = {};

  const optionFrequencies: Record<string, Record<string, number>> = {};

  // For sentiment analysis
  let totalSentimentScore = 0;
  let textResponsesCount = 0;
  let positiveCount = 0;
  let negativeCount = 0;
  let neutralCount = 0;

  // Daily trend mapping
  const dailyTrendMap: Record<string, number> = {};

  // 4. Loop through responses to accumulate values
  for (const resp of responses) {
    const answers = resp.answers || {};

    // Calculate completion rate metrics
    let answeredInThisResponse = 0;
    for (const field of form.fields) {
      const val = answers[field.id];
      if (val !== undefined && val !== null && val !== '' && !(Array.isArray(val) && val.length === 0)) {
        answeredInThisResponse++;
      }
    }
    totalAnsweredFields += answeredInThisResponse;

    // Process each answer
    for (const [fieldId, val] of Object.entries(answers)) {
      const field = form.fields.find((f: IFormField) => f.id === fieldId);
      if (!field) continue;

      if (field.type === 'rating' && typeof val === 'number') {
        averageRatings[fieldId] = (averageRatings[fieldId] || 0) + val;
        ratingCounts[fieldId] = (ratingCounts[fieldId] || 0) + 1;
      } else if (field.type === 'slider' && typeof val === 'number') {
        sliderAverages[fieldId] = (sliderAverages[fieldId] || 0) + val;
        sliderCounts[fieldId] = (sliderCounts[fieldId] || 0) + 1;
      } else if (
        field.type === 'multiple_choice' ||
        field.type === 'dropdown'
      ) {
        if (typeof val === 'string') {
          if (!optionFrequencies[fieldId]) optionFrequencies[fieldId] = {};
          optionFrequencies[fieldId][val] = (optionFrequencies[fieldId][val] || 0) + 1;
        }
      } else if (field.type === 'multi_select') {
        if (Array.isArray(val)) {
          if (!optionFrequencies[fieldId]) optionFrequencies[fieldId] = {};
          for (const item of val) {
            if (typeof item === 'string') {
              optionFrequencies[fieldId][item] = (optionFrequencies[fieldId][item] || 0) + 1;
            }
          }
        }
      }
    }

    // Process response sentiment if present
    if (resp.sentiment) {
      textResponsesCount++;
      totalSentimentScore += resp.sentiment.score;
      if (resp.sentiment.label === 'positive') positiveCount++;
      else if (resp.sentiment.label === 'negative') negativeCount++;
      else neutralCount++;
    }

    // Process daily trend
    const dateStr = new Date(resp.createdAt).toISOString().split('T')[0];
    dailyTrendMap[dateStr] = (dailyTrendMap[dateStr] || 0) + 1;
  }

  // 5. Finalize averages
  for (const fieldId of Object.keys(ratingCounts)) {
    averageRatings[fieldId] = parseFloat((averageRatings[fieldId] / ratingCounts[fieldId]).toFixed(2));
  }
  for (const fieldId of Object.keys(sliderCounts)) {
    sliderAverages[fieldId] = parseFloat((sliderAverages[fieldId] / sliderCounts[fieldId]).toFixed(2));
  }

  const completionRate = totalFieldsCount > 0
    ? Math.round((totalAnsweredFields / (responseCount * totalFieldsCount)) * 100)
    : 100;

  const averageSentimentScore = textResponsesCount > 0
    ? parseFloat((totalSentimentScore / textResponsesCount).toFixed(2))
    : 0;

  // Format daily response trend
  // Sort by date ascending
  const dailyResponseTrend: IDailyTrend[] = Object.keys(dailyTrendMap)
    .sort()
    .map((date) => ({
      date,
      count: dailyTrendMap[date],
    }));

  // 6. Upsert the cache collection
  const cacheData = {
    formId: formObjectId,
    responseCount,
    completionRate,
    averageRatings,
    sliderAverages,
    optionFrequencies,
    sentimentSummary: {
      averageScore: averageSentimentScore,
      positiveCount,
      negativeCount,
      neutralCount,
    },
    dailyResponseTrend,
    updatedAt: new Date(),
  };

  const updatedCache = await AnalyticsCache.findOneAndUpdate(
    { formId: formObjectId },
    cacheData,
    { upsert: true, new: true }
  );

  return updatedCache;
}
