// Genera las páginas estáticas a partir de src/: `node build.mjs`.
// El resultado (index.html y carpetas por página) se versiona: Vercel lo sirve tal cual, sin compilar.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CON_FICHA, FECHA, PROYECTOS, VERSION, costeFijo, flujos, panorama, porProyecto, retomar, tiempos } from "./src/datos.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = "https://github.com/Serwii01/ProjectHub";
const NPM = "https://www.npmjs.com/package/projecthub-selu";

const PAGES = [
  { id: "home", es: "", en: "" },
  { id: "how", es: "como-funciona", en: "how-it-works" },
  { id: "dashboard", es: "dashboard", en: "dashboard" },
  { id: "savings", es: "ahorro", en: "savings" },
  { id: "mcp", es: "que-es-mcp", en: "what-is-mcp" },
  { id: "clients", es: "clientes", en: "clients" },
  { id: "guide", es: "guia", en: "guide" },
];
const NAV = ["how", "dashboard", "savings", "mcp", "clients", "guide"];

const T = {
  es: {
    home: "Inicio", how: "Cómo funciona", dashboard: "Dashboard", savings: "Ahorro", mcp: "Qué es MCP", clients: "Clientes", guide: "Guía",
    skip: "Saltar al contenido", theme: "Cambiar entre tema oscuro y claro", menu: "Abrir menú", other: "Read in English", otherShort: "EN",
    tagline: "Tus proyectos y dónde los dejaste, al alcance de cualquier IA.",
    product: "Producto", learn: "Aprende", project: "Proyecto", license: "Código abierto · MIT", made: "Hecho para trabajar con IA sin repetirse.",
    before: "Sin ProjectHub", after: "Con ProjectHub", tokens: "tokens", prev: "Anterior", next: "Siguiente",
    calls: "llamadas", median: "mediana",
  },
  en: {
    home: "Home", how: "How it works", dashboard: "Dashboard", savings: "Savings", mcp: "What is MCP", clients: "Clients", guide: "Guide",
    skip: "Skip to content", theme: "Switch between dark and light theme", menu: "Open menu", other: "Leer en español", otherShort: "ES",
    tagline: "Your projects and where you left them, within reach of any AI.",
    product: "Product", learn: "Learn", project: "Project", license: "Open source · MIT", made: "Made for working with AI without repeating yourself.",
    before: "Without ProjectHub", after: "With ProjectHub", tokens: "tokens", prev: "Previous", next: "Next",
    calls: "calls", median: "median",
  },
};

