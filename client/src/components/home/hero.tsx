"use client";

import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
};

const steps = [
  {
    step: "01",
    icon: CalendarCheck,
    title: "Schedule Pickup",
    text: "Book residential or commercial collection in under 60 seconds.",
  },
  {
    step: "02",
    icon: Truck,
    title: "Live Dispatch",
    text: "Track assigned operators in real time from curb to facility.",
  },
  {
    step: "03",
    icon: Recycle,
    title: "Verified Impact",
    text: "Receive weight logs and diversion certificates automatically.",
  },
];

const trustSignals = [
  { icon: ShieldCheck, label: "ISO-compliant tracking" },
  { icon: Clock, label: "Same-day dispatch available" },
  { icon: Leaf, label: "Zero-landfill priority" },
];

export function Hero() {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;

  // Customers go straight to the request form; admins/operators go to their dashboards
  const pickupHref = !session
    ? "/login"
    : role === "customer"
      ? "/dashboard/request-pickup"
      : (dashboards[role ?? ""] ?? "/");

  return (
    <section className="relative isolate overflow-hidden bg-slate-950">
      {/* Background banner image */}
      <Image
        src="/hero-banner2.jpg"
        alt="Sorted recycling bins for paper, plastic, glass and metal"
        fill
        priority
        sizes="100vw"
        className="-z-30 scale-[1.02] object-cover object-center brightness-[0.84] contrast-[1.06] dark:brightness-[0.76] dark:contrast-[1.08]"
      />

      {/* Exact cinematic left-emerald + slate scrim */}
      <div
        className="absolute inset-0 -z-20 bg-gradient-to-r from-emerald-950/90 via-slate-950/65 to-slate-950/25 dark:from-slate-950/95 dark:via-slate-950/75 dark:to-slate-950/45"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-20 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/40 dark:from-slate-950/95 dark:via-transparent dark:to-slate-950/55"
        aria-hidden="true"
      />

      {/* Ambient emerald glow */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 -z-10 size-[480px] rounded-full bg-emerald-500/20 blur-[120px] dark:bg-emerald-500/15"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 md:pt-24 md:pb-16 lg:px-8 lg:pt-28">
        {/* Core Value Proposition & CTAs */}
        <FadeIn className="max-w-2xl space-y-7 text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-slate-950/75 px-4 py-1.5 text-xs font-medium tracking-wide text-emerald-100 shadow-sm backdrop-blur-md dark:border-emerald-400/25 dark:bg-slate-900/80">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            <Sparkles className="size-3.5 text-emerald-300" />
            <span>Smart Waste Operations &amp; Recycling Platform</span>
          </div>

          <div className="space-y-5">
            <h1 className="text-balance text-4xl font-bold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
              Turn your waste into a{" "}
              <span className="text-emerald-400 dark:text-emerald-300">
                cleaner tomorrow
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-200/95 sm:text-lg">
              Schedule on-demand pickups for your home or business, track
              operators in real time, and verify how every kilogram is sorted,
              weighed, and recycled.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href={pickupHref}
              className={cn(
                buttonVariants({ size: "lg" }),
                "group h-12 gap-2.5 rounded-xl bg-emerald-500 px-7 text-sm font-semibold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.35)] transition-all duration-200 hover:bg-emerald-400 active:scale-[0.98]"
              )}
            >
              Request Waste Pickup
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/services"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 bg-slate-900/75 px-7 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:border-white/35 hover:bg-slate-800/85 active:scale-[0.98] dark:border-white/15 dark:bg-slate-950/75 dark:hover:bg-slate-900/90"
            >
              Explore Services
            </Link>
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium text-slate-200/90 sm:text-sm">
            {trustSignals.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <item.icon className="size-4 text-emerald-400" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </FadeIn>

        {/* Bottom Integrated Workflow Bar (crisp light card in light mode, dark glass in dark mode) */}
        <FadeIn delay={0.2} className="mt-14 lg:mt-20">
          <div className="grid divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-white/70 bg-slate-100/95 text-slate-900 shadow-2xl backdrop-blur-xl dark:divide-white/10 dark:border-white/15 dark:bg-slate-950/85 dark:text-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
            {steps.map((step) => (
              <div
                key={step.title}
                className="group relative flex items-start gap-4 p-6 transition-colors duration-200 hover:bg-white dark:hover:bg-white/[0.04]"
              >
                <span
                  className="absolute inset-x-0 top-0 h-0.5 scale-x-0 bg-gradient-to-r from-emerald-500 to-teal-400 transition-transform duration-300 group-hover:scale-x-100"
                  aria-hidden="true"
                />
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 transition-all duration-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950">
                  <step.icon className="size-5" />
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
                      {step.step}
                    </span>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}