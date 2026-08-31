import type { WarehouseState } from "../types";

export async function fetchRemoteState(): Promise<WarehouseState | null> {
  try {
    const response = await fetch("/api/warehouse");
    if (!response.ok) {
      return null;
    }

    const parsed = (await response.json()) as WarehouseState;
    if (!Array.isArray(parsed.products) || !Array.isArray(parsed.movements)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export async function saveRemoteState(state: WarehouseState): Promise<void> {
  try {
    await fetch("/api/warehouse", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
  } catch {
    // server unreachable
  }
}

export function sameState(a: WarehouseState, b: WarehouseState): boolean {
  return stableState(a) === stableState(b);
}

export function stateStamp(state: WarehouseState): string {
  let stamp = "";

  for (const product of state.products) {
    if (product.updatedAt > stamp) {
      stamp = product.updatedAt;
    }
  }
  for (const movement of state.movements) {
    if (movement.createdAt > stamp) {
      stamp = movement.createdAt;
    }
  }

  return stamp;
}

function stableState(state: WarehouseState): string {
  return JSON.stringify({
    products: [...state.products].sort((a, b) => a.id.localeCompare(b.id)),
    movements: [...state.movements].sort((a, b) => a.id.localeCompare(b.id)),
  });
}
