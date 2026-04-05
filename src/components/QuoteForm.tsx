import { useState, useMemo } from "react";
import { MessageCircle, Ruler, Package, Palette } from "lucide-react";
import { generateDespiece, despieceToText, type Piece } from "@/lib/despiece";
import { MELAMINA_COLORS, COLOR_CATEGORIES, type MelaminaColor } from "@/lib/colors-madecentro";
import { FURNITURE_MODELS } from "@/lib/furniture-models";

const FURNITURE_TYPES = [
  { value: "cocina", label: "Cocina integral" },
  { value: "closet", label: "Closet" },
  { value: "escritorio", label: "Escritorio" },
  { value: "biblioteca", label: "Biblioteca" },
  { value: "mueble_sala", label: "Mueble de sala" },
  { value: "otro", label: "Otro" },
];

const MATERIALS = [
  { value: "melamina", label: "Melamina (aglomerado)", pricePerM2: 350000 },
  { value: "mdf", label: "MDF 15mm", pricePerM2: 320000 },
  { value: "rh", label: "RH (Resistente a la Humedad) 15mm", pricePerM2: 400000 },
  { value: "madera", label: "Madera maciza", pricePerM2: 650000 },
];

const FINISHES = [
  { value: "laminado", label: "Laminado", multiplier: 1 },
  { value: "lacado", label: "Lacado", multiplier: 1.3 },
  { value: "enchapado", label: "Enchapado natural", multiplier: 1.5 },
  { value: "poliuretano", label: "Poliuretano", multiplier: 1.4 },
];

const BARRIOS = [
  "Centro", "La Ford", "La Pajuela", "Mochila", "El Zumbado",
  "Las Delicias", "Venecia", "El Cortijo", "La María", "Uribe Uribe",
  "San Francisco", "Majagual", "Las Américas", "El Recreo", "La Narcisa",
  "Villa Mady", "El Bosque", "Los Laureles", "Bogotá", "San Vicente",
  "La Vega", "San Carlos", "El Poblado", "Villa Country", "Los Alpes",
  "Petaca", "El Tandil", "Pioneros", "La Campiña", "San Miguel",
  "Villa Katy", "La Pollita", "Paraíso", "Panguana", "Otro",
];

const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

