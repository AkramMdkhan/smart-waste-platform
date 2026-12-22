// "use client";

// import {
//   ArrowRight,
//   ChevronDown,
//   LayoutDashboard,
//   LogOut,
//   Menu,
//   UserRound,
// } from "lucide-react";
// import Image from "next/image";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import { useState } from "react";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { Button, buttonVariants } from "@/components/ui/button";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
// } from "@/components/ui/sheet";
// import { Skeleton } from "@/components/ui/skeleton";
// import { clearApiToken } from "@/lib/api";
// import { authClient } from "@/lib/auth-client";

// const links = [
//   { label: "Home", href: "/" },
//   { label: "About Us", href: "/about" },
//   { label: "Services", href: "/services" },
//   { label: "Categories", href: "/waste-categories" },
// ];

// const dashboards: Record<string, string> = {
//   admin: "/admin/dashboard",
//   operator: "/operator/dashboard",
//   customer: "/dashboard",
// };

// const profiles: Record<string, string> = {
//   admin: "/admin/profile",
//   operator: "/operator/profile",
//   customer: "/dashboard/profile",
// };

// function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
//   const isSmall = size === "sm";

//   return (
//     <span className="flex items-center gap-3">
//       <Image
//         src="/smart-waste-logo.png"
//         alt="Smart Waste Recycle Platform"
//         width={isSmall ? 52 : 64}
//         height={isSmall ? 52 : 64}
//         priority={!isSmall}
//         className={
//           isSmall
//             ? "h-11 w-11 shrink-0 object-contain"
//             : "h-12 w-12 shrink-0 object-contain sm:h-13 sm:w-13"
//         }
//       />
//       <span className="flex flex-col leading-none">
//         <span
//           className={
//             isSmall
//               ? "text-sm font-bold tracking-tight text-foreground"
//               : "text-base font-bold tracking-tight text-foreground sm:text-lg"
//           }
//         >
//           Smart{" "}
//           <span className="text-emerald-600 dark:text-emerald-400">Waste</span>
//         </span>
//         <span className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
//           Recycle Platform
//         </span>
//       </span>
//     </span>
//   );
// }

// export function Navbar() {
//   const pathname = usePathname();
//   const router = useRouter();
//   const [menuOpen, setMenuOpen] = useState(false);
//   const { data: session, isPending } = authClient.useSession();

//   const user = session?.user;
//   const role = user?.role ?? "customer";
//   const initials = (user?.name ?? "?")
//     .split(" ")
//     .map((part) => part[0])
//     .slice(0, 2)
//     .join("")
//     .toUpperCase();

//   async function logout() {
//     await authClient.signOut();
//     clearApiToken();
//     setMenuOpen(false);
//     router.push("/");
//     router.refresh();
//   }

//   const isActive = (href: string) =>
//     href === "/" ? pathname === "/" : pathname.startsWith(href);

//   return (
//     <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
//       <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
//         {/* Brand Logo */}
//         <Link
//           href="/"
//           className="group flex shrink-0 items-center rounded-xl py-1 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
//         >
//           <BrandMark />
//         </Link>

//         {/* Desktop Pill Navigation */}
//         <nav className="hidden items-center gap-1 rounded-full border border-emerald-600/15 bg-emerald-950/[0.03] p-1 md:flex dark:border-emerald-500/20 dark:bg-emerald-500/10">
//           {links.map((link) => {
//             const active = isActive(link.href);
//             return (
//               <Link
//                 key={link.href}
//                 href={link.href}
//                 data-active={active}
//                 className="relative rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-all duration-200 hover:bg-emerald-600 hover:text-white hover:shadow-sm hover:shadow-emerald-600/25 active:scale-[0.97] data-[active=true]:bg-emerald-600 data-[active=true]:font-semibold data-[active=true]:text-white data-[active=true]:shadow-sm data-[active=true]:shadow-emerald-600/30"
//               >
//                 {link.label}
//               </Link>
//             );
//           })}
//         </nav>

//         {/* Right Actions */}
//         <div className="flex items-center gap-2.5">
//           <div className="hidden items-center gap-2.5 md:flex">
//             {isPending && <Skeleton className="h-9 w-44 rounded-lg" />}

//             {!isPending && !user && (
//               <>
//                 <Link
//                   href="/login"
//                   className="inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-foreground/80 transition-colors hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-400"
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   href="/register"
//                   className="group inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/30 active:scale-[0.98]"
//                 >
//                   Register
//                   <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
//                 </Link>
//               </>
//             )}

