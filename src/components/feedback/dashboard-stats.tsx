"use client";

/**
 * DashboardStats — Client Component.
 *
 * Uses useQuery with the same key as the server prefetch.
 * On first render, data is already in cache — no loading spinner shown.
 * Background refetch happens automatically after staleTime expires.
 */

import { useQuery } from "@tanstack/react-query";

import { apiGet } from "@/lib/api/client";
import { type StatsData } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: async (): Promise<StatsData> => {
      const result = await apiGet<StatsData>("/stats");
      if (!result.ok) throw new Error(result.error);
      return result.data;
    },
  });
}

export function DashboardStats(): React.ReactElement {
  const { data, isError, error } = useStats();

  if (isError) {
    return (
      <p className="text-sm text-destructive" role="alert">
        Failed to load stats: {error.message}
      </p>
    );
  }

  const stats = [
    { label: "Total Users", value: data?.totalUsers?.toLocaleString() ?? "—" },
    { label: "Active Today", value: data?.activeToday?.toLocaleString() ?? "—" },
    { label: "Revenue", value: data?.revenue ? `$${data.revenue.toLocaleString()}` : "—" },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
