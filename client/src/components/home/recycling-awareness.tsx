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
    <section className="relative overflow-hidden bg-[#0a2e22] text-white dark:bg-[#020806]">
      {/* Subtle deep emerald ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/45 to-transparent dark:via-emerald-500/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[42rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-700/15"
      />

      <Section className="relative">
        <SectionHeading
          eyebrow="Recycling awareness"
          title="Small habits make a big difference"
          description="Proper sorting is the first step to turning waste into new materials."
          className="[&_p]:text-emerald-100/80 [&_p:first-child]:text-emerald-300 dark:[&_p:first-child]:text-emerald-400"
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {materials.map((material, index) => {
            const Icon = material.icon;
            return (
              <FadeIn key={material.name} delay={index * 0.07} className="h-full">
                <Card className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border border-emerald-400/20 bg-[#0f3a2b] p-6 text-white shadow-sm shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300/50 hover:bg-[#134735] hover:shadow-xl hover:shadow-emerald-950/40 dark:border-emerald-500/20 dark:bg-[#071510] dark:shadow-black/30 dark:hover:border-emerald-400/55 dark:hover:bg-[#0b1f18] dark:hover:shadow-emerald-950/50">
                  {/* Top emerald hover accent line */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-4 top-0 h-0.5 scale-x-0 bg-gradient-to-r from-transparent via-emerald-300 to-transparent transition-transform duration-300 group-hover:scale-x-100 dark:via-emerald-400"
                  />

                  {/* Deep solid icon badge */}
                  <span className="flex size-11 items-center justify-center rounded-xl border border-emerald-300/30 bg-emerald-600 text-white shadow-md shadow-emerald-950/40 transition-all duration-300 group-hover:scale-105 group-hover:bg-emerald-400 group-hover:text-slate-950 dark:border-emerald-400/30 dark:bg-emerald-700 dark:group-hover:bg-emerald-500">
                    <Icon className="size-5" />
                  </span>

                  <h3 className="mt-1 text-base font-semibold tracking-tight text-white">
                    {material.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-emerald-100/80">
                    {material.tip}
                  </p>
                </Card>
              </FadeIn>
            );
          })}
        </div>

        <div className="mt-12 grid gap-6 border-t border-emerald-400/20 pt-10 md:grid-cols-3 dark:border-emerald-500/20">
          {habits.map((habit, index) => (
            <FadeIn key={habit.title} delay={index * 0.07}>
              <div className="group flex items-start gap-4 rounded-xl border border-transparent p-3 transition-colors duration-200 hover:border-emerald-400/25 hover:bg-[#0f3a2b]/80 dark:hover:border-emerald-500/20 dark:hover:bg-[#071510]/80">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-emerald-400/25 bg-emerald-900/70 text-emerald-300 transition-colors duration-200 group-hover:border-emerald-300/50 group-hover:bg-emerald-500 group-hover:text-slate-950 dark:border-emerald-500/25 dark:bg-emerald-950/80 dark:text-emerald-400 dark:group-hover:border-emerald-400/50 dark:group-hover:bg-emerald-600 dark:group-hover:text-white">
                  <habit.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold tracking-tight text-white">
                    {habit.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-emerald-100/80">
                    {habit.text}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </Section>
    </section>
  );
}