"use client";

import { ArrowRight, CheckCircle2, Recycle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
};

const points = [
  "Request a pickup in a few clicks",
  "Track every collection live",
  "See how your waste is recycled",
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
    <section className="bg-gradient-to-b from-green-50 to-background">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 md:py-20 lg:grid-cols-2">
        <FadeIn className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1 text-sm font-medium text-green-700">
            <Recycle className="size-4" />
            Smart waste collection and recycling
          </span>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Turn your waste into a{" "}
            <span className="text-primary">cleaner tomorrow</span>
          </h1>

          <p className="max-w-xl text-lg text-muted-foreground">
            Schedule a waste pickup from your home or business, follow it from request to
            recycling, and help keep your city clean.
          </p>

          <ul className="space-y-2">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="size-5 shrink-0 text-primary" />
                {point}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <Link href={pickupHref} className={buttonVariants({ size: "lg" })}>
              Request Waste Pickup
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/services"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Explore Services
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border shadow-lg">
            <Image
              src="/hero-banner.jpg"
              alt="Sorted recycling bins for paper, plastic, glass and metal"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}