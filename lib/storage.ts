import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '',
});

export interface Paste {
  id: string;
  content: string;
  created_at: number; 
  expires_at: number | null; 
  max_views: number | null; 
  view_count: number;
}

const PASTE_PREFIX = 'paste:';

export function getCurrentTime(testNowMs?: string | null): number {
  if (process.env.TEST_MODE === '1' && testNowMs) {
    const parsed = parseInt(testNowMs, 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  return Date.now();
}

export async function createPaste(
  id: string,
  content: string,
  ttlSeconds?: number | null,
  maxViews?: number | null,
  currentTime?: number
): Promise<Paste> {
  const now = currentTime ?? Date.now();
  
  const paste: Paste = {
    id,
    content,
    created_at: now,
    expires_at: ttlSeconds ? now + ttlSeconds * 1000 : null,
    max_views: maxViews ?? null,
    view_count: 0,
  };

  const key = `${PASTE_PREFIX}${id}`;
  
  if (ttlSeconds) {
    await redis.set(key, JSON.stringify(paste), { ex: ttlSeconds + 60 });
  } else {
    await redis.set(key, JSON.stringify(paste));
  }

  return paste;
}

export async function getPaste(id: string): Promise<Paste | null> {
  const key = `${PASTE_PREFIX}${id}`;
  const data = await redis.get<string>(key);
  if (!data) return null;
  
  try {
    return typeof data === 'string' ? JSON.parse(data) : data as unknown as Paste;
  } catch {
    return null;
  }
}

export async function viewPaste(
  id: string,
  currentTime: number
): Promise<{ paste: Paste; remaining_views: number | null } | null> {
  const key = `${PASTE_PREFIX}${id}`;
  
  const data = await redis.get<string>(key);
  
  if (!data) {
    return null;
  }

  let paste: Paste;
  try {
    paste = typeof data === 'string' ? JSON.parse(data) : data as unknown as Paste;
  } catch {
    return null;
  }

  if (paste.expires_at !== null && currentTime >= paste.expires_at) {
    await redis.del(key);
    return null;
  }

  if (paste.max_views !== null && paste.view_count >= paste.max_views) {
    await redis.del(key);
    return null;
  }

  const newViewCount = paste.view_count + 1;
  const updatedPaste: Paste = {
    ...paste,
    view_count: newViewCount,
  };

  const remaining_views = paste.max_views !== null 
    ? paste.max_views - newViewCount 
    : null;

  if (paste.max_views !== null && newViewCount >= paste.max_views) {
    await redis.del(key);
  } else {
    if (paste.expires_at !== null) {
      const remainingTtlMs = paste.expires_at - currentTime;
      const remainingTtlSeconds = Math.ceil(remainingTtlMs / 1000) + 60; 
      if (remainingTtlSeconds > 0) {
        await redis.set(key, JSON.stringify(updatedPaste), { ex: remainingTtlSeconds });
      } else {
        await redis.del(key);
        return null;
      }
    } else {
      await redis.set(key, JSON.stringify(updatedPaste));
    }
  }

  return {
    paste: updatedPaste,
    remaining_views,
  };
}

export async function checkHealth(): Promise<boolean> {
  try {
    await redis.ping();
    return true;
  } catch {
    return false;
  }
}
