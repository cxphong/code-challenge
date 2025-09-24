// src/routes/article.routes.ts
import { Router } from "express";
import * as ctrl from "../controllers/article.controller.js";
import { authenticateOptional, authenticateRequired, requirePermission } from "../middlewares/auth.js";
import { prisma } from "../db.js";

export const router = Router();

// Public read
/**
 * @openapi
 * /articles:
 *   get:
 *     tags:
 *       - Article
 *     summary: List articles
 *     security: []
 *     responses:
 *       200:
 *         description: List of articles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Article'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 */
router.get("/", authenticateOptional, requirePermission("article","read"), ctrl.list);

/**
 * @openapi
 * /articles/{id}:
 *   get:
 *     tags:
 *       - Article
 *     summary: Get article by id
 *     security: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Article'
 */
router.get("/:id", authenticateOptional, requirePermission("article","read"), ctrl.get);

/**
 * @openapi
 * /articles:
 *   post:
 *     tags:
 *       - Article
 *     summary: Create article
 *     security: 
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ArticleCreate'
 *     responses:
 *       201:
 *         description: Article created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Article'
 */
// Create (auth + perm); attach owner = req.user.sub
router.post("/", authenticateRequired, requirePermission("article","create"), async (req, res, next) => {
  req.body.ownerId = (req as any).user.sub;
  next();
}, ctrl.create);

// Update/Delete: allow admin always, else only owner
async function enforceOwnership(req:any, res:any, next:any) {
  const article = await prisma.article.findUnique({ where: { id: req.params.id }, select: { ownerId: true } });
  if (!article) return res.status(404).json({ error: "NotFound" });
  if (req.user?.role === "admin" || article.ownerId === req.user?.sub) return next();
  return res.status(403).json({ error: "Forbidden" });
}

/**
 * @openapi
 * /articles/{id}:
 *   patch:
 *     tags:
 *       - Article
 *     summary: Update article
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ArticleUpdate'
 *     responses:
 *       200:
 *         description: Article updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Article'
 */
router.patch("/:id", authenticateRequired, requirePermission("article","update"), enforceOwnership, ctrl.update);

/**
 * @openapi
 * /articles/{id}:
 *   delete:
 *     tags:
 *       - Article
 *     summary: Delete article
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Article deleted
 */
router.delete("/:id", authenticateRequired, requirePermission("article","delete"), enforceOwnership, ctrl.remove);