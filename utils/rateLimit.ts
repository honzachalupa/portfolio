import "server-only";
import { isIP } from "node:net";

export interface RateLimitOptions {
  maxRequests: number;
  windowMs: number;
}
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
}
// Best-effort quota for this process; instances and restarts have independent counters.
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export async function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = { maxRequests: 3, windowMs: 15 * 60 * 1000 },
): Promise<RateLimitResult> {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore) if (entry.resetTime <= now) rateLimitStore.delete(key);
  const entry = rateLimitStore.get(identifier) ?? { count: 0, resetTime: now + options.windowMs };
  entry.count += 1;
  rateLimitStore.set(identifier, entry);
  return {
    allowed: entry.count <= options.maxRequests,
    remaining: Math.max(0, options.maxRequests - entry.count),
    resetTime: entry.resetTime,
  };
}

export function getClientIp(request: Request): string {
  // Vercel overwrites this header; never trust visitor-supplied forwarding headers there.
  const header = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for")
    : request.headers.get("x-forwarded-for");
  const ip = header?.split(",")[0]?.trim();
  return ip && isIP(ip) ? ip : "unknown";
}
