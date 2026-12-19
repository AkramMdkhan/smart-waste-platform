import { Eye, HeartHandshake, Leaf, Target, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { PickupButton } from "@/components/pickup-button";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us | Smart Waste",
  description: "Why we built Smart Waste and how we make waste collection and recycling simple.",
};

const values: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Leaf,
    title: "Sustainability first",
    text: "We want as much waste as possible to be sorted and recycled instead of being thrown away.",
  },
  {
    icon: Eye,
    title: "Transparency",
    text: "You see the price per kilogram upfront, the real collected weight, and what happened to your waste.",
  },
  {
    icon: HeartHandshake,
    title: "Accountability",
    text: "Every request has a clear owner at each step, from approval to collection to recycling.",
  },
  {
    icon: Target,
    title: "Simplicity",
    text: "Requesting a pickup should take a few minutes, not a few phone calls.",
  },
];

const roles = [
  {
    title: "Customers",
    text: "Households and businesses request pickups, follow their status, pay online and see the recycling results.",
  },
  {
    title: "Operators",
    text: "Our collection team confirms schedules, collects and weighs the waste, and records how it was sorted.",
  },
  {
    title: "Admins",
    text: "The management team reviews requests, assigns operators and keeps categories, prices and service areas up to date.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-gradient-to-b from-green-50 to-background">
        <Section className="py-14 md:py-16">
          <FadeIn className="mx-auto max-w-3xl space-y-4 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              About us
            </p>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Making waste collection and recycling simple
            </h1>
            <p className="text-muted-foreground">
              Smart Waste connects households and businesses with a waste management team,
              so collection is easy, fair and traceable, and more waste finds its way to
              recycling.
            </p>
          </FadeIn>
        </Section>
      </section>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <FadeIn className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Our mission
            </p>
            <h2 className="text-3xl font-bold tracking-tight">
              Less improper disposal, more recycling
            </h2>
            <p className="text-muted-foreground">
              Many people want to dispose of waste properly but do not know who to call,
              what it will cost or where it ends up. We built one place where you can ask
              for a pickup, pay a fair price for the weight collected and see how your
              waste was processed.
            </p>
            <p className="text-muted-foreground">
              By making the process clear for everyone involved, we hope to reduce
              improper dumping and encourage people to sort their waste.
            </p>
          </FadeIn>

          <FadeIn delay={0.15} className="grid gap-4">
            {roles.map((role) => (
              <Card key={role.title} className="gap-1 p-5">
                <h3 className="font-semibold">{role.title}</h3>
                <p className="text-sm text-muted-foreground">{role.text}</p>
              </Card>
            ))}
          </FadeIn>
        </div>
      </Section>

      <section className="bg-muted/40">
        <Section>
          <SectionHeading
            eyebrow="What we believe"
            title="Our values"
            description="The ideas behind how the platform works."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <FadeIn key={value.title} delay={index * 0.08} className="h-full">
                <Card className="h-full gap-3 p-6 transition-shadow hover:shadow-lg">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <value.icon className="size-6" />
                  </span>
                  <h3 className="text-lg font-semibold">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.text}</p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </Section>
      </section>

      <Section className="max-w-3xl text-center">
        <FadeIn className="space-y-4">
          <h2 className="text-3xl font-bold tracking-tight">Ready to get started?</h2>
          <p className="text-muted-foreground">
            Request your first pickup and see how simple waste collection can be.
          </p>
          <div className="pt-2">
            <PickupButton size="lg" loggedOutHref="/register" />
          </div>
        </FadeIn>
      </Section>
    </>
  );
}