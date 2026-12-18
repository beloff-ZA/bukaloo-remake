import { describe, expect, it } from "vitest";
import { adultRedirect } from "./ramadan_.adult";

describe("/ramadan/adult redirect", () => {
  it("temporarily redirects to the supplied YouTube Short without caching", () => {
    const response = adultRedirect();
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(
      "https://youtube.com/shorts/7sQXOqO1ih4?si=gwWFdxcapLqKUR9Q",
    );
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
