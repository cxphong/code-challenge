import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import { router as articleRouter } from "./routes/article.routes.js";
import { errorHandler, notFound } from "./middlewares/error.js";
import redoc from "redoc-express";
import { authRouter } from "./routes/auth.route.js";
import { swaggerSpec } from "./docs/swagger.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildServer() {
  const app = express();
 
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.use("/api/v1/articles", articleRouter);

  app.use("/api/v1/auth", authRouter);


  app.use("/openapi.json", (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.type("application/json").send(swaggerSpec);
  });
  
  
  app.get("/docs", redoc({
    title: "API Docs",
    specUrl: "/openapi.json",
    redocOptions: { jsonSampleExpandLevel: "all" },
  }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
