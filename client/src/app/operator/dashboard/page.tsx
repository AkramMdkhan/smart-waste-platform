"use client";

import {
  CalendarClock,
  CheckCheck,
  ClipboardList,
  PackageCheck,
  Scale,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  BarSeriesChart,
  ChartCard,
  DonutChart,
  formatMonth,
} from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/stat-card";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";

type Stats = {
  totalAssigned: number;
  newAssigned: number;
  scheduledPickups: number;
  collectedRequests: number;
  completedRequests: number;
  totalCollectedKg: number;
  monthly: { month: string; requests: number; kg: number }[];
  categories: { name: string; kg: number }[];
};

export default function OperatorDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api<Stats>("/operator/stats")
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch((error) => {
        if (cancelled) return;
        setFailed(true);
        toast.error(error instanceof Error ? error.message : "Could not load your dashboard");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loading = !stats && !failed;
  const hasMonthly = stats?.monthly.some((row) => row.requests > 0) ?? false;
  const hasCategories = (stats?.categories.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Operator Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Your assigned requests and collection statistics.
          </p>
        </div>
        <Link href="/operator/requests" className={buttonVariants()}>
          View my requests
        </Link>
      </div>

      {failed && (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          Your dashboard could not be loaded. Please refresh the page and try again.
        </Card>
      )}

      {!failed && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total assigned requests"
              value={stats?.totalAssigned ?? 0}
              icon={ClipboardList}
              loading={loading}
            />
            <StatCard
              title="New assigned requests"
              value={stats?.newAssigned ?? 0}
              icon={Sparkles}
              hint="Waiting for you to schedule"
              loading={loading}
            />
            <StatCard
              title="Scheduled pickups"
              value={stats?.scheduledPickups ?? 0}
              icon={CalendarClock}
              loading={loading}
            />
            <StatCard
              title="Collected requests"
              value={stats?.collectedRequests ?? 0}
              icon={PackageCheck}
              hint="Collected, not completed yet"
              loading={loading}
            />
            <StatCard
              title="Completed requests"
              value={stats?.completedRequests ?? 0}
              icon={CheckCheck}
              loading={loading}
            />
            <StatCard
              title="Total collected waste"
              value={`${stats?.totalCollectedKg ?? 0} kg`}
              icon={Scale}
              hint="Actual weight you recorded"
              loading={loading}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Collection statistics"
              description="Requests collected per month"
              loading={loading}
              empty={!hasMonthly}
              emptyText="No collections recorded yet."
            >
              <BarSeriesChart
                data={stats?.monthly ?? []}
                xKey="month"
                xFormatter={formatMonth}
                series={[{ key: "requests", label: "Requests" }]}
              />
            </ChartCard>

            <ChartCard
              title="Waste category distribution"
              description="Kilograms collected per category"
              loading={loading}
              empty={!hasCategories}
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
          </div>

          <ChartCard
            title="Total collected waste weight"
            description="Kilograms collected per month"
            loading={loading}
            empty={!hasMonthly}
            emptyText="No collections recorded yet."
          >
            <BarSeriesChart
              data={stats?.monthly ?? []}
              xKey="month"
              xFormatter={formatMonth}
              valueFormatter={(value) => `${value} kg`}
              series={[{ key: "kg", label: "Weight (kg)", color: "var(--chart-2)" }]}
            />
          </ChartCard>
        </>
      )}
    </div>
  );
}