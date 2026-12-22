import { CircleDollarSign, ClipboardList, Recycle, Truck, UserCheck } from "lucide-react";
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
    <Section id="how-it-works">
      <SectionHeading
        eyebrow="How it works"
        title="From your doorstep to recycling in five steps"
        description="A clear process, so you always know what happens to your waste."
      />

      <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
        {steps.map((step, index) => (
          <FadeIn key={step.title} delay={index * 0.08} className="h-full">
            <li className="relative flex h-full flex-col items-center text-center">
              {/* connecting line between the steps on large screens */}
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-primary/20 lg:block"
                />
              )}

              <span className="relative z-10 flex size-16 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-md">
                <step.icon className="size-7" />
              </span>

              <span className="mt-4 text-xs font-semibold uppercase tracking-wider text-primary">
                Step {index + 1}
              </span>
              <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">{step.text}</p>
            </li>
          </FadeIn>
        ))}
      </ol>
    </Section>
  );
}
















// import {
//   CircleDollarSign,
//   ClipboardList,
//   Recycle,
//   Truck,
//   UserCheck,
// } from "lucide-react";
// import { FadeIn, Section, SectionHeading } from "@/components/section";

// const steps = [
//   {
//     icon: ClipboardList,
//     title: "Submit a request",
//     text: "Choose your waste categories, enter the estimated weight and pick a pickup date.",
//   },
//   {
//     icon: UserCheck,
//     title: "Admin approves",
//     text: "Our team reviews your request, approves it and assigns an operator.",
//   },
//   {
//     icon: Truck,
//     title: "Operator collects",
//     text: "The operator confirms the schedule, collects the waste and records the actual weight.",
//   },
//   {
//     icon: CircleDollarSign,
//     title: "You pay the fee",
//     text: "The final fee is based on the real weight. Pay securely online.",
//   },
//   {
//     icon: Recycle,
//     title: "Sorted and recycled",
//     text: "Your waste is sorted and sent for recycling, and you see the results.",
//   },
// ];

// export function HowItWorks() {
//   return (
//     <Section id="how-it-works" className="relative">
//       <SectionHeading
//         eyebrow="How it works"
//         title="From your doorstep to recycling in five steps"
//         description="A clear process, so you always know what happens to your waste."
//       />

//       <ol className="relative mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
//         {/* Horizontal progress rail behind the 5 steps on desktop */}
//         <div
//           aria-hidden="true"
//           className="pointer-events-none absolute top-11 right-[10%] left-[10%] hidden h-px bg-gradient-to-r from-emerald-500/20 via-emerald-500/50 to-emerald-500/20 lg:block dark:from-emerald-400/15 dark:via-emerald-400/40 dark:to-emerald-400/15"
//         />

//         {steps.map((step, index) => (
//           <FadeIn key={step.title} delay={index * 0.07} className="h-full">
//             <li className="group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 px-5 pt-6 pb-6 text-center shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-500/45 hover:bg-white hover:shadow-xl hover:shadow-emerald-950/5 dark:border-white/10 dark:bg-slate-900/70 dark:hover:border-emerald-400/40 dark:hover:bg-slate-900 dark:hover:shadow-black/30">
//               {/* Top hover accent bar */}
//               <span
//                 aria-hidden="true"
//                 className="absolute inset-x-0 top-0 h-0.5 scale-x-0 bg-gradient-to-r from-emerald-500 to-teal-400 transition-transform duration-300 group-hover:scale-x-100"
//               />

//               {/* Step badge + circular icon node */}
//               <div className="relative z-10 flex size-14 items-center justify-center rounded-full border-4 border-white bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/90 transition-all duration-300 group-hover:bg-emerald-600 group-hover:text-white group-hover:ring-emerald-600 dark:border-slate-900 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30 dark:group-hover:bg-emerald-500 dark:group-hover:text-slate-950">
//                 <step.icon className="size-6" />
//               </div>

//               <span className="mt-4 inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold tracking-widest text-emerald-700 uppercase ring-1 ring-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25">
//                 Step {String(index + 1).padStart(2, "0")}
//               </span>

//               <h3 className="mt-3 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
//                 {step.title}
//               </h3>

//               <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
//                 {step.text}
//               </p>
//             </li>
//           </FadeIn>
//         ))}
//       </ol>
//     </Section>
//   );
// }