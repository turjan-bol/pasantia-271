// Genera difusion/imagen-whatsapp.html y la renderiza a PNG 1:1 (2160 x 2160).
// Usa el logo oficial de la Carrera (difusion/logo-economia.webp).
// Uso: node difusion/imagen-whatsapp.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ico = (w, n) => readFileSync(`node_modules/@phosphor-icons/core/assets/${w}/${n}${w === "regular" ? "" : "-" + w}.svg`, "utf8")
  .replace("<svg ", '<svg aria-hidden="true" ');

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;800&family=Space+Grotesk:wght@500;700&display=block" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1080px}
  body{font-family:"Plus Jakarta Sans",sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
  .card{position:relative;width:1080px;height:1080px;overflow:hidden;
    background:radial-gradient(820px 700px at 50% 34%,#23446D 0%,#193251 40%,#0F223A 72%,#0A1626 100%)}
  .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1.3px,transparent 1.6px);background-size:30px 30px;
    -webkit-mask-image:radial-gradient(560px 480px at 50% 36%,transparent 0%,transparent 55%,#000 100%)}
  .frame{position:absolute;inset:28px;border-radius:40px;border:1.5px solid rgba(246,226,122,.22)}

  /* Logo oficial, protagonista */
  .halo{position:absolute;left:50%;top:272px;width:440px;height:440px;margin:-220px 0 0 -220px;border-radius:50%;
    background:radial-gradient(closest-side,rgba(161,201,69,.26),rgba(161,201,69,.07) 60%,transparent)}
  .orbit{position:absolute;left:50%;top:272px;width:352px;height:352px;margin:-176px 0 0 -176px;border-radius:50%;
    border:1.5px solid rgba(246,226,122,.38)}
  .logo{position:absolute;left:50%;top:272px;width:320px;height:320px;margin:-160px 0 0 -160px;
    filter:drop-shadow(0 18px 30px rgba(3,8,16,.55))}

  .lead{position:absolute;left:0;right:0;top:504px;text-align:center;font-family:"Space Grotesk";font-size:38px;font-weight:500;
    color:rgba(229,236,244,.84);letter-spacing:-.01em}
  .lead b{color:#fff;font-weight:700}
  .head{position:absolute;left:0;right:0;top:562px;text-align:center;font-family:"Space Grotesk";font-size:106px;font-weight:700;
    letter-spacing:-.04em;line-height:1.02}
  .head .ti{position:relative;display:inline-block;color:#A1C945;white-space:nowrap}
  .head .ti svg{position:absolute;left:-2%;bottom:-14px;width:104%;height:20px}

  .cta{position:absolute;left:50%;top:868px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;white-space:nowrap;
    padding:12px 32px 12px 12px;border-radius:999px;background:#fff;color:#0F223A;font-size:27px;font-weight:800;letter-spacing:-.01em;
    box-shadow:0 20px 40px -18px rgba(0,0,0,.6)}
  .cta i{width:54px;height:54px;border-radius:999px;background:#A1C945;display:grid;place-items:center;color:#0A1626}
  .cta i svg{width:28px;height:28px}
</style></head>
<body><div class="card">
  <div class="dots"></div><div class="frame"></div>

  <div class="halo"></div><div class="orbit"></div>
  <img class="logo" src="logo-economia.webp" alt="Logo de la Carrera de Economía, UAGRM">

  <p class="lead">La <b>Carrera de Economía</b> tiene</p>
  <h1 class="head">algo especial<br><span class="ti">para ti.<svg viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M4 14 C 50 4, 120 3, 196 11" fill="none" stroke="#D4AF37" stroke-width="5" stroke-linecap="round"/></svg></span></h1>

  <div class="cta"><i>${ico("fill", "envelope-simple-open")}</i>Abre el enlace de tu invitación</div>
</div></body></html>`;

writeFileSync("difusion/imagen-whatsapp.html", html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
await p.goto("file://" + process.cwd() + "/difusion/imagen-whatsapp.html");
await p.evaluate(() => document.fonts.ready);
await p.waitForFunction(() => document.querySelector(".logo").complete);
await p.waitForTimeout(400);
const fonts = await p.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + " " + f.weight));
const over = await p.evaluate(() => [...document.querySelectorAll(".card *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest(".halo") && (r.left < 0 || r.top < 0 || r.right > 1080 || r.bottom > 1080); }).map((e) => e.className));
await p.screenshot({ path: "difusion/invitacion-whatsapp.png" });
console.log(JSON.stringify({ fonts: [...new Set(fonts)], outside: over }));
await b.close();
