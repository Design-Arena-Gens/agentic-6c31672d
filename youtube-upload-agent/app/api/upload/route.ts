import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { uploadVideoToYouTube, YOUTUBE_CATEGORIES } from '@/lib/youtube';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('youtube_access_token')?.value;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Not authenticated with YouTube' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const videoFile = formData.get('video') as File;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const tags = JSON.parse(formData.get('tags') as string);
    const category = formData.get('category') as string;
    const monetization = formData.get('monetization') === 'true';
    const privacyStatus = formData.get('privacyStatus') as string;
    const scheduleTime = formData.get('scheduleTime') as string | null;

    if (!videoFile || !title || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const videoBuffer = Buffer.from(await videoFile.arrayBuffer());

    const categoryId = YOUTUBE_CATEGORIES[category as keyof typeof YOUTUBE_CATEGORIES] || '22';

    const result = await uploadVideoToYouTube(accessToken, videoBuffer, {
      title,
      description,
      tags,
      categoryId,
      privacyStatus: scheduleTime ? 'private' : privacyStatus,
      madeForKids: false,
      monetizationEnabled: monetization,
      publishAt: scheduleTime || undefined,
    });

    return NextResponse.json({
      success: true,
      videoId: result.id,
      videoUrl: `https://www.youtube.com/watch?v=${result.id}`,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to upload video' },
      { status: 500 }
    );
  }
}
