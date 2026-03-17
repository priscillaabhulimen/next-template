"use client";

/**
 * FormField — reusable accessible form field.
 *
 * Wires together Label, Input, and error message with the correct
 * aria-describedby / aria-invalid attributes for screen readers.
 *
 * Works with react-hook-form's register() or as a standalone controlled input.
 */

import * as React from "react";

import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/cn";

interface FormFieldProps extends InputProps {
  /** The label text displayed above the input */
  label: string;
  /**
   * Error message displayed below the input.
   * Typed as `string | undefined` (not just `string?`) so it is directly
   * compatible with react-hook-form's `errors.field?.message` under
   * `exactOptionalPropertyTypes: true`.
   */
  error?: string | undefined;
  /** Helper text displayed below the input (hidden when error is present) */
  hint?: string | undefined;
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, hint, id, className, ...props }, ref) => {
    const fieldId = id ?? React.useId();
    const errorId = `${fieldId}-error`;
    const hintId = `${fieldId}-hint`;

    const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={fieldId}>{label}</Label>
        <Input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(error && "border-destructive focus-visible:ring-destructive", className)}
          {...props}
        />
        {error ? (
          <p id={errorId} className="text-xs text-destructive" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);
FormField.displayName = "FormField";

export { FormField };
