"use client";

import { ArrowRight, Recycle } from "lucide-react";
import Link from "next/link";
import { FadeIn, Section } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
};

export function CtaBanner() {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;

  const pickupHref = !session
    ? "/register"
    : role === "customer"
      ? "/dashboard/request-pickup"
      : (dashboards[role ?? ""] ?? "/");

  const buttonLabel = !session
    ? "Create a free account"
    : role === "customer"
      ? "Request Waste Pickup"
      : "Go to my dashboard";

  return (
    <Section className="pt-0">
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-700 to-green-900 px-6 py-12 text-center text-white md:px-12 md:py-16">
          <Recycle
            aria-hidden="true"
            className="absolute -right-10 -top-10 size-56 text-white/10"
          />

          <div className="relative mx-auto max-w-2xl space-y-5">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Ready to clear your waste the smart way?
            </h2>
            <p className="text-white/85">
              Request your first pickup in a few minutes and help turn your waste into
              something useful.
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={pickupHref}
                className={buttonVariants({ size: "lg", variant: "secondary" })}
              >
                {buttonLabel}
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/waste-categories"
                className="inline-flex h-10 items-center justify-center rounded-md border border-white/70 px-6 text-sm font-medium text-white transition-colors hover:bg-white/15"
              >
                See what we accept
              </Link>
            </div>
          </div>
        </div>
      </FadeIn>
    </Section>
  );
}