import type { IncomingMessage, ServerResponse } from "node:http";
import type { Connect } from "vite";
import { getDb, loadState, saveState } from "./db.ts";
import type { Movement, Product, WarehouseState } from "../src/types.ts";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk as Buffer));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export function attachWarehouseApi(
  server: { middlewares: Connect.Server },
  root: string,
) {
  server.middlewares.use((req, res, next) => {
    const url = req.url?.split("?")[0] ?? "";
    if (url !== "/api/warehouse") {
      next();
      return;
    }

    void handleRequest(req, res, root);
  });
}

async function handleRequest(
  req: IncomingMessage,
  res: ServerResponse,
  root: string,
) {
  try {
    const db = getDb(root);

    if (req.method === "GET") {
      sendJson(res, 200, loadState(db));
      return;
    }

    if (req.method === "PUT") {
      const parsed = JSON.parse(await readBody(req)) as {
        products?: unknown;
        movements?: unknown;
      };
      const state = parseState(parsed);
      if (!state) {
        sendJson(res, 400, { error: "Invalid warehouse payload." });
        return;
      }

      saveState(db, state);
      sendJson(res, 200, { ok: true });
      return;
    }

    sendJson(res, 405, { error: "Method not allowed." });
  } catch {
    sendJson(res, 500, { error: "Couldn't read or write data." });
  }
}

function parseState(raw: {
  products?: unknown;
  movements?: unknown;
}): WarehouseState | null {
  if (!Array.isArray(raw.products) || !Array.isArray(raw.movements)) {
    return null;
  }

  const products: Product[] = [];
  for (const item of raw.products) {
    const product = parseProduct(item);
    if (!product) {
      return null;
    }
    products.push(product);
  }

  const movements: Movement[] = [];
  for (const item of raw.movements) {
    const movement = parseMovement(item);
    if (!movement) {
      return null;
    }
    movements.push(movement);
  }

  return { products, movements };
}

function parseProduct(value: unknown): Product | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const item = value as Record<string, unknown>;
  if (
    !isText(item.id) ||
    !isText(item.barcode) ||
    !isText(item.name) ||
    !isText(item.location) ||
    !isText(item.createdAt) ||
    !isText(item.updatedAt) ||
    !Number.isFinite(item.quantity) ||
    !Number.isFinite(item.minQuantity)
  ) {
    return null;
  }

  return {
    id: item.id,
    barcode: item.barcode,
    name: item.name,
    location: item.location,
    quantity: Math.floor(Number(item.quantity)),
    minQuantity: Math.floor(Number(item.minQuantity)),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function parseMovement(value: unknown): Movement | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const item = value as Record<string, unknown>;
  if (item.type !== "in" && item.type !== "out") {
    return null;
  }
  if (
    !isText(item.id) ||
    !isText(item.productId) ||
    !isText(item.barcode) ||
    !isText(item.productName) ||
    !isText(item.note) ||
    !isText(item.createdAt) ||
    !Number.isFinite(item.quantity) ||
    !Number.isFinite(item.stockAfter)
  ) {
    return null;
  }

  return {
    id: item.id,
    type: item.type,
    productId: item.productId,
    barcode: item.barcode,
    productName: item.productName,
    quantity: Math.floor(Number(item.quantity)),
    stockAfter: Math.floor(Number(item.stockAfter)),
    note: item.note,
    createdAt: item.createdAt,
  };
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}
