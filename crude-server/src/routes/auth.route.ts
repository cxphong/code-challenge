// src/routes/auth.routes.ts
import { Router } from "express";
import { prisma } from "../db.js";
import * as argon2 from "argon2";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";
export const authRouter = Router();

// authRouter.post("/register", async (req, res) => {
//   const { email, password } = req.body;
//   const hash = await argon2.hash(password);
//   const role = await prisma.role.findUnique({ where: { name: "authenticated" } });
//   if (!role) return res.status(500).json({ error: "RoleMissing" });
//   const user = await prisma.user.create({ data: { email, password: hash, roleId: role.id } });
//   const token = jwt.sign({ sub: user.id, email, role: "authenticated" }, JWT_SECRET, { expiresIn: "1h" });
//   res.json({ token });
// });

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Login
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 */
authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) return res.status(400).json({ error: "MissingCredentials" });

  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !(await argon2.verify(user.password, password))) {
    return res.status(401).json({ error: "BadCredentials" });
  }
  const token = jwt.sign({ sub: user.id, email, role: user.role.name }, JWT_SECRET, { expiresIn: "1h" });
  res.json({ token });
});