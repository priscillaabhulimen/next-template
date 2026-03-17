"use client";

/**
 * hooks/use-api-mutation.ts
 *
 * Typed wrapper around useMutation for external API calls.
 * Standardises error handling and toast notifications.
 *
 * @example
 * const { mutate, isPending } = useApiMutation(
 *   (data: CreatePostInput) => apiPost<Post>("/posts", data),
 *   { onSuccess: () => router.push("/posts") }
 * )
 */

import {
  useMutation,
  useQueryClient,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";

import type { ApiResult } from "@/lib/api/client";

type MutationFn<TData, TVariables> = (variables: TVariables) => Promise<ApiResult<TData>>;

interface UseApiMutationOptions<TData, TVariables>
  extends Omit<UseMutationOptions<TData, Error, TVariables>, "mutationFn"> {
  /** Query keys to invalidate on success — triggers a background refetch */
  invalidateKeys?: readonly (readonly unknown[])[];
}

export function useApiMutation<TData, TVariables>(
  mutationFn: MutationFn<TData, TVariables>,
  options: UseApiMutationOptions<TData, TVariables> = {},
): UseMutationResult<TData, Error, TVariables> {
  const queryClient = useQueryClient();
  const { invalidateKeys, onSuccess, ...rest } = options;

  return useMutation<TData, Error, TVariables>({
    mutationFn: async (variables) => {
      const result = await mutationFn(variables);
      if (!result.ok) throw new Error(result.error);
      return result.data;
    },
    onSuccess: async (data, variables, onMutateResult, context) => {
      // Invalidate specified query keys after a successful mutation
      if (invalidateKeys) {
        await Promise.all(
          invalidateKeys.map((key) => queryClient.invalidateQueries({ queryKey: key })),
        );
      }
      onSuccess?.(data, variables, onMutateResult, context);
    },
    ...rest,
  });
}
