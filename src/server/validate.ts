import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
export function validate(schema: ZodSchema, source: "body" | "query" | "params" = "body") {
  return (req: Request, res: Response, next: NextFunction): void => {
    const r = schema.safeParse(req[source]);
    if (!r.success) { res.status(400).json({ error: "Validation failed" }); return; }
    (req as any)[source] = r.data;
    next();
  };
}