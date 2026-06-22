import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma";
import { hashPassword, verifyPassword, generateToken } from "../auth";
import { validate } from "../validate";
const regSchema = z.object({ email: z.string().email(), name: z.string().min(1), password: z.string().min(8) });
const loginSchema = z.object({ email: z.string().email(), password: z.string() });
export const authRouter = Router();
authRouter.post("/register", validate(regSchema), async (req, res) => {
  try {
    const { email, name, password } = req.body;
    if (await prisma.user.findUnique({ where: { email } })) { res.status(409).json({ error: "Email already registered" }); return; }
    const user = await prisma.user.create({ data: { email, name, password: await hashPassword(password) } });
    res.status(201).json({ user: { id: user.id, email, name, role: user.role }, token: generateToken({ userId: user.id, email, role: user.role }) });
  } catch (e) { res.status(500).json({ error: "Internal server error" }); }
});
authRouter.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.password))) { res.status(401).json({ error: "Invalid credentials" }); return; }
  await prisma.user.update({ where: { id: user.id }, data: { lastSeenAt: new Date(), status: "online" } });
  res.json({ user: { id: user.id, email, name: user.name, role: user.role }, token: generateToken({ userId: user.id, email, role: user.role }) });
});
authRouter.get("/me", async (req: any, res) => {
  if (!req.user) { res.status(401).json({ error: "Not authenticated" }); return; }
  const user = await prisma.user.findUnique({ where: { id: req.user.userId }, select: { id: true, email: true, name: true, role: true, avatar: true, status: true } });
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json(user);
});