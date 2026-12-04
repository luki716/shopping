import type { ListColor } from "../types";

export const DEFAULT_LIST_COLOR: ListColor = "#dcefd6";

const LEGACY_COLORS: Record<string, string> = {
  sage: "#dcefd6",
  peach: "#f8dfd0",
  ocean: "#d5eaf3",
  lavender: "#e5dcf5",
  rose: "#f4dce2",
  lemon: "#f3e9bd"
};

export function isListColor(value: unknown): value is ListColor {
  return typeof value === "string" &&
    (/^#[\da-f]{6}$/i.test(value) ||
      Object.prototype.hasOwnProperty.call(LEGACY_COLORS, value));
}

export function getListColorHex(value: ListColor): string {
  if (/^#[\da-f]{6}$/i.test(value)) return value.toLowerCase();
  return LEGACY_COLORS[value] ?? DEFAULT_LIST_COLOR;
}

export function getListColorHue(value: ListColor): number {
  const hex = getListColorHex(value).slice(1);
  const red = parseInt(hex.slice(0, 2), 16) / 255;
  const green = parseInt(hex.slice(2, 4), 16) / 255;
  const blue = parseInt(hex.slice(4, 6), 16) / 255;
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  const difference = maximum - minimum;

  if (difference === 0) return 0;

  let hue: number;
  if (maximum === red) {
    hue = 60 * (((green - blue) / difference) % 6);
  } else if (maximum === green) {
    hue = 60 * ((blue - red) / difference + 2);
  } else {
    hue = 60 * ((red - green) / difference + 4);
  }

  return Math.round((hue + 360) % 360);
}

export function hueToListColor(value: number): ListColor {
  const hue = ((Math.round(value) % 360) + 360) % 360;
  const saturation = 0.9;
  const lightness = 0.78;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const secondary = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const offset = lightness - chroma / 2;
  let red = 0;
  let green = 0;
  let blue = 0;

  if (hue < 60) [red, green] = [chroma, secondary];
  else if (hue < 120) [red, green] = [secondary, chroma];
  else if (hue < 180) [green, blue] = [chroma, secondary];
  else if (hue < 240) [green, blue] = [secondary, chroma];
  else if (hue < 300) [red, blue] = [secondary, chroma];
  else [red, blue] = [chroma, secondary];

  const toHex = (channel: number) =>
    Math.round((channel + offset) * 255).toString(16).padStart(2, "0");

  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

export function getDefaultGradientStart(value: ListColor): ListColor {
  const color = getListColorHex(value);
  const darkenChannel = (offset: number) =>
    Math.round(parseInt(color.slice(offset, offset + 2), 16) * 0.7)
      .toString(16)
      .padStart(2, "0");
  return `#${darkenChannel(1)}${darkenChannel(3)}${darkenChannel(5)}`;
}

export function getListColorBackground(
  startColor: ListColor,
  endColor: ListColor
): string {
  return `linear-gradient(135deg, ${getListColorHex(startColor)} 0%, ${getListColorHex(endColor)} 100%)`;
}
