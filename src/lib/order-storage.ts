import { MatrixZoneId } from "./types";

function storageKey(projectId: string): string {
  return `eisenhower-order-${projectId}`;
}

type TaskZoneOrder = Record<MatrixZoneId, string[]>;

export function loadOrder(projectId: string): TaskZoneOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(storageKey(projectId));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveOrder(projectId: string, order: TaskZoneOrder): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(storageKey(projectId), JSON.stringify(order));
  } catch {
    // localStorage full or unavailable
  }
}
