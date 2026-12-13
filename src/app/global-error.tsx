'use client';

/** Last-resort boundary (replaces the root layout when it fails). Kept dependency-free. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#03050c', color: '#e8ecf8', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
          <p style={{ color: '#9aa6c4' }}>Please refresh the page.</p>
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 16, padding: '10px 20px', borderRadius: 12, border: 0, background: '#3b82f6', color: '#fff', cursor: 'pointer' }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
