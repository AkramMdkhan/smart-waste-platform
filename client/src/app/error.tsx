"use client";

import Link from "next/link";
import { ErrorView } from "@/components/error-view";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <ErrorView
      code="500"
      title="Something went wrong"
      message="An unexpected error happened on our side. Please try again."
      actions={
        <>
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back to Home
          </Link>
        </>
      }
    />
  );
}