import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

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
  const shown = categories?.slice(0, 8) ?? [];

  return (
    <Section id="categories">
      <SectionHeading
        eyebrow="What we collect"
        title="Waste categories we accept"
        description="Choose the kinds of waste you have, and we take care of the pickup and the recycling."
      />

      {categories === null && (
        <p className="text-center text-muted-foreground">
          Categories could not be loaded right now. Please try again in a moment.
        </p>
      )}

      {categories !== null && shown.length === 0 && (
        <p className="text-center text-muted-foreground">
          No waste categories are available yet. Please check back soon.
        </p>
      )}

      {shown.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((category, index) => (
            <FadeIn key={category._id} delay={(index % 4) * 0.08} className="h-full">
              <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-lg">
                <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="text-lg font-semibold">{category.name}</h3>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {category.description}
                  </p>
                  <Link
                    href={`/waste-categories?category=${category._id}`}
                    className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-primary hover:underline"
                  >
                    Learn More
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </Card>
            </FadeIn>
          ))}
        </div>
      )}

      {shown.length > 0 && (
        <div className="mt-10 text-center">
          <Link href="/waste-categories" className={buttonVariants({ variant: "outline" })}>
            View all categories
          </Link>
        </div>
      )}
    </Section>
  );
}