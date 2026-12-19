"use client";

import { ArrowRight, CalendarCheck, Recycle, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
};

const steps = [
  { icon: CalendarCheck, title: "Request", text: "Book a pickup in minutes" },
  { icon: Truck, title: "Collect", text: "Our operator picks it up" },
  { icon: Recycle, title: "Recycle", text: "See how it was processed" },
];

export function Hero() {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;

  // customers go straight to the request form, everyone else is sent where they belong
  const pickupHref = !session
    ? "/login"
    : role === "customer"
      ? "/dashboard/request-pickup"
      : (dashboards[role ?? ""] ?? "/");

  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src="/hero-banner.jpg"
        alt="Sorted recycling bins for paper, plastic, glass and metal"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      {/* dark green layer keeps the text readable on any photo */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-green-950/90 via-green-950/70 to-green-950/30" />

      <div className="mx-auto flex min-h-[560px] max-w-7xl flex-col justify-center gap-12 px-4 py-16 md:min-h-[680px] md:py-24">
        <FadeIn className="max-w-2xl space-y-6 text-white">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-sm font-medium backdrop-blur">
            <Recycle className="size-4" />
            Smart waste collection and recycling
          </span>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Turn your waste into a{" "}
            <span className="text-green-400">cleaner tomorrow</span>
          </h1>

          <p className="max-w-xl text-lg text-white/85">
            Schedule a waste pickup from your home or business, follow it from request to
            recycling, and help keep your city clean.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href={pickupHref} className={buttonVariants({ size: "lg" })}>
              Request Waste Pickup
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex h-10 items-center justify-center rounded-md border border-white/70 px-6 text-sm font-medium text-white transition-colors hover:bg-white/15"
            >
              Explore Services
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={0.2}>
          <div className="grid gap-3 sm:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 p-4 text-white backdrop-blur"
              >
                <span className="rounded-lg bg-green-500/30 p-2">
                  <step.icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="text-sm text-white/80">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}