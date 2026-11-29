// Number formatting shared by cards, tooltips and insight lines.
export const pct = (x, digits = 1) => (x == null ? "n/a" : `${(x * 100).toFixed(digits)}%`);
export const int = (x) => (x == null ? "n/a" : Math.round(x).toLocaleString("en-US"));
export function compact(x) {
  if (x == null) return "n/a";
  const a = Math.abs(x);
  if (a >= 1e6) return `${(x / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1000) return `${(x / 1000).toFixed(a >= 10000 ? 0 : 1)}k`;
  return String(Math.round(x));
}
// +12.3% / -4.0% (uses a real minus sign for the negative case)
export const signedPct = (x, digits = 1) =>
  x == null ? "n/a" : `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(digits)}%`;
// 1234 seconds -> "20:34"
export const duration = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;
