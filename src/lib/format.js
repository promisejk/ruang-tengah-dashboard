// Number formatting shared by cards, tooltips and insight lines.
export const pct = (x, digits = 1) => (x == null ? "n/a" : `${(x * 100).toFixed(digits)}%`);
export const int = (x) => (x == null ? "n/a" : Math.round(x).toLocaleString("en-US"));
export const compact = (x) =>
  x == null ? "n/a" : x >= 1000 ? `${(x / 1000).toFixed(x >= 10000 ? 0 : 1)}k` : String(Math.round(x));
