import { redirect } from "next/navigation";
import { getSession } from "./session";

const homes: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
  customer: "/dashboard",
};

// sends a person who is already logged in to the dashboard that matches their role
export async function redirectIfLoggedIn() {
  const session = await getSession();

  if (session) {
    redirect(homes[session.user.role as string] ?? "/dashboard");
  }
}