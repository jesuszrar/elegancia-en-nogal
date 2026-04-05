// Cutting list engine — each furniture type + model has its own despiece logic.

export interface Piece {
  name: string;
  qty: number;
  width: number;   // cm
  height: number;  // cm
}

export interface Dimensions {
  alto: number;
  ancho: number;
  profundidad: number;
}

type DespieceGenerator = (d: Dimensions, model: string) => Piece[];

// ── Closet ──────────────────────────────────────────────────
const closetDespiece: DespieceGenerator = ({ alto, ancho, profundidad }, model) => {
  const numRepisas = Math.max(1, Math.floor(alto / 40));
  const pieces: Piece[] = [
    { name: "Lateral", qty: 2, width: profundidad, height: alto },
    { name: "Techo / Piso", qty: 2, width: ancho - 3.6, height: profundidad },
    { name: "Repisa", qty: numRepisas, width: ancho - 3.6, height: profundidad - 2 },
    { name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 },
    { name: "Zócalo", qty: 1, width: ancho - 3.6, height: 10 },
  ];

  if (model === "puertas_batientes") {
    const numPuertas = ancho > 120 ? 4 : ancho > 60 ? 2 : 1;
    pieces.push({ name: "Puerta batiente", qty: numPuertas, width: Math.round(ancho / numPuertas) - 0.4, height: alto - 0.4 });
  } else if (model === "puertas_corredizas") {
    const numPuertas = ancho > 120 ? 3 : 2;
    pieces.push({ name: "Puerta corrediza", qty: numPuertas, width: Math.round(ancho / (numPuertas - 1)), height: alto - 2 });
    pieces.push({ name: "Riel superior + inferior", qty: 2, width: ancho, height: 3 });
  } else if (model === "mixto") {
    const numPuertas = ancho > 120 ? 4 : 2;
    const alturaPuerta = Math.round(alto * 0.6);
    pieces.push({ name: "Puerta superior", qty: numPuertas, width: Math.round(ancho / numPuertas) - 0.4, height: alturaPuerta - 0.4 });
    const numCajones = ancho > 120 ? 4 : 2;
    pieces.push({ name: "Frente de cajón", qty: numCajones, width: Math.round(ancho / numCajones) - 0.6, height: Math.round((alto - alturaPuerta) / 2) - 0.4 });
    pieces.push({ name: "Costado de cajón", qty: numCajones * 2, width: profundidad - 5, height: Math.round((alto - alturaPuerta) / 2) - 3 });
    pieces.push({ name: "Fondo de cajón", qty: numCajones, width: Math.round(ancho / numCajones) - 2.6, height: profundidad - 5 });
  }
  // "abierto" — no doors

  return pieces;
};

// ── Cocina integral ─────────────────────────────────────────
const cocinaDespiece: DespieceGenerator = ({ alto, ancho, profundidad }, model) => {
  const pieces: Piece[] = [];

  if (model === "lineal" || model === "aereos") {
    const numModulos = Math.max(1, Math.floor(ancho / 60));
    const moduloAncho = Math.round(ancho / numModulos);

    pieces.push(
      { name: "Lateral de módulo", qty: numModulos + 1, width: profundidad, height: alto },
      { name: "Techo / Piso de módulo", qty: numModulos * 2, width: moduloAncho - 1.8, height: profundidad },
      { name: "Puerta de módulo", qty: numModulos, width: moduloAncho - 0.4, height: alto - 0.4 },
      { name: "Repisa interior", qty: numModulos, width: moduloAncho - 1.8, height: profundidad - 2 },
      { name: "Fondo de módulo", qty: numModulos, width: moduloAncho - 0.6, height: alto - 0.6 },
    );
    if (model === "lineal") {
      pieces.push({ name: "Zócalo inferior", qty: 1, width: ancho, height: 10 });
      pieces.push({ name: "Cenefa superior", qty: 1, width: ancho, height: 8 });
    }
  } else if (model === "ele") {
    const tramo1 = Math.round(ancho * 0.6);
    const tramo2 = ancho - tramo1;
    const numMod1 = Math.max(1, Math.floor(tramo1 / 60));
    const numMod2 = Math.max(1, Math.floor(tramo2 / 60));
    const mod1W = Math.round(tramo1 / numMod1);
    const mod2W = Math.round(tramo2 / numMod2);

    pieces.push(
      { name: "Lateral tramo 1", qty: numMod1 + 1, width: profundidad, height: alto },
      { name: "Techo/Piso tramo 1", qty: numMod1 * 2, width: mod1W - 1.8, height: profundidad },
      { name: "Puerta tramo 1", qty: numMod1, width: mod1W - 0.4, height: alto - 0.4 },
      { name: "Lateral tramo 2", qty: numMod2 + 1, width: profundidad, height: alto },
      { name: "Techo/Piso tramo 2", qty: numMod2 * 2, width: mod2W - 1.8, height: profundidad },
      { name: "Puerta tramo 2", qty: numMod2, width: mod2W - 0.4, height: alto - 0.4 },
      { name: "Esquinero", qty: 1, width: profundidad, height: profundidad },
      { name: "Fondo", qty: numMod1 + numMod2, width: mod1W - 0.6, height: alto - 0.6 },
      { name: "Zócalo", qty: 2, width: tramo1, height: 10 },
    );
  } else if (model === "isla") {
    const numModulos = Math.max(1, Math.floor(ancho / 60));
    const moduloAncho = Math.round(ancho / numModulos);
    pieces.push(
      { name: "Lateral de módulo", qty: numModulos + 1, width: profundidad, height: alto },
      { name: "Techo / Piso de módulo", qty: numModulos * 2, width: moduloAncho - 1.8, height: profundidad },
      { name: "Puerta de módulo", qty: numModulos, width: moduloAncho - 0.4, height: alto - 0.4 },
      { name: "Fondo de módulo", qty: numModulos, width: moduloAncho - 0.6, height: alto - 0.6 },
      { name: "Zócalo inferior", qty: 1, width: ancho, height: 10 },
    );
    // Isla
    const islaAncho = Math.round(ancho * 0.5);
    const islaProfundidad = Math.round(profundidad * 0.8);
    pieces.push(
      { name: "Tapa de isla", qty: 1, width: islaAncho + 20, height: islaProfundidad + 10 },
      { name: "Lateral de isla", qty: 2, width: islaProfundidad, height: alto - 5 },
      { name: "Frente/Fondo isla", qty: 2, width: islaAncho - 3.6, height: alto - 5 },
      { name: "Repisa isla", qty: 2, width: islaAncho - 3.6, height: islaProfundidad - 2 },
    );
  }

  return pieces;
};

