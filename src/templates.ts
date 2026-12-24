import type { CSSProperties } from "react";
import type { TemplateId } from "./schema";

// Mix a hex color toward black (negative amount) or white (positive amount).
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const target = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  const mix = (c: number) => Math.round(c + (target - c) * p);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export interface TemplateStyles {
  page: CSSProperties; // the invoice sheet itself
  header: CSSProperties;
  title: CSSProperties; // business name
  meta: CSSProperties; // invoice number + client
  muted: string; // color for secondary text
  rule: string; // color for table rules
  total: CSSProperties;
}

export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  classic: "Classic",
  modern: "Modern",
  minimal: "Minimal",
  midnight: "Midnight",
};

export function getTemplateStyles(id: TemplateId, accent: string): TemplateStyles {
  switch (id) {
    case "modern":
      return {
        page: {
          background: `linear-gradient(180deg, ${shade(accent, 0.93)} 0%, #ffffff 38%)`,
          color: "#1f2937",
        },
        header: {
          background: `linear-gradient(135deg, ${shade(accent, -0.25)}, ${accent} 55%, ${shade(accent, 0.25)})`,
          color: "#ffffff",
          margin: "-1.5rem -1.5rem 1.25rem",
          padding: "1.5rem",
          borderRadius: "0.5rem 0.5rem 0 0",
        },
        title: { color: "#ffffff" },
        meta: { color: "rgba(255,255,255,0.9)" },
        muted: "#6b7280",
        rule: "#e5e7eb",
        total: { color: accent },
      };
    case "minimal":
      return {
        page: { background: "#ffffff", color: "#111827" },
        header: { paddingBottom: "1.25rem", borderBottom: "1px solid #d1d5db" },
        title: { color: "#111827", fontWeight: 600, letterSpacing: "0.02em" },
        meta: { color: "#4b5563" },
        muted: "#9ca3af",
        rule: "#f3f4f6",
        total: { color: "#111827" },
      };
    case "midnight":
      return {
        page: {
          background: `radial-gradient(circle at 85% 0%, ${shade(accent, -0.55)} 0%, #0f172a 45%, #0b1220 100%)`,
          color: "#e5e7eb",
        },
        header: { paddingBottom: "1rem", borderBottom: `3px solid ${accent}` },
        title: { color: "#ffffff" },
        meta: { color: "#cbd5e1" },
        muted: "#94a3b8",
        rule: "rgba(148,163,184,0.25)",
        total: { color: shade(accent, 0.35) },
      };
    case "classic":
    default:
      return {
        page: { background: "#ffffff", color: "#1f2937" },
        header: { paddingBottom: "1rem", borderBottom: `4px solid ${accent}` },
        title: { color: accent },
        meta: { color: "#4b5563" },
        muted: "#6b7280",
        rule: "#f1f5f9",
        total: { color: accent },
      };
  }
}
