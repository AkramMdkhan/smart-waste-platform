import type { Metadata } from "next";
import { CategoryGrid, type PublicCategory } from "@/components/categories/category-grid";
import { Section, SectionHeading } from "@/components/section";

export const metadata: Metadata = {
  title: "Waste Categories | Smart Waste",
  description: "Waste categories we collect, with accepted items and price per kilogram.",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

async function getCategories(): Promise<PublicCategory[] | null> {
  try {
    const response = await fetch(`${API_URL}/categories`, { next: { revalidate: 60 } });
    if (!response.ok) return null;

    const result = (await response.json()) as { data: PublicCategory[] };
    return Array.isArray(result.data) ? result.data : null;
  } catch {
    return null;
  }
}

export default async function WasteCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const categories = await getCategories();

  return (
    <Section>
      <SectionHeading
        eyebrow="Waste categories"
        title="What we collect"
        description="Every category shows what we accept and the price per kilogram. The final fee is based on the actual weight collected."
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
        <CategoryGrid categories={categories} initialId={category} />
      )}
    </Section>
  );
}