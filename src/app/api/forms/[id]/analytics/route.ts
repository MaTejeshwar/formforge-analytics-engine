import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { AnalyticsCache } from '@/lib/models/AnalyticsCache';
import { recalculateAnalytics } from '@/lib/analytics';
import { getAuthUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const payload = getAuthUser(req);
    const { id } = await params;

    if (!payload || payload.role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized: Instructor access required' }, { status: 401 });
    }

    // 1. Verify ownership of the form
    const form = await Form.findOne({ _id: id, instructorId: payload.userId });
    if (!form) {
      return NextResponse.json({ error: 'Form not found or access denied' }, { status: 404 });
    }

    // 2. Fetch cache
    let cache = await AnalyticsCache.findOne({ formId: id });
    if (!cache) {
      // Recalculate on-demand if cache is not initialized
      cache = await recalculateAnalytics(id);
    }

    return NextResponse.json({
      success: true,
      analytics: cache || {
        formId: id,
        responseCount: 0,
        completionRate: 0,
        averageRatings: {},
        sliderAverages: {},
        optionFrequencies: {},
        sentimentSummary: { averageScore: 0, positiveCount: 0, negativeCount: 0, neutralCount: 0 },
        dailyResponseTrend: [],
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    console.error('Get Form Analytics API Error:', error);
    return NextResponse.json({ error: 'Server error retrieving form analytics' }, { status: 500 });
  }
}
