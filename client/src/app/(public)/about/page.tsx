import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  HeartHandshake,
  Leaf,
  Recycle,
  ShieldCheck,
  Target,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PickupButton } from "@/components/pickup-button";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us | Smart Waste",
  description:
    "Why we built Smart Waste and how we make waste collection and recycling simple, fair, and traceable.",
};

const highlights = [
  { label: "Pricing Model", value: "Per-kilogram upfront" },
  { label: "Workflow", value: "End-to-end traceable" },
  { label: "Coverage", value: "Homes & businesses" },
];

const values: { number: string; icon: LucideIcon; title: string; text: string }[] = [
  {
    number: "01",
    icon: Leaf,
    title: "Sustainability first",
    text: "We want as much waste as possible to be sorted and recycled instead of ending up in landfills.",
  },
  {
    number: "02",
    icon: Eye,
    title: "Transparency",
    text: "You see the price per kilogram upfront, the real collected weight, and exactly how your waste was processed.",
  },
  {
    number: "03",
    icon: HeartHandshake,
    title: "Accountability",
    text: "Every request has a clear owner at each step—from admin approval to field collection and recycling.",
  },
  {
    number: "04",
    icon: Target,
    title: "Simplicity",
    text: "Requesting a pickup should take a couple of minutes online, not a string of phone calls.",
  },
];

const roles: { icon: LucideIcon; badge: string; title: string; text: string }[] = [
  {
    icon: Users,
    badge: "Demand",
    title: "Customers",
    text: "Households and businesses request pickups, track live status, pay online, and review recycling results.",
  },
  {
    icon: Truck,
    badge: "Field Ops",
    title: "Operators",
    text: "Collection teams confirm schedules, pick up and weigh waste on-site, and record how each load is sorted.",
  },
  {
    icon: Building2,
    badge: "Management",
    title: "Admins",
    text: "Operations teams review requests, assign operators, and keep categories, pricing, and service areas current.",
  },
];

const missionPoints = [
  "Clear per-kilogram pricing before you book",
  "Digital weight logs for every collected load",
  "Verified sorting and recycling outcomes",
];

export default function AboutPage() {
  return (
    <>
      {/* Hero Header */}
      <section className="relative isolate overflow-hidden border-b border-border/60 bg-gradient-to-b from-emerald-50/80 via-background to-background dark:from-emerald-950/30 dark:via-background dark:to-background">
        {/* Subtle grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#10b9810d_1px,transparent_1px),linear-gradient(to_bottom,#10b9810d_1px,transparent_1px)] bg-[size:40px_40px] dark:bg-[linear-gradient(to_right,#10b98114_1px,transparent_1px),linear-gradient(to_bottom,#10b98114_1px,transparent_1px)]"
          aria-hidden="true"
        />

        <Section className="py-16 md:py-24">
          <FadeIn className="mx-auto max-w-3xl space-y-6 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Recycle className="size-3.5" />
              About Smart Waste
            </span>

            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:leading-[1.1]">
              Making waste collection and recycling{" "}
              <span className="text-primary">simple and traceable</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Smart Waste connects households and businesses with a coordinated waste
              management team—so every pickup is easy to schedule, fairly priced, and
              accounted for from curb to recycling.
            </p>
          </FadeIn>

          {/* Clean Platform Highlights Strip */}
          <FadeIn delay={0.15} className="mx-auto mt-12 max-w-3xl">
            <div className="grid divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-sm backdrop-blur sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {highlights.map((item) => (
                <div key={item.label} className="px-6 py-4 text-center">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-foreground">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </FadeIn>
        </Section>
      </section>

      {/* Mission & Platform Ecosystem */}
      <Section>
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <FadeIn className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Our mission
              </p>
              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Less improper disposal, more recycling
              </h2>
            </div>

            <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
              <p>
                Many people want to dispose of waste properly but do not know who to call,
                what it will cost, or where it ends up. We built one platform where you can
                schedule a pickup, pay a fair rate for the exact weight collected, and see
                how your waste was processed.
              </p>
              <p>
                By bringing clarity to everyone involved, we help reduce improper dumping
                and make sorting waste a practical everyday habit.
              </p>
            </div>

            <ul className="space-y-2.5 pt-1">
              {missionPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2.5 text-sm font-medium text-foreground"
                >
                  <CheckCircle2 className="size-4 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.15} className="grid gap-4 lg:col-span-6">
            {roles.map((role) => (
              <Card
                key={role.title}
                className="group flex flex-row items-start gap-4 border-border/70 p-5 transition-all hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <role.icon className="size-5" />
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{role.title}</h3>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {role.badge}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {role.text}
                  </p>
                </div>
              </Card>
            ))}
          </FadeIn>
        </div>
      </Section>

      {/* Core Values */}
      <section className="border-y border-border/60 bg-muted/40">
        <Section>
          <SectionHeading
            eyebrow="What we believe"
            title="Our values"
            description="The principles that guide how every pickup, route, and report works."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <FadeIn key={value.title} delay={index * 0.08} className="h-full">
                <Card className="group flex h-full flex-col gap-4 border-border/70 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <value.icon className="size-5" />
                    </span>
                    <span className="text-xs font-semibold tracking-wider text-muted-foreground/70">
                      {value.number}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold text-foreground">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {value.text}
                    </p>
                  </div>
                </Card>
              </FadeIn>
            ))}
          </div>
        </Section>
      </section>

      {/* Bottom CTA Banner */}
      <Section>
        <FadeIn>
          <div className="relative overflow-hidden rounded-3xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-card to-teal-50/60 px-6 py-12 text-center shadow-sm dark:border-emerald-900/60 dark:from-emerald-950/40 dark:via-card dark:to-teal-950/20 sm:px-12 md:py-16">
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3.5" />
                Fair, transparent waste management
              </div>

              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to get started?
              </h2>

              <p className="text-base text-muted-foreground">
                Request your first pickup in minutes and see how simple, accountable waste
                collection can be.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <PickupButton size="lg" loggedOutHref="/register" />
                <Link
                  href="/services"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  Explore Services
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </Section>
    </>
  );
}