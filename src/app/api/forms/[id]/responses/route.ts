import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { Response } from '@/lib/models/Response';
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

    // 2. Fetch all responses sorted by createdAt descending
    const responses = await Response.find({ formId: id }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      responses,
    });
  } catch (error) {
    console.error('Get Form Responses API Error:', error);
    return NextResponse.json({ error: 'Server error retrieving form responses' }, { status: 500 });
  }
}
