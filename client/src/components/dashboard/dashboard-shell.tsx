// "use client";

// import {
//   Bot,
//   ClipboardList,
//   CreditCard,
//   Factory,
//   Home,
//   LayoutDashboard,
//   LogOut,
//   MapPin,
//   PackagePlus,
//   Recycle,
//   UserRound,
//   Users,
//   type LucideIcon,
// } from "lucide-react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { NotificationBell } from "@/components/notification-bell";
// import { ThemeToggle } from "@/components/theme-toggle";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Button } from "@/components/ui/button";
// import {
//   Sidebar,
//   SidebarContent,
//   SidebarFooter,
//   SidebarGroup,
//   SidebarGroupContent,
//   SidebarGroupLabel,
//   SidebarHeader,
//   SidebarInset,
//   SidebarMenu,
//   SidebarMenuItem,
//   SidebarProvider,
//   SidebarTrigger,
// } from "@/components/ui/sidebar";
// import { clearApiToken } from "@/lib/api";
// import { authClient } from "@/lib/auth-client";
// import type { Role } from "@/lib/session";

// type NavItem = { title: string; href: string; icon: LucideIcon; exact?: boolean };

// const menus: Record<Role, NavItem[]> = {
//   admin: [
//     { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, exact: true },
//     { title: "Requests", href: "/admin/requests", icon: ClipboardList },
//     { title: "Payments", href: "/admin/payments", icon: CreditCard },
//     { title: "Categories", href: "/admin/categories", icon: Recycle },
//     { title: "Service Areas", href: "/admin/areas", icon: MapPin },
//     { title: "Recycling Centers", href: "/admin/recycling-centers", icon: Factory },
//     { title: "Operators", href: "/admin/operators", icon: Users },
//     { title: "Profile", href: "/admin/profile", icon: UserRound },
//   ],
//   operator: [
//     { title: "Dashboard", href: "/operator/dashboard", icon: LayoutDashboard, exact: true },
//     { title: "My Requests", href: "/operator/requests", icon: ClipboardList },
//     { title: "Recycling", href: "/operator/recycling", icon: Recycle },
//     { title: "Profile", href: "/operator/profile", icon: UserRound },
//   ],
//   customer: [
//     { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, exact: true },
//     { title: "Request Pickup", href: "/dashboard/request-pickup", icon: PackagePlus },
//     { title: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
//     { title: "Payments", href: "/dashboard/payments", icon: CreditCard },
//     { title: "AI Assistant", href: "/dashboard/assistant", icon: Bot },
//     { title: "Profile", href: "/dashboard/profile", icon: UserRound },
//   ],
// };

// const roleLabels: Record<Role, string> = {
//   admin: "Admin panel",
//   operator: "Operator panel",
//   customer: "Customer panel",
// };

// type Props = {
//   role: Role;
//   user: { name: string; email: string };
//   children: React.ReactNode;
// };

// export function DashboardShell({ role, user, children }: Props) {
//   const pathname = usePathname();
//   const router = useRouter();

//   // the live session keeps the name and photo current after a profile update
//   const { data: session } = authClient.useSession();
//   const name = session?.user.name ?? user.name;
//   const email = session?.user.email ?? user.email;
//   const image = session?.user.image;

//   const firstName = name.split(" ")[0];
//   const initials = name
//     .split(" ")
//     .map((part) => part[0])
//     .slice(0, 2)
//     .join("")
//     .toUpperCase();

//   async function logout() {
//     await authClient.signOut();
//     clearApiToken();
//     router.push("/login");
//   }

//   return (
//     <SidebarProvider>
//       <Sidebar>
//         <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
//           <Link href="/" className="flex items-center gap-3">
//             <span className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
//               <Recycle className="size-5" />
//             </span>
//             <span className="leading-tight">
//               <span className="block text-base font-semibold text-sidebar-accent-foreground">
//                 Smart Waste
//               </span>
//               <span className="block text-xs text-sidebar-foreground/60">
//                 {roleLabels[role]}
//               </span>
//             </span>
//           </Link>
//         </SidebarHeader>

//         <SidebarContent className="px-2 py-3">
//           <SidebarGroup>
//             <SidebarGroupLabel className="px-2 text-xs uppercase tracking-wider text-sidebar-foreground/50">
//               Menu
//             </SidebarGroupLabel>
//             <SidebarGroupContent>
//               <SidebarMenu className="gap-1">
//                 {menus[role].map((item) => {
//                   const active = item.exact
//                     ? pathname === item.href
//                     : pathname === item.href || pathname.startsWith(`${item.href}/`);

//                   return (
//                     <SidebarMenuItem key={item.href}>
//                       <Link
//                         href={item.href}
//                         data-active={active}
//                         className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-sm"
//                       >
//                         <item.icon className="size-4" />
//                         {item.title}
//                       </Link>
//                     </SidebarMenuItem>
//                   );
//                 })}
//               </SidebarMenu>
//             </SidebarGroupContent>
//           </SidebarGroup>
//         </SidebarContent>

