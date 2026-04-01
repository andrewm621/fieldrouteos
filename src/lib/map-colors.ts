/**
 * Resolve a CSS color string (including oklch) to rgba for Mapbox GL paint props.
 * Client-only; safe fallback when `document` is unavailable.
 */
export function cssColorToRgba(cssColor: string, alpha: number): string {
  if (typeof document === "undefined") {
    return `rgba(52, 211, 153, ${alpha})`;
  }
  const el = document.createElement("div");
  el.style.color = cssColor;
  el.style.position = "absolute";
  el.style.visibility = "hidden";
  el.style.pointerEvents = "none";
  document.body.appendChild(el);
  const rgb = getComputedStyle(el).color;
  document.body.removeChild(el);

  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return `rgba(52, 211, 153, ${alpha})`;
  return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${alpha})`;
}
