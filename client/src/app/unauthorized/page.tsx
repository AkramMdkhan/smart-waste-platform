import Link from "next/link";
import { ErrorView } from "@/components/error-view";
import { buttonVariants } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <ErrorView
      code="401"
      title="Please log in"
      message="You need to be logged in to view this page."
      actions={
        <>
          <Link href="/login" className={buttonVariants()}>
            Login
          </Link>
          <Link href="/register" className={buttonVariants({ variant: "outline" })}>
            Register
          </Link>
        </>
      }
    />
  );
}