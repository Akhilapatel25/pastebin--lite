'use client';

import { useState } from 'react';

export default function Home() {
  const [content, setContent] = useState('');
  const [ttlSeconds, setTtlSeconds] = useState('');
  const [maxViews, setMaxViews] = useState('');
  const [result, setResult] = useState<{ id: string; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const body: Record<string, unknown> = { content };
      
      if (ttlSeconds) {
        const ttl = parseInt(ttlSeconds, 10);
        if (isNaN(ttl) || ttl < 1) {
          setError('TTL must be a positive integer');
          setLoading(false);
          return;
        }
        body.ttl_seconds = ttl;
      }

      if (maxViews) {
        const views = parseInt(maxViews, 10);
        if (isNaN(views) || views < 1) {
          setError('Max views must be a positive integer');
          setLoading(false);
          return;
        }
        body.max_views = views;
      }

      const response = await fetch('/api/pastes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create paste');
        return;
      }

      setResult(data);
      setContent('');
      setTtlSeconds('');
      setMaxViews('');
    } catch (err) {
      setError('Failed to create paste. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (result?.url) {
      try {
        await navigator.clipboard.writeText(result.url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        const textArea = document.createElement('textarea');
        textArea.value = result.url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1 className="logo">Pastebin Lite</h1>
        <p className="tagline">Share text snippets with optional expiration</p>
      </header>

      <main className="main-card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="content" className="form-label">
              Your Content
            </label>
            <textarea
              id="content"
              className="textarea"
              placeholder="Paste your text here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="form-group options-row">
            <div>
              <label htmlFor="ttl" className="form-label">
                Expires after (seconds)
              </label>
              <input
                id="ttl"
                type="number"
                className="input"
                placeholder="Optional - e.g. 3600"
                min="1"
                value={ttlSeconds}
                onChange={(e) => setTtlSeconds(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="views" className="form-label">
                Max views
              </label>
              <input
                id="views"
                type="number"
                className="input"
                placeholder="Optional - e.g. 10"
                min="1"
                value={maxViews}
                onChange={(e) => setMaxViews(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading || !content.trim()}>
            {loading ? 'Creating...' : 'Create Paste'}
          </button>
        </form>

        {error && <div className="error-box">{error}</div>}

        {result && (
          <div className="result-box">
            <div className="result-label">Your paste is ready!</div>
            <div className="result-url">
              <a href={result.url} target="_blank" rel="noopener noreferrer">
                {result.url}
              </a>
              <button type="button" className="btn btn-copy" onClick={copyToClipboard}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