// ─── Color Picker ───────────────────────────────────────────
const ColorPicker = ({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (value: string) => void;
}) => {
  const grouped = useMemo(() => {
    const groups: Record<string, MelaminaColor[]> = { estandar: [], premium: [], especial: [] };
    MELAMINA_COLORS.forEach((c) => groups[c.category].push(c));
    return groups;
  }, []);

  return (
    <div className="space-y-3">
      {(Object.keys(grouped) as Array<keyof typeof COLOR_CATEGORIES>).map((cat) => (
        <div key={cat}>
          <p className="text-xs font-medium text-muted-foreground mb-1.5 font-body">
            {COLOR_CATEGORIES[cat].label}
            {cat !== "estandar" && (
              <span className="ml-1 text-accent">
                (+{Math.round((grouped[cat][0]?.multiplier - 1) * 100)}%)
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {grouped[cat].map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => onSelect(color.value)}
                title={color.label}
                className={`w-8 h-8 rounded-md border-2 transition-all hover:scale-110 ${
                  selected === color.value
                    ? "border-accent ring-2 ring-accent/40 scale-110"
                    : "border-border"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
          </div>
        </div>
      ))}
      {selected && (
        <p className="text-xs text-foreground font-body">
          Seleccionado: <strong>{MELAMINA_COLORS.find((c) => c.value === selected)?.label}</strong>
        </p>
      )}
    </div>
  );
};

// ─── Despiece Table ─────────────────────────────────────────
const DespieceTable = ({ pieces }: { pieces: Piece[] }) => (
  <div className="rounded-lg border border-border overflow-hidden">
    <div className="flex items-center gap-2 px-4 py-3 bg-secondary/60">
      <Package className="w-4 h-4 text-accent" />
      <h3 className="text-sm font-semibold text-foreground font-display">Despiece automático</h3>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full text-sm font-body">
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th className="text-left px-4 py-2 text-muted-foreground font-medium">Pieza</th>
            <th className="text-center px-3 py-2 text-muted-foreground font-medium">Cant.</th>
            <th className="text-right px-4 py-2 text-muted-foreground font-medium">Alto × Ancho (cm)</th>
          </tr>
        </thead>
        <tbody>
          {pieces.map((p, i) => (
            <tr key={i} className="border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
              <td className="px-4 py-2.5 text-foreground">{p.name}</td>
              <td className="text-center px-3 py-2.5 text-foreground font-medium">{p.qty}</td>
              <td className="text-right px-4 py-2.5 text-muted-foreground">
                {p.height} × {p.width}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// ─── Main Form ──────────────────────────────────────────────
const QuoteForm = () => {
  const [form, setForm] = useState({
    tipo: "",
    modelo: "",
    alto: "",
    ancho: "",
    profundidad: "",
    material: "",
    color: "",
    acabado: "",
    ciudad: "",
    nombre: "",
    whatsapp: "",
  });

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // Reset modelo when tipo changes
  const updateTipo = (value: string) => {
    setForm((prev) => ({ ...prev, tipo: value, modelo: "" }));
  };

  const dims = useMemo(() => ({
    alto: parseFloat(form.alto) || 0,
    ancho: parseFloat(form.ancho) || 0,
    profundidad: parseFloat(form.profundidad) || 0,
  }), [form.alto, form.ancho, form.profundidad]);

  const hasDims = dims.alto > 0 && dims.ancho > 0 && dims.profundidad > 0;

  const availableModels = useMemo(() =>
    form.tipo ? (FURNITURE_MODELS[form.tipo] || []) : [],
  [form.tipo]);

  // Despiece — updates live, now depends on modelo
  const pieces = useMemo(() => {
    if (!form.tipo || !hasDims) return [];
    return generateDespiece(form.tipo, dims, form.modelo || undefined);
  }, [form.tipo, form.modelo, dims, hasDims]);

  // Color multiplier
  const selectedColor = useMemo(() =>
    MELAMINA_COLORS.find((c) => c.value === form.color),
  [form.color]);

  // Price estimate
  const estimatedPrice = useMemo(() => {
    if (!hasDims || !form.material || !form.acabado) return null;
    const m2 = (dims.alto * dims.ancho + dims.alto * dims.profundidad * 2 + dims.ancho * dims.profundidad * 2) / 10000;
    const mat = MATERIALS.find((m) => m.value === form.material);
    const fin = FINISHES.find((f) => f.value === form.acabado);
    if (!mat || !fin) return null;

    let price = m2 * mat.pricePerM2 * fin.multiplier;

    // Apply color multiplier for melamina
    if (form.material === "melamina" && selectedColor) {
      price *= selectedColor.multiplier;
    }

    return Math.round(price);
  }, [dims, hasDims, form.material, form.acabado, selectedColor]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const tipoLabel = FURNITURE_TYPES.find((t) => t.value === form.tipo)?.label ?? form.tipo;
    const modeloLabel = availableModels.find((m) => m.value === form.modelo)?.label ?? form.modelo;
    const matLabel = MATERIALS.find((m) => m.value === form.material)?.label ?? form.material;
    const finLabel = FINISHES.find((f) => f.value === form.acabado)?.label ?? form.acabado;
    const colorLabel = selectedColor?.label ?? "";

    const msg = [
      `🪵 *Cotización de Ebanistería*`,
      ``,
      `👤 *Nombre:* ${form.nombre}`,
      `📱 *WhatsApp:* ${form.whatsapp}`,
      `📍 *Barrio:* ${form.ciudad}`,
      ``,
      `🪑 *Tipo de mueble:* ${tipoLabel}`,
      form.modelo ? `📋 *Modelo:* ${modeloLabel}` : "",
      `📐 *Medidas:* ${form.alto}cm (alto) × ${form.ancho}cm (ancho) × ${form.profundidad}cm (prof.)`,
      `🪵 *Material:* ${matLabel}`,
      colorLabel ? `🎨 *Color melamina:* ${colorLabel} (${selectedColor?.category})` : "",
      `✨ *Acabado:* ${finLabel}`,
      estimatedPrice ? `💰 *Precio estimado:* ${formatCOP(estimatedPrice)}` : "",
      ``,
      pieces.length > 0 ? `📋 *Despiece:*\n${despieceToText(pieces)}` : "",
      ``,
      `¡Quedo atento a su respuesta!`,
    ].filter(Boolean).join("\n");

    const phone = "573197962667";
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const isValid =
    form.tipo && hasDims && form.material && form.acabado &&
    form.ciudad && form.nombre.trim() && form.whatsapp.trim() &&
    (form.material !== "melamina" || form.color);

  const fieldClass =
    "w-full rounded-lg border border-border bg-card px-4 py-3 font-body text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent transition";

  return (
    <section id="cotizar" className="py-20 px-4 sm:px-6 bg-muted/50">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="section-title mb-4">Cotiza tu mueble</h2>
          <p className="section-subtitle mx-auto">
            Completa el formulario y obtén precio estimado + despiece al instante. Te contactamos por WhatsApp.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card-elevated space-y-6">
          {/* Tipo */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5 font-body">Tipo de mueble</label>
            <select value={form.tipo} onChange={(e) => updateTipo(e.target.value)} className={fieldClass} required>
              <option value="">Selecciona...</option>
              {FURNITURE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>

          {/* Modelo / Diseño */}
          {availableModels.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-body">Modelo / Diseño</label>
              <select value={form.modelo} onChange={(e) => update("modelo", e.target.value)} className={fieldClass}>
                <option value="">Selecciona modelo...</option>
                {availableModels.map((m) => (
                  <option key={m.value} value={m.value}>{m.label} — {m.description}</option>
                ))}
              </select>
            </div>
          )}

          {/* Medidas */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1.5 font-body">
              <Ruler className="w-4 h-4 text-accent" /> Medidas (cm)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <input type="number" placeholder="Alto" value={form.alto}
                onChange={(e) => update("alto", e.target.value)} className={fieldClass} min="1" max="500" required />
              <input type="number" placeholder="Ancho" value={form.ancho}
                onChange={(e) => update("ancho", e.target.value)} className={fieldClass} min="1" max="1000" required />
              <input type="number" placeholder="Prof." value={form.profundidad}
                onChange={(e) => update("profundidad", e.target.value)} className={fieldClass} min="1" max="500" required />
            </div>
          </div>

          {/* Material */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5 font-body">Material</label>
            <select value={form.material} onChange={(e) => { update("material", e.target.value); if (e.target.value !== "melamina") update("color", ""); }} className={fieldClass} required>
              <option value="">Selecciona...</option>
              {MATERIALS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>

          {/* Color de melamina */}
          {form.material === "melamina" && (
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1.5 font-body">
                <Palette className="w-4 h-4 text-accent" /> Color de melamina (Madecentro)
              </label>
              <ColorPicker selected={form.color} onSelect={(v) => update("color", v)} />
            </div>
          )}

          {/* Acabado */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5 font-body">Acabado</label>
            <select value={form.acabado} onChange={(e) => update("acabado", e.target.value)} className={fieldClass} required>
              <option value="">Selecciona...</option>
              {FINISHES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>

          {/* Barrio */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5 font-body">Barrio (Sincelejo)</label>
            <select value={form.ciudad} onChange={(e) => update("ciudad", e.target.value)} className={fieldClass} required>
              <option value="">Selecciona...</option>
              {BARRIOS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {/* Nombre y WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-body">Nombre</label>
              <input type="text" placeholder="Tu nombre" value={form.nombre}
                onChange={(e) => update("nombre", e.target.value)} className={fieldClass} maxLength={100} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5 font-body">WhatsApp</label>
              <input type="tel" placeholder="300 123 4567" value={form.whatsapp}
                onChange={(e) => update("whatsapp", e.target.value)} className={fieldClass} maxLength={15} required />
            </div>
          </div>

          {/* ── Live Results ── */}
          {(estimatedPrice !== null || pieces.length > 0) && (
            <div className="space-y-4 pt-2">
              {estimatedPrice !== null && (
                <div className="rounded-lg p-5 text-center" style={{ background: "var(--gradient-warm)" }}>
                  <p className="text-primary-foreground/80 text-sm font-body mb-1">Precio estimado</p>
                  <p className="text-3xl font-bold text-primary-foreground font-display">
                    {formatCOP(estimatedPrice)}
                  </p>
                  <p className="text-primary-foreground/60 text-xs mt-1 font-body">
                    *El precio final puede variar según el diseño
                  </p>
                </div>
              )}
              {pieces.length > 0 && <DespieceTable pieces={pieces} />}
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={!isValid}
            className="btn-cta w-full disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none">
            <MessageCircle className="w-5 h-5" />
            Cotiza ahora por WhatsApp
          </button>
        </form>
      </div>
    </section>
  );
};

export default QuoteForm;