//             {!isPending && user && (
//               <>
//                 {/* Direct styling avoids shadcn outline variant's hover:bg-accent white flash */}
//                 <Link
//                   href={dashboards[role] ?? "/dashboard"}
//                   className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-500/5 px-4 text-sm font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white active:scale-[0.98] dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white"
//                 >
//                   <LayoutDashboard className="size-4" />
//                   Dashboard
//                 </Link>

//                 <DropdownMenu>
//                   <DropdownMenuTrigger
//                     className="group flex items-center gap-2 rounded-full border border-transparent p-0.5 pr-2 outline-none transition-colors hover:border-emerald-600/30 hover:bg-emerald-600/10 focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:hover:border-emerald-500/35 dark:hover:bg-emerald-500/15"
//                     aria-label="Open profile menu"
//                   >
//                     <Avatar className="size-8 ring-2 ring-emerald-500/20 transition-all group-hover:ring-emerald-600/50">
//                       {user.image && (
//                         <AvatarImage src={user.image} alt={user.name} />
//                       )}
//                       <AvatarFallback className="bg-emerald-600/15 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
//                         {initials}
//                       </AvatarFallback>
//                     </Avatar>
//                     <ChevronDown className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
//                   </DropdownMenuTrigger>

//                   <DropdownMenuContent
//                     align="end"
//                     className="w-60 rounded-xl border-border/80 p-1.5 shadow-lg"
//                   >
//                     <div className="px-2.5 py-2">
//                       <p className="truncate text-sm font-semibold">
//                         {user.name}
//                       </p>
//                       <p className="truncate text-xs text-muted-foreground">
//                         {user.email}
//                       </p>
//                       <span className="mt-1.5 inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
//                         {role}
//                       </span>
//                     </div>
//                     <DropdownMenuSeparator />
//                     <DropdownMenuItem
//                       onClick={() =>
//                         router.push(profiles[role] ?? "/dashboard/profile")
//                       }
//                       className="cursor-pointer rounded-lg py-2 transition-colors focus:bg-emerald-600 focus:text-white dark:focus:bg-emerald-600 dark:focus:text-white"
//                     >
//                       <UserRound className="size-4" />
//                       Profile
//                     </DropdownMenuItem>
//                     <DropdownMenuItem
//                       onClick={logout}
//                       className="cursor-pointer rounded-lg py-2 text-red-600 transition-colors focus:bg-red-600 focus:text-white dark:text-red-400 dark:focus:bg-red-600 dark:focus:text-white"
//                     >
//                       <LogOut className="size-4" />
//                       Logout
//                     </DropdownMenuItem>
//                   </DropdownMenuContent>
//                 </DropdownMenu>
//               </>
//             )}
//           </div>

//           <Button
//             variant="outline"
//             size="icon"
//             className="size-10 rounded-lg border-emerald-600/25 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white md:hidden"
//             aria-label="Open menu"
//             onClick={() => setMenuOpen(true)}
//           >
//             <Menu className="size-5" />
//           </Button>
//         </div>
//       </div>

//       {/* Mobile Drawer */}
//       <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
//         <SheetContent side="left" className="flex w-80 flex-col p-0">
//           <SheetHeader className="border-b border-border/60 px-5 py-4">
//             <SheetTitle className="flex items-center text-left">
//               <Link href="/" onClick={() => setMenuOpen(false)}>
//                 <BrandMark size="sm" />
//               </Link>
//             </SheetTitle>
//           </SheetHeader>

//           <nav className="flex flex-col gap-1.5 p-4">
//             {links.map((link) => (
//               <Link
//                 key={link.href}
//                 href={link.href}
//                 onClick={() => setMenuOpen(false)}
//                 data-active={isActive(link.href)}
//                 className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-emerald-600 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:font-semibold data-[active=true]:text-white"
//               >
//                 {link.label}
//               </Link>
//             ))}
//           </nav>

