"use client";

/**
 * LoginForm — Client Component.
 *
 * Demonstrates the recommended 2026 form pattern:
 *  - react-hook-form for client-side validation UX (instant feedback)
 *  - Zod schema shared with the server action
 *  - Server Action for submission (no API route needed)
 *  - useTransition for non-blocking pending state (React 19)
 */

import { useTransition } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { loginAction } from "@/lib/auth/actions";
import { loginSchema, type LoginInput } from "@/lib/validations/common";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/forms/form-field";

export function LoginForm(): React.ReactElement {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  function onSubmit(data: LoginInput): void {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("email", data.email);
      formData.set("password", data.password);

      const result = await loginAction(formData);

      if (!result.success) {
        // Map field-level errors back to react-hook-form
        if (result.fieldErrors) {
          for (const [field, messages] of Object.entries(result.fieldErrors)) {
            if (field === "email" || field === "password") {
              const message = messages?.[0] ?? "Invalid value";
              setError(field, { message });
            }
          }
        } else {
          // Surface a root-level error (bad credentials, server down, etc.)
          setError("root", { message: result.error });
        }
      }
      // On success, the Server Action calls redirect("/dashboard") —
      // no client-side navigation needed.
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      {errors.root?.message && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
          {errors.root.message}
        </p>
      )}

      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />

      <FormField
        label="Password"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register("password")}
      />

      <Button type="submit" disabled={isPending} className="mt-2 w-full">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
