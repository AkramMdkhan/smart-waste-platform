"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePickupHref } from "@/lib/use-pickup-href";

type Props = {
  label?: string;
  variant?: "default" | "outline" | "secondary";
  size?: "default" | "sm" | "lg";
  className?: string;
  loggedOutHref?: string;
};

export function PickupButton({
  label = "Request Pickup",
  variant = "default",
  size = "default",
  className,
  loggedOutHref,
}: Props) {
  const href = usePickupHref(loggedOutHref);

  return (
    <Link href={href} className={cn(buttonVariants({ variant, size }), className)}>
      {label}
      <ArrowRight className="size-4" />
    </Link>
  );
}