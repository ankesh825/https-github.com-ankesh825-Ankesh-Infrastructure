import { describe, expect, it } from "vitest";
import { isSafePublicHttpUrl } from "../research-engine";

describe("AI Web Research SSRF & URL Safety Guard", () => {
  it("blocks localhost, loopback, private LAN, and non-HTTP schemes", () => {
    expect(isSafePublicHttpUrl("http://localhost:3000")).toBeNull();
    expect(isSafePublicHttpUrl("http://127.0.0.1/admin")).toBeNull();
    expect(isSafePublicHttpUrl("http://192.168.1.10")).toBeNull();
    expect(isSafePublicHttpUrl("http://10.0.0.5")).toBeNull();
    expect(isSafePublicHttpUrl("http://172.16.0.1")).toBeNull();
    expect(isSafePublicHttpUrl("http://169.254.169.254/latest/meta-data")).toBeNull();
    expect(isSafePublicHttpUrl("file:///etc/passwd")).toBeNull();
  });

  it("allows valid public HTTP/HTTPS corporate URLs", () => {
    const parsed = isSafePublicHttpUrl("https://arroyoengineering.in/services/fuel-station");
    expect(parsed).not.toBeNull();
    expect(parsed?.hostname).toBe("arroyoengineering.in");
  });
});
