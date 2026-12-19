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