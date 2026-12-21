import { ChevronDown } from "lucide-react";
import { FadeIn, Section, SectionHeading } from "@/components/section";

const faqs = [
  {
    question: "How do I request a waste pickup?",
    answer:
      "Create a customer account, open the request form, choose your waste categories, enter the estimated weight, add your address and pick a date and time slot. Our team reviews it and assigns an operator.",
  },
  {
    question: "How is the price calculated?",
    answer:
      "Each category has a price per kilogram. You see an estimate when you submit your request. The final fee is calculated from the actual weight our operator records at collection.",
  },
  {
    question: "When do I pay?",
    answer:
      "After the waste is collected and weighed. You will see the final fee on your request and can pay securely online.",
  },
  {
    question: "Can I cancel a request?",
    answer:
      "Yes, as long as collection has not started. You can cancel a request while it is waiting for approval, approved or scheduled.",
  },
  {
    question: "Which areas do you serve?",
    answer:
      "You choose your area when you request a pickup. Only areas we currently serve are available in the form.",
  },
  {
    question: "What happens to my waste after collection?",
    answer:
      "The operator sorts it and records how much was recycled and how much was not. You can see these results on your completed request.",
  },
];

export function Faq() {
  return (
    <Section id="faq" className="max-w-3xl">
      <SectionHeading
        eyebrow="FAQ"
        title="Frequently asked questions"
        description="Quick answers about requests, pricing and payment."
      />

      <div className="space-y-3">
        {faqs.map((faq, index) => (
          <FadeIn key={faq.question} delay={index * 0.05}>
            <details className="group rounded-xl border bg-card px-5 py-4 transition-shadow open:shadow-md">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{faq.answer}</p>
            </details>
          </FadeIn>
        ))}
      </div>
    </Section>
  );
}




