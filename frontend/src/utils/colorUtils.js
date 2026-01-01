const hexToRgb = (hex) => {
  if (!hex) return { r: 0, g: 0, b: 0 };
  let parsed = hex.replace("#", "");
  if (parsed.length === 3) {
    parsed = parsed
      .split("")
      .map((char) => char + char)
      .join("");
  }
  const bigint = parseInt(parsed, 16);
  if (Number.isNaN(bigint)) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
};

export const getContrastTextColor = (hexColor) => {
  const { r, g, b } = hexToRgb(hexColor);

  // Calculate relative luminance according to WCAG 2.0
  const rsRGB = r / 255;
  const gsRGB = g / 255;
  const bsRGB = b / 255;

  const rLinear =
    rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const gLinear =
    gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const bLinear =
    bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  const luminance = 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;

  // Return black for light colors, white for dark colors
  return luminance > 0.5 ? "#000000" : "#FFFFFF";
};
