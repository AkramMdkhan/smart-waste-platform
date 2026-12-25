import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, ensureDb } from "./auth";

export type Role = "admin" | "operator" | "customer";

export const getSession = cache(async () => {
  const requestHeaders = await headers();
  await ensureDb();
  return auth.api.getSession({ headers: requestHeaders });
});

export async function requireRole(...roles: Role[]) {
  const session = await getSession();

  if (!session) redirect("/login");

  if (!roles.includes(session.user.role as Role)) {
    redirect("/forbidden");
  }

  return session;
}