import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  Recycle,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

type FooterCategory = { _id: string; name: string };

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Waste Categories", href: "/waste-categories" },
  { label: "Login", href: "/login" },
  { label: "Register", href: "/register" },
];

const socials = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
  {
    label: "X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];

async function getCategories(): Promise<FooterCategory[]> {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      next: { revalidate: 300 },
    });
    if (!response.ok) return [];

    const result = (await response.json()) as { data: FooterCategory[] };
    return Array.isArray(result.data) ? result.data.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export async function Footer() {
  const categories = await getCategories();

  return (
    <footer className="relative overflow-hidden border-t border-emerald-900/80 bg-gradient-to-b from-emerald-950 via-green-950 to-emerald-950 text-emerald-50 dark:border-border/60 dark:from-slate-950 dark:via-emerald-950/90 dark:to-slate-950">
      {/* Decorative blurred orbs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/4 size-80 rounded-full bg-green-500/20 blur-3xl dark:bg-emerald-500/15"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 right-1/4 size-80 rounded-full bg-emerald-400/15 blur-3xl dark:bg-teal-500/10"
      />

      {/* Subtle grid pattern overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.03)_1px,transparent_1px)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main columns — tightened top spacing */}
        <div className="grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-green-400 text-emerald-950 shadow-lg shadow-green-500/20 dark:bg-emerald-400 dark:text-slate-950 dark:shadow-emerald-500/15">
                <Recycle className="size-5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-[15px] font-semibold tracking-tight text-white">
                  Smart Waste
                </span>
                <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-emerald-200/60">
                  Recycling Platform
                </span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-emerald-100/70">
              A smart way to request waste collection, track every pickup and see how
              your waste is recycled.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-green-400/20 bg-green-400/10 px-2.5 py-1 text-[11px] font-medium text-green-300 backdrop-blur-sm dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                <ShieldCheck className="size-3" />
                Verified service
              </span>
            </div>

            <div className="flex gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-emerald-100/80 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-green-400/50 hover:bg-green-400/10 hover:text-green-300 dark:border-white/10 dark:hover:border-emerald-400/40 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3.5 fill-current"
                    aria-hidden="true"
                  >
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center gap-1 transition-colors hover:text-green-300 dark:hover:text-emerald-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Waste Categories */}
          <div className="lg:col-span-3">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-white">
              Waste Categories
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              {categories.length === 0 && (
                <li className="text-emerald-100/50">No categories yet.</li>
              )}
              {categories.map((category) => (
                <li key={category._id}>
                  <Link
                    href={`/waste-categories?category=${category._id}`}
                    className="inline-flex items-center gap-1 transition-colors hover:text-green-300 dark:hover:text-emerald-300"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/waste-categories"
                  className="inline-flex items-center gap-1 font-medium text-green-300 transition-colors hover:text-green-200 dark:text-emerald-300 dark:hover:text-emerald-200"
                >
                  View all
                  <ArrowUpRight className="size-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-white">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/70">
              <li className="flex gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-green-300 dark:text-emerald-300">
                  <MapPin className="size-3.5" />
                </span>
                <span className="pt-0.5">House 12, Road 5, Dhanmondi, Dhaka</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-green-300 dark:text-emerald-300">
                  <Mail className="size-3.5" />
                </span>
                <a
                  href="mailto:support@smartwaste.com"
                  className="pt-0.5 transition-colors hover:text-green-300 dark:hover:text-emerald-300"
                >
                  support@smartwaste.com
                </a>
              </li>
              <li className="flex gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-green-300 dark:text-emerald-300">
                  <Phone className="size-3.5" />
                </span>
                <a
                  href="tel:+8801700000000"
                  className="pt-0.5 transition-colors hover:text-green-300 dark:hover:text-emerald-300"
                >
                  +880 1700-000000
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 py-4 text-xs text-emerald-100/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Smart Waste. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/privacy"
              className="transition-colors hover:text-green-300 dark:hover:text-emerald-300"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-green-300 dark:hover:text-emerald-300"
            >
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}