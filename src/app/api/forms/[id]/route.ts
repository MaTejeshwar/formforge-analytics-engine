import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { getAuthUser } from '@/lib/auth';

// GET: Retrieve a single form details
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

    const form = await Form.findOne({ _id: id, instructorId: payload.userId });
    if (!form) {
      return NextResponse.json({ error: 'Form not found or access denied' }, { status: 404 });
    }

    return NextResponse.json({ success: true, form });
  } catch (error) {
    console.error('Get Form API Error:', error);
    return NextResponse.json({ error: 'Server error retrieving form' }, { status: 500 });
  }
}

// PUT: Update form details (autosave, draft edit, publishing)
export async function PUT(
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

    const body = await req.json();
    const { title, description, fields, isPublished, theme } = body;

    const form = await Form.findOne({ _id: id, instructorId: payload.userId });
    if (!form) {
      return NextResponse.json({ error: 'Form not found or access denied' }, { status: 404 });
    }

    if (title !== undefined) form.title = title;
    if (description !== undefined) form.description = description;
    if (fields !== undefined) form.fields = fields;
    if (isPublished !== undefined) form.isPublished = isPublished;
    if (theme !== undefined) form.theme = theme;

    await form.save();

    return NextResponse.json({ success: true, form });
  } catch (error) {
    console.error('Update Form API Error:', error);
    return NextResponse.json({ error: 'Server error updating form' }, { status: 500 });
  }
}

// DELETE: Delete a form
export async function DELETE(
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

    const form = await Form.findOneAndDelete({ _id: id, instructorId: payload.userId });
    if (!form) {
      return NextResponse.json({ error: 'Form not found or access denied' }, { status: 404 });
    }

    // Optionally delete responses or analytics cached for this form
    // await Response.deleteMany({ formId: id });
    // await AnalyticsCache.deleteOne({ formId: id });

    return NextResponse.json({ success: true, message: 'Form deleted successfully' });
  } catch (error) {
    console.error('Delete Form API Error:', error);
    return NextResponse.json({ error: 'Server error deleting form' }, { status: 500 });
  }
}
