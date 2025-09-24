import type { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { HttpError } from "./error.js";

export function validate(schema: ZodSchema, path: "body" | "query" | "params" = "body") {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse((req as any)[path]);
    if (!parsed.success) {
      return next(new HttpError(400, "ValidationError", parsed.error.flatten()));
    }
    (req as any)[path] = parsed.data;
    next();
  };
}
