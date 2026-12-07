"use client";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// TODO: Render generic production-safe error boundary UI without exposing internals.
export default function LocaleErrorPage({ error: _error, reset }: ErrorPageProps) {
  void _error;
  return (
    <main>
      <button type="button" onClick={reset}>
        Retry
      </button>
    </main>
  );
}
