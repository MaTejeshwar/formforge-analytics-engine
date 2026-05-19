import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models/User';
import { Form } from '@/lib/models/Form';
import { Response } from '@/lib/models/Response';
import { hashPassword } from '@/lib/auth';
import { analyzeSentiment } from '@/lib/sentiment';
import { recalculateAnalytics } from '@/lib/analytics';

export async function GET() {
  try {
    await connectDB();

    // 1. Clear existing database for clean seeding
    await User.deleteMany({});
    await Form.deleteMany({});
    await Response.deleteMany({});

    // 2. Create seed users
    const passwordHash = hashPassword('password123');

    const instructor = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'instructor@formforge.com',
      passwordHash,
      role: 'instructor',
    });

    const student = await User.create({
      name: 'Alex Rivera',
      email: 'student@formforge.com',
      passwordHash,
      role: 'student',
    });

    // 3. Create Sample Forms
    // Form A: Course Feedback Survey
    const formA = await Form.create({
      title: 'Fullstack Web Development Feedback',
      description: 'Please share your thoughts on the first half of the semester. Your feedback helps shape the upcoming lectures.',
      slug: 'fullstack-web-dev-feedback',
      isPublished: true,
      theme: 'glassmorphism',
      instructorId: instructor._id,
      fields: [
        {
          id: 'q1_pacing',
          type: 'multiple_choice',
          label: 'How would you rate the pacing of the lectures?',
          required: true,
          options: ['Too fast', 'Just right', 'Too slow'],
        },
        {
          id: 'q2_topics',
          type: 'multi_select',
          label: 'Which topics did you find most challenging?',
          required: false,
          options: ['TypeScript Generics', 'Next.js App Router', 'Mongoose Schemas', 'Framer Motion Animations'],
        },
        {
          id: 'q3_os',
          type: 'dropdown',
          label: 'What is your primary operating system for development?',
          required: true,
          options: ['macOS', 'Windows', 'Linux'],
        },
        {
          id: 'q4_quality',
          type: 'rating',
          label: 'How would you rate the content quality of the slides and resources?',
          required: true,
        },
        {
          id: 'q5_study_hours',
          type: 'slider',
          label: 'How many hours per week do you spend on homework/projects?',
          required: true,
          min: 0,
          max: 20,
          step: 1,
        },
        {
          id: 'q6_suggestions',
          type: 'long_text',
          label: 'What suggestions do you have for the teaching assistants?',
          placeholder: 'Write your thoughts here...',
          required: false,
        },
      ],
    });

    // Form B: Product Design Survey
    const formB = await Form.create({
      title: 'SaaS Dashboard UI/UX Assessment',
      description: 'Evaluate the prototype of our new analytics module.',
      slug: 'saas-dashboard-uiux',
      isPublished: true,
      theme: 'midnight_neon',
      instructorId: instructor._id,
      fields: [
        {
          id: 'qb1_first_impressions',
          type: 'rating',
          label: 'First impressions of the visual aesthetics?',
          required: true,
        },
        {
          id: 'qb2_navigation',
          type: 'multiple_choice',
          label: 'Was the navigation structure intuitive?',
          required: true,
          options: ['Extremely intuitive', 'Somewhat clear', 'Confusing'],
        },
        {
          id: 'qb3_feedback_text',
          type: 'long_text',
          label: 'What elements felt cluttered or difficult to use?',
          required: true,
        },
      ],
    });

    // Form C: Draft Survey (Unpublished)
    await Form.create({
      title: 'Midterm Self-Assessment Survey',
      description: 'Reflect on your coding progress so far (DRAFT).',
      slug: 'midterm-self-assessment',
      isPublished: false,
      theme: 'dark',
      instructorId: instructor._id,
      fields: [
        {
          id: 'qc1_confidence',
          type: 'slider',
          label: 'Rate your confidence in writing independent applications (0-100)',
          required: true,
          min: 0,
          max: 100,
          step: 5,
        },
      ],
    });

    // 4. Seed Responses for Form A (Course Feedback)
    const seedResponsesA = [
      {
        answers: {
          q1_pacing: 'Just right',
          q2_topics: ['TypeScript Generics', 'Next.js App Router'],
          q3_os: 'macOS',
          q4_quality: 5,
          q5_study_hours: 12,
          q6_suggestions: 'The course content is excellent. Really love the hands-on lab sessions!',
        },
        daysAgo: 10,
      },
      {
        answers: {
          q1_pacing: 'Too fast',
          q2_topics: ['TypeScript Generics', 'Mongoose Schemas'],
          q3_os: 'Windows',
          q4_quality: 4,
          q5_study_hours: 15,
          q6_suggestions: 'Lectures are a bit rushed. The homework projects are very challenging and sometimes frustrating.',
        },
        daysAgo: 8,
      },
      {
        answers: {
          q1_pacing: 'Just right',
          q2_topics: ['Framer Motion Animations'],
          q3_os: 'Linux',
          q4_quality: 5,
          q5_study_hours: 8,
          q6_suggestions: 'Very smooth learning experience. The assignments are very helpful and well-structured.',
        },
        daysAgo: 7,
      },
      {
        answers: {
          q1_pacing: 'Too fast',
          q2_topics: ['Next.js App Router', 'Mongoose Schemas'],
          q3_os: 'Windows',
          q4_quality: 3,
          q5_study_hours: 18,
          q6_suggestions: 'Setting up Mongoose was very clunky and confusing. TAs could be more responsive.',
        },
        daysAgo: 6,
      },
      {
        answers: {
          q1_pacing: 'Just right',
          q2_topics: [],
          q3_os: 'macOS',
          q4_quality: 5,
          q5_study_hours: 6,
          q6_suggestions: 'Fantastic lectures! Dr. Jenkins makes complex concepts simple. No issues.',
        },
        daysAgo: 5,
      },
      {
        answers: {
          q1_pacing: 'Too slow',
          q2_topics: [],
          q3_os: 'Linux',
          q4_quality: 4,
          q5_study_hours: 4,
          q6_suggestions: 'I had already covered JavaScript, so the first few weeks felt boring. But good overall.',
        },
        daysAgo: 4,
      },
      {
        answers: {
          q1_pacing: 'Just right',
          q2_topics: ['TypeScript Generics'],
          q3_os: 'macOS',
          q4_quality: 5,
          q5_study_hours: 10,
          q6_suggestions: 'Highly intuitive explanations and nice pacing. TypeScript is beautiful.',
        },
        daysAgo: 3,
      },
      {
        answers: {
          q1_pacing: 'Just right',
          q2_topics: ['Next.js App Router', 'Framer Motion Animations'],
          q3_os: 'macOS',
          q4_quality: 5,
          q5_study_hours: 11,
          q6_suggestions: 'Absolutely amazing! I am building my own startup project now using these tools.',
        },
        daysAgo: 2,
      },
      {
        answers: {
          q1_pacing: 'Too fast',
          q2_topics: ['TypeScript Generics', 'Next.js App Router', 'Mongoose Schemas'],
          q3_os: 'Windows',
          q4_quality: 3,
          q5_study_hours: 16,
          q6_suggestions: 'Too much homework. It is difficult to keep up with the pacing. Please slow down.',
        },
        daysAgo: 1,
      },
      {
        answers: {
          q1_pacing: 'Just right',
          q2_topics: ['Next.js App Router'],
          q3_os: 'Windows',
          q4_quality: 4,
          q5_study_hours: 9,
          q6_suggestions: 'Helpful instructors. Enjoyed the Next.js router lecture a lot.',
        },
        daysAgo: 0,
      },
    ];

    // Insert responses for Form A
    for (const data of seedResponsesA) {
      const createdAtDate = new Date();
      createdAtDate.setDate(createdAtDate.getDate() - data.daysAgo);

      // Analyze sentiment of suggestions text
      let sentiment = undefined;
      const suggestionsText = data.answers.q6_suggestions;
      if (suggestionsText) {
        sentiment = analyzeSentiment(suggestionsText);
      }

      await Response.create({
        formId: formA._id,
        answers: data.answers,
        submittedBy: student._id,
        sentiment,
        createdAt: createdAtDate,
      });
    }

    // 5. Seed Responses for Form B (Product UI/UX)
    const seedResponsesB = [
      {
        answers: {
          qb1_first_impressions: 5,
          qb2_navigation: 'Extremely intuitive',
          qb3_feedback_text: 'The glassmorphic buttons look very premium. Smooth animations, very clean UI.',
        },
        daysAgo: 4,
      },
      {
        answers: {
          qb1_first_impressions: 4,
          qb2_navigation: 'Somewhat clear',
          qb3_feedback_text: 'Design is great but font sizes are a bit small in the table view.',
        },
        daysAgo: 3,
      },
      {
        answers: {
          qb1_first_impressions: 2,
          qb2_navigation: 'Confusing',
          qb3_feedback_text: 'Too many flashing neon elements. The charts are clunky and confusing on mobile.',
        },
        daysAgo: 1,
      },
      {
        answers: {
          qb1_first_impressions: 5,
          qb2_navigation: 'Extremely intuitive',
          qb3_feedback_text: 'Absolutely fantastic mockup. Love the dark mode layout. Intuitive filters.',
        },
        daysAgo: 0,
      },
    ];

    for (const data of seedResponsesB) {
      const createdAtDate = new Date();
      createdAtDate.setDate(createdAtDate.getDate() - data.daysAgo);

      let sentiment = undefined;
      const feedbackText = data.answers.qb3_feedback_text;
      if (feedbackText) {
        sentiment = analyzeSentiment(feedbackText);
      }

      await Response.create({
        formId: formB._id,
        answers: data.answers,
        submittedBy: student._id,
        sentiment,
        createdAt: createdAtDate,
      });
    }

    // 6. Recalculate all caches
    await recalculateAnalytics(formA._id);
    await recalculateAnalytics(formB._id);

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully with premium sample data!',
      credentials: {
        instructor: { email: 'instructor@formforge.com', password: 'password123' },
        student: { email: 'student@formforge.com', password: 'password123' },
      },
      seededForms: [
        { id: formA._id, slug: formA.slug, title: formA.title, responses: seedResponsesA.length },
        { id: formB._id, slug: formB.slug, title: formB.title, responses: seedResponsesB.length },
      ],
    });
  } catch (error) {
    console.error('Seed API Error:', error);
    return NextResponse.json({ error: 'Server error during seeding: ' + (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}
