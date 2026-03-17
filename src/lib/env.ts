/**
 * lib/env.ts — Environment variable validation
 *
 * Validates ALL environment variables at startup using Zod.
 * The app will throw a clear, descriptive error at boot time rather
 * than failing silently with a cryptic `undefined` deep in the code.
 *
 * Usage:
 *   import { env } from "@/lib/env";
 *   const url = env.NEXT_PUBLIC_API_URL;
 *
 * This file runs on BOTH server and client.
 * - Server vars: never prefixed with NEXT_PUBLIC_
 * - Client vars: MUST be prefixed with NEXT_PUBLIC_
 *
 * IMPORTANT: Import this at the top of next.config.ts to validate at build time.
 */

import { z } from "zod";

// ─── Server-side schema (never sent to the browser) ───────────────────────────
const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // Add your server-only vars here, e.g.:
  // DATABASE_URL: z.string().url("DATABASE_URL must be a valid URL"),
  // REDIS_URL: z.string().url().optional(),
});

// ─── Client-side schema (bundled into the browser) ───────────────────────────
const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("My App"),
  NEXT_PUBLIC_API_URL: z.string().url("NEXT_PUBLIC_API_URL must be a valid URL"),
});

// ─── Merge and validate ───────────────────────────────────────────────────────
const envSchema = serverSchema.merge(clientSchema);

type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formatted = parsed.error.format();
    const messages = Object.entries(formatted)
      .filter(([key]) => key !== "_errors")
      .map(([key, value]) => {
        const errors = (value as { _errors: string[] })._errors;
        return `  ✗ ${key}: ${errors.join(", ")}`;
      })
      .join("\n");

    throw new Error(
      `\n\n❌ Invalid environment variables:\n${messages}\n\n` +
        `Check your .env.local file against .env.example.\n`,
    );
  }

  return parsed.data;
}

// Validate once and export — subsequent imports get the cached result
export const env = validateEnv();
