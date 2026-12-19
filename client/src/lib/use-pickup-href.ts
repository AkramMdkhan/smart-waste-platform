"use client";

import { authClient } from "./auth-client";

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
};

// where a "Request Pickup" button should lead for the current visitor
export function usePickupHref(loggedOutHref = "/login") {
  const { data: session } = authClient.useSession();
  const role = session?.user.role;

  if (!session) return loggedOutHref;
  if (role === "customer") return "/dashboard/request-pickup";
  return dashboards[role ?? ""] ?? "/";
}