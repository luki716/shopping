import type { ListColor } from "../types";

export const DEFAULT_LIST_COLOR: ListColor = "sage";

export const LIST_COLOR_OPTIONS: { id: ListColor; label: string }[] = [
  { id: "sage", label: "Szałwia" },
  { id: "peach", label: "Brzoskwinia" },
  { id: "ocean", label: "Ocean" },
  { id: "lavender", label: "Lawenda" },
  { id: "rose", label: "Róż" },
  { id: "lemon", label: "Cytryna" }
];

export function isListColor(value: unknown): value is ListColor {
  return LIST_COLOR_OPTIONS.some((color) => color.id === value);
}
