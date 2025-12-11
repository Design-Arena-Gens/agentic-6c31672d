import { NextRequest, NextResponse } from 'next/server';
import { generateSEOFromVideoAnalysis } from '@/lib/seo-generator';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { fileName, category, language } = await request.json();

    if (!fileName || !category || !language) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const seoContent = await generateSEOFromVideoAnalysis(
      fileName,
      category,
      language
    );

    return NextResponse.json(seoContent);
  } catch (error) {
    console.error('SEO generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate SEO content' },
      { status: 500 }
    );
  }
}
