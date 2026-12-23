"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// opens the login page when the API reports that the login has ended
export function SessionWatcher() {
  const router = useRouter();

  useEffect(() => {
    function onEnded(event: Event) {
      const reason = (event as CustomEvent<string>).detail;

      router.replace(`/login?reason=${reason}`);
      router.refresh();
    }

    window.addEventListener("auth-ended", onEnded);
    return () => window.removeEventListener("auth-ended", onEnded);
  }, [router]);

  return null;
}