"use client";

import { ArrowRight, CheckCircle2, Recycle, Sparkles } from "lucide-react";
import Link from "next/link";
import { FadeIn, Section } from "@/components/section";
import { authClient } from "@/lib/auth-client";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
};

const highlights = [
  "Same-week pickup scheduling",
  "Live collection tracking",
  "Zero hidden fees",
];

export function CtaBanner() {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;

  const pickupHref = !session
    ? "/register"
    : role === "customer"
      ? "/dashboard/request-pickup"
      : (dashboards[role ?? ""] ?? "/");

  const buttonLabel = !session
    ? "Start free today"
    : role === "customer"
      ? "Request waste pickup"
      : "Go to dashboard";

  return (
    <Section className="pt-0">
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950 via-green-950 to-emerald-900 px-6 py-16 text-center text-white shadow-2xl shadow-emerald-950/25 md:px-14 md:py-20">
          {/* Subtle grid texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"
          />

          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl"
          />

          {/* Subtle watermark icon */}
          <Recycle
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -right-12 size-64 text-white/[0.03]"
          />

          <div className="relative mx-auto max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1 text-xs font-medium tracking-wide text-emerald-300 backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              <span>Smart Waste Management</span>
            </div>

            <h2 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl md:leading-[1.1]">
              Ready to streamline your{" "}
              <span className="bg-gradient-to-r from-emerald-300 to-green-200 bg-clip-text text-transparent">
                waste collection?
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-emerald-100/80 md:text-lg">
              Schedule your first pickup in minutes, track every collection in real
              time, and turn everyday waste into measurable impact.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={pickupHref}
                className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-emerald-950 shadow-lg shadow-black/15 transition-all hover:bg-emerald-50 hover:shadow-xl sm:w-auto"
              >
                {buttonLabel}
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/waste-categories"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 px-7 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-white/30 hover:bg-white/10 sm:w-auto"
              >
                Explore accepted materials
              </Link>
            </div>

            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs text-emerald-200/75 sm:text-sm">
              {highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </FadeIn>
    </Section>
  );
}