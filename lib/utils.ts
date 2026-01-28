import { nanoid } from 'nanoid';


export function generatePasteId(): string {
  return nanoid(10);
}

export function getBaseUrl(): string {
  // Use VERCEL_URL in production, or construct from request
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  // Fallback for local development
  return process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
}

export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

export function validatePasteInput(body: unknown): {
  valid: boolean;
  error?: string;
  data?: {
    content: string;
    ttl_seconds?: number;
    max_views?: number;
  };
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body' };
  }

  const { content, ttl_seconds, max_views } = body as Record<string, unknown>;

  if (typeof content !== 'string' || content.length === 0) {
    return { valid: false, error: 'content is required and must be a non-empty string' };
  }

  if (ttl_seconds !== undefined && ttl_seconds !== null) {
    if (typeof ttl_seconds !== 'number' || !Number.isInteger(ttl_seconds) || ttl_seconds < 1) {
      return { valid: false, error: 'ttl_seconds must be an integer >= 1' };
    }
  }

  if (max_views !== undefined && max_views !== null) {
    if (typeof max_views !== 'number' || !Number.isInteger(max_views) || max_views < 1) {
      return { valid: false, error: 'max_views must be an integer >= 1' };
    }
  }

  return {
    valid: true,
    data: {
      content,
      ttl_seconds: ttl_seconds as number | undefined,
      max_views: max_views as number | undefined,
    },
  };
}