const href = (lang, id) => {
  const slug = PAGES.find((p) => p.id === id)[lang];
  return (lang === "en" ? "/en/" : "/") + (slug ? slug + "/" : "");
};
const fmt = (lang, n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",");
const pct = (a, b) => {
  const p = Math.round((1 - b / a) * 100);
  return p >= 0 ? `−${p}%` : `+${-p}%`;
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// ---------- Gráficos ----------
// Todas las filas de un gráfico comparten escala: la barra más larga es el mayor valor del gráfico
function barRows(lang, rows, unit = T[lang].tokens) {
  const max = Math.max(...rows.flatMap((r) => [r.antes, r.despues]));
  return rows.map((r) => {
    const w = (v) => Math.max(0.6, (v / max) * 100).toFixed(1);
    const u = r.unidad ?? unit;
    const [lbl, sub] = r[lang];
    return `<div class="bar-row">
  <div class="lbl">${esc(lbl)}<small>${esc(sub)}</small></div>
  <div class="track" aria-hidden="true">
    <div class="bar b" style="width:${w(r.antes)}%"><span>${fmt(lang, r.antes)} ${u}</span></div>
    <div class="bar a" style="width:${w(r.despues)}%"><span>${fmt(lang, r.despues)} ${u}</span></div>
  </div>
  <div class="delta">${pct(r.antes, r.despues)}</div>
  <p class="sr-only">${esc(lbl)}: ${fmt(lang, r.antes)} → ${fmt(lang, r.despues)} ${u} (${pct(r.antes, r.despues)})</p>
</div>`;
  }).join("\n");
}

function chart(lang, { title, sub, body, legend = true, before, after }) {
  const t = T[lang];
  return `<figure class="chart">
  <figcaption><div><h3>${title}</h3>${sub ? `<p>${sub}</p>` : ""}</div>${legend ? `<div class="legend"><span><i class="b"></i>${before ?? t.before}</span><span><i class="a"></i>${after ?? t.after}</span></div>` : ""}</figcaption>
  ${body}
</figure>`;
}

const CHARTS = {
  retomar: (lang) => chart(lang, {
    title: lang === "es" ? "Lo que cuesta orientarse al retomar" : "What it costs to get your bearings",
    sub: lang === "es" ? "Sin el hub: README, log y estado de git (estimación). Con el hub: una llamada." : "Without the hub: README, log and git status (estimate). With the hub: one call.",
    body: `<div class="bars">${barRows(lang, retomar)}</div>`,
  }),
  costeFijo: (lang) => chart(lang, {
    title: lang === "es" ? "Coste fijo de tener el hub conectado" : "Fixed cost of keeping the hub connected",
    sub: lang === "es" ? "Lo que se carga en cada conversación, de la primera versión a la actual." : "What's loaded in every conversation, from the first version to the current one.",
    before: lang === "es" ? "Versión 1" : "Version 1", after: `v${VERSION}`,
    body: `<div class="bars">${barRows(lang, costeFijo)}</div>`,
  }),
  proyectos: (lang) => {
    const max = Math.max(...porProyecto.map(([a]) => a));
    const cols = porProyecto.map(([a, b]) => `<div class="col"><i class="b" style="height:${(a / max * 100).toFixed(1)}%"></i><i class="a" style="height:${(b / max * 100).toFixed(1)}%"></i></div>`).join("");
    const labels = porProyecto.map((_, i) => `<span>${i + 1}</span>`).join("");
    const list = porProyecto.map(([a, b], i) => `${i + 1}: ${fmt(lang, a)} → ${fmt(lang, b)}`).join("; ");
    return chart(lang, {
      title: lang === "es" ? "Retomar, proyecto a proyecto" : "Resuming, project by project",
      sub: lang === "es" ? "Tokens para orientarse en cada uno de 13 repos reales, de mayor a menor." : "Tokens to get oriented in each of 13 real repos, largest first.",
      body: `<div class="cols" aria-hidden="true">${cols}</div><div class="col-labels" aria-hidden="true">${labels}</div><p class="sr-only">${list}</p>`,
    });
  },
  flujos: (lang) => chart(lang, {
    title: lang === "es" ? "Flujos con tareas (2.2)" : "Task workflows (2.2)",
    sub: lang === "es" ? "Todo lo que entra al contexto: definiciones, llamadas y respuestas." : "Everything that enters the context: definitions, calls and answers.",
    before: lang === "es" ? "Llamadas sueltas" : "Separate calls", after: lang === "es" ? "Una llamada" : "One call",
    body: `<div class="bars">${barRows(lang, flujos)}</div>`,
  }),
  tiempos: (lang) => chart(lang, {
    title: lang === "es" ? "Tiempo de espera" : "Waiting time",
    sub: lang === "es" ? "Lo que tarda la herramienta, no el modelo." : "Time spent by the tool, not the model.",
    before: lang === "es" ? "Antes" : "Before", after: lang === "es" ? "Ahora" : "Now",
    body: `<div class="bars">${barRows(lang, tiempos)}</div>`,
  }),
};

// ---------- Plantilla ----------
const logo = `<span class="logo-mark"><svg width="16" height="16" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M9 25V7h8.5a6 6 0 0 1 0 12H13" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
const gh = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>`;

function layout(lang, page, meta, body) {
  const t = T[lang];
  const other = lang === "es" ? "en" : "es";
  const url = href(lang, page.id);
  const nav = NAV.map((id) => `<a href="${href(lang, id)}"${id === page.id ? ' aria-current="page"' : ""}>${t[id]}</a>`).join("\n      ");
  const footLinks = (ids) => ids.map((id) => `<a href="${href(lang, id)}">${t[id]}</a>`).join("");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title}</title>
<meta name="description" content="${meta.description}">
<meta name="theme-color" content="#0c0d10">
<meta property="og:title" content="${meta.title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${lang === "es" ? "es_ES" : "en_US"}">
<link rel="alternate" hreflang="es" href="${href("es", page.id)}">
<link rel="alternate" hreflang="en" href="${href("en", page.id)}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23ff6b3d'/%3E%3Cpath d='M9 25V7h8.5a6 6 0 0 1 0 12H13' stroke='white' stroke-width='3.6' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
<script>try{if(localStorage.getItem("ph-theme")==="light")document.documentElement.dataset.theme="light"}catch{}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header class="nav" id="nav">
  <div class="wrap">
    <a class="logo" href="${href(lang, "home")}"${page.id === "home" ? ' aria-current="page"' : ""}>${logo}ProjectHub</a>
    <nav class="nav-links" id="navLinks" aria-label="${lang === "es" ? "Principal" : "Main"}">
      ${nav}
    </nav>
    <div class="nav-actions">
      <button class="icon-btn" id="themeBtn" aria-label="${t.theme}"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
      <a class="btn btn-ghost btn-sm" href="${href(other, page.id)}" hreflang="${other}" lang="${other}" aria-label="${t.other}">${t.otherShort}</a>
      <a class="btn btn-ghost btn-sm" href="${REPO}" target="_blank" rel="noopener">${gh}<span class="gh-label">GitHub</span></a>
      <button class="icon-btn menu-btn" id="menuBtn" aria-label="${t.menu}" aria-expanded="false" aria-controls="navLinks"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div>
  </div>
</header>
<main id="main">
${body}
</main>
<footer>
  <div class="wrap">
    <div class="foot">
      <div><a class="logo" href="${href(lang, "home")}">${logo}ProjectHub</a><p>${t.tagline}</p></div>
      <div><b>${t.product}</b>${footLinks(["how", "dashboard", "savings"])}<a href="${href(lang, "guide")}#${lang === "es" ? "instalar" : "install"}">${lang === "es" ? "Instalar" : "Install"}</a></div>
      <div><b>${t.learn}</b>${footLinks(["mcp", "clients", "guide"])}<a href="${href(lang, "guide")}#faq">FAQ</a></div>
      <div><b>${t.project}</b><a href="${REPO}" target="_blank" rel="noopener">GitHub</a><a href="${NPM}" target="_blank" rel="noopener">npm</a><a href="${REPO}/issues" target="_blank" rel="noopener">${lang === "es" ? "Incidencias" : "Issues"}</a></div>
    </div>
    <div class="foot-end"><span>${t.license} · v${VERSION}</span><span>${t.made}</span></div>
  </div>
</footer>
<script src="/main.js" defer></script>
</body>
</html>
`;
}

// Navegación anterior / siguiente al pie de las páginas interiores
function pager(lang, id) {
  const order = ["home", ...NAV];
  const i = order.indexOf(id);
  if (i < 1) return "";
  const t = T[lang];
  const prev = order[i - 1];
  const next = order[i + 1];
  return `<div class="wrap"><nav class="next" aria-label="${lang === "es" ? "Páginas" : "Pages"}">
  <a href="${href(lang, prev)}"><small>← ${t.prev}</small><span>${t[prev]}</span></a>
  ${next ? `<a href="${href(lang, next)}"><small>${t.next} →</small><span>${t[next]}</span></a>` : "<span></span>"}
</nav></div>`;
}

// ---------- Generar ----------
let count = 0;
for (const lang of ["es", "en"]) {
  for (const page of PAGES) {
    const file = join(ROOT, "src", lang, `${page.id}.html`);
    if (!existsSync(file)) { console.warn(`Sin escribir: src/${lang}/${page.id}.html`); continue; }
    const src = readFileSync(file, "utf8");
    const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\n?/);
    if (!m) throw Error(`Falta la cabecera de metadatos en src/${lang}/${page.id}.html`);
    const meta = JSON.parse(m[1]);
    let body = src.slice(m[0].length)
      .replace(/\{\{href:(\w+)\}\}/g, (_, id) => href(lang, id))
      .replace(/\{\{chart:(\w+)\}\}/g, (_, id) => {
        if (!CHARTS[id]) throw Error(`Gráfico desconocido: ${id}`);
        return CHARTS[id](lang);
      })
      .replace(/\{\{version\}\}/g, VERSION)
      .replace(/\{\{panorama\}\}/g, fmt(lang, panorama.tokens))
      // Cifras medidas (src/medidas.json): la página nunca lleva un número a mano
      .replace(/\{\{ahorro\}\}/g, pct(retomar[0].antes, retomar[0].despues))
      .replace(/\{\{conHub\}\}/g, fmt(lang, retomar[0].despues))
      .replace(/\{\{proyectos\}\}/g, PROYECTOS)
      .replace(/\{\{conFicha\}\}/g, CON_FICHA)
      .replace(/\{\{menorSin\}\}/g, fmt(lang, porProyecto.at(-1)[0]))
      .replace(/\{\{menorCon\}\}/g, fmt(lang, porProyecto.at(-1)[1]))
      .replace(/\{\{definiciones\}\}/g, fmt(lang, costeFijo[0].despues))
      .replace(/\{\{fecha\}\}/g, new Date(FECHA + "T12:00:00").toLocaleDateString(lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" }))
      .replace(/\{\{repo\}\}/g, REPO)
      .replace(/\{\{npm\}\}/g, NPM);
    body += pager(lang, page.id);
    const out = join(ROOT, lang === "en" ? "en" : "", page[lang], "index.html");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, layout(lang, page, meta, body));
    count++;
  }
}
console.log(`${count} páginas generadas.`);
