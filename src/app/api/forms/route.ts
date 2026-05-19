import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { getAuthUser } from '@/lib/auth';

// GET: List all forms for current instructor
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const payload = getAuthUser(req);

    if (!payload || payload.role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized: Instructor access required' }, { status: 401 });
    }

    const forms = await Form.find({ instructorId: payload.userId }).sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, forms });
  } catch (error) {
    console.error('List Forms API Error:', error);
    return NextResponse.json({ error: 'Server error listing forms' }, { status: 500 });
  }
}

// POST: Create a new form
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const payload = getAuthUser(req);

    if (!payload || payload.role !== 'instructor') {
      return NextResponse.json({ error: 'Unauthorized: Instructor access required' }, { status: 401 });
    }

    const { title, description, fields, theme } = await req.json();

    if (!title) {
      return NextResponse.json({ error: 'Form title is required' }, { status: 400 });
    }

    // Generate unique slug
    const cleanTitle = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const slug = `${cleanTitle || 'form'}-${randomSuffix}`;

    const newForm = await Form.create({
      title,
      description: description || '',
      slug,
      isPublished: false,
      fields: fields || [],
      theme: theme || 'glassmorphism',
      instructorId: payload.userId,
    });

    return NextResponse.json({ success: true, form: newForm });
  } catch (error) {
    console.error('Create Form API Error:', error);
    return NextResponse.json({ error: 'Server error creating form' }, { status: 500 });
  }
}
