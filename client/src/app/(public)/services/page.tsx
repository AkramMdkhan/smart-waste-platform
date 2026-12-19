import { Building2, Home, PackageCheck, Recycle, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PickupButton } from "@/components/pickup-button";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Our Services | Smart Waste",
  description: "Waste collection and recycling services for households and businesses.",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

type Category = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  pricePerKg: number; // paisa
};

const services: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Home,
    title: "Household collection",
    text: "Pick up your everyday waste from your home. Choose the categories, the date and a time slot that suits you.",
  },
  {
    icon: Building2,
    title: "Business collection",
    text: "Regular waste pickup for shops, offices and small businesses, with clear weights and a record of every collection.",
  },
  {
    icon: PackageCheck,
    title: "Multi-category pickup",
    text: "Plastic, paper, glass, metal and more in one request. Enter an estimate for each category, and we weigh the real amount.",
  },
  {
    icon: Recycle,
    title: "Sorting and recycling",
    text: "Collected waste is sorted, and the recyclable and non-recyclable amounts are recorded and shown on your request.",
  },
];

async function getCategories(): Promise<Category[] | null> {
  try {
    const response = await fetch(`${API_URL}/categories`, { next: { revalidate: 60 } });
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
      <section className="bg-gradient-to-b from-green-50 to-background">
        <Section className="py-14 md:py-16">
          <FadeIn className="mx-auto max-w-2xl space-y-4 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Our services
            </p>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
              Waste collection that fits your day
            </h1>
            <p className="text-muted-foreground">
              From a single bag at home to regular pickups for your business, we collect,
              weigh, sort and recycle, and keep you updated at every step.
            </p>
            <div className="pt-2">
              <PickupButton size="lg" loggedOutHref="/register" />
            </div>
          </FadeIn>
        </Section>
      </section>

      <Section>
        <SectionHeading
          eyebrow="What we offer"
          title="Services for homes and businesses"
          description="Everything is handled online, from the first request to the recycling report."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => (
            <FadeIn key={service.title} delay={index * 0.08} className="h-full">
              <Card className="h-full gap-3 p-6 transition-shadow hover:shadow-lg">
                <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <service.icon className="size-6" />
                </span>
                <h3 className="text-lg font-semibold">{service.title}</h3>
                <p className="text-sm text-muted-foreground">{service.text}</p>
              </Card>
            </FadeIn>
          ))}
        </div>
      </Section>

      <section className="bg-muted/40">
        <Section>
          <SectionHeading
            eyebrow="Waste we collect"
            title="Available waste categories"
            description="These are the categories we collect right now, with their price per kilogram."
          />

          {categories === null && (
            <p className="text-center text-muted-foreground">
              Categories could not be loaded right now. Please try again in a moment.
            </p>
          )}

          {categories !== null && categories.length === 0 && (
            <p className="text-center text-muted-foreground">
              No waste categories are available yet. Please check back soon.
            </p>
          )}

          {categories !== null && categories.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((category, index) => (
                <FadeIn key={category._id} delay={(index % 4) * 0.08} className="h-full">
                  <Link
                    href={`/waste-categories?category=${category._id}`}
                    className="block h-full"
                  >
                    <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
                      <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="space-y-1 p-4">
                        <h3 className="font-semibold">{category.name}</h3>
                        <p className="text-sm font-medium text-primary">
                          ৳{(category.pricePerKg / 100).toFixed(2)} / kg
                        </p>
                      </div>
                    </Card>
                  </Link>
                </FadeIn>
              ))}
            </div>
          )}

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <PickupButton loggedOutHref="/register" />
            <Link
              href="/waste-categories"
              className="inline-flex h-10 items-center justify-center rounded-md border px-6 text-sm font-medium transition-colors hover:bg-accent"
            >
              See all category details
            </Link>
          </div>
        </Section>
      </section>
    </>
  );
}