// ── Escritorio ──────────────────────────────────────────────
const escritorioDespiece: DespieceGenerator = ({ alto, ancho, profundidad }, model) => {
  const pieces: Piece[] = [
    { name: "Superficie / Tapa", qty: 1, width: ancho, height: profundidad },
    { name: "Lateral", qty: 2, width: profundidad, height: alto },
    { name: "Faldón trasero", qty: 1, width: ancho - 3.6, height: 15 },
  ];

  if (model === "simple") {
    pieces.push({ name: "Faldón frontal", qty: 1, width: ancho - 3.6, height: 10 });
    pieces.push({ name: "Repisa inferior", qty: 1, width: ancho - 3.6, height: profundidad - 5 });
  } else if (model === "con_cajones") {
    const cajonAlto = Math.round((alto - 5) / 3);
    pieces.push(
      { name: "Costado de cajonera", qty: 2, width: profundidad - 5, height: alto - 3 },
      { name: "Frente de cajón", qty: 3, width: 40, height: cajonAlto - 2 },
      { name: "Costado de cajón", qty: 6, width: profundidad - 8, height: cajonAlto - 5 },
      { name: "Fondo de cajón", qty: 3, width: 36, height: profundidad - 8 },
      { name: "Base de cajonera", qty: 1, width: 40, height: profundidad - 5 },
    );
  } else if (model === "con_repisa") {
    pieces.push(
      { name: "Soporte de repisa", qty: 2, width: profundidad * 0.6, height: 40 },
      { name: "Repisa superior", qty: 1, width: ancho, height: profundidad * 0.6 },
      { name: "Fondo repisa", qty: 1, width: ancho - 0.6, height: 38 },
    );
  } else if (model === "ele") {
    const tramo2 = Math.round(ancho * 0.6);
    pieces.push(
      { name: "Tapa tramo 2", qty: 1, width: tramo2, height: profundidad },
      { name: "Lateral tramo 2", qty: 1, width: profundidad, height: alto },
      { name: "Faldón tramo 2", qty: 1, width: tramo2 - 1.8, height: 15 },
      { name: "Unión esquina", qty: 1, width: profundidad, height: profundidad },
    );
  }

  pieces.push({ name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 });
  return pieces;
};

