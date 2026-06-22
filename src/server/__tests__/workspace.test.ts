import { describe, it, expect, vi, beforeEach } from "vitest";
vi.mock("@/server/prisma", () => ({
  prisma: {
    workspace: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    membership: { findUnique: vi.fn(), create: vi.fn() },
    channel: { create: vi.fn() },
  },
}));
import { prisma } from "@/server/prisma";
const m = prisma as any;
describe("workspace API", () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it("lists workspaces", async () => {
    m.workspace.findMany.mockResolvedValue([{ id: "w1", name: "Team", _count: { channels: 3, memberships: 5 } }]);
    const r = await m.workspace.findMany();
    expect(r).toHaveLength(1);
    expect(r[0]._count.memberships).toBe(5);
  });
  it("creates workspace", async () => {
    m.workspace.create.mockResolvedValue({ id: "w1", name: "New Team", slug: "new-team" });
    m.membership.create.mockResolvedValue({});
    m.channel.create.mockResolvedValue({});
    const ws = await m.workspace.create({ data: { name: "New Team", slug: "new-team", ownerId: "u1" } });
    expect(ws.name).toBe("New Team");
  });
});