//           <div className="mt-auto flex flex-col gap-2.5 border-t border-border/60 bg-muted/20 p-4">
//             {!isPending && !user && (
//               <>
//                 <Link
//                   href="/login"
//                   onClick={() => setMenuOpen(false)}
//                   className={buttonVariants({
//                     variant: "outline",
//                     className:
//                       "w-full rounded-lg hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white",
//                   })}
//                 >
//                   Login
//                 </Link>
//                 <Link
//                   href="/register"
//                   onClick={() => setMenuOpen(false)}
//                   className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
//                 >
//                   Register
//                   <ArrowRight className="size-3.5" />
//                 </Link>
//               </>
//             )}

//             {!isPending && user && (
//               <>
//                 <div className="mb-1 flex items-center gap-3 rounded-lg border border-border/60 bg-background p-2.5">
//                   <Avatar className="size-9">
//                     {user.image && (
//                       <AvatarImage src={user.image} alt={user.name} />
//                     )}
//                     <AvatarFallback className="bg-emerald-600/15 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
//                       {initials}
//                     </AvatarFallback>
//                   </Avatar>
//                   <div className="min-w-0 flex-1">
//                     <p className="truncate text-sm font-semibold">{user.name}</p>
//                     <p className="truncate text-xs text-muted-foreground">
//                       {user.email}
//                     </p>
//                   </div>
//                 </div>
//                 <Link
//                   href={dashboards[role] ?? "/dashboard"}
//                   onClick={() => setMenuOpen(false)}
//                   className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
//                 >
//                   <LayoutDashboard className="size-4" />
//                   Dashboard
//                 </Link>
//                 <Link
//                   href={profiles[role] ?? "/dashboard/profile"}
//                   onClick={() => setMenuOpen(false)}
//                   className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background text-sm font-medium text-foreground transition-colors hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white"
//                 >
//                   <UserRound className="size-4" />
//                   Profile
//                 </Link>
//                 <Button
//                   variant="ghost"
//                   onClick={logout}
//                   className="w-full gap-2 rounded-lg text-red-600 hover:bg-red-600 hover:text-white dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white"
//                 >
//                   <LogOut className="size-4" />
//                   Logout
//                 </Button>
//               </>
//             )}
//           </div>
//         </SheetContent>
//       </Sheet>
//     </header>
//   );
// }


























"use client";

