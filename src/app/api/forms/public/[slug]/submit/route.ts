import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { Response } from '@/lib/models/Response';
import { analyzeSentiment } from '@/lib/sentiment';
import { recalculateAnalytics } from '@/lib/analytics';
import { getAuthUser } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await params;
    const body = await req.json();
    const { answers } = body;

    if (!answers || typeof answers !== 'object') {
      return NextResponse.json({ error: 'Answers object is required' }, { status: 400 });
    }

    const form = await Form.findOne({ slug });
    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // 1. Validate responses against form field rules
    for (const field of form.fields) {
      const val = answers[field.id];
      const isMissing = val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0);

      // Verify required fields
      if (field.required && isMissing) {
        return NextResponse.json(
          { error: `The field "${field.label}" is required` },
          { status: 400 }
        );
      }

      // Verify that values match options if specified
      if (!isMissing && field.options && field.options.length > 0) {
        if (field.type === 'multiple_choice' || field.type === 'dropdown') {
          if (typeof val === 'string' && !field.options.includes(val)) {
            return NextResponse.json(
              { error: `Invalid option selected for "${field.label}"` },
              { status: 400 }
            );
          }
        } else if (field.type === 'multi_select') {
          if (Array.isArray(val)) {
            for (const item of val) {
              if (typeof item === 'string' && !field.options.includes(item)) {
                return NextResponse.json(
                  { error: `Invalid option selected for "${field.label}"` },
                  { status: 400 }
                );
              }
            }
          }
        }
      }
    }

    // 2. Perform sentiment analysis on text fields
    let totalSentimentScore = 0;
    let textFieldsCount = 0;

    for (const field of form.fields) {
      if (field.type === 'short_text' || field.type === 'long_text') {
        const val = answers[field.id];
        if (typeof val === 'string' && val.trim().length > 0) {
          const analysis = analyzeSentiment(val);
          totalSentimentScore += analysis.score;
          textFieldsCount++;
        }
      }
    }

    let sentimentData = undefined;
    if (textFieldsCount > 0) {
      const averageScore = totalSentimentScore / textFieldsCount;
      let label: 'positive' | 'negative' | 'neutral' = 'neutral';
      if (averageScore > 0.1) label = 'positive';
      else if (averageScore < -0.1) label = 'negative';

      sentimentData = {
        score: parseFloat(averageScore.toFixed(2)),
        label,
      };
    }

    // 3. Optional: track logged-in user if any
    const payload = getAuthUser(req);
    const userId = payload ? payload.userId : undefined;

    // 4. Save response doc
    const responseDoc = await Response.create({
      formId: form._id,
      answers,
      submittedBy: userId,
      sentiment: sentimentData,
      createdAt: new Date(),
    });

    // 5. Trigger async recalculation of AnalyticsCache
    await recalculateAnalytics(form._id);

    return NextResponse.json({
      success: true,
      message: 'Response submitted successfully',
      responseId: responseDoc._id,
    });
  } catch (error) {
    console.error('Submit Response API Error:', error);
    return NextResponse.json({ error: 'Server error saving submission' }, { status: 500 });
  }
}
