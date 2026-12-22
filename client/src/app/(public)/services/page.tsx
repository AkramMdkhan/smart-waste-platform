import {
  AlertCircle,
  ArrowRight,
  Building2,
  Home,
  Inbox,
  PackageCheck,
  Recycle,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PickupButton } from "@/components/pickup-button";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Our Services | Smart Waste",
  description:
    "Waste collection and recycling services for households and businesses, with upfront per-kilogram pricing and live tracking.",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

type Category = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  pricePerKg: number; // paisa
};

const highlights = [
  { label: "Booking", value: "Schedule online in minutes" },
  { label: "Weighing", value: "Verified on-site weight logs" },
  { label: "Reporting", value: "Recycled vs. non-recycled split" },
];

const services: {
  number: string;
  icon: LucideIcon;
  title: string;
  text: string;
}[] = [
  {
    number: "01",
    icon: Home,
    title: "Household collection",
    text: "Pick up everyday waste directly from your home. Choose the categories, date, and a time slot that suits you.",
  },
  {
    number: "02",
    icon: Building2,
    title: "Business collection",
    text: "Regular waste pickups for shops, offices, and small businesses, with clear weights and a digital record of every collection.",
  },
  {
    number: "03",
    icon: PackageCheck,
    title: "Multi-category pickup",
    text: "Combine plastic, paper, glass, metal, and more in one request. Enter an estimate per category—we weigh the real amount.",
  },
  {
    number: "04",
    icon: Recycle,
    title: "Sorting and recycling",
    text: "Collected waste is sorted carefully, and the exact recyclable and non-recyclable amounts are recorded on your request.",
  },
];

async function getCategories(): Promise<Category[] | null> {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return null;

    const result = (await response.json()) as { data: Category[] };
    return Array.isArray(result.data) ? result.data : null;
  } catch {
    return null;
  }
}

export default async function ServicesPage() {
  const categories = await getCategories();

  return (
    <>
      {/* Hero Header */}
      <section className="relative isolate overflow-hidden border-b border-border/60 bg-gradient-to-b from-emerald-50/80 via-background to-background dark:from-emerald-950/30 dark:via-background dark:to-background">
        {/* Subtle architectural grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,#10b9810d_1px,transparent_1px),linear-gradient(to_bottom,#10b9810d_1px,transparent_1px)] bg-[size:40px_40px] dark:bg-[linear-gradient(to_right,#10b98114_1px,transparent_1px),linear-gradient(to_bottom,#10b98114_1px,transparent_1px)]"
          aria-hidden="true"
        />

        <Section className="py-16 md:py-24">
          <FadeIn className="mx-auto max-w-3xl space-y-6 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300">
              <Sparkles className="size-3.5" />
              Our Services
            </span>

            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:leading-[1.1]">
              Waste collection that{" "}
              <span className="text-primary">fits your day</span>
            </h1>

            <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              From a single bag at home to recurring pickups for your business, we
              collect, weigh, sort, and recycle—keeping you updated at every step.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <PickupButton size="lg" loggedOutHref="/register" />
              <Link
                href="#categories"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Browse Categories
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </FadeIn>

          {/* Clean Service Highlights Strip */}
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

      {/* Core Services Grid */}
      <Section>
        <SectionHeading
          eyebrow="What we offer"
          title="Services for homes and businesses"
          description="Everything is handled online—from your first pickup request to the final recycling report."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <FadeIn key={service.title} delay={index * 0.08} className="h-full">
              <Card className="group flex h-full flex-col gap-4 border-border/70 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <service.icon className="size-5" />
                  </span>
                  <span className="text-xs font-semibold tracking-wider text-muted-foreground/70">
                    {service.number}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold text-foreground">
                    {service.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {service.text}
                  </p>
                </div>
              </Card>
            </FadeIn>
          ))}
        </div>
      </Section>

      {/* Available Waste Categories */}
      <section
        id="categories"
        className="scroll-mt-16 border-y border-border/60 bg-muted/40"
      >
        <Section>
          <SectionHeading
            eyebrow="Waste we collect"
            title="Available waste categories"
            description="These are the categories we collect right now, with transparent per-kilogram pricing."
          />

          {categories === null && (
            <Card className="mx-auto flex max-w-md flex-col items-center gap-3 border-dashed p-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="size-6" />
              </span>
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">
                  Unable to load categories
                </h3>
                <p className="text-sm text-muted-foreground">
                  Categories could not be loaded right now. Please try again in a
                  moment.
                </p>
              </div>
            </Card>
          )}

          {categories !== null && categories.length === 0 && (
            <Card className="mx-auto flex max-w-md flex-col items-center gap-3 border-dashed p-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Inbox className="size-6" />
              </span>
              <div className="space-y-1">
                <h3 className="font-semibold text-foreground">
                  No categories available yet
                </h3>
                <p className="text-sm text-muted-foreground">
                  No waste categories are listed right now. Please check back soon.
                </p>
              </div>
            </Card>
          )}

          {categories !== null && categories.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <FadeIn
                  key={category._id}
                  delay={(index % 4) * 0.08}
                  className="h-full"
                >
                  <Link
                    href={`/waste-categories?category=${category._id}`}
                    className="group block h-full"
                  >
                    <Card className="flex h-full flex-col gap-0 overflow-hidden border-border/70 py-0 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute right-3 bottom-3 rounded-full border border-white/60 bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur dark:border-white/15 dark:bg-slate-950/80 dark:text-emerald-300">
                          ৳{(category.pricePerKg / 100).toFixed(2)} / kg
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                        <div className="space-y-1">
                          <h3 className="font-semibold text-foreground transition-colors group-hover:text-primary">
                            {category.name}
                          </h3>
                          {category.description && (
                            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {category.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-xs font-medium text-primary">
                          <span>View details</span>
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </Card>
                  </Link>
                </FadeIn>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/waste-categories"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              See all category details
              <ArrowRight className="size-4" />
            </Link>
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
                Simple, transparent scheduling
              </div>

              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to book a pickup?
              </h2>

              <p className="text-base text-muted-foreground">
                Select your categories, pick a convenient time slot, and let our team
                handle the rest.
              </p>

              <div className="pt-2">
                <PickupButton size="lg" loggedOutHref="/register" />
              </div>
            </div>
          </div>
        </FadeIn>
      </Section>
    </>
  );
}