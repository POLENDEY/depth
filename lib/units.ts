export type Unit = "mm" | "in";

export const MM_PER_IN = 25.4;

export function toDisplay(mm: number, unit: Unit) {
  return unit === "mm" ? mm : mm / MM_PER_IN;
}

export function fromDisplay(value: number, unit: Unit) {
  return unit === "mm" ? value : value * MM_PER_IN;
}

export function formatLength(mm: number, unit: Unit) {
  if (unit === "mm") return `${mm.toFixed(1)} mm`;
  return `${(mm / MM_PER_IN).toFixed(2)} in`;
}

// Flat models: length along X, width across Y, thickness up Z.
export function formatSize(width: number, height: number, depth: number, unit: Unit) {
  const fmt = (mm: number) => (unit === "mm" ? mm.toFixed(1) : (mm / MM_PER_IN).toFixed(2));
  const suffix = unit === "mm" ? "mm" : "in";
  return `L ${fmt(width)} × W ${fmt(height)} × T ${fmt(depth)} ${suffix}`;
}
