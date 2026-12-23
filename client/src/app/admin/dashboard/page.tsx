"use client";

import {
  Banknote,
  CalendarClock,
  CheckCheck,
  ClipboardList,
  Hourglass,
  Recycle,
  Scale,
  UserCog,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  BarSeriesChart,
  ChartCard,
  DonutChart,
  formatMonth,
} from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { formatMoney, REQUEST_STATUSES, statusLabel } from "@/lib/request-utils";

type Stats = {
  totalCustomers: number;
  totalOperators: number;
  totalRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalCollectedKg: number;
  totalRecycledKg: number;
  totalNonRecycledKg: number;
  totalRevenue: number; // paisa
  statusCounts: Record<string, number>;
  monthlyRequests: { month: string; requests: number }[];
  monthlyRevenue: { month: string; revenue: number; payments: number }[]; // paisa
  monthlyWeight: { month: string; kg: number; collections: number }[];
  categories: { name: string; kg: number }[];
  areas: { name: string; requests: number; kg: number }[];
  centers: {
    name: string;
    recyclableKg: number;
    nonRecyclableKg: number;
    categories: number;
    recycleRate: number;
  }[];
};

// one colour per request status, matching the status badges
const statusColors: Record<string, string> = {
  REQUESTED: "#f59e0b",
  APPROVED: "#3b82f6",
  REJECTED: "#ef4444",
  SCHEDULED: "#6366f1",
  COLLECTED: "#06b6d4",
  AWAITING_PAYMENT: "#f97316",
  PAID: "#10b981",
  COMPLETED: "#16a34a",
  CANCELLED: "#9ca3af",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<Stats>("/admin/stats")
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setFailed(true);
        toast.error(error instanceof Error ? error.message : "Could not load the dashboard");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loading = !stats && !failed;

  const statusData = REQUEST_STATUSES.filter((status) => stats?.statusCounts[status]).map(
    (status) => ({
      name: statusLabel(status),
      value: stats?.statusCounts[status] ?? 0,
      color: statusColors[status],
    }),
  );

  const recycledTotal = (stats?.totalRecycledKg ?? 0) + (stats?.totalNonRecycledKg ?? 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          An overview of the whole platform, calculated from the database.
        </p>
      </div>

      {failed && (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          The dashboard could not be loaded. Please refresh the page and try again.
        </Card>
      )}

      {!failed && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total customers"
              value={stats?.totalCustomers ?? 0}
              icon={Users}
              loading={loading}
            />
            <StatCard
              title="Total operators"
              value={stats?.totalOperators ?? 0}
              icon={UserCog}
              loading={loading}
            />
            <StatCard
              title="Total collection requests"
              value={stats?.totalRequests ?? 0}
              icon={ClipboardList}
              loading={loading}
            />
            <StatCard
              title="Pending requests"
              value={stats?.pendingRequests ?? 0}
              icon={Hourglass}
              hint="Waiting for approval"
              loading={loading}
            />
            <StatCard
              title="Scheduled pickups"
              value={stats?.scheduledPickups ?? 0}
              icon={CalendarClock}
              loading={loading}
            />
            <StatCard
              title="Completed requests"
              value={stats?.completedRequests ?? 0}
              icon={CheckCheck}
              loading={loading}
            />
            <StatCard
              title="Total waste collected"
              value={`${stats?.totalCollectedKg ?? 0} kg`}
              icon={Scale}
              hint="Actual weight recorded"
              loading={loading}
            />
            <StatCard
              title="Total recycled waste"
              value={`${stats?.totalRecycledKg ?? 0} kg`}
              icon={Recycle}
              hint="Recyclable weight of processed waste"
              loading={loading}
            />
            <StatCard
              title="Total revenue"
              value={formatMoney(stats?.totalRevenue ?? 0)}
              icon={Banknote}
              hint="Verified payments only"
              loading={loading}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Monthly collection requests"
              description="Requests submitted per month"
              loading={loading}
              empty={!stats?.monthlyRequests.some((row) => row.requests > 0)}
              emptyText="No requests yet."
            >
              <BarSeriesChart
                data={stats?.monthlyRequests ?? []}
                xKey="month"
                xFormatter={formatMonth}
                series={[{ key: "requests", label: "Requests" }]}
              />
            </ChartCard>

            <ChartCard
              title="Monthly revenue"
              description="Verified payments per month, in taka"
              loading={loading}
              empty={!stats?.monthlyRevenue.some((row) => row.revenue > 0)}
              emptyText="No payments received yet."
            >
              <BarSeriesChart
                data={(stats?.monthlyRevenue ?? []).map((row) => ({
                  month: row.month,
                  revenue: row.revenue / 100,
                }))}
                xKey="month"
                xFormatter={formatMonth}
                valueFormatter={(value) => `৳${value.toFixed(2)}`}
                series={[{ key: "revenue", label: "Revenue", color: "var(--chart-2)" }]}
              />
            </ChartCard>
          </div>

          <ChartCard
            title="Monthly waste collection"
            description="Kilograms actually collected per month"
            loading={loading}
            empty={!stats?.monthlyWeight.some((row) => row.kg > 0)}
            emptyText="No waste collected yet."
          >
            <BarSeriesChart
              data={stats?.monthlyWeight ?? []}
              xKey="month"
              xFormatter={formatMonth}
              valueFormatter={(value) => `${value} kg`}
              series={[{ key: "kg", label: "Weight (kg)", color: "var(--chart-3)" }]}
            />
          </ChartCard>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Waste category distribution"
              description="Kilograms collected per category"
              loading={loading}
              empty={(stats?.categories.length ?? 0) === 0}
              emptyText="No waste collected yet."
            >
              <DonutChart
                data={(stats?.categories ?? []).map((row) => ({
                  name: row.name,
                  value: row.kg,
                }))}
                valueFormatter={(value) => `${value} kg`}
              />
            </ChartCard>

            <ChartCard
              title="Recycled vs non-recycled waste"
              description="From the recycling records of processed waste"
              loading={loading}
              empty={recycledTotal === 0}
              emptyText="No recycling recorded yet."
            >
              <DonutChart
                data={[
                  { name: "Recycled", value: stats?.totalRecycledKg ?? 0 },
                  { name: "Not recycled", value: stats?.totalNonRecycledKg ?? 0 },
                ]}
                colors={["var(--chart-1)", "var(--chart-4)"]}
                valueFormatter={(value) => `${value} kg`}
              />
            </ChartCard>

            <ChartCard
              title="Collection request status distribution"
              description="How many requests are in each status"
              loading={loading}
              empty={statusData.length === 0}
              emptyText="No requests yet."
            >
              <DonutChart
                data={statusData.map((row) => ({ name: row.name, value: row.value }))}
                colors={statusData.map((row) => row.color)}
              />
            </ChartCard>

            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-base">Area-wise collection statistics</CardTitle>
                <p className="text-xs text-muted-foreground">Busiest areas first</p>
              </CardHeader>
              <CardContent>
                {loading && <Skeleton className="h-64 w-full" />}

                {!loading && (stats?.areas.length ?? 0) === 0 && (
                  <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
                    No requests yet.
                  </div>
                )}

                {!loading && (stats?.areas.length ?? 0) > 0 && (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Area</TableHead>
                          <TableHead className="text-right">Requests</TableHead>
                          <TableHead className="text-right">Collected</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stats?.areas.map((area) => (
                          <TableRow key={area.name}>
                            <TableCell className="font-medium">{area.name}</TableCell>
                            <TableCell className="text-right">{area.requests}</TableCell>
                            <TableCell className="text-right">{area.kg} kg</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recycling center performance</CardTitle>
              <p className="text-xs text-muted-foreground">
                Waste sent to each center, and how much of it was recyclable
              </p>
            </CardHeader>
            <CardContent>
              {loading && <Skeleton className="h-40 w-full" />}

              {!loading && (stats?.centers.length ?? 0) === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No recycling has been recorded with a center yet.
                </p>
              )}

              {!loading && (stats?.centers.length ?? 0) > 0 && (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Center</TableHead>
                        <TableHead className="text-right">Recyclable</TableHead>
                        <TableHead className="text-right">Not recyclable</TableHead>
                        <TableHead className="hidden text-right sm:table-cell">Records</TableHead>
                        <TableHead className="text-right">Recycling rate</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats?.centers.map((center) => (
                        <TableRow key={center.name}>
                          <TableCell className="font-medium">{center.name}</TableCell>
                          <TableCell className="text-right">{center.recyclableKg} kg</TableCell>
                          <TableCell className="text-right">
                            {center.nonRecyclableKg} kg
                          </TableCell>
                          <TableCell className="hidden text-right sm:table-cell">
                            {center.categories}
                          </TableCell>
                          <TableCell className="text-right font-medium text-primary">
                            {center.recycleRate}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}