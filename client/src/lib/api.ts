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

export async function api<T = unknown>(path: string, options: RequestInit = {}) {
  const token = await getToken();
  const headers = new Headers(options.headers);

  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }

  return result.data;
}