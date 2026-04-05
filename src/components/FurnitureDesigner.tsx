import { useState, useRef, useCallback, useEffect } from "react";
import { PenTool, Trash2, Plus, Move, Square, Minus } from "lucide-react";
import { generateDespiece, type Piece, type Dimensions } from "@/lib/despiece";

// ─── Types ──────────────────────────────────────────────────
interface DesignModule {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: "puerta" | "cajon" | "repisa" | "division" | "estructura";
  label: string;
}

interface FurnitureDesignerProps {
  onDesignComplete: (pieces: Piece[], dims: Dimensions, modulesSummary: string) => void;
}

const MODULE_TYPES: { type: DesignModule["type"]; label: string; icon: string; color: string }[] = [
  { type: "estructura", label: "Estructura", icon: "▣", color: "hsl(25, 65%, 28%)" },
  { type: "puerta", label: "Puerta", icon: "🚪", color: "hsl(38, 80%, 55%)" },
  { type: "cajon", label: "Cajón", icon: "🗄️", color: "hsl(200, 60%, 50%)" },
  { type: "repisa", label: "Repisa", icon: "📏", color: "hsl(140, 50%, 45%)" },
  { type: "division", label: "División", icon: "┃", color: "hsl(280, 40%, 50%)" },
];

const CANVAS_W = 600;
const CANVAS_H = 400;
const GRID = 20;

const snap = (v: number) => Math.round(v / GRID) * GRID;

