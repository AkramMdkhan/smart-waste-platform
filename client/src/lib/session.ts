import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "admin" | "operator" | "customer";

export const getSession = cache(async () => {
  const requestHeaders = await headers();

  try {
    return await auth.api.getSession({ headers: requestHeaders });
  } catch (error) {
    console.error("DEBUG getSession failed:", error);
    throw error;
  }
});

export async function requireRole(...roles: Role[]) {
  const session = await getSession();
  console.log("DEBUG requireRole:", { needed: roles, got: session?.user.role ?? "no session" });

  if (!session) redirect("/login");

  if (!roles.includes(session.user.role as Role)) {
    redirect("/forbidden");
  }

  return session;
}