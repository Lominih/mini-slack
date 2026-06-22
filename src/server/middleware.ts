import { Request, Response, NextFunction } from "express";
import { verifyToken, TokenPayload } from "./auth";
export interface AuthRequest extends Request { user?: TokenPayload; }
export function authMiddleware(req: AuthRequest, _res: Response, next: NextFunction): void {
  const h = req.headers.authorization;
  if (!h || !h.startsWith("Bearer ")) { next(); return; }
  const r = verifyToken(h.replace("Bearer ", ""));
  if (r.valid) req.user = r.payload;
  next();
}
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.user) { res.status(401).json({ error: "Authentication required" }); return; }
  next();
}