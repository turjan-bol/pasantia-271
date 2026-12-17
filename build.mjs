// Compila las invitaciones: une las piezas comunes, incrusta los iconos
// Phosphor y genera el CSS de Tailwind ya compilado dentro de cada HTML.
// Uso: npm run build
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const ROOT = new URL(".", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const TMP = join(ROOT, ".build");
const OUT = join(ROOT, "muestras");
const ICONS = join(ROOT, "node_modules/@phosphor-icons/core/assets");

const PAGES = [
  { src: "investigacion.html", out: "investigacion-administracion.html" },
  { src: "datos.html", out: "analisis-datos.html" }
];

mkdirSync(TMP, { recursive: true });
mkdirSync(OUT, { recursive: true });

// {{i:nombre class="..."}} o {{i:nombre:fill class="..."}}
function icons(html) {
  return html.replace(/\{\{i:([a-z0-9-]+)(?::([a-z]+))?((?:\s+[a-z-]+="[^"]*")*)\s*\}\}/g, (_, name, weight = "duotone", attrs) => {
    const file = weight === "regular" ? join(ICONS, "regular", `${name}.svg`) : join(ICONS, weight, `${name}-${weight}.svg`);
    if (!existsSync(file)) throw new Error(`Icono no encontrado: ${name} (${weight})`);
    const svg = readFileSync(file, "utf8").trim();
    return svg.replace("<svg ", `<svg${attrs} aria-hidden="true" focusable="false" `);
  });
}

// {{logo:nombre class="..."}}: logotipos oficiales de src/logos. Cada copia
// recibe ids propios para que los degradados no choquen entre si.
let logoCount = 0;
function logos(html) {
  return html.replace(/\{\{logo:([a-z0-9-]+)((?:\s+[a-z-]+="[^"]*")*)\s*\}\}/g, (_, name, attrs) => {
    const file = join(SRC, "logos", `${name}.svg`);
    if (!existsSync(file)) throw new Error(`Logo no encontrado: ${name}`);
    const n = ++logoCount;
    let svg = readFileSync(file, "utf8").trim();
    svg = svg.replace(/id="([^"]+)"/g, `id="$1-l${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-l${n})`).replace(/href="#([^"]+)"/g, `href="#$1-l${n}"`);
    return svg.replace("<svg", `<svg${attrs} aria-hidden="true" focusable="false"`);
  });
}

const commonCss = readFileSync(join(SRC, "common.css"), "utf8");
const commonJs = readFileSync(join(SRC, "common.js"), "utf8");

for (const page of PAGES) {
  if (!existsSync(join(SRC, page.src))) { console.log(`omitida: ${page.src}`); continue; }
  let html = readFileSync(join(SRC, page.src), "utf8");
  html = html.replace("{{COMMON_CSS}}", () => commonCss).replace("{{COMMON_JS}}", () => commonJs);
  html = logos(icons(html));

  const tmpHtml = join(TMP, page.out);
  writeFileSync(tmpHtml, html);
  const input = join(TMP, "input.css");
  writeFileSync(input, "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n");
  const cssOut = join(TMP, page.out.replace(".html", ".css"));
  execFileSync(join(ROOT, "node_modules/.bin/tailwindcss"), [
    "-c", join(SRC, "tailwind.config.cjs"),
    "-i", input,
    "-o", cssOut,
    "--content", tmpHtml,
    "--minify"
  ], { stdio: ["ignore", "ignore", "inherit"] });

  html = html.replace("{{TAILWIND_CSS}}", () => readFileSync(cssOut, "utf8"));
  writeFileSync(join(OUT, page.out), html);
  console.log(`listo: muestras/${page.out}`);
}
