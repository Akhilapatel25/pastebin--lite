import { NextResponse } from 'next/server';
import { checkHealth } from '@/lib/storage';

export async function GET() {
  try {
    const isHealthy = await checkHealth();
    
    if (isHealthy) {
      return NextResponse.json({ ok: true }, { status: 200 });
    } else {
      return NextResponse.json(
        { ok: false, error: 'Persistence layer unreachable' },
        { status: 503 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: 'Health check failed' },
      { status: 503 }
    );
  }
}
