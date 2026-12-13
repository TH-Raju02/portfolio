'use client';

import { Button } from '@/components/ui/button';

/** Route-level error boundary. Never shows stack traces or error messages from the server. */
export default function Error({ reset, error }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-[70dvh] place-items-center px-6 text-center">
      <div>
        <p className="font-mono text-xs tracking-[0.3em] text-danger uppercase">System fault</p>
        <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Something went wrong</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">An unexpected error occurred. Please try again in a moment.</p>
        {error.digest && <p className="mt-2 font-mono text-xs text-subtle">Reference: {error.digest}</p>}
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
