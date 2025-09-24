// src/middlewares/auth.ts
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

export type JWTPayload = { sub: string; role: string; email: string };

export async function authenticateOptional(req: Request, _res: Response, next: NextFunction) {
  const h = req.get("authorization");
  if (!h?.startsWith("Bearer ")) return next();
  try {
    const payload = jwt.verify(h.slice(7), JWT_SECRET) as JWTPayload;
    (req as any).user = payload;
  } catch { /* ignore */ }
  next();
}

export async function authenticateRequired(req: Request, res: Response, next: NextFunction) {
  const h = req.get("authorization");
  if (!h?.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  try {
    const payload = jwt.verify(h.slice(7), JWT_SECRET) as JWTPayload;
    (req as any).user = payload;
    console.log(payload);
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

// Strapi-like policy: check DB permission for (role, resource, action)
export function requirePermission(resource: string, action: "create"|"read"|"update"|"delete") {
  return async (req: Request, res: Response, next: NextFunction) => {
    const roleName = (req as any).user?.role ?? "public";
    const role = await prisma.role.findUnique({ where: { name: roleName }, select: { id: true } });
    if (!role) return res.status(403).json({ error: "Forbidden" });

    const perm = await prisma.permission.findUnique({
      where: { roleId_resource_action: { roleId: role.id, resource, action } },
      select: { allowed: true }
    });
    if (!perm?.allowed) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}