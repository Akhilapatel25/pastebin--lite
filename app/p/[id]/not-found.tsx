import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container">
      <header className="header">
        <Link href="/" className="logo" style={{ textDecoration: 'none' }}>
          Pastebin Lite
        </Link>
      </header>

      <main className="main-card">
        <div className="error-page">
          <div className="error-icon">🔍</div>
          <h1 className="error-title">Paste Not Found</h1>
          <p className="error-message">
            This paste doesn&apos;t exist, has expired, or has reached its view limit.
          </p>
          <Link href="/" className="btn btn-secondary">
            Create a New Paste
          </Link>
        </div>
      </main>
    </div>
  );
}
