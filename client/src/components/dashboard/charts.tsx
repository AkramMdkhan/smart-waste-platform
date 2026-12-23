"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// the colours come from the theme tokens in globals.css, so they follow light and dark mode
export const chartColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

// the tooltip box uses the same colours as the rest of the app
const tooltipProps = {
  contentStyle: {
    backgroundColor: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 8,
    color: "var(--popover-foreground)",
    boxShadow: "0 4px 12px rgb(0 0 0 / 0.12)",
  },
  itemStyle: { color: "var(--popover-foreground)" },
  labelStyle: { color: "var(--popover-foreground)", fontWeight: 600 },
};

const axisTick = { fill: "var(--muted-foreground)", fontSize: 12 };

const legendText = (value: string) => (
  <span style={{ color: "var(--foreground)", fontSize: 12 }}>{value}</span>
);

// "2026-12" becomes "Dec 26"
export function formatMonth(value: string) {
  const [year, month] = value.split("-").map(Number);
  const name = new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-GB", {
    month: "short",
    timeZone: "UTC",
  });

  return `${name} ${String(year).slice(2)}`;
}

type CardProps = {
  title: string;
  description?: string;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  children: React.ReactNode;
};

export function ChartCard({
  title,
  description,
  loading,
  empty,
  emptyText = "Nothing to show yet.",
  children,
}: CardProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </CardHeader>
      <CardContent>
        {loading && <Skeleton className="h-64 w-full" />}

        {!loading && empty && (
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            {emptyText}
          </div>
        )}

        {!loading && !empty && <div className="h-64 w-full">{children}</div>}
      </CardContent>
    </Card>
  );
}

type BarSeries = { key: string; label: string; color?: string };

type BarProps = {
  data: Record<string, string | number>[];
  xKey: string;
  series: BarSeries[];
  xFormatter?: (value: string) => string;
  valueFormatter?: (value: number) => string;
};

export function BarSeriesChart({
  data,
  xKey,
  series,
  xFormatter = String,
  valueFormatter = String,
}: BarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          dataKey={xKey}
          tickFormatter={xFormatter}
          tick={axisTick}
          tickLine={false}
          axisLine={false}
        />
        <YAxis tick={axisTick} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          {...tooltipProps}
          cursor={{ fill: "var(--muted)", opacity: 0.6 }}
          labelFormatter={(label) => xFormatter(String(label))}
          formatter={(value) => valueFormatter(Number(value))}
        />
        {series.length > 1 && <Legend formatter={legendText} />}
        {series.map((entry, index) => (
          <Bar
            key={entry.key}
            dataKey={entry.key}
            name={entry.label}
            fill={entry.color ?? chartColors[index % chartColors.length]}
            radius={[6, 6, 0, 0]}
            maxBarSize={40}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

type DonutProps = {
  data: { name: string; value: number }[];
  valueFormatter?: (value: number) => string;
  colors?: string[];
};

export function DonutChart({
  data,
  valueFormatter = String,
  colors = chartColors,
}: DonutProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={2}
          stroke="var(--card)"
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={colors[index % colors.length]} />
          ))}
        </Pie>
        <Tooltip {...tooltipProps} formatter={(value) => valueFormatter(Number(value))} />
        <Legend verticalAlign="bottom" iconType="circle" formatter={legendText} />
      </PieChart>
    </ResponsiveContainer>
  );
}