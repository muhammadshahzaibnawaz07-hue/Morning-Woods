export interface ColorSwatch {
  name: string;
  hex: string;
}

export const DEFAULT_SWATCHES: ColorSwatch[] = [
  { name: "Ivory Sand", hex: "#DFCBB5" },
  { name: "Olive Moss", hex: "#5D633A" },
  { name: "Charcoal", hex: "#222426" }
];

const COLOR_MAP: Record<string, string> = {
  ivory: "#DFCBB5",
  oatmeal: "#D8CDBB",
  "walnut brown": "#7A5A42",
  natural: "#DCCEB8",
  "forest green": "#5D633A",
  cream: "#EAE2D3",
  "dove grey": "#8A8A86",
  sand: "#D6C4A8",
  "mist grey": "#B8B8B4",
  charcoal: "#222426",
  "olive moss": "#5D633A"
};

export function colorToHex(name: string): string {
  return COLOR_MAP[name.trim().toLowerCase()] || "#DCCEB8";
}

export function buildSwatches(primaryColor?: string): ColorSwatch[] {
  if (!primaryColor) return DEFAULT_SWATCHES;
  const hex = colorToHex(primaryColor);
  const normalized = hex.toLowerCase();
  const rest = DEFAULT_SWATCHES.filter((s) => s.hex.toLowerCase() !== normalized);
  return [{ name: primaryColor, hex }, ...rest].slice(0, 3);
}
