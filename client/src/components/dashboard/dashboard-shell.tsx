"use client";

import {
  Bot,
  ClipboardList,
  CreditCard,
  Factory,
  LayoutDashboard,
  LogOut,
  MapPin,
  PackagePlus,
  Recycle,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { clearApiToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/lib/session";

type NavItem = { title: string; href: string; icon: LucideIcon; exact?: boolean };

const menus: Record<Role, NavItem[]> = {
  admin: [
    { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, exact: true },
    { title: "Categories", href: "/admin/categories", icon: Recycle },
    { title: "Service Areas", href: "/admin/areas", icon: MapPin },
    { title: "Recycling Centers", href: "/admin/recycling-centers", icon: Factory },
    { title: "Operators", href: "/admin/operators", icon: Users },
    { title: "Requests", href: "/admin/requests", icon: ClipboardList },
    { title: "Payments", href: "/admin/payments", icon: CreditCard },
    { title: "Profile", href: "/admin/profile", icon: UserRound },
  ],
  operator: [
    { title: "Dashboard", href: "/operator/dashboard", icon: LayoutDashboard, exact: true },
    { title: "My Requests", href: "/operator/requests", icon: ClipboardList },
    { title: "Recycling", href: "/operator/recycling", icon: Recycle },
    { title: "Profile", href: "/operator/profile", icon: UserRound },
  ],
  customer: [
    { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
    { title: "Request Pickup", href: "/dashboard/request-pickup", icon: PackagePlus },
    { title: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
    { title: "Payments", href: "/dashboard/payments", icon: CreditCard },
    { title: "AI Assistant", href: "/dashboard/assistant", icon: Bot },
    { title: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
};

type Props = {
  role: Role;
  user: { name: string; email: string };
  children: React.ReactNode;
};

export function DashboardShell({ role, user, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await authClient.signOut();
    clearApiToken();
    router.push("/login");
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="px-4 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
            <Recycle className="size-5 text-green-600" />
            Smart Waste
          </Link>
          <p className="text-xs capitalize text-muted-foreground">{role} panel</p>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {menus[role].map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <SidebarMenuItem key={item.href}>
                      <Link
                        href={item.href}
                        data-active={active}
                        className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-sidebar-accent data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium"
                      >
                        <item.icon className="size-4" />
                        {item.title}
                      </Link>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="gap-2 p-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={logout}>
            <LogOut className="size-4" />
            Logout
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4">
          <SidebarTrigger />
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}