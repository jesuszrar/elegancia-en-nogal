// Modelos/diseños por tipo de mueble — afectan el despiece generado

export interface FurnitureModel {
  value: string;
  label: string;
  description: string;
}

export const FURNITURE_MODELS: Record<string, FurnitureModel[]> = {
  cocina: [
    { value: "lineal", label: "Lineal", description: "Módulos en línea recta" },
    { value: "ele", label: "En L", description: "Módulos en esquina" },
    { value: "isla", label: "Con isla", description: "Módulos + isla central" },
    { value: "aereos", label: "Solo aéreos", description: "Módulos superiores únicamente" },
  ],
  closet: [
    { value: "puertas_batientes", label: "Puertas batientes", description: "Puertas de abrir clásicas" },
    { value: "puertas_corredizas", label: "Puertas corredizas", description: "Puertas deslizantes con riel" },
    { value: "abierto", label: "Abierto (sin puertas)", description: "Estilo walk-in / vestier" },
    { value: "mixto", label: "Mixto", description: "Cajones abajo + puertas arriba" },
  ],
  escritorio: [
    { value: "simple", label: "Simple", description: "Tapa + laterales" },
    { value: "con_cajones", label: "Con cajonera", description: "Incluye 3 cajones laterales" },
    { value: "con_repisa", label: "Con repisa superior", description: "Incluye repisa/estante arriba" },
    { value: "ele", label: "En L", description: "Escritorio en esquina" },
  ],
  biblioteca: [
    { value: "abierta", label: "Abierta", description: "Solo repisas sin puertas" },
    { value: "con_puertas", label: "Con puertas inferiores", description: "Repisas arriba + puertas abajo" },
    { value: "cubos", label: "Cubos / Nichos", description: "Divisiones en cuadrícula" },
  ],
  mueble_sala: [
    { value: "tv_flotante", label: "Mueble TV flotante", description: "Panel + repisa flotante" },
    { value: "centro_entretenimiento", label: "Centro de entretenimiento", description: "Con puertas y repisas" },
    { value: "consola", label: "Consola / Buffet", description: "Mueble bajo con puertas" },
  ],
  otro: [
    { value: "basico", label: "Básico", description: "Estructura estándar con repisas" },
  ],
};
