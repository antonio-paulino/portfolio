import { describe, expect, it } from "vitest";
import { checkContact, createRateLimiter, MIN_FILL_MS, singleLine } from "@/lib/contact";

const now = 1_000_000;
const form = (fields: Record<string, string>) => {
  const data = new FormData();
  const base = { name: "Ana", email: "ana@example.com", message: "Hello, I liked the post.", startedAt: String(now - MIN_FILL_MS), website: "" };
  for (const [key, value] of Object.entries({ ...base, ...fields })) data.set(key, value);
  return data;
};

describe("checkContact", () => {
  it("accepts a valid message and trims it", () => {
    expect(checkContact(form({ name: "  Ana  " }), now)).toEqual({
      ok: true,
      message: { name: "Ana", email: "ana@example.com", message: "Hello, I liked the post." },
    });
  });

  it("flags the honeypot and too-fast submits as spam", () => {
    expect(checkContact(form({ website: "https://spam.example" }), now)).toEqual({ ok: false, spam: true });
    expect(checkContact(form({ startedAt: String(now - 500) }), now)).toEqual({ ok: false, spam: true });
    expect(checkContact(form({ startedAt: "nope" }), now)).toEqual({ ok: false, spam: true });
  });

  it("skips the timing check without JavaScript (empty startedAt)", () => {
    expect(checkContact(form({ startedAt: "" }), now).ok).toBe(true);
  });

  it("lists every invalid field", () => {
    const result = checkContact(form({ name: "", email: "not-an-email", message: "short" }), now);
    expect(result).toEqual({ ok: false, spam: false, errors: ["name", "email", "message"] });
    const long = checkContact(form({ message: "x".repeat(5001) }), now);
    expect(long).toEqual({ ok: false, spam: false, errors: ["message"] });
  });
});

describe("singleLine", () => {
  it("removes line breaks so a name cannot inject headers", () => {
    expect(singleLine("Ana\r\nBcc: x@y.z")).toBe("Ana Bcc: x@y.z");
  });
});

describe("createRateLimiter", () => {
  it("allows max hits per window, per key, and resets after it", () => {
    const allow = createRateLimiter(2, 1000);
    expect([allow("a", 0), allow("a", 10), allow("a", 20)]).toEqual([true, true, false]);
    expect(allow("b", 20)).toBe(true);
    expect(allow("a", 1000)).toBe(true);
  });
});
