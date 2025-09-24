import type { Request, Response } from "express";
import { getPagingParams } from "../utils/pagination.js";
import * as svc from "../services/article.service.js";
import { HttpError } from "../middlewares/error.js";

export async function create(req: Request, res: Response) {
  const item = await svc.createArticle(req.body);
  return res.status(201).json(item);
}

export async function list(req: Request, res: Response) {
  const { page = 1, pageSize = 20, q, status, tag, published } = req.query as any;
  const paging = getPagingParams(Number(page), Number(pageSize));
  const filters = {
    q: q ? String(q) : undefined,
    status: status ? (String(status) as any) : undefined,
    tag: tag ? String(tag) : undefined,
    published: typeof published !== "undefined" ? String(published) === "true" : undefined,
  };
  const { items, total } = await svc.listArticles(filters, paging);
  return res.json({ items, page: Number(page) || 1, pageSize: Number(pageSize) || 20, total });
}

export async function get(req: Request, res: Response) {
  const item = await svc.getArticle(req.params.id);
  if (!item) throw new HttpError(404, "NotFound");
  return res.json(item);
}

export async function update(req: Request, res: Response) {
  const item = await svc.updateArticle(req.params.id, req.body);
  return res.json(item);
}

export async function remove(req: Request, res: Response) {
  await svc.deleteArticle(req.params.id);
  return res.status(204).send();
}
