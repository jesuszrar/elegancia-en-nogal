// Colores de melamina Madecentro / Pelikano — organizados por categoría de precio
// multiplier se aplica sobre el precio base del material

export interface MelaminaColor {
  value: string;
  label: string;
  category: "estandar" | "premium" | "especial";
  multiplier: number;
  hex: string; // para preview visual
}

export const COLOR_CATEGORIES = {
  estandar: { label: "Estándar", description: "Colores lisos clásicos" },
  premium: { label: "Premium", description: "Maderas y texturas" },
  especial: { label: "Especial", description: "Colección exclusiva" },
};

export const MELAMINA_COLORS: MelaminaColor[] = [
  // ── Estándar (×1.0) ──────────────────────────
  { value: "blanco", label: "Blanco", category: "estandar", multiplier: 1.0, hex: "#F5F5F0" },
  { value: "negro", label: "Negro", category: "estandar", multiplier: 1.0, hex: "#2C2C2C" },
  { value: "wengue", label: "Wengué", category: "estandar", multiplier: 1.0, hex: "#3E2723" },
  { value: "caramelo", label: "Caramelo", category: "estandar", multiplier: 1.0, hex: "#A0522D" },
  { value: "miel", label: "Miel", category: "estandar", multiplier: 1.0, hex: "#C8A45C" },
  { value: "capri", label: "Capri", category: "estandar", multiplier: 1.0, hex: "#D4C4A8" },
  { value: "gris_claro", label: "Gris Claro", category: "estandar", multiplier: 1.0, hex: "#BCBCBC" },
  { value: "cafe_tabaco", label: "Café Tabaco", category: "estandar", multiplier: 1.0, hex: "#6B4226" },

  // ── Premium (×1.15) ──────────────────────────
  { value: "artiko", label: "Artiko", category: "premium", multiplier: 1.15, hex: "#8B9DAF" },
  { value: "bardolino", label: "Bardolino", category: "premium", multiplier: 1.15, hex: "#C4A882" },
  { value: "nogal_euro", label: "Nogal Euro", category: "premium", multiplier: 1.15, hex: "#7B5B3A" },
  { value: "roble_santana", label: "Roble Santana", category: "premium", multiplier: 1.15, hex: "#B89A6B" },
  { value: "cenizo", label: "Cenizo", category: "premium", multiplier: 1.15, hex: "#9E9E8E" },
  { value: "humo", label: "Humo", category: "premium", multiplier: 1.15, hex: "#6E6E6E" },
  { value: "roble_oscuro", label: "Roble Oscuro", category: "premium", multiplier: 1.15, hex: "#5C4033" },
  { value: "duna", label: "Duna", category: "premium", multiplier: 1.15, hex: "#E8DCC8" },

  // ── Especial (×1.30) ─────────────────────────
  { value: "carrara", label: "Carrara (mármol)", category: "especial", multiplier: 1.30, hex: "#EDEAE5" },
  { value: "concreto", label: "Concreto", category: "especial", multiplier: 1.30, hex: "#A3A3A3" },
  { value: "sahara", label: "Sahara", category: "especial", multiplier: 1.30, hex: "#D2B48C" },
  { value: "lino", label: "Lino", category: "especial", multiplier: 1.30, hex: "#C8C0B0" },
  { value: "titanio", label: "Titanio", category: "especial", multiplier: 1.30, hex: "#7A7A85" },
  { value: "terracota", label: "Terracota", category: "especial", multiplier: 1.30, hex: "#C45A3C" },
];
