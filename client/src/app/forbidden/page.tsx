import Link from "next/link";
import { ErrorView } from "@/components/error-view";
import { buttonVariants } from "@/components/ui/button";
import { getSession } from "@/lib/session";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
  customer: "/dashboard",
};

export default async function ForbiddenPage() {
  const session = await getSession();
  const dashboard = dashboards[session?.user.role ?? ""] ?? "/";

  return (
    <ErrorView
      code="403"
      title="Access denied"
      message="You don't have permission to view this page."
      actions={
        <>
          <Link href={dashboard} className={buttonVariants()}>
            {session ? "Go to my dashboard" : "Back to Home"}
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Home
          </Link>
        </>
      }
    />
  );
}