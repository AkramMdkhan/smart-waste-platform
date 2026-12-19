"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { FadeIn } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePickupHref } from "@/lib/use-pickup-href";

export type PublicCategory = {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  examples: string[];
  pricePerKg: number; // paisa
};

const formatPrice = (paisa: number) => `৳${(paisa / 100).toFixed(2)}`;

type Props = {
  categories: PublicCategory[];
  initialId?: string;
};

export function CategoryGrid({ categories, initialId }: Props) {
  const pickupHref = usePickupHref();
  const [selectedId, setSelectedId] = useState<string | null>(initialId ?? null);

  const selected = categories.find((category) => category._id === selectedId) ?? null;

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <FadeIn key={category._id} delay={(index % 3) * 0.08} className="h-full">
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

              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">{category.name}</h3>
                  <Badge className="shrink-0">{formatPrice(category.pricePerKg)} / kg</Badge>
                </div>

                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {category.description}
                </p>

                {category.examples.length > 0 && (
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Accepted: </span>
                    {category.examples.join(", ")}
                  </p>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedId(category._id)}
                  >
                    View details
                  </Button>
                  <Link href={pickupHref} className={buttonVariants({ size: "sm" })}>
                    Request Pickup
                  </Link>
                </div>
              </div>
            </Card>
          </FadeIn>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <div className="aspect-[16/9] w-full overflow-hidden rounded-md bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <DialogHeader>
                <DialogTitle className="text-2xl">{selected.name}</DialogTitle>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-md border p-3">
                  <span className="text-sm text-muted-foreground">Collection price</span>
                  <span className="text-lg font-semibold text-primary">
                    {formatPrice(selected.pricePerKg)} / kg
                  </span>
                </div>

                {selected.examples.length > 0 && (
                  <div>
                    <p className="mb-2 text-sm font-medium">Examples of accepted waste</p>
                    <div className="flex flex-wrap gap-2">
                      {selected.examples.map((example) => (
                        <Badge key={example} variant="secondary">
                          {example}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <Link href={pickupHref} className={buttonVariants({ className: "w-full" })}>
                  Request Pickup
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}