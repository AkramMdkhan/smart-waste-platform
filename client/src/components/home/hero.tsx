"use client";

import {
  ArrowRight,
  CalendarCheck,
  Clock,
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
    <section className="relative isolate overflow-hidden bg-slate-900 dark:bg-slate-950">
      {/* Full-clarity background image */}
      <Image
        src="/hero-banner2.jpg"
        alt="Sorted recycling bins for paper, plastic, glass and metal"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />

      {/* Soft left-to-right scrim: slightly deeper in dark mode for seamless blending */}
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/80 via-slate-950/45 to-transparent dark:from-slate-950/90 dark:via-slate-950/55 dark:to-slate-950/15"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 md:pt-24 md:pb-16 lg:px-8">
        {/* Core Value Proposition & CTAs */}
        <FadeIn className="max-w-2xl space-y-7 text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white backdrop-blur-md dark:border-white/20 dark:bg-slate-950/40 sm:text-sm">
            <Sparkles className="size-3.5 text-emerald-300" />
            <span>Smart Waste Operations &amp; Recycling Platform</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-balance text-4xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Turn your waste into a{" "}
              <span className="text-emerald-500">cleaner tomorrow</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-white/90 drop-shadow-sm sm:text-lg">
              Schedule on-demand pickups for your home or business, track operators
              in real time, and verify how every kilogram is sorted and recycled.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link
              href={pickupHref}
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 gap-2 rounded-lg bg-emerald-500 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-950/25 transition-all hover:bg-emerald-600 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
              )}
            >
              Request Waste Pickup
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/services"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-white/60 bg-white/15 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/25 dark:border-white/25 dark:bg-slate-950/40 dark:hover:bg-slate-900/60"
            >
              Explore Services
            </Link>
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/20 pt-6 text-xs text-white/90 sm:text-sm">
            {trustSignals.map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <item.icon className="size-4 text-emerald-300" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </FadeIn>

        {/* Bottom Integrated Workflow Bar (Adapts to Light & Dark Theme) */}
        <FadeIn delay={0.2} className="mt-14 lg:mt-16">
          <div className="grid divide-y divide-slate-200/60 overflow-hidden rounded-2xl border border-white/60 bg-white/85 text-slate-900 shadow-lg backdrop-blur-xl dark:divide-white/10 dark:border-white/15 dark:bg-slate-950/75 dark:text-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
            {steps.map((step) => (
              <div
                key={step.title}
                className="group flex items-start gap-4 p-5 transition-colors hover:bg-white dark:hover:bg-white/5"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/20 dark:text-emerald-300 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950">
                  <step.icon className="size-5" />
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold tracking-wider text-emerald-600 dark:text-emerald-400">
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