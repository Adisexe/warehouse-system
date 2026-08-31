export type MovementType = "in" | "out";

export type Product = {
  id: string;
  barcode: string;
  name: string;
  location: string;
  quantity: number;
  minQuantity: number;
  createdAt: string;
  updatedAt: string;
};

export type Movement = {
  id: string;
  type: MovementType;
  productId: string;
  barcode: string;
  productName: string;
  quantity: number;
  stockAfter: number;
  note: string;
  createdAt: string;
};

export type WarehouseState = {
  products: Product[];
  movements: Movement[];
};

export type NewProductInput = {
  barcode: string;
  name: string;
  location: string;
  minQuantity: number;
  quantity: number;
  note: string;
};
