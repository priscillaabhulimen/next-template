"use client";

/**
 * error.tsx — Next.js App Router route-level error boundary.
 *
 * This catches errors thrown during rendering of any page in the same
 * directory subtree. It receives the error and a reset function from Next.js.
 *
 * Place additional error.tsx files in route segments that need custom
 * error UIs (e.g. src/app/(dashboard)/error.tsx for dashboard-specific errors).
 */

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps): React.ReactElement {
  useEffect(() => {
    // Log to your error reporting service here (Sentry, Datadog, etc.)
    console.error("Route error:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {process.env.NODE_ENV === "development"
          ? error.message
          : "An unexpected error occurred. Please try again."}
      </p>
      {error.digest && (
        <p className="font-mono text-xs text-muted-foreground">Error ID: {error.digest}</p>
      )}
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
