import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import {
  fetchRemoteState,
  sameState,
  saveRemoteState,
  stateStamp,
} from "../data/storage";
import type {
  Movement,
  NewProductInput,
  Product,
  WarehouseState,
} from "../types";
import { normalizeBarcode } from "../utils/barcode";

type WarehouseContextValue = {
  ready: boolean;
  products: Product[];
  movements: Movement[];
  findByBarcode: (barcode: string) => Product | undefined;
  receive: (barcode: string, quantity: number, note: string) => Product;
  issue: (barcode: string, quantity: number, note: string) => Product;
  addProduct: (input: NewProductInput) => Product;
};

const WarehouseContext = createContext<WarehouseContextValue | null>(null);

function nowIso(): string {
  return new Date().toISOString();
}

function newId(): string {
  return crypto.randomUUID();
}

function assertQuantity(quantity: number) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity has to be at least 1.");
  }
}

export function WarehouseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WarehouseState>({
    products: [],
    movements: [],
  });
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);
  const skipSaveRef = useRef(false);
  const savingRef = useRef(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const remote = await fetchRemoteState();

      if (cancelled) {
        return;
      }

      skipSaveRef.current = true;
      setState(remote ?? { products: [], movements: [] });
      setReady(true);
    }

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }

    savingRef.current = true;
    void saveRemoteState(state).finally(() => {
      savingRef.current = false;
    });
  }, [ready, state]);

  useEffect(() => {
    if (!ready) {
      return;
    }

    async function pull() {
      if (savingRef.current) {
        return;
      }

      const remote = await fetchRemoteState();
      const local = stateRef.current;
      if (!remote || sameState(remote, local)) {
        return;
      }
      if (stateStamp(remote) < stateStamp(local)) {
        return;
      }

      skipSaveRef.current = true;
      setState(remote);
    }

    function onFocus() {
      void pull();
    }

    const timer = window.setInterval(() => {
      void pull();
    }, 4000);

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [ready]);

  const findByBarcode = useCallback(
    (barcode: string) => {
      const code = normalizeBarcode(barcode);
      return state.products.find((product) => product.barcode === code);
    },
    [state.products],
  );

  const receive = useCallback((barcode: string, quantity: number, note: string) => {
    assertQuantity(quantity);
    const code = normalizeBarcode(barcode);
    let result: Product | undefined;
    let error = "";

    setState((current) => {
      const product = current.products.find((item) => item.barcode === code);
      if (!product) {
        error = "Product not found.";
        return current;
      }

      result = {
        ...product,
        quantity: product.quantity + quantity,
        updatedAt: nowIso(),
      };

      const movement: Movement = {
        id: newId(),
        type: "in",
        productId: product.id,
        barcode: product.barcode,
        productName: product.name,
        quantity,
        stockAfter: result.quantity,
        note: note.trim(),
        createdAt: result.updatedAt,
      };

      return {
        products: current.products.map((item) =>
          item.id === product.id && result ? result : item,
        ),
        movements: [movement, ...current.movements],
      };
    });

    if (!result) {
      throw new Error(error || "Product not found.");
    }

    return result;
  }, []);

  const issue = useCallback((barcode: string, quantity: number, note: string) => {
    assertQuantity(quantity);
    const code = normalizeBarcode(barcode);
    let result: Product | undefined;
    let error = "";

    setState((current) => {
      const product = current.products.find((item) => item.barcode === code);
      if (!product) {
        error = "Product not found.";
        return current;
      }
      if (quantity > product.quantity) {
        error = "Not enough stock.";
        return current;
      }

      result = {
        ...product,
        quantity: product.quantity - quantity,
        updatedAt: nowIso(),
      };

      const movement: Movement = {
        id: newId(),
        type: "out",
        productId: product.id,
        barcode: product.barcode,
        productName: product.name,
        quantity,
        stockAfter: result.quantity,
        note: note.trim(),
        createdAt: result.updatedAt,
      };

      return {
        products: current.products.map((item) =>
          item.id === product.id && result ? result : item,
        ),
        movements: [movement, ...current.movements],
      };
    });

    if (!result) {
      throw new Error(error || "Product not found.");
    }

    return result;
  }, []);

  const addProduct = useCallback((input: NewProductInput) => {
    assertQuantity(input.quantity);
    const code = normalizeBarcode(input.barcode);
    const createdAt = nowIso();
    let error = "";

    const product: Product = {
      id: newId(),
      barcode: code,
      name: input.name.trim(),
      location: input.location.trim(),
      quantity: input.quantity,
      minQuantity: input.minQuantity,
      createdAt,
      updatedAt: createdAt,
    };

    const movement: Movement = {
      id: newId(),
      type: "in",
      productId: product.id,
      barcode: product.barcode,
      productName: product.name,
      quantity: input.quantity,
      stockAfter: input.quantity,
      note: input.note.trim(),
      createdAt,
    };

    setState((current) => {
      if (current.products.some((item) => item.barcode === code)) {
        error = "This code is already used.";
        return current;
      }

      return {
        products: [product, ...current.products],
        movements: [movement, ...current.movements],
      };
    });

    if (error) {
      throw new Error(error);
    }

    return product;
  }, []);

  const value = useMemo(
    () => ({
      ready,
      products: state.products,
      movements: state.movements,
      findByBarcode,
      receive,
      issue,
      addProduct,
    }),
    [ready, state.products, state.movements, findByBarcode, receive, issue, addProduct],
  );

  return (
    <WarehouseContext.Provider value={value}>
      {children}
    </WarehouseContext.Provider>
  );
}

export function useWarehouse() {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error("useWarehouse must be used inside WarehouseProvider.");
  }
  return context;
}
