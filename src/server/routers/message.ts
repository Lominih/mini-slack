import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";
import { requireAuth, AuthRequest } from "../middleware";
import { validate } from "../validate";
const createSchema = z.object({ channelId: z.string(), content: z.string().min(1).max(5000), parentId: z.string().optional() });
export const messageRouter = Router();
messageRouter.get("/channel/:channelId", requireAuth, async (req: AuthRequest, res) => {
  const { limit = "50", before } = req.query;
  const where: any = { channelId: req.params.channelId, parentId: null };
  if (before) where.createdAt = { lt: new Date(before as string) };
  const messages = await prisma.message.findMany({
    where, take: parseInt(limit as string, 10),
    include: { author: { select: { id: true, name: true, avatar: true } }, replies: { include: { author: { select: { id: true, name: true, avatar: true } } }, orderBy: { createdAt: "asc" }, take: 5 } },
    orderBy: { createdAt: "desc" },
  });
  res.json(messages.reverse());
});
messageRouter.post("/", requireAuth, validate(createSchema), async (req: AuthRequest, res) => {
  const ch = await prisma.channel.findUnique({ where: { id: req.body.channelId } });
  if (!ch) { res.status(404).json({ error: "Channel not found" }); return; }
  const msg = await prisma.message.create({ data: { ...req.body, authorId: req.user!.userId } });
  const full = await prisma.message.findUnique({ where: { id: msg.id }, include: { author: { select: { id: true, name: true, avatar: true } } } });
  res.status(201).json(full);
});
messageRouter.put("/:id", requireAuth, async (req: AuthRequest, res) => {
  const msg = await prisma.message.findUnique({ where: { id: req.params.id } });
  if (!msg) { res.status(404).json({ error: "Message not found" }); return; }
  if (msg.authorId !== req.user!.userId) { res.status(403).json({ error: "Access denied" }); return; }
  res.json(await prisma.message.update({ where: { id: req.params.id }, data: { content: req.body.content, edited: true } }));
});
messageRouter.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  const msg = await prisma.message.findUnique({ where: { id: req.params.id } });
  if (!msg) { res.status(404).json({ error: "Message not found" }); return; }
  if (msg.authorId !== req.user!.userId) { res.status(403).json({ error: "Access denied" }); return; }
  await prisma.message.delete({ where: { id: req.params.id } });
  res.status(204).end();
});