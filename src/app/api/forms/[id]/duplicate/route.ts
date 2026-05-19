import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { getAuthUser } from '@/lib/auth';

export async function POST(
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

    const cleanTitle = `${form.title} (Copy)`;
    const cleanTitleSlug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const newSlug = `${cleanTitleSlug}-${randomSuffix}`;

    // Deep clone the fields list (omitting mongodb IDs if mongoose generated them, though we can just deep clone the array)
    const clonedFields = JSON.parse(JSON.stringify(form.fields));

    const duplicatedForm = await Form.create({
      title: cleanTitle,
      description: form.description,
      slug: newSlug,
      isPublished: false,
      fields: clonedFields,
      theme: form.theme,
      instructorId: payload.userId,
    });

    return NextResponse.json({ success: true, form: duplicatedForm });
  } catch (error) {
    console.error('Duplicate Form API Error:', error);
    return NextResponse.json({ error: 'Server error duplicating form' }, { status: 500 });
  }
}
