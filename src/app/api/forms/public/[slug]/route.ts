import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Form } from '@/lib/models/Form';
import { getAuthUser } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await params;

    const form = await Form.findOne({ slug });
    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const isPreview = searchParams.get('preview') === 'true';

    // If form is not published, only allow the owning instructor to preview it
    if (!form.isPublished && isPreview) {
      const payload = getAuthUser(req);
      if (!payload || payload.userId !== form.instructorId.toString()) {
        return NextResponse.json(
          { error: 'Unauthorized: Only the creator can preview unpublished forms' },
          { status: 403 }
        );
      }
    } else if (!form.isPublished) {
      return NextResponse.json(
        { error: 'This form has not been published yet' },
        { status: 403 }
      );
    }

    // Return the form configuration safely
    return NextResponse.json({
      success: true,
      form: {
        id: form._id,
        title: form.title,
        description: form.description,
        slug: form.slug,
        fields: form.fields,
        theme: form.theme,
        isPublished: form.isPublished,
      },
    });
  } catch (error) {
    console.error('Get Public Form API Error:', error);
    return NextResponse.json({ error: 'Server error retrieving form configurations' }, { status: 500 });
  }
}
