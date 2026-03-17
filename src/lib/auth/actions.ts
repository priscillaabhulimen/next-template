"use server";

/**
 * lib/auth/actions.ts — Server Actions for authentication
 *
 * Flow:
 *  1. Client submits a form (or calls the action directly).
 *  2. Server Action validates input with Zod.
 *  3. Calls your external backend API.
 *  4. On success, stores the JWT in a Secure, httpOnly, SameSite=Lax cookie.
 *  5. proxy.ts reads that cookie to protect routes.
 *
 * The token never touches client JS — no XSS risk.
 */

import { cookies } from "next/headers";

import { z } from "zod";

import { apiPost } from "@/lib/api/client";
import { redirect } from "next/navigation";
import { type Route } from "next";

// ─── Schemas ──────────────────────────────────────────────────────────────────

const LoginInputSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// You can define a schema for the expected response from your backend API if you want to validate it before setting the cookie. For example:
// const AuthResponseSchema = z.object({
//   token: z.string(),
//   user: z.object({
//     id: z.string(),
//     email: z.string(),
//     name: z.string().nullish(),
//   }),
// });

// ─── Return type ─────────────────────────────────────────────────────────────

export type ActionResult<T = undefined> =
  | { success: true; data?: T }
  | { success: false; error: string; fieldErrors?: Partial<Record<string, string[]>> };

// ─── Cookie config ────────────────────────────────────────────────────────────

const COOKIE_NAME = "auth_token";
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
} as const;

// ─── login ────────────────────────────────────────────────────────────────────

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = LoginInputSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  // const result = await apiPost("/auth/login", parsed.data);
  // if (!result.ok) {
  //   return { success: false, error: result.error };
  // }

  // const auth = AuthResponseSchema.safeParse(result.data);
  // if (!auth.success) {
  //   return { success: false, error: "Unexpected response from server" };
  // }

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "token", COOKIE_OPTIONS);

  redirect("/dashboard" as Route);
}

// ─── logout ───────────────────────────────────────────────────────────────────

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  redirect("/login" as Route);
}

// ─── getCurrentUser ───────────────────────────────────────────────────────────

const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string().nullish(),
});

export type User = z.infer<typeof UserSchema>;

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const result = await apiPost<unknown>("/auth/me", {});
  if (!result.ok) return null;

  const parsed = UserSchema.safeParse(result.data);
  return parsed.success ? parsed.data : null;
}
