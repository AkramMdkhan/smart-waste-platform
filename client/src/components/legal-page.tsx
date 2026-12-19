import { FadeIn, Section } from "@/components/section";

type Props = {
  title: string;
  updated: string;
  intro: string;
  sections: { heading: string; body: string[] }[];
};

export function LegalPage({ title, updated, intro, sections }: Props) {
  return (
    <Section className="max-w-3xl">
      <FadeIn>
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {updated}</p>
        <p className="mt-6 text-muted-foreground">{intro}</p>

        <div className="mt-10 space-y-8">
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold">
                {index + 1}. {section.heading}
              </h2>
              <div className="mt-2 space-y-3 text-sm text-muted-foreground">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </FadeIn>
    </Section>
  );
}