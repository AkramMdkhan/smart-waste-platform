import {
  BellRing,
  CalendarClock,
  Leaf,
  ReceiptText,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { FadeIn, Section, SectionHeading } from "@/components/section";
import { Card } from "@/components/ui/card";

const benefits = [
  {
    icon: Smartphone,
    title: "Easy online requests",
    text: "Choose your waste types, add the estimated weight and pick a date. No phone calls needed.",
  },
  {
    icon: CalendarClock,
    title: "Pickups on your schedule",
    text: "Pick the day and time slot that suits you, and get a confirmed schedule from our operator.",
  },
  {
    icon: ReceiptText,
    title: "Fair, transparent pricing",
    text: "You see the price per kilogram upfront, and the final fee is based on the weight we actually collect.",
  },
  {
    icon: BellRing,
    title: "Track every step",
    text: "Follow your request from approval to collection, and get a notification at each stage.",
  },
  {
    icon: ShieldCheck,
    title: "Secure online payment",
    text: "Pay safely through our payment gateway, and keep a record of every transaction.",
  },
  {
    icon: Leaf,
    title: "Real recycling results",
    text: "After processing, see how much of your waste was recycled and how much was not.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-muted/40">
      <Section>
        <SectionHeading
          eyebrow="Why choose us"
          title="Waste collection made simple"
          description="Everything you need to get rid of waste responsibly, in one place."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit, index) => (
            <FadeIn key={benefit.title} delay={(index % 3) * 0.08} className="h-full">
              <Card className="h-full gap-3 p-6 transition-shadow hover:shadow-lg">
                <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <benefit.icon className="size-6" />
                </span>
                <h3 className="text-lg font-semibold">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.text}</p>
              </Card>
            </FadeIn>
          ))}
        </div>
      </Section>
    </section>
  );
}