import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, generateToken, verifyToken } from "@/server/auth";
describe("auth utilities", () => {
  it("hashPassword", async () => { expect(await hashPassword("Test123")).not.toBe("Test123"); });
  it("verify correct", async () => { const h = await hashPassword("Pass123"); expect(await verifyPassword("Pass123", h)).toBe(true); });
  it("verify wrong", async () => { const h = await hashPassword("Pass123"); expect(await verifyPassword("Wrong", h)).toBe(false); });
  it("generateToken", () => { expect(generateToken({ userId: "u1", email: "t@t.com", role: "user" }).split(".")).toHaveLength(3); });
  it("verifyToken valid", () => { const t = generateToken({ userId: "u1", email: "t@t.com", role: "user" }); expect(verifyToken(t).valid).toBe(true); });
  it("verifyToken invalid", () => { expect(verifyToken("bad").valid).toBe(false); });
});