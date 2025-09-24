// src/docs/swagger.ts
import swaggerJSDoc, { OAS3Definition, OAS3Options } from "swagger-jsdoc";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_BASE = process.env.API_URL || "http://localhost:3000";

// ---- Components/Schemas (you can grow these as needed) ----
const components: OAS3Definition["components"] = {
  securitySchemes: {
    bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
  },
  headers: {
  },
  schemas: {
    Article: {
      type: "object",
      properties: {
        id: { type: "string" },
        title: { type: "string" },
        body: { type: "string" },
        status: { type: "string" },
        published: { type: "boolean" },
        createdAt: { type: "string", format: "date-time" },
        updatedAt: { type: "string", format: "date-time" },
        tags: {
          type: "array",
          items: {
            type: "string",
          },
        },
        ownerId: { type: "string" },
      },
    },
    ArticleCreate: {
      type: "object",
      properties: {
        title: { type: "string" },
        body: { type: "string" },
        status: { type: "string" },
        published: { type: "boolean" },
        tags: {
          type: "array",
          items: {
            type: "string",
          },
        }
      },
    },
    ArticleUpdate: {
      type: "object",
      properties: {
        title: { type: "string" },
        body: { type: "string" },
        status: { type: "string" },
        published: { type: "boolean" },
        tags: {
          type: "array",
          items: {
            type: "string",
          },
        }
      },
    },
    Pagination: {
      type: "object",
      properties: {
        page: { type: "integer" },
        pageSize: { type: "integer" },
        total: { type: "integer" },
      },
    },
  },
};

// ---- swagger-jsdoc options ----
const definition: OAS3Definition = {
  openapi: "3.0.0",
  info: {
    title: "Article API",
    version: "1.0.0",
    description: "API docs generated from JSDoc in /routes",
  },
  servers: [{ url: API_BASE }],
  components,
  security: [{ bearerAuth: [] }], // default security for all routes; override in route JSDoc with `security: []`
};

const options: OAS3Options = {
  definition,
  // Point to your compiled JS or your TS files — swagger-jsdoc parses comments, it doesn't execute.
  apis: [
    path.join(__dirname, "../routes/**/*.ts"), // if you keep JSDoc in TS
    path.join(__dirname, "../routes/**/*.js"), // (and JS for built files)
    // path.join(__dirname, "../services/**/*.ts"), // if you keep JSDoc in TS
    // path.join(__dirname, "../services/**/*.js"), // (and JS for built files)
  ],
};

export const swaggerSpec = swaggerJSDoc(options);