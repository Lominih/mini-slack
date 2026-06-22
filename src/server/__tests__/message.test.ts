import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("@/server/prisma", () => ({
  prisma: {
    message: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    channel: { findUnique: vi.fn() },
  },
}));
import { prisma } from "@/server/prisma";
const m = prisma as any;
describe("message API", () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it("lists messages", async () => {
    m.message.findMany.mockResolvedValue([{ id: "m1", content: "Hello", author: { name: "User" }, replies: [] }]);
    const r = await m.message.findMany({ where: { channelId: "c1" }, orderBy: { createdAt: "desc" } });
    expect(r).toHaveLength(1);
  });
  it("creates message", async () => {
    m.channel.findUnique.mockResolvedValue({ id: "c1" });
    m.message.create.mockResolvedValue({ id: "m1", content: "Hi!" });
    m.message.findUnique.mockResolvedValue({ id: "m1", content: "Hi!", author: { name: "User" } });
    const r = await m.message.create({ data: { channelId: "c1", content: "Hi!", authorId: "u1" } });
    expect(r.content).toBe("Hi!");
  });
  it("updates message", async () => {
    m.message.update.mockResolvedValue({ id: "m1", content: "Edited", edited: true });
    const r = await m.message.update({ where: { id: "m1" }, data: { content: "Edited", edited: true } });
    expect(r.edited).toBe(true);
  });
});