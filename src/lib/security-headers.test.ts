import { describe, expect, it } from "vitest";
import { withSecurityHeaders } from "./security-headers";

describe("withSecurityHeaders", () => {
  it("adds baseline browser security headers without changing the response", async () => {
    const response = withSecurityHeaders(
      new Response(JSON.stringify({ ok: true }), {
        status: 503,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      }),
    );

    expect(response.status).toBe(503);
    expect(response.headers.get("Content-Type")).toBe("application/json");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("Permissions-Policy")).toContain("camera=()");
    expect(response.headers.get("Strict-Transport-Security")).toContain("max-age=31536000");
    const csp = response.headers.get("Content-Security-Policy-Report-Only");
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("worker-src 'self' blob:");
    expect(csp).toContain("wasm-unsafe-eval");
    expect(csp).not.toContain("fonts.googleapis.com");
    expect(csp).not.toContain("fonts.gstatic.com");
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("does not overwrite an explicitly configured security header", () => {
    const response = withSecurityHeaders(
      new Response("ok", { headers: { "X-Frame-Options": "SAMEORIGIN" } }),
    );
    expect(response.headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
  });
});
