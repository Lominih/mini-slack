import { describe, it, expect, vi } from "vitest";
vi.mock("@/server/prisma", () => ({ prisma: { user: { findUnique: vi.fn() } } }));
describe("Socket.io module", () => {
  it("can import ws module", async () => {
    const { setupSocketIO } = await import("@/server/ws");
    expect(typeof setupSocketIO).toBe("function");
  });
});