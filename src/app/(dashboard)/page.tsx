/**
 * Dashboard page — React Server Component.
 *
 * Pattern: fetch data on the server, pass via HydrationBoundary to
 * TanStack Query. Client components get instant data with no loading state,
 * and can refetch/mutate without re-running the server fetch.
 */

import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query";

import { apiGet } from "@/lib/api/client";
import { type StatsData } from "@/types";
import { DashboardStats } from "@/components/feedback/dashboard-stats";

async function prefetchStats(queryClient: QueryClient): Promise<void> {
  await queryClient.prefetchQuery({
    queryKey: ["stats"],
    queryFn: async () => {
      const result = await apiGet<StatsData>("/stats");
      if (!result.ok) throw new Error(result.error);
      return result.data;
    },
  });
}

export default async function DashboardPage(): Promise<React.ReactElement> {
  const queryClient = new QueryClient();
  await prefetchStats(queryClient);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
      {/* HydrationBoundary ships the prefetched cache to the client */}
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DashboardStats />
      </HydrationBoundary>
    </div>
  );
}