import {
  ArrowRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { clearApiToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Categories", href: "/waste-categories" },
];

const dashboards: Record<string, string> = {
  admin: "/admin/dashboard",
  operator: "/operator/dashboard",
  customer: "/dashboard",
};

const profiles: Record<string, string> = {
  admin: "/admin/profile",
  operator: "/operator/profile",
  customer: "/dashboard/profile",
};

function BrandMark({ size = "md" }: { size?: "sm" | "md" }) {
  const isSmall = size === "sm";

  return (
    <span className="flex items-center gap-3">
      <Image
        src="/smart-waste-logo.png"
        alt="Smart Waste Recycle Platform"
        width={isSmall ? 52 : 64}
        height={isSmall ? 52 : 64}
        priority={!isSmall}
        className={
          isSmall
            ? "h-11 w-11 shrink-0 object-contain"
            : "h-12 w-12 shrink-0 object-contain sm:h-13 sm:w-13"
        }
      />
      <span className="flex flex-col leading-none">
        <span
          className={
            isSmall
              ? "text-sm font-bold tracking-tight text-foreground"
              : "text-base font-bold tracking-tight text-foreground sm:text-lg"
          }
        >
          Smart{" "}
          <span className="text-emerald-600 dark:text-emerald-400">Waste</span>
        </span>
        <span className="mt-1 text-[10px] font-semibold tracking-[0.14em] text-emerald-700 uppercase dark:text-emerald-400">
          Recycle Platform
        </span>
      </span>
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role ?? "customer";
  const initials = (user?.name ?? "?")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  async function logout() {
    await authClient.signOut();
    clearApiToken();
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group flex shrink-0 items-center rounded-xl py-1 transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
        >
          <BrandMark />
        </Link>

        {/* Desktop Pill Navigation */}
        <nav className="hidden items-center gap-1 rounded-full border border-emerald-600/15 bg-emerald-950/[0.03] p-1 md:flex dark:border-emerald-500/20 dark:bg-emerald-500/10">
          {links.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                data-active={active}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-all duration-200 hover:bg-emerald-600 hover:text-white hover:shadow-sm hover:shadow-emerald-600/25 active:scale-[0.97] data-[active=true]:bg-emerald-600 data-[active=true]:font-semibold data-[active=true]:text-white data-[active=true]:shadow-sm data-[active=true]:shadow-emerald-600/30"
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle className="border-emerald-600/25 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white" />

          <div className="hidden items-center gap-2.5 md:flex">
            {isPending && <Skeleton className="h-9 w-44 rounded-lg" />}

            {!isPending && !user && (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-foreground/80 transition-colors hover:bg-emerald-500/15 hover:text-emerald-700 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-400"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="group inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition-all duration-200 hover:bg-emerald-700 hover:shadow-md hover:shadow-emerald-600/30 active:scale-[0.98]"
                >
                  Register
                  <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </>
            )}

            {!isPending && user && (
              <>
                {/* Direct styling avoids shadcn outline variant's hover:bg-accent white flash */}
                <Link
                  href={dashboards[role] ?? "/dashboard"}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-500/5 px-4 text-sm font-medium text-emerald-700 transition-all duration-200 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white active:scale-[0.98] dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white"
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="group flex items-center gap-2 rounded-full border border-transparent p-0.5 pr-2 outline-none transition-colors hover:border-emerald-600/30 hover:bg-emerald-600/10 focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:hover:border-emerald-500/35 dark:hover:bg-emerald-500/15"
                    aria-label="Open profile menu"
                  >
                    <Avatar className="size-8 ring-2 ring-emerald-500/20 transition-all group-hover:ring-emerald-600/50">
                      {user.image && (
                        <AvatarImage src={user.image} alt={user.name} />
                      )}
                      <AvatarFallback className="bg-emerald-600/15 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDown className="size-3.5 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    align="end"
                    className="w-60 rounded-xl border-border/80 p-1.5 shadow-lg"
                  >
                    <div className="px-2.5 py-2">
                      <p className="truncate text-sm font-semibold">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <span className="mt-1.5 inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                        {role}
                      </span>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() =>
                        router.push(profiles[role] ?? "/dashboard/profile")
                      }
                      className="cursor-pointer rounded-lg py-2 transition-colors focus:bg-emerald-600 focus:text-white dark:focus:bg-emerald-600 dark:focus:text-white"
                    >
                      <UserRound className="size-4" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={logout}
                      className="cursor-pointer rounded-lg py-2 text-red-600 transition-colors focus:bg-red-600 focus:text-white dark:text-red-400 dark:focus:bg-red-600 dark:focus:text-white"
                    >
                      <LogOut className="size-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>

          <Button
            variant="outline"
            size="icon"
            className="size-10 rounded-lg border-emerald-600/25 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:border-emerald-500/30 dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white md:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="flex w-80 flex-col p-0">
          <SheetHeader className="border-b border-border/60 px-5 py-4">
            <SheetTitle className="flex items-center text-left">
              <Link href="/" onClick={() => setMenuOpen(false)}>
                <BrandMark size="sm" />
              </Link>
            </SheetTitle>
          </SheetHeader>

          <nav className="flex flex-col gap-1.5 p-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                data-active={isActive(link.href)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-emerald-600 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:font-semibold data-[active=true]:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-2.5 border-t border-border/60 bg-muted/20 p-4">
            {!isPending && !user && (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className={buttonVariants({
                    variant: "outline",
                    className:
                      "w-full rounded-lg hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white",
                  })}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  Register
                  <ArrowRight className="size-3.5" />
                </Link>
              </>
            )}

            {!isPending && user && (
              <>
                <div className="mb-1 flex items-center gap-3 rounded-lg border border-border/60 bg-background p-2.5">
                  <Avatar className="size-9">
                    {user.image && (
                      <AvatarImage src={user.image} alt={user.name} />
                    )}
                    <AvatarFallback className="bg-emerald-600/15 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Link
                  href={dashboards[role] ?? "/dashboard"}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
                <Link
                  href={profiles[role] ?? "/dashboard/profile"}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background text-sm font-medium text-foreground transition-colors hover:border-emerald-600 hover:bg-emerald-600 hover:text-white dark:hover:border-emerald-500 dark:hover:bg-emerald-600 dark:hover:text-white"
                >
                  <UserRound className="size-4" />
                  Profile
                </Link>
                <Button
                  variant="ghost"
                  onClick={logout}
                  className="w-full gap-2 rounded-lg text-red-600 hover:bg-red-600 hover:text-white dark:text-red-400 dark:hover:bg-red-600 dark:hover:text-white"
                >
                  <LogOut className="size-4" />
                  Logout
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}