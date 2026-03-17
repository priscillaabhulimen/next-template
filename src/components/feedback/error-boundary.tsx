"use client";

/**
 * ErrorBoundary — catches unhandled render errors in the React tree.
 *
 * Next.js App Router has built-in error.tsx files for route-level errors.
 * Use THIS component for more granular boundaries around individual widgets
 * or sections, so one broken component doesn't crash an entire page.
 *
 * @example
 * <ErrorBoundary fallback={<p>Chart failed to load</p>}>
 *   <RevenueChart />
 * </ErrorBoundary>
 */

import { Component, type ErrorInfo, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  /** Custom fallback UI. Receives the error and a reset function. */
  fallback?: ReactNode | ((error: Error, reset: () => void) => ReactNode);
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Replace with your error reporting service (Sentry, Datadog, etc.)
    console.error("ErrorBoundary caught:", error, info.componentStack);
  }

  private reset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    const { error } = this.state;
    const { children, fallback } = this.props;

    if (error) {
      if (fallback) {
        return typeof fallback === "function" ? fallback(error, this.reset) : fallback;
      }

      return (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/5 p-6 text-center">
          <p className="text-sm font-medium text-destructive">Something went wrong</p>
          <p className="text-xs text-muted-foreground">{error.message}</p>
          <Button variant="outline" size="sm" onClick={this.reset}>
            Try again
          </Button>
        </div>
      );
    }

    return children;
  }
}