// ── Biblioteca ──────────────────────────────────────────────
const bibliotecaDespiece: DespieceGenerator = ({ alto, ancho, profundidad }, model) => {
  const pieces: Piece[] = [
    { name: "Lateral", qty: 2, width: profundidad, height: alto },
    { name: "Techo / Piso", qty: 2, width: ancho - 3.6, height: profundidad },
    { name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 },
    { name: "Zócalo", qty: 1, width: ancho - 3.6, height: 8 },
  ];

  if (model === "abierta") {
    const numRepisas = Math.max(2, Math.floor(alto / 35));
    pieces.push({ name: "Repisa", qty: numRepisas, width: ancho - 3.6, height: profundidad - 1 });
  } else if (model === "con_puertas") {
    const numRepisas = Math.max(2, Math.floor((alto * 0.6) / 35));
    const alturaPuerta = Math.round(alto * 0.4);
    const numPuertas = ancho > 80 ? 2 : 1;
    pieces.push(
      { name: "Repisa superior", qty: numRepisas, width: ancho - 3.6, height: profundidad - 1 },
      { name: "División horizontal", qty: 1, width: ancho - 3.6, height: profundidad },
      { name: "Puerta inferior", qty: numPuertas, width: Math.round(ancho / numPuertas) - 0.4, height: alturaPuerta - 0.4 },
    );
  } else if (model === "cubos") {
    const cols = Math.max(2, Math.floor(ancho / 40));
    const rows = Math.max(2, Math.floor(alto / 40));
    pieces.push(
      { name: "División vertical", qty: cols - 1, width: profundidad - 1, height: alto - 3.6 },
      { name: "División horizontal", qty: (rows - 1) * cols, width: Math.round(ancho / cols) - 1.8, height: profundidad - 1 },
    );
  }

  return pieces;
};

// ── Mueble de sala ──────────────────────────────────────────
const muebleSalaDespiece: DespieceGenerator = ({ alto, ancho, profundidad }, model) => {
  const pieces: Piece[] = [];

  if (model === "tv_flotante") {
    pieces.push(
      { name: "Panel trasero", qty: 1, width: ancho, height: alto },
      { name: "Repisa flotante", qty: 1, width: ancho - 10, height: profundidad },
      { name: "Soporte oculto", qty: 2, width: profundidad, height: 15 },
      { name: "Tapa inferior", qty: 1, width: ancho - 10, height: profundidad },
    );
  } else if (model === "centro_entretenimiento") {
    pieces.push(
      { name: "Lateral", qty: 2, width: profundidad, height: alto },
      { name: "Techo / Piso", qty: 2, width: ancho - 3.6, height: profundidad },
      { name: "División central", qty: 1, width: profundidad, height: alto - 3.6 },
      { name: "Repisa", qty: 2, width: (ancho - 3.6) / 2 - 0.9, height: profundidad - 1 },
      { name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 },
      { name: "Puerta", qty: 2, width: (ancho - 1.8) / 2 - 0.2, height: alto / 2 - 0.4 },
    );
  } else if (model === "consola") {
    const numPuertas = ancho > 120 ? 3 : 2;
    pieces.push(
      { name: "Tapa superior", qty: 1, width: ancho, height: profundidad },
      { name: "Lateral", qty: 2, width: profundidad, height: alto },
      { name: "Piso", qty: 1, width: ancho - 3.6, height: profundidad },
      { name: "Puerta", qty: numPuertas, width: Math.round(ancho / numPuertas) - 0.4, height: alto - 3 },
      { name: "Repisa interior", qty: 1, width: ancho - 3.6, height: profundidad - 2 },
      { name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 },
      { name: "Zócalo", qty: 1, width: ancho - 3.6, height: 8 },
    );
  } else {
    pieces.push(
      { name: "Lateral", qty: 2, width: profundidad, height: alto },
      { name: "Techo / Piso", qty: 2, width: ancho - 3.6, height: profundidad },
      { name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 },
    );
  }

  return pieces;
};

// ── Generic fallback ────────────────────────────────────────
const genericDespiece: DespieceGenerator = ({ alto, ancho, profundidad }) => [
  { name: "Lateral", qty: 2, width: profundidad, height: alto },
  { name: "Techo / Piso", qty: 2, width: ancho - 3.6, height: profundidad },
  { name: "Fondo", qty: 1, width: ancho - 0.6, height: alto - 0.6 },
];

// ── Registry ────────────────────────────────────────────────
const generators: Record<string, DespieceGenerator> = {
  closet: closetDespiece,
  cocina: cocinaDespiece,
  escritorio: escritorioDespiece,
  biblioteca: bibliotecaDespiece,
  mueble_sala: muebleSalaDespiece,
  otro: genericDespiece,
};

export function generateDespiece(type: string, dims: Dimensions, model?: string): Piece[] {
  const gen = generators[type] ?? genericDespiece;
  return gen(dims, model || "").map((p) => ({
    ...p,
    width: Math.round(p.width * 10) / 10,
    height: Math.round(p.height * 10) / 10,
  }));
}

export function despieceToText(pieces: Piece[]): string {
  return pieces
    .map((p) => `• ${p.name} — ${p.qty} ud. — ${p.height} × ${p.width} cm`)
    .join("\n");
}
