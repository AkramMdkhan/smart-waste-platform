import {
  Box,
  CupSoda,
  Droplets,
  FileText,
  Layers,
  ShoppingBag,
  Wine,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { Card } from "@/components/ui/card";

interface MaterialItem {
  name: string;
  icon: LucideIcon;
  tip: string;
}

const materials: MaterialItem[] = [
  {
    name: "Plastic",
    icon: CupSoda,
    tip: "Empty and rinse bottles and containers, and check the number on the bottom, because not every plastic can be recycled.",
  },
  {
    name: "Paper",
    icon: FileText,
    tip: "Keep paper and cardboard dry and clean. Grease and food waste make it very hard to recycle.",
  },
  {
    name: "Glass",
    icon: Wine,
    tip: "Rinse jars and bottles. Glass can be recycled many times without losing quality.",
  },
  {
    name: "Metal",
    icon: Box,
    tip: "Rinse cans and tins. Metals like aluminium and steel can be recycled again and again.",
  },
];

const habits = [
  {
    icon: Layers,
    title: "Sort at the source",
    text: "Keep different waste types apart at home, so more of it can be recycled.",
  },
  {
    icon: Droplets,
    title: "Keep it clean",
    text: "Food and liquid left in containers can spoil a whole batch of recyclables.",
  },
  {
    icon: ShoppingBag,
    title: "Reduce and reuse first",
    text: "The best waste is the waste never created. Carry a bag and reuse containers.",
  },
];

export function RecyclingAwareness() {
  return (
    <section className="bg-green-950 text-white">
      <Section>
        <SectionHeading
          eyebrow="Recycling awareness"
          title="Small habits make a big difference"
          description="Proper sorting is the first step to turning waste into new materials."
          className="[&_p]:text-white/80 [&_p:first-child]:text-green-400"
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {materials.map((material, index) => {
            const Icon = material.icon;
            return (
              <FadeIn key={material.name} delay={index * 0.08} className="h-full">
                <Card className="h-full gap-3 border-white/15 bg-white/10 p-6 text-white backdrop-blur">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-green-500/30">
                    <Icon className="size-5 text-green-300" />
                  </span>
                  <h3 className="text-lg font-semibold">{material.name}</h3>
                  <p className="text-sm text-white/80">{material.tip}</p>
                </Card>
              </FadeIn>
            );
          })}
        </div>

        <div className="mt-12 grid gap-6 border-t border-white/15 pt-10 md:grid-cols-3">
          {habits.map((habit, index) => (
            <FadeIn key={habit.title} delay={index * 0.08}>
              <div className="flex gap-4">
                <habit.icon className="mt-1 size-6 shrink-0 text-green-400" />
                <div>
                  <h3 className="font-semibold">{habit.title}</h3>
                  <p className="mt-1 text-sm text-white/80">{habit.text}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </Section>
    </section>
  );
}