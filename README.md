# ProjectHub · web

Web de [ProjectHub](https://github.com/Serwii01/ProjectHub): servidor MCP, CLI y dashboard local que dan a cualquier IA la memoria de tus proyectos.

HTML, CSS y JavaScript sin dependencias. Las páginas se generan con un script de Node sin paquetes y el resultado se versiona, así que el hosting las sirve tal cual, sin compilar.

```text
src/medidas.json       cifras medidas por ProjectHub (npm run medir) → no se tocan a mano
src/datos.mjs          datos de los gráficos: lo medido y lo histórico (versión 1, flujos, hook)
src/es/*.html          contenido en español   ┐ cada archivo empieza con un comentario
src/en/*.html          contenido en inglés    ┘ {"title", "description"}
build.mjs              plantilla común (cabecera, pie, gráficos) → genera las páginas
styles.css · main.js   estilos y comportamiento comunes (tema, menú, copiar, animaciones)

index.html             portada        /             /en/
como-funciona/         cómo funciona  /como-funciona/  /en/how-it-works/
ahorro/                ahorro         /ahorro/      /en/savings/
que-es-mcp/            qué es MCP     /que-es-mcp/  /en/what-is-mcp/
guia/                  guía           /guia/        /en/guide/
```

## Cambiar algo

1. Edita `src/es/<página>.html` y su pareja en `src/en/`. Dentro puedes usar `{{href:how}}` (enlace a otra página en el mismo idioma), `{{chart:proyectos}}` (un gráfico de `build.mjs`), `{{version}}`, `{{repo}}` y las cifras medidas: `{{ahorro}}`, `{{conHub}}`, `{{panorama}}`, `{{proyectos}}`, `{{conFicha}}`, `{{menorSin}}`, `{{menorCon}}`, `{{definiciones}}` y `{{fecha}}`.
2. Genera las páginas y súbelas junto con el código fuente:

```bash
node build.mjs
```

Para actualizar las cifras, mídelas con ProjectHub y vuelve a generar:

```bash
cd ../ProjectHub && npm run medir -- --web ../landingProjectHub
cd ../landingProjectHub && node build.mjs
```

El método está en `ProjectHub/scripts/medir.mjs` y en el apartado «Cómo se ha medido» de `src/*/savings.html`: si cambia uno, cambia el otro.

## Verla en local

Los enlaces son absolutos (`/guia/`), así que hay que servir la carpeta:

```bash
npx serve .
```

## Publicarla

Vercel la publica al hacer push a `main`. `.vercelignore` deja fuera `src/` y `build.mjs`.
