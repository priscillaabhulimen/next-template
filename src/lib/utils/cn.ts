import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn — merge Tailwind classes safely.
 *
 * Combines clsx (conditional class logic) with tailwind-merge
 * (deduplication of conflicting Tailwind utilities like `p-2 p-4`).
 *
 * @example
 * cn("px-4 py-2", isActive && "bg-primary", className)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
