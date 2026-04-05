import { useState } from "react";
import { Camera, PenTool, X, Package, MessageCircle } from "lucide-react";
import ImageAnalyzer, { type FurnitureAnalysis } from "./ImageAnalyzer";
import FurnitureDesigner from "./FurnitureDesigner";
import { despieceToText, type Piece, type Dimensions } from "@/lib/despiece";

const MATERIALS = [
  { value: "melamina", label: "Melamina (aglomerado)", pricePerM2: 350000 },
  { value: "mdf", label: "MDF 15mm", pricePerM2: 320000 },
  { value: "rh", label: "RH 15mm", pricePerM2: 400000 },
  { value: "madera", label: "Madera maciza", pricePerM2: 650000 },
];

const formatCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

type ActiveTool = null | "image" | "draw";

const SmartTools = () => {
  const [activeTool, setActiveTool] = useState<ActiveTool>(null);
  const [result, setResult] = useState<{
    pieces: Piece[];
    dims: Dimensions;
    summary: string;
    source: "image" | "draw";
  } | null>(null);

  const handleImageAnalysis = (analysis: FurnitureAnalysis, pieces: Piece[], dims: Dimensions) => {
    setResult({
      pieces,
      dims,
      summary: `${analysis.descripcion} — ${analysis.puertas} puerta(s), ${analysis.cajones} cajón(es), ${analysis.repisas} repisa(s)`,
      source: "image",
    });
  };

  const handleDesignComplete = (pieces: Piece[], dims: Dimensions, summary: string) => {
    setResult({ pieces, dims, summary, source: "draw" });
  };

  // Quick price estimate
  const estimatePrice = (dims: Dimensions) => {
    const m2 = (dims.alto * dims.ancho + dims.alto * dims.profundidad * 2 + dims.ancho * dims.profundidad * 2) / 10000;
    return Math.round(m2 * MATERIALS[0].pricePerM2);
  };

  const sendToWhatsApp = () => {
    if (!result) return;
    const price = estimatePrice(result.dims);
    const msg = [
      `🪵 *Cotización Inteligente*`,
      ``,
      `📋 *Origen:* ${result.source === "image" ? "Análisis de imagen" : "Diseño personalizado"}`,
      `📝 *Resumen:* ${result.summary}`,
      `📐 *Medidas:* ${result.dims.alto}cm × ${result.dims.ancho}cm × ${result.dims.profundidad}cm`,
      `💰 *Precio estimado (melamina):* ${formatCOP(price)}`,
      ``,
      `📋 *Despiece:*`,
      despieceToText(result.pieces),
      ``,
      `¡Quedo atento a su respuesta!`,
    ].join("\n");

    window.open(`https://wa.me/573197962667?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <section id="herramientas" className="py-20 px-4 sm:px-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="section-title mb-4">Herramientas inteligentes</h2>
          <p className="section-subtitle mx-auto">
            Sube una foto de referencia o diseña tu mueble desde cero. Te generamos el despiece y cotización al instante.
          </p>
        </div>

        {/* Tool selector buttons */}
        {!activeTool && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setActiveTool("image")}
              className="card-elevated flex flex-col items-center gap-3 py-8 hover:border-accent/50 transition-all group cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition">
                <Camera className="w-8 h-8 text-accent" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground font-display text-lg">Subir imagen</p>
                <p className="text-sm text-muted-foreground font-body mt-1">
                  Analiza una foto de mueble con IA
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTool("draw")}
              className="card-elevated flex flex-col items-center gap-3 py-8 hover:border-accent/50 transition-all group cursor-pointer"
            >
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition">
                <PenTool className="w-8 h-8 text-accent" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground font-display text-lg">Diseñar mueble</p>
                <p className="text-sm text-muted-foreground font-body mt-1">
                  Dibuja tu propio diseño en el canvas
                </p>
              </div>
            </button>
          </div>
        )}

        {/* Active tool panel */}
        {activeTool && (
          <div className="card-elevated">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground font-display flex items-center gap-2">
                {activeTool === "image" ? (
                  <><Camera className="w-5 h-5 text-accent" /> Análisis de imagen</>
                ) : (
                  <><PenTool className="w-5 h-5 text-accent" /> Diseñar mi mueble</>
                )}
              </h3>
              <button
                type="button"
                onClick={() => { setActiveTool(null); setResult(null); }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeTool === "image" ? (
              <ImageAnalyzer onAnalysisComplete={handleImageAnalysis} />
            ) : (
              <FurnitureDesigner onDesignComplete={handleDesignComplete} />
            )}
          </div>
        )}

        {/* Result with WhatsApp integration */}
        {result && (
          <div className="mt-6 card-elevated space-y-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-accent" />
              <h3 className="text-lg font-semibold text-foreground font-display">
                Resultado de {result.source === "image" ? "análisis" : "diseño"}
              </h3>
            </div>

            <p className="text-sm text-muted-foreground font-body">{result.summary}</p>

            <div className="rounded-lg p-5 text-center" style={{ background: "var(--gradient-warm)" }}>
              <p className="text-primary-foreground/80 text-sm font-body mb-1">Precio estimado (melamina)</p>
              <p className="text-3xl font-bold text-primary-foreground font-display">
                {formatCOP(estimatePrice(result.dims))}
              </p>
              <p className="text-primary-foreground/60 text-xs mt-1 font-body">
                *El precio final puede variar según material y acabado
              </p>
            </div>

            {/* Pieces table */}
            {result.pieces.length > 0 && (
              <div className="rounded-lg border border-border overflow-hidden">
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
                      {result.pieces.map((p, i) => (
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
            )}

            <button
              type="button"
              onClick={sendToWhatsApp}
              className="btn-cta w-full"
            >
              <MessageCircle className="w-5 h-5" />
              Enviar cotización por WhatsApp
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default SmartTools;
