import { CategoriesSection } from "@/components/home/categories-section";
import { CtaBanner } from "@/components/home/cta-banner";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { RecyclingAwareness } from "@/components/home/recycling-awareness";
import { WhyChooseUs } from "@/components/home/why-choose-us";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoriesSection />
      <WhyChooseUs />
      <HowItWorks />
      <RecyclingAwareness />
      <Faq />
      <CtaBanner />
    </>
  );
}