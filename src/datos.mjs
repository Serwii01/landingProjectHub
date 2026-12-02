// Datos de las gráficas de la web. Método en /ahorro (y /en/savings).
//
// Lo medible sale de src/medidas.json, que genera el propio ProjectHub con sus proyectos:
//   cd ../ProjectHub && npm run medir -- --web ../landingProjectHub
// Así cada versión actualiza sus cifras sin copiarlas a mano. 1 token ≈ 4 caracteres.
// «Sin el hub» es una estimación de lo que la IA leería para orientarse (README, git log -10 y
// git status --short), no una sesión observada. El archivo de contexto (CLAUDE.md, AGENTS.md…)
// no cuenta en ningún lado: el cliente lo carga igual con o sin el hub.
//
// Lo histórico (la versión 1, los flujos con tareas y el hook de la 2.0) no se puede volver a medir:
// va escrito aquí con su origen.

import { readFileSync } from "node:fs";

const m = JSON.parse(readFileSync(new URL("./medidas.json", import.meta.url), "utf8"));

export const VERSION = m.version.split(".").slice(0, 2).join(".");
export const FECHA = m.fecha;
export const PROYECTOS = m.proyectos;
export const CON_FICHA = m.conFicha;

// Retomar un proyecto (mediana). Cada gráfico usa una escala común.
export const retomar = [
  { antes: m.retomar.sinHub, despues: m.retomar.conHub,
    es: ["Retomar un proyecto", `mediana de ${m.conFicha} proyectos`], en: ["Resume a project", `median of ${m.conFicha} projects`] },
];

// Coste fijo: la versión 1 (3.500 y 400 tokens) frente a la actual
export const costeFijo = [
  { antes: 3500, despues: m.costeFijo.definiciones,
    es: ["Definiciones de las herramientas", `versión 1 → ${VERSION}`], en: ["Tool definitions", `version 1 → ${VERSION}`] },
  { antes: 400, despues: m.costeFijo.instrucciones,
    es: ["Instrucciones del servidor", `versión 1 → ${VERSION}`], en: ["Server instructions", `version 1 → ${VERSION}`] },
];

// Panorama: sin el hub no hay nada equivalente, así que se da en absoluto
export const panorama = m.panorama;

// Retomar, proyecto a proyecto: [sin hub, con hub], de mayor a menor
export const porProyecto = m.porProyecto;

// Flujos de trabajo con tareas, medidos en la 2.2 sobre el propio ProjectHub:
// tokens, llamadas y mediana de tiempo con caché caliente
export const flujos = [
  { antes: 3008, despues: 1963, llamadas: [4, 1], ms: [225, 75],
    es: ["Retomar una tarea de código", "código, prueba, documentación y validación"], en: ["Resume a coding task", "code, test, docs and how to validate"] },
  { antes: 2207, despues: 1979, llamadas: [2, 1], ms: [86, 17],
    es: ["Encontrar código y pruebas", "search con en: \"todo\""], en: ["Find code and tests", "search with en: \"todo\""] },
];

export const tiempos = [
  { antes: 2500, despues: 500, unidad: "ms",
    es: ["Abrir sesión en Claude Code", "hook de inicio, versión 2.0 → 2.2"], en: ["Open a Claude Code session", "start hook, version 2.0 → 2.2"] },
  { antes: 225, despues: 75, unidad: "ms",
    es: ["Retomar una tarea", "mediana, caché caliente"], en: ["Resume a task", "median, warm cache"] },
  { antes: 86, despues: 17, unidad: "ms",
    es: ["Buscar código y pruebas", "mediana, caché caliente"], en: ["Search code and tests", "median, warm cache"] },
];
