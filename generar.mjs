// Genera la carpeta publicar/ con una invitación por persona y el vercel.json
// que asigna cada dominio <slug>-economia.vercel.app a su archivo.
// Uso: npm run build && node generar.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";

const PLANTILLAS = {
  adm: { file: "muestras/investigacion-administracion.html", base: "Nicol" },
  datos: { file: "muestras/analisis-datos.html", base: "Rosita" },
  mkt: { file: "referencia/marketing-eliana.html", base: "Eliana" },
};

// slug, nombre visible, plantilla, masculino (solo cambia "INVITADA VIP" en Marketing)
const PERSONAS = [
  ["nicol", "Nicol", "adm"],
  ["katherine", "Katherine", "adm"],
  ["walker", "Walker", "adm"],
  ["andrea", "Andrea", "adm"],
  ["paula", "Paula", "adm"],
  ["belen", "Belén", "adm"],
  ["roger", "Roger", "adm"],
  ["camila", "Camila", "mkt"],
  ["cynthia", "Cynthia", "mkt"],
  ["aldana", "Aldana", "mkt"],
  ["emelie", "Emelie", "mkt"],
  ["christopher", "Christopher", "mkt", true],
  ["carla", "Carla", "mkt"],
  ["eliana", "Eliana", "mkt"],
  ["lorenzo", "Lorenzo", "mkt", true],
  ["keysi", "Keysi", "mkt"],
  ["kristell", "Kristell", "mkt"],
  ["monica", "Mónica", "mkt"],
  ["rosita", "Rosita", "datos"],
  ["angeline", "Angeline", "datos"],
  ["telma", "Telma", "datos"],
  // Enlaces de la prueba anterior que se mantienen activos
  ["yanise", "Yanise", "mkt"],
  ["monserrat", "Monserrat", "mkt"],
];
// Dominios antiguos que apuntan a otra invitación
const ALIAS = { kristel: "kristell" };

const OUT = "publicar";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/i`, { recursive: true });

const src = Object.fromEntries(Object.entries(PLANTILLAS).map(([k, v]) => [k, readFileSync(v.file, "utf8")]));

for (const [slug, nombre, tpl, masc] of PERSONAS) {
  let html = src[tpl].split(PLANTILLAS[tpl].base).join(nombre);
  if (masc) html = html.replace("INVITADA VIP", "INVITADO VIP");
  writeFileSync(`${OUT}/i/${slug}.html`, html);
}
writeFileSync(`${OUT}/plantilla.html`, src.mkt.split("Eliana").join("Monserrat"));

const host = (slug, dest) => ({
  source: "/",
  has: [{ type: "host", value: `${slug}-economia.vercel.app` }],
  destination: `/i/${dest}.html`,
});
const rewrites = [
  ...PERSONAS.map(([slug]) => host(slug, slug)),
  ...Object.entries(ALIAS).map(([a, slug]) => host(a, slug)),
  { source: "/", destination: "/plantilla.html" },
];
writeFileSync(`${OUT}/vercel.json`, JSON.stringify({ rewrites }, null, 2) + "\n");
console.log(`${PERSONAS.length} invitaciones en ${OUT}/`);
