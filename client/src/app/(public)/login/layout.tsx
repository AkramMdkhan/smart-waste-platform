import { Suspense } from "react";
import { SessionNotice } from "@/components/session-notice";
import { redirectIfLoggedIn } from "@/lib/redirect-if-logged-in";

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
  await redirectIfLoggedIn();

  return (
    <>
      {/* Suspense is required by Next.js for components that read the address */}
      <Suspense fallback={null}>
        <SessionNotice />
      </Suspense>
      {children}
    </>
  );
}