import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";
import { requireAuth, AuthRequest } from "../middleware";
import { validate } from "../validate";
const createSchema = z.object({ name: z.string().min(1).max(100), slug: z.string().min(1).max(100) });
export const workspaceRouter = Router();
workspaceRouter.get("/", requireAuth, async (req: AuthRequest, res) => {
  const workspaces = await prisma.workspace.findMany({
    where: { memberships: { some: { userId: req.user!.userId } } },
    include: { _count: { select: { channels: true, memberships: true } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(workspaces);
});
workspaceRouter.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const ws = await prisma.workspace.findUnique({ where: { id: req.params.id }, include: { channels: true, memberships: { include: { user: { select: { id: true, name: true, avatar: true, status: true } } } } } });
  if (!ws) { res.status(404).json({ error: "Workspace not found" }); return; }
  res.json(ws);
});
workspaceRouter.post("/", requireAuth, validate(createSchema), async (req: AuthRequest, res) => {
  if (await prisma.workspace.findUnique({ where: { slug: req.body.slug } })) { res.status(409).json({ error: "Slug taken" }); return; }
  const ws = await prisma.workspace.create({ data: { ...req.body, ownerId: req.user!.userId } });
  await prisma.membership.create({ data: { workspaceId: ws.id, userId: req.user!.userId, role: "owner" } });
  await prisma.channel.create({ data: { workspaceId: ws.id, name: "general", authorId: req.user!.userId, description: "General channel" } });
  res.status(201).json(ws);
});
workspaceRouter.post("/:id/join", requireAuth, async (req: AuthRequest, res) => {
  const existing = await prisma.membership.findUnique({ where: { workspaceId_userId: { workspaceId: req.params.id, userId: req.user!.userId } } });
  if (existing) { res.json(existing); return; }
  const m = await prisma.membership.create({ data: { workspaceId: req.params.id, userId: req.user!.userId } });
  res.status(201).json(m);
});