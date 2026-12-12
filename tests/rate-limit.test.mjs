import assert from "node:assert/strict";
import { test } from "node:test";
import { checkRateLimit, getClientIp } from "../utils/rateLimit.ts";

// This suite uses no provider credentials or network requests.
test("per-IP quota allows three requests and rejects further attempts in the same window", async () => {
  const first = await checkRateLimit("192.0.2.10");
  assert.equal(first.allowed, true);
  assert.equal(first.remaining, 2);
  assert.equal((await checkRateLimit("192.0.2.10")).remaining, 1);
  assert.equal((await checkRateLimit("192.0.2.10")).allowed, true);
  const blocked = await checkRateLimit("192.0.2.10");
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.resetTime, first.resetTime);
  assert.equal((await checkRateLimit("192.0.2.11")).allowed, true);
});
test("production uses the in-memory quota without an external service", async () => {
  const oldEnv = process.env.NODE_ENV;
  const oldFetch = globalThis.fetch;
  process.env.NODE_ENV = "production";
  globalThis.fetch = () => {
    throw new Error("No network request expected");
  };
  try {
    assert.equal((await checkRateLimit("192.0.2.12")).allowed, true);
  } finally {
    globalThis.fetch = oldFetch;
    if (oldEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = oldEnv;
  }
});
test("expired windows restore the quota, including at the expiry boundary", async () => {
  const oldNow = Date.now;
  let now = oldNow();
  Date.now = () => now;
  try {
    const options = { maxRequests: 1, windowMs: 1000 };
    const first = await checkRateLimit("192.0.2.13", options);
    now += 999;
    assert.equal((await checkRateLimit("192.0.2.13", options)).allowed, false);
    now += 1;
    const renewed = await checkRateLimit("192.0.2.13", options);
    assert.equal(renewed.allowed, true);
    assert.equal(renewed.resetTime, first.resetTime + options.windowMs);
  } finally {
    Date.now = oldNow;
  }
});
test("Vercel quota ignores visitor forwarding header", () => {
  const oldVercel = process.env.VERCEL;
  process.env.VERCEL = "1";
  try {
    assert.equal(
      getClientIp(
        new Request("https://site.invalid", {
          headers: { "x-vercel-forwarded-for": "192.0.2.1", "x-forwarded-for": "192.0.2.2" },
        }),
      ),
      "192.0.2.1",
    );
    assert.equal(
      getClientIp(
        new Request("https://site.invalid", { headers: { "x-forwarded-for": "192.0.2.2" } }),
      ),
      "unknown",
    );
  } finally {
    if (oldVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = oldVercel;
  }
});
