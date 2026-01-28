import { NextRequest, NextResponse } from 'next/server';
import { createPaste, getCurrentTime } from '@/lib/storage';
import { generatePasteId, getBaseUrl, validatePasteInput } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const validation = validatePasteInput(body);
    
    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const { content, ttl_seconds, max_views } = validation.data;

    const id = generatePasteId();

    const testNowMs = request.headers.get('x-test-now-ms');
    const currentTime = getCurrentTime(testNowMs);

    await createPaste(id, content, ttl_seconds, max_views, currentTime);

    const host = request.headers.get('host');
    const protocol = request.headers.get('x-forwarded-proto') || 'https';
    const baseUrl = host ? `${protocol}://${host}` : getBaseUrl();

    return NextResponse.json(
      {
        id,
        url: `${baseUrl}/p/${id}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating paste:', error);
    return NextResponse.json(
      { error: 'Failed to create paste' },
      { status: 500 }
    );
  }
}
