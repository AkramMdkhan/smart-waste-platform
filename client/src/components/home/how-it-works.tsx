import {
  CircleDollarSign,
  ClipboardList,
  Recycle,
  Truck,
  UserCheck,
} from "lucide-react";
import { FadeIn, Section, SectionHeading } from "@/components/section";

const steps = [
  {
    icon: ClipboardList,
    title: "Submit a request",
    text: "Choose your waste categories, enter the estimated weight and pick a pickup date.",
  },
  {
    icon: UserCheck,
    title: "Admin approves",
    text: "Our team reviews your request, approves it and assigns an operator.",
  },
  {
    icon: Truck,
    title: "Operator collects",
    text: "The operator confirms the schedule, collects the waste and records the actual weight.",
  },
  {
    icon: CircleDollarSign,
    title: "You pay the fee",
    text: "The final fee is based on the real weight. Pay securely online.",
  },
  {
    icon: Recycle,
    title: "Sorted and recycled",
    text: "Your waste is sorted and sent for recycling, and you see the results.",
  },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="relative">
      <SectionHeading
        eyebrow="How it works"
        title="From your doorstep to recycling in five steps"
        description="A clear process, so you always know what happens to your waste."
      />

      <div className="relative mt-10">
        {/* Deep emerald progress rail behind step nodes (desktop only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-13 right-[10%] left-[10%] hidden h-0.5 bg-gradient-to-r from-emerald-700/20 via-emerald-600/70 to-emerald-700/20 lg:block dark:from-emerald-500/20 dark:via-emerald-400/60 dark:to-emerald-500/20"
        />

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {steps.map((step, index) => (
            <FadeIn key={step.title} delay={index * 0.07} className="h-full">
              <li className="group relative flex h-full flex-col items-center rounded-2xl border border-emerald-950/10 bg-white px-5 py-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-600/50 hover:shadow-xl hover:shadow-emerald-950/10 dark:border-emerald-500/20 dark:bg-[#071510] dark:shadow-black/40 dark:hover:border-emerald-400/60 dark:hover:bg-[#0b1f18] dark:hover:shadow-emerald-950/50">
                {/* Top deep emerald accent line on hover */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-4 top-0 h-0.5 scale-x-0 bg-gradient-to-r from-transparent via-emerald-600 to-transparent transition-transform duration-300 group-hover:scale-x-100 dark:via-emerald-400"
                />

                {/* Deep solid icon node */}
                <span className="relative z-10 flex size-14 items-center justify-center rounded-full border-4 border-white bg-emerald-700 text-white shadow-md shadow-emerald-900/20 ring-1 ring-emerald-800/30 transition-all duration-300 group-hover:scale-105 group-hover:bg-emerald-800 dark:border-[#071510] dark:bg-emerald-600 dark:text-white dark:shadow-emerald-950/50 dark:ring-emerald-400/40 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950">
                  <step.icon className="size-6" />
                </span>

                {/* Step label pill */}
                <span className="mt-4 inline-flex items-center rounded-full border border-emerald-700/25 bg-emerald-700/10 px-3 py-0.5 text-[11px] font-bold tracking-widest text-emerald-800 uppercase dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300">
                  Step {String(index + 1).padStart(2, "0")}
                </span>

                <h3 className="mt-3 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed font-medium text-slate-700 dark:text-emerald-100/75">
                  {step.text}
                </p>
              </li>
            </FadeIn>
          ))}
        </ol>
      </div>
    </Section>
  );
}