//         <SidebarFooter className="gap-3 border-t border-sidebar-border p-4">
//           <div className="flex items-center gap-3">
//             <Avatar className="size-9 border border-sidebar-border">
//               {image && <AvatarImage src={image} alt={name} className="object-cover" />}
//               <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
//                 {initials}
//               </AvatarFallback>
//             </Avatar>
//             <div className="min-w-0">
//               <p className="truncate text-sm font-medium text-sidebar-accent-foreground">
//                 {name}
//               </p>
//               <p className="truncate text-xs text-sidebar-foreground/60">{email}</p>
//             </div>
//           </div>

//           <Button
//             variant="ghost"
//             onClick={logout}
//             className="w-full justify-start gap-3 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
//           >
//             <LogOut className="size-4" />
//             Logout
//           </Button>
//         </SidebarFooter>
//       </Sidebar>

//       <SidebarInset className="bg-background">
//         <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-6">
//           <div className="flex items-center gap-3">
//             <SidebarTrigger />
//             <div className="leading-tight">
//               <p className="text-sm font-semibold">Welcome back, {firstName}</p>
//               <p className="hidden text-xs text-muted-foreground sm:block">
//                 {roleLabels[role]}
//               </p>
//             </div>
//           </div>

//           <div className="flex items-center gap-2">
//             <NotificationBell />
//             <ThemeToggle />
//             <Link
//               href="/"
//               aria-label="Go to website"
//               className="inline-flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:text-foreground"
//             >
//               <Home className="size-4" />
//             </Link>
//             <Avatar className="size-9 border">
//               {image && <AvatarImage src={image} alt={name} className="object-cover" />}
//               <AvatarFallback>{initials}</AvatarFallback>
//             </Avatar>
//           </div>
//         </header>

//         <div className="p-4 md:p-6">{children}</div>
//       </SidebarInset>
//     </SidebarProvider>
//   );
// }





















"use client";

import { useState } from "react";
import {
  Bot,
  ClipboardList,
  CreditCard,
  Factory,
  Home,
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
import { toast } from "sonner"; // swap to your toast library if not using sonner
import { NotificationBell } from "@/components/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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
    { title: "Requests", href: "/admin/requests", icon: ClipboardList },
    { title: "Payments", href: "/admin/payments", icon: CreditCard },
    { title: "Categories", href: "/admin/categories", icon: Recycle },
    { title: "Service Areas", href: "/admin/areas", icon: MapPin },
    { title: "Recycling Centers", href: "/admin/recycling-centers", icon: Factory },
    { title: "Operators", href: "/admin/operators", icon: Users },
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

const roleLabels: Record<Role, string> = {
  admin: "Admin panel",
  operator: "Operator panel",
  customer: "Customer panel",
};

type Props = {
  role: Role;
  user: { name: string; email: string };
  children: React.ReactNode;
};

export function DashboardShell({ role, user, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  // the live session keeps the name and photo current after a profile update
  const { data: session } = authClient.useSession();
  const name = session?.user.name ?? user.name;
  const email = session?.user.email ?? user.email;
  const image = session?.user.image;

  const firstName = name.split(" ")[0];
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await authClient.signOut();
      clearApiToken();
      toast("Logged out successfully", {
        style: {
          background: "#ef4444",
          color: "#ffffff",
          border: "1px solid #dc2626",
        },
      });
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out. Please try again.");
      setLoggingOut(false);
    }
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
              <Recycle className="size-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold text-sidebar-accent-foreground">
                Smart Waste
              </span>
              <span className="block text-xs text-sidebar-foreground/60">
                {roleLabels[role]}
              </span>
            </span>
          </Link>
        </SidebarHeader>

        <SidebarContent className="px-2 py-3">
          <SidebarGroup>
            <SidebarGroupLabel className="px-2 text-xs uppercase tracking-wider text-sidebar-foreground/50">
              Menu
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {menus[role].map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                  return (
                    <SidebarMenuItem key={item.href}>
                      <Link
                        href={item.href}
                        data-active={active}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-sm"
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

        <SidebarFooter className="gap-3 border-t border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-9 border border-sidebar-border">
              {image && <AvatarImage src={image} alt={name} className="object-cover" />}
              <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-sidebar-accent-foreground">
                {name}
              </p>
              <p className="truncate text-xs text-sidebar-foreground/60">{email}</p>
            </div>
          </div>

          <Button
            variant="ghost"
            onClick={logout}
            disabled={loggingOut}
            className="w-full justify-start gap-3 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-4" />
            {loggingOut ? "Logging out..." : "Logout"}
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-background">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/80 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <SidebarTrigger />
            <div className="leading-tight">
              <p className="text-sm font-semibold">Welcome back, {firstName}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">
                {roleLabels[role]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <ThemeToggle />
            <Link
              href="/"
              aria-label="Go to website"
              className="inline-flex size-9 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:text-foreground"
            >
              <Home className="size-4" />
            </Link>
            <Avatar className="size-9 border">
              {image && <AvatarImage src={image} alt={name} className="object-cover" />}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </div>
        </header>

        <div className="p-4 md:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}