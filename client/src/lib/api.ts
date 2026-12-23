import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

let cached: { token: string; expiresAt: number } | null = null;

async function getToken() {
  if (cached && cached.expiresAt > Date.now()) return cached.token;

  const { data } = await authClient.token();
  if (!data?.token) return null;

  // keep it for 10 minutes; the token itself lasts about 15
  cached = { token: data.token, expiresAt: Date.now() + 10 * 60 * 1000 };
  return data.token;
}

export function clearApiToken() {
  cached = null;
}

let leaving = false;

// ends the login and tells the app to open the login page, once
async function endSession(reason: "expired" | "deactivated") {
  if (leaving) return;
  leaving = true;

  clearApiToken();

  try {
    await authClient.signOut();
  } catch {
    // the login page still opens, even if signing out failed
  }

  // the SessionWatcher component listens for this and does the redirect
  window.dispatchEvent(new CustomEvent<string>("auth-ended", { detail: reason }));

  // allow the same thing to happen again after the person logs back in
  setTimeout(() => {
    leaving = false;
  }, 3000);
}

export async function api<T = unknown>(path: string, options: RequestInit = {}) {
  const send = async () => {
    const token = await getToken();
    const headers = new Headers(options.headers);

    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (options.body && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    return fetch(`${API_URL}${path}`, { ...options, headers });
  };

  let response: Response;

  try {
    response = await send();

    // the saved token may just be old, so try once more with a fresh one
    if (response.status === 401) {
      clearApiToken();
      response = await send();
    }
  } catch {
    throw new Error("Could not reach the server. Please check your connection.");
  }

  let result: ApiResponse<T> | null = null;

  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    // the server sent something that is not JSON
  }

  if (response.status === 401) {
    await endSession("expired");
    throw new Error("Your session has expired. Please log in again.");
  }

  if (response.status === 403 && result?.message === "Account is deactivated") {
    await endSession("deactivated");
    throw new Error("Your account has been deactivated.");
  }

  if (!response.ok || !result) {
    throw new Error(result?.message || "Something went wrong. Please try again.");
  }

  return result.data;
}