// ─── Main Component ─────────────────────────────────────────
const FurnitureDesigner = ({ onDesignComplete }: FurnitureDesignerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [modules, setModules] = useState<DesignModule[]>([]);
  const [selectedTool, setSelectedTool] = useState<DesignModule["type"]>("estructura");
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [drawing, setDrawing] = useState<{ startX: number; startY: number } | null>(null);
  const [totalDims, setTotalDims] = useState({ alto: 200, ancho: 150, profundidad: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate unique ID
  const newId = () => `mod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  // ─── Canvas rendering ──────────────────────────────────────
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Background
    ctx.fillStyle = "hsl(30, 25%, 96%)";
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = "hsla(30, 15%, 80%, 0.5)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= w; x += GRID) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += GRID) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Modules
    modules.forEach((mod) => {
      const modType = MODULE_TYPES.find((t) => t.type === mod.type);
      const isSelected = selectedModule === mod.id;

      ctx.fillStyle = modType?.color || "#666";
      ctx.globalAlpha = 0.25;
      ctx.fillRect(mod.x, mod.y, mod.width, mod.height);
      ctx.globalAlpha = 1;

      ctx.strokeStyle = isSelected ? "hsl(38, 80%, 55%)" : (modType?.color || "#666");
      ctx.lineWidth = isSelected ? 3 : 1.5;
      ctx.strokeRect(mod.x, mod.y, mod.width, mod.height);

      // Label
      ctx.fillStyle = "hsl(25, 30%, 12%)";
      ctx.font = "11px 'DM Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = `${mod.label}`;
      ctx.fillText(label, mod.x + mod.width / 2, mod.y + mod.height / 2 - 6);

      // Dimensions in pixels → cm
      const cmW = Math.round((mod.width / CANVAS_W) * totalDims.ancho);
      const cmH = Math.round((mod.height / CANVAS_H) * totalDims.alto);
      ctx.fillStyle = "hsl(25, 10%, 45%)";
      ctx.font = "9px 'DM Sans', sans-serif";
      ctx.fillText(`${cmH}×${cmW} cm`, mod.x + mod.width / 2, mod.y + mod.height / 2 + 8);
    });

    // Drawing preview
    if (drawing) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "hsl(38, 80%, 55%)";
      ctx.lineWidth = 2;
      ctx.strokeRect(drawing.startX, drawing.startY, 0, 0);
      ctx.setLineDash([]);
    }
  }, [modules, selectedModule, drawing, totalDims]);

  useEffect(() => { render(); }, [render]);

  // ─── Mouse handlers ────────────────────────────────────────
  const getCanvasPos = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const pos = getCanvasPos(e);

    // Check if clicking an existing module
    const clicked = [...modules].reverse().find(
      (m) => pos.x >= m.x && pos.x <= m.x + m.width && pos.y >= m.y && pos.y <= m.y + m.height
    );

    if (clicked) {
      setSelectedModule(clicked.id);
      setDragging({ id: clicked.id, offsetX: pos.x - clicked.x, offsetY: pos.y - clicked.y });
    } else {
      setSelectedModule(null);
      setDrawing({ startX: snap(pos.x), startY: snap(pos.y) });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragging) {
      const pos = getCanvasPos(e);
      setModules((prev) =>
        prev.map((m) =>
          m.id === dragging.id
            ? { ...m, x: snap(pos.x - dragging.offsetX), y: snap(pos.y - dragging.offsetY) }
            : m
        )
      );
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (drawing) {
      const pos = getCanvasPos(e);
      const x = Math.min(drawing.startX, snap(pos.x));
      const y = Math.min(drawing.startY, snap(pos.y));
      const width = Math.abs(snap(pos.x) - drawing.startX);
      const height = Math.abs(snap(pos.y) - drawing.startY);

      if (width >= GRID && height >= GRID) {
        const modType = MODULE_TYPES.find((t) => t.type === selectedTool);
        const count = modules.filter((m) => m.type === selectedTool).length + 1;
        setModules((prev) => [
          ...prev,
          {
            id: newId(),
            x, y, width, height,
            type: selectedTool,
            label: `${modType?.label || selectedTool} ${count}`,
          },
        ]);
      }
      setDrawing(null);
    }
    setDragging(null);
  };

  // ─── Actions ───────────────────────────────────────────────
  const deleteSelected = () => {
    if (selectedModule) {
      setModules((prev) => prev.filter((m) => m.id !== selectedModule));
      setSelectedModule(null);
    }
  };

  const clearAll = () => {
    setModules([]);
    setSelectedModule(null);
  };

  const generateFromDesign = () => {
    if (modules.length === 0) return;

    // Count elements by type
    const counts = {
      puertas: modules.filter((m) => m.type === "puerta").length,
      cajones: modules.filter((m) => m.type === "cajon").length,
      repisas: modules.filter((m) => m.type === "repisa").length,
      divisiones: modules.filter((m) => m.type === "division").length,
      estructura: modules.filter((m) => m.type === "estructura").length,
    };

    // Generate pieces from modules
    const dims: Dimensions = {
      alto: totalDims.alto,
      ancho: totalDims.ancho,
      profundidad: totalDims.profundidad,
    };

    const pieces: Piece[] = [];

    // Structure
    if (counts.estructura > 0) {
      pieces.push(
        { name: "Lateral", qty: 2, width: dims.profundidad, height: dims.alto },
        { name: "Techo / Piso", qty: 2, width: dims.ancho - 3.6, height: dims.profundidad },
        { name: "Fondo", qty: 1, width: dims.ancho - 0.6, height: dims.alto - 0.6 },
        { name: "Zócalo", qty: 1, width: dims.ancho - 3.6, height: 10 },
      );
    }

    // Doors
    if (counts.puertas > 0) {
      const doorW = Math.round(dims.ancho / counts.puertas) - 0.4;
      pieces.push({ name: "Puerta", qty: counts.puertas, width: doorW, height: dims.alto - 0.4 });
    }

    // Drawers
    if (counts.cajones > 0) {
      const drawerH = Math.round((dims.alto * 0.4) / counts.cajones) - 2;
      pieces.push(
        { name: "Frente de cajón", qty: counts.cajones, width: dims.ancho - 4, height: drawerH },
        { name: "Costado de cajón", qty: counts.cajones * 2, width: dims.profundidad - 5, height: drawerH - 3 },
        { name: "Fondo de cajón", qty: counts.cajones, width: dims.ancho - 6, height: dims.profundidad - 5 },
      );
    }

    // Shelves
    if (counts.repisas > 0) {
      pieces.push({ name: "Repisa", qty: counts.repisas, width: dims.ancho - 3.6, height: dims.profundidad - 2 });
    }

    // Divisions
    if (counts.divisiones > 0) {
      pieces.push({ name: "División vertical", qty: counts.divisiones, width: dims.profundidad - 1, height: dims.alto - 3.6 });
    }

    // Round values
    const roundedPieces = pieces.map((p) => ({
      ...p,
      width: Math.round(p.width * 10) / 10,
      height: Math.round(p.height * 10) / 10,
    }));

    const summary = [
      `Diseño personalizado:`,
      counts.estructura > 0 ? `${counts.estructura} estructura(s)` : "",
      counts.puertas > 0 ? `${counts.puertas} puerta(s)` : "",
      counts.cajones > 0 ? `${counts.cajones} cajón(es)` : "",
      counts.repisas > 0 ? `${counts.repisas} repisa(s)` : "",
      counts.divisiones > 0 ? `${counts.divisiones} división(es)` : "",
    ].filter(Boolean).join(", ");

    onDesignComplete(roundedPieces, dims, summary);
  };

  const fieldClass =
    "w-full rounded-lg border border-border bg-card px-3 py-2 font-body text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent transition";

  return (
    <div className="space-y-4">
      {/* Dimensions */}
      <div>
        <p className="text-xs font-medium text-muted-foreground mb-2 font-body">
          Medidas del mueble (cm)
        </p>
        <div className="grid grid-cols-3 gap-2">
          <input type="number" placeholder="Alto" value={totalDims.alto}
            onChange={(e) => setTotalDims((d) => ({ ...d, alto: +e.target.value || 0 }))}
            className={fieldClass} min="10" max="500" />
          <input type="number" placeholder="Ancho" value={totalDims.ancho}
            onChange={(e) => setTotalDims((d) => ({ ...d, ancho: +e.target.value || 0 }))}
            className={fieldClass} min="10" max="1000" />
          <input type="number" placeholder="Prof." value={totalDims.profundidad}
            onChange={(e) => setTotalDims((d) => ({ ...d, profundidad: +e.target.value || 0 }))}
            className={fieldClass} min="10" max="500" />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-1.5">
        {MODULE_TYPES.map((mt) => (
          <button
            key={mt.type}
            type="button"
            onClick={() => setSelectedTool(mt.type)}
            className={`px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all ${
              selectedTool === mt.type
                ? "bg-accent text-accent-foreground shadow-sm"
                : "bg-secondary/60 text-secondary-foreground hover:bg-secondary"
            }`}
          >
            {mt.icon} {mt.label}
          </button>
        ))}
        <div className="flex-1" />
        <button type="button" onClick={deleteSelected}
          disabled={!selectedModule}
          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-30 transition">
          <Trash2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={clearAll}
          disabled={modules.length === 0}
          className="px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10 disabled:opacity-30 font-body transition">
          Limpiar
        </button>
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="rounded-lg border border-border overflow-hidden bg-card">
        <canvas
          ref={canvasRef}
          className="w-full cursor-crosshair touch-none"
          style={{ height: 300 }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => { setDragging(null); setDrawing(null); }}
        />
      </div>

      <p className="text-xs text-muted-foreground font-body">
        Dibuja rectángulos en el canvas para agregar módulos. Haz clic en un módulo para seleccionarlo y arrastrarlo.
      </p>

      {/* Module count summary */}
      {modules.length > 0 && (
        <div className="flex flex-wrap gap-2 text-xs font-body">
          {MODULE_TYPES.map((mt) => {
            const count = modules.filter((m) => m.type === mt.type).length;
            if (!count) return null;
            return (
              <span key={mt.type} className="px-2 py-1 rounded-full bg-secondary/60 text-secondary-foreground">
                {mt.icon} {count} {mt.label}(s)
              </span>
            );
          })}
        </div>
      )}

      {/* Generate button */}
      <button
        type="button"
        onClick={generateFromDesign}
        disabled={modules.length === 0}
        className="btn-cta w-full text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
      >
        <PenTool className="w-5 h-5" />
        Generar despiece desde diseño
      </button>
    </div>
  );
};

export default FurnitureDesigner;
