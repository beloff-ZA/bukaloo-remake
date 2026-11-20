import { describe, expect, it } from "vitest";
import { kidsRedirect } from "./ramadan_.kids";

describe("/ramadan/kids redirect", () => {
  it("302s to /ramadan/souk", () => {
    const r = kidsRedirect("https://bu-ka.co.za/ramadan/kids");
    expect(r.status).toBe(302);
    expect(r.headers.get("Location")).toBe("https://bu-ka.co.za/ramadan/souk");
  });
  it("keeps query parameters", () => {
    const r = kidsRedirect("https://bu-ka.co.za/ramadan/kids?utm_source=qr");
    expect(r.headers.get("Location")).toBe("https://bu-ka.co.za/ramadan/souk?utm_source=qr");
  });
});
