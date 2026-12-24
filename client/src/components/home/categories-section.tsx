import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

type Category = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
};

async function getCategories(): Promise<Category[] | null> {
  try {
    const response = await fetch(`${API_URL}/categories`, { next: { revalidate: 60 } });
    if (!response.ok) return null;

    const result = (await response.json()) as { data: Category[] };
    return Array.isArray(result.data) ? result.data : null;
  } catch {
    // the home page must still load if the server is down
    return null;
  }
}

export async function CategoriesSection() {
  const categories = await getCategories();
  const shown = categories?.slice(0, 4) ?? [];

  return (
    <Section id="categories" className="relative">
      <SectionHeading
        eyebrow="What we collect"
        title="Waste categories we accept"
        description="Choose the kinds of waste you have, and we take care of the pickup and the recycling."
      />

      {categories === null && (
        <div className="mx-auto max-w-md rounded-2xl border border-emerald-950/10 bg-white px-6 py-8 text-center text-sm text-slate-600 shadow-sm dark:border-emerald-500/20 dark:bg-[#071510] dark:text-emerald-100/75">
          Categories could not be loaded right now. Please try again in a moment.
        </div>
      )}

      {categories !== null && shown.length === 0 && (
        <div className="mx-auto max-w-md rounded-2xl border border-emerald-950/10 bg-white px-6 py-8 text-center text-sm text-slate-600 shadow-sm dark:border-emerald-500/20 dark:bg-[#071510] dark:text-emerald-100/75">
          No waste categories are available yet. Please check back soon.
        </div>
      )}

      {shown.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((category, index) => (
            <FadeIn key={category._id} delay={(index % 4) * 0.07} className="h-full">
              <Card className="group relative flex h-full flex-col gap-0 overflow-hidden rounded-2xl border border-emerald-950/10 bg-white py-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-600/50 hover:shadow-xl hover:shadow-emerald-950/10 dark:border-emerald-500/20 dark:bg-[#071510] dark:shadow-black/40 dark:hover:border-emerald-400/60 dark:hover:bg-[#0b1f18] dark:hover:shadow-emerald-950/50">
                {/* Top deep emerald accent line on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 z-20 h-0.5 scale-x-0 bg-gradient-to-r from-transparent via-emerald-600 to-transparent transition-transform duration-300 group-hover:scale-x-100 dark:via-emerald-400"
                />

                {/* Image container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-emerald-950/5 dark:bg-emerald-950/40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Subtle bottom gradient for clean edge transition */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-[#071510]/80 dark:opacity-100"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                    {category.name}
                  </h3>
                  <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/75">
                    {category.description}
                  </p>
                  <Link
                    href={`/waste-categories?category=${category._id}`}
                    className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    <span>Learn more</span>
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </Card>
            </FadeIn>
          ))}
        </div>
      )}

      {shown.length > 0 && (
        <div className="mt-10 text-center">
          <Link
            href="/waste-categories"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-full border-emerald-700/30 bg-white px-6 text-emerald-800 shadow-sm transition-all hover:border-emerald-700 hover:bg-emerald-700 hover:text-white dark:border-emerald-500/35 dark:bg-[#071510] dark:text-emerald-300 dark:hover:border-emerald-400 dark:hover:bg-emerald-600 dark:hover:text-white",
            )}
          >
            View all categories
            <ArrowRight className="ml-1.5 size-4" />
          </Link>
        </div>
      )}
    </Section>
  );
}