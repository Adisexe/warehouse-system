import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Movement, Product, WarehouseState } from "../src/types.ts";

const DATA_DIR = "data";
const DB_FILE = "warehouse.db";

type ProductRow = {
  id: string;
  barcode: string;
  name: string;
  location: string;
  quantity: number;
  min_quantity: number;
  created_at: string;
  updated_at: string;
};

type MovementRow = {
  id: string;
  type: string;
  product_id: string;
  barcode: string;
  product_name: string;
  quantity: number;
  stock_after: number;
  note: string;
  created_at: string;
};

const dbs = new Map<string, DatabaseSync>();

function dbPath(root: string) {
  return path.join(root, DATA_DIR, DB_FILE);
}

export function getDb(root: string): DatabaseSync {
  const file = dbPath(root);
  const cached = dbs.get(file);
  if (cached) {
    return cached;
  }

  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      barcode TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL,
      min_quantity INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS movements (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      product_id TEXT NOT NULL,
      barcode TEXT NOT NULL,
      product_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      stock_after INTEGER NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_products_barcode ON products (barcode);
    CREATE INDEX IF NOT EXISTS idx_movements_created ON movements (created_at);
  `);

  dbs.set(file, db);
  return db;
}

export function loadState(db: DatabaseSync): WarehouseState {
  const products = db
    .prepare("SELECT * FROM products ORDER BY name COLLATE NOCASE")
    .all() as ProductRow[];
  const movements = db
    .prepare("SELECT * FROM movements ORDER BY created_at DESC")
    .all() as MovementRow[];

  return {
    products: products.map(fromProductRow),
    movements: movements.map(fromMovementRow),
  };
}

export function saveState(db: DatabaseSync, state: WarehouseState): void {
  writeState(db, state);
}

function writeState(db: DatabaseSync, state: WarehouseState): void {
  const insertProduct = db.prepare(`
    INSERT INTO products (id, barcode, name, location, quantity, min_quantity, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMovement = db.prepare(`
    INSERT INTO movements (id, type, product_id, barcode, product_name, quantity, stock_after, note, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM movements");
    db.exec("DELETE FROM products");

    for (const product of state.products) {
      insertProduct.run(
        product.id,
        product.barcode,
        product.name,
        product.location,
        product.quantity,
        product.minQuantity,
        product.createdAt,
        product.updatedAt,
      );
    }

    for (const movement of state.movements) {
      insertMovement.run(
        movement.id,
        movement.type,
        movement.productId,
        movement.barcode,
        movement.productName,
        movement.quantity,
        movement.stockAfter,
        movement.note,
        movement.createdAt,
      );
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function fromProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    barcode: row.barcode,
    name: row.name,
    location: row.location,
    quantity: row.quantity,
    minQuantity: row.min_quantity,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function fromMovementRow(row: MovementRow): Movement {
  return {
    id: row.id,
    type: row.type === "out" ? "out" : "in",
    productId: row.product_id,
    barcode: row.barcode,
    productName: row.product_name,
    quantity: row.quantity,
    stockAfter: row.stock_after,
    note: row.note,
    createdAt: row.created_at,
  };
}
