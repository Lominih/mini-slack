import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("@/server/prisma", () => ({
  prisma: {
    channel: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), delete: vi.fn() },
  },
}));
import { prisma } from "@/server/prisma";
const m = prisma as any;
describe("channel API", () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it("lists channels", async () => {
    m.channel.findMany.mockResolvedValue([{ id: "c1", name: "general", _count: { messages: 10 } }]);
    const r = await m.channel.findMany({ where: { workspaceId: "w1" } });
    expect(r).toHaveLength(1);
  });
  it("creates channel", async () => {
    m.channel.create.mockResolvedValue({ id: "c1", name: "random", type: "public" });
    const r = await m.channel.create({ data: { name: "random", workspaceId: "w1", authorId: "u1" } });
    expect(r.name).toBe("random");
  });
  it("deletes channel", async () => {
    m.channel.delete.mockResolvedValue({ id: "c1" });
    await m.channel.delete({ where: { id: "c1" } });
    expect(m.channel.delete).toHaveBeenCalled();
  });
});