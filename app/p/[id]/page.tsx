import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { viewPaste, getCurrentTime } from '@/lib/storage';
import { escapeHtml } from '@/lib/utils';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PastePage({ params }: PageProps) {
  const { id } = await params;
  
  const headersList = await headers();
  const testNowMs = headersList.get('x-test-now-ms');
  const currentTime = getCurrentTime(testNowMs);

  const result = await viewPaste(id, currentTime);

  if (!result) {
    notFound();
  }

  const { paste, remaining_views } = result;

  const expiresAt = paste.expires_at
    ? new Date(paste.expires_at).toLocaleString()
    : null;

  return (
    <div className="container">
      <header className="header">
        <Link href="/" className="logo" style={{ textDecoration: 'none' }}>
          Pastebin Lite
        </Link>
      </header>

      <main className="main-card paste-view">
        <Link href="/" className="back-link">
          ← Create new paste
        </Link>

        <div className="paste-meta">
          {remaining_views !== null && (
            <div className="meta-item">
              <span className="meta-icon">👁</span>
              <span>{remaining_views} view{remaining_views !== 1 ? 's' : ''} remaining</span>
            </div>
          )}
          {expiresAt && (
            <div className="meta-item">
              <span className="meta-icon">⏱</span>
              <span>Expires: {expiresAt}</span>
            </div>
          )}
          {remaining_views === null && !expiresAt && (
            <div className="meta-item">
              <span className="meta-icon">∞</span>
              <span>No expiration</span>
            </div>
          )}
        </div>

        <div 
          className="paste-content"
          dangerouslySetInnerHTML={{ __html: escapeHtml(paste.content) }}
        />
      </main>
    </div>
  );
}
