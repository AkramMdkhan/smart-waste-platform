import {
  BellRing,
  CalendarClock,
  Leaf,
  ReceiptText,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { FadeIn, Section, SectionHeading } from "@/components/section";

const benefits = [
  {
    icon: Smartphone,
    step: "01",
    title: "Easy online requests",
    text: "Choose your waste types, add the estimated weight and pick a date. No phone calls needed.",
  },
  {
    icon: CalendarClock,
    step: "02",
    title: "Pickups on your schedule",
    text: "Pick the day and time slot that suits you, and get a confirmed schedule from our operator.",
  },
  {
    icon: ReceiptText,
    step: "03",
    title: "Fair, transparent pricing",
    text: "You see the price per kilogram upfront, and the final fee is based on the weight we actually collect.",
  },
  {
    icon: BellRing,
    step: "04",
    title: "Track every step",
    text: "Follow your request from approval to collection, and get a notification at each stage.",
  },
  {
    icon: ShieldCheck,
    step: "05",
    title: "Secure online payment",
    text: "Pay safely through our payment gateway, and keep a record of every transaction.",
  },
  {
    icon: Leaf,
    step: "06",
    title: "Real recycling results",
    text: "After processing, see how much of your waste was recycled and how much was not.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden border-y border-slate-200/70 bg-slate-50/80 dark:border-white/10 dark:bg-slate-950/60">
      {/* Subtle background dot pattern */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-35 dark:bg-[radial-gradient(#334155_1px,transparent_1px)] dark:opacity-25"
        aria-hidden="true"
      />

      <Section>
        <SectionHeading
          eyebrow="Why choose us"
          title="Waste collection made simple"
          description="Everything you need to get rid of waste responsibly, transparently, and in one place."
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => (
            <FadeIn
              key={benefit.title}
              delay={(index % 3) * 0.08}
              className="h-full"
            >
              <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:bg-white hover:shadow-xl hover:shadow-emerald-950/5 dark:border-white/10 dark:bg-slate-900/70 dark:hover:border-emerald-400/40 dark:hover:bg-slate-900 dark:hover:shadow-black/30">
                {/* Top hover accent bar */}
                <span
                  className="absolute inset-x-0 top-0 h-0.5 scale-x-0 bg-gradient-to-r from-emerald-500 to-teal-400 transition-transform duration-300 group-hover:scale-x-100"
                  aria-hidden="true"
                />

                <div className="mb-5 flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200 transition-all duration-300 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950">
                    <benefit.icon className="size-6" />
                  </span>
                  <span className="text-xs font-bold tracking-widest text-slate-300 transition-colors duration-300 group-hover:text-emerald-600 dark:text-slate-700 dark:group-hover:text-emerald-400">
                    {benefit.step}
                  </span>
                </div>

                <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                  {benefit.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {benefit.text}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </Section>
    </section>
  );
}