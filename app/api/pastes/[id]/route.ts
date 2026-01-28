import { NextRequest, NextResponse } from 'next/server';
import { viewPaste, getCurrentTime } from '@/lib/storage';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const testNowMs = request.headers.get('x-test-now-ms');
    const currentTime = getCurrentTime(testNowMs);

    const result = await viewPaste(id, currentTime);

    if (!result) {
      return NextResponse.json(
        { error: 'Paste not found or no longer available' },
        { status: 404 }
      );
    }

    const { paste, remaining_views } = result;

    const expires_at = paste.expires_at 
      ? new Date(paste.expires_at).toISOString() 
      : null;

    return NextResponse.json({
      content: paste.content,
      remaining_views,
      expires_at,
    });
  } catch (error) {
    console.error('Error fetching paste:', error);
    return NextResponse.json(
      { error: 'Failed to fetch paste' },
      { status: 500 }
    );
  }
}
