import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";
import { requireAuth, AuthRequest } from "../middleware";
import { validate } from "../validate";
const createSchema = z.object({ workspaceId: z.string(), name: z.string().min(1).max(100), description: z.string().max(500).optional(), type: z.enum(["public", "private"]).optional() });
export const channelRouter = Router();
channelRouter.get("/workspace/:workspaceId", requireAuth, async (req: AuthRequest, res) => {
  const channels = await prisma.channel.findMany({ where: { workspaceId: req.params.workspaceId }, include: { _count: { select: { messages: true } } }, orderBy: { createdAt: "asc" } });
  res.json(channels);
});
channelRouter.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  const ch = await prisma.channel.findUnique({ where: { id: req.params.id } });
  if (!ch) { res.status(404).json({ error: "Channel not found" }); return; }
  res.json(ch);
});
channelRouter.post("/", requireAuth, validate(createSchema), async (req: AuthRequest, res) => {
  const ch = await prisma.channel.create({ data: { ...req.body, authorId: req.user!.userId } });
  res.status(201).json(ch);
});
channelRouter.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  const ch = await prisma.channel.findUnique({ where: { id: req.params.id } });
  if (!ch) { res.status(404).json({ error: "Channel not found" }); return; }
  await prisma.channel.delete({ where: { id: req.params.id } });
  res.status(204).end();
});