"use cache";

/**
 * Home page — React Server Component.
 *
 * "use cache" opts this page into Partial Pre-Rendering (Next.js 16).
 * The static shell is pre-rendered at build time; dynamic islands stream in.
 * Remove "use cache" to make this page fully dynamic (request-time rendering).
 *
 * Note: ThemeToggle is a Client Component imported into this RSC shell.
 * Next.js handles the boundary automatically.
 */

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import type { Route } from "next";

export default async function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Next.js 2026 Template</h1>
        <p className="mt-3 text-muted-foreground">
          Next.js 16 · RSC-first · Tailwind v4 · TanStack Query v5 · pnpm v10 · TypeScript 5.9
          strict
        </p>
      </div>
      <div className="flex gap-4">
        <Button asChild>
          <Link href={"/dashboard" as Route}>Dashboard</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href={"/login" as Route}>Sign In</Link>
        </Button>
      </div>
    </main>
  );
}
