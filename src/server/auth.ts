import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
const JWT_SECRET = process.env.JWT_SECRET || "mini-slack-dev-secret";
export interface TokenPayload { userId: string; email: string; role: string; }
export async function hashPassword(p: string): Promise<string> { return bcrypt.hash(p, 12); }
export async function verifyPassword(p: string, h: string): Promise<boolean> { return bcrypt.compare(p, h); }
export function generateToken(p: TokenPayload): string { return jwt.sign(p, JWT_SECRET, { expiresIn: "7d" }); }
export function verifyToken(token: string): { valid: true; payload: TokenPayload } | { valid: false; error: string } {
  try { return { valid: true, payload: jwt.verify(token, JWT_SECRET) as TokenPayload }; }
  catch (e) { return { valid: false, error: e instanceof Error ? e.message : "Invalid" }; }
}