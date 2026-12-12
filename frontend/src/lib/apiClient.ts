const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const ANALYTICS_BASE = process.env.NEXT_PUBLIC_ANALYTICS_URL || "http://localhost:8000";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("cs_token");
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  useAnalytics = false
): Promise<T> {
  const base = useAnalytics ? ANALYTICS_BASE : API_BASE;
  const token = getStoredToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token && !useAnalytics) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }

  return res.json();
}