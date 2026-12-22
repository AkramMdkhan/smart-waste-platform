import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import Link from "next/link";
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
    <Section id="faq" className="relative">
      <div className="mx-auto max-w-3xl">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently asked questions"
          description="Quick answers about pickup requests, pricing, payment, and recycling verification."
        />

        <div className="mt-8 space-y-3.5">
          {faqs.map((faq, index) => (
            <FadeIn key={faq.question} delay={index * 0.04}>
              <details className="group rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-emerald-500/40 hover:shadow-md open:border-emerald-500/50 open:bg-white open:shadow-lg open:shadow-emerald-950/5 dark:border-white/10 dark:bg-slate-900/70 dark:hover:border-emerald-400/35 dark:open:border-emerald-400/45 dark:open:bg-slate-900 dark:open:shadow-black/30">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5 [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/80 transition-colors duration-200 group-open:bg-emerald-600 group-open:text-white group-open:ring-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25 dark:group-open:bg-emerald-500 dark:group-open:text-slate-950">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300 sm:text-base">
                      {faq.question}
                    </span>
                  </div>

                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 transition-all duration-200 group-hover:border-emerald-300 group-hover:text-emerald-600 group-open:rotate-180 group-open:border-emerald-500 group-open:bg-emerald-50 group-open:text-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-400 dark:group-hover:border-emerald-400/40 dark:group-hover:text-emerald-300 dark:group-open:border-emerald-400/50 dark:group-open:bg-emerald-500/20 dark:group-open:text-emerald-300">
                    <ChevronDown className="size-4" />
                  </span>
                </summary>

                <div className="border-t border-slate-100 px-5 pt-3 pb-5 pl-[4.25rem] dark:border-white/10 sm:px-6 sm:pl-[4.75rem]">
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {faq.answer}
                  </p>
                </div>
              </details>
            </FadeIn>
          ))}
        </div>

        {/* Bottom Support Callout */}
        <FadeIn delay={0.25} className="mt-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 p-5 dark:border-emerald-500/20 dark:bg-emerald-950/30 sm:flex-row sm:items-center sm:px-6">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <HelpCircle className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Still have questions?
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 sm:text-sm">
                  Explore our services or get in touch with our operations team.
                </p>
              </div>
            </div>

            <Link
              href="/services"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <MessageCircle className="size-4" />
              Explore Services
            </Link>
          </div>
        </FadeIn>
      </div>
    </Section>
  );
}