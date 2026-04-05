import { useState, useCallback } from "react";
import { Camera, Loader2, CheckCircle, AlertCircle, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { generateDespiece, despieceToText, type Piece, type Dimensions } from "@/lib/despiece";

export interface FurnitureAnalysis {
  tipo: string;
  modelo: string;
  descripcion: string;
  puertas: number;
  cajones: number;
  repisas: number;
  divisiones: number;
  alto_estimado: number;
  ancho_estimado: number;
  profundidad_estimada: number;
  partes_detectadas: string[];
  confianza: string;
}

interface ImageAnalyzerProps {
  onAnalysisComplete: (analysis: FurnitureAnalysis, pieces: Piece[], dims: Dimensions) => void;
}

const TIPO_LABELS: Record<string, string> = {
  closet: "Closet",
  cocina: "Cocina integral",
  escritorio: "Escritorio",
  biblioteca: "Biblioteca",
  mueble_sala: "Mueble de sala",
  otro: "Otro",
};

const ImageAnalyzer = ({ onAnalysisComplete }: ImageAnalyzerProps) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<FurnitureAnalysis | null>(null);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      setError("Por favor sube una imagen válida");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen no debe superar 10MB");
      return;
    }

    setError(null);
    setAnalysis(null);
    setPieces([]);

    // Read as base64
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const base64 = ev.target?.result as string;
      setImagePreview(base64);
      await analyzeImage(base64);
    };
    reader.readAsDataURL(file);
  }, []);

  const analyzeImage = async (imageBase64: string) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("analyze-furniture", {
        body: { imageBase64 },
      });

      if (fnError) throw new Error(fnError.message);
      if (data?.error) throw new Error(data.error);

      const result: FurnitureAnalysis = data.analysis;
      setAnalysis(result);

      // Generate despiece from analysis
      const dims: Dimensions = {
        alto: result.alto_estimado,
        ancho: result.ancho_estimado,
        profundidad: result.profundidad_estimada,
      };

      const generatedPieces = generateDespiece(result.tipo, dims, result.modelo);
      setPieces(generatedPieces);
      onAnalysisComplete(result, generatedPieces, dims);
    } catch (err) {
      console.error("Analysis error:", err);
      setError(err instanceof Error ? err.message : "Error al analizar la imagen");
    } finally {
      setLoading(false);
    }
  };

  const confianzaColor = analysis?.confianza === "alta"
    ? "text-green-600"
    : analysis?.confianza === "media"
      ? "text-yellow-600"
      : "text-red-500";

  return (
    <div className="space-y-4">
      {/* Upload area */}
      <label className="block cursor-pointer">
        <div className={`relative rounded-xl border-2 border-dashed transition-all ${
          imagePreview ? "border-accent" : "border-border hover:border-accent/60"
        } bg-card overflow-hidden`}>
          {imagePreview ? (
            <div className="relative">
              <img src={imagePreview} alt="Referencia" className="w-full max-h-64 object-contain bg-muted/30" />
              {loading && (
                <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
                  <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto mb-2" />
                    <p className="text-sm font-body text-muted-foreground">Analizando mueble con IA...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 px-4">
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mb-3">
                <Camera className="w-7 h-7 text-accent" />
              </div>
              <p className="text-sm font-medium text-foreground font-body">Subir imagen de referencia</p>
              <p className="text-xs text-muted-foreground mt-1 font-body">JPG, PNG o WebP • máx. 10MB</p>
            </div>
          )}
        </div>
        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
      </label>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm font-body">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Analysis results */}
      {analysis && !loading && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-body">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="font-medium text-foreground">Análisis completado</span>
            <span className={`text-xs ${confianzaColor}`}>
              (confianza {analysis.confianza})
            </span>
          </div>

          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm font-body">
              <div>
                <p className="text-muted-foreground text-xs">Tipo detectado</p>
                <p className="font-medium text-foreground">{TIPO_LABELS[analysis.tipo] || analysis.tipo}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Modelo</p>
                <p className="font-medium text-foreground">{analysis.modelo}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Medidas estimadas</p>
                <p className="font-medium text-foreground">
                  {analysis.alto_estimado}×{analysis.ancho_estimado}×{analysis.profundidad_estimada} cm
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Descripción</p>
                <p className="font-medium text-foreground">{analysis.descripcion}</p>
              </div>
            </div>

            {/* Detected parts */}
            <div>
              <p className="text-xs text-muted-foreground mb-1.5 font-body">Partes detectadas:</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.partes_detectadas.map((part, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-body">
                    {part}
                  </span>
                ))}
              </div>
            </div>

            {/* Counts */}
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: "Puertas", value: analysis.puertas },
                { label: "Cajones", value: analysis.cajones },
                { label: "Repisas", value: analysis.repisas },
                { label: "Divisiones", value: analysis.divisiones },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-secondary/60 p-2">
                  <p className="text-lg font-bold text-foreground font-display">{item.value}</p>
                  <p className="text-xs text-muted-foreground font-body">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Despiece from analysis */}
          {pieces.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 bg-secondary/60">
                <Upload className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-semibold text-foreground font-display">
                  Despiece generado desde imagen
                </h3>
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
          )}
        </div>
      )}

      {/* Re-upload button */}
      {imagePreview && !loading && (
        <button
          type="button"
          onClick={() => {
            setImagePreview(null);
            setAnalysis(null);
            setPieces([]);
            setError(null);
          }}
          className="text-sm text-accent hover:underline font-body"
        >
          Subir otra imagen
        </button>
      )}
    </div>
  );
};

export default ImageAnalyzer;
