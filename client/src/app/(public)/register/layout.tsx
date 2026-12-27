import { redirectIfLoggedIn } from "@/lib/redirect-if-logged-in";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  await redirectIfLoggedIn();

  return children;
}