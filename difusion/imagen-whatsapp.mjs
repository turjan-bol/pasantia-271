// Genera difusion/imagen-whatsapp.html y la renderiza a PNG 1:1 (2160 x 2160).
// Uso: node difusion/imagen-whatsapp.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ico = (w, n) => readFileSync(`node_modules/@phosphor-icons/core/assets/${w}/${n}${w === "regular" ? "" : "-" + w}.svg`, "utf8")
  .replace("<svg ", '<svg aria-hidden="true" ');
const SEAL = "M95.8,50.0 L97.4,54.1 L97.7,58.4 L94.4,61.9 L91.4,65.1 L88.6,68.0 L87.1,71.4 L86.9,75.8 L84.8,79.2 L82.0,82.0 L77.7,83.1 L74.1,84.4 L71.5,87.2 L69.3,91.4 L66.1,94.3 L62.4,96.3 L58.2,96.4 L53.9,95.1 L50.0,93.5 L46.2,93.6 L42.0,95.3 L38.2,94.2 L34.3,93.2 L31.7,89.3 L29.2,86.0 L26.0,84.3 L21.6,83.8 L16.6,83.4 L13.6,80.5 L11.4,77.0 L10.8,72.6 L10.3,68.5 L8.2,65.2 L6.1,61.8 L4.3,58.1 L4.4,54.0 L5.8,50.0 L8.2,46.3 L9.1,42.8 L7.8,38.7 L6.9,34.3 L7.4,30.1 L9.3,26.5 L12.9,24.0 L16.5,21.9 L18.4,18.4 L20.2,14.5 L22.5,10.7 L26.4,9.1 L31.2,9.7 L35.3,9.6 L39.3,10.1 L42.5,7.7 L46.0,4.6 L50.0,3.9 L54.0,4.1 L57.6,6.6 L61.4,7.6 L65.3,8.0 L69.6,7.9 L74.2,8.1 L77.2,11.1 L79.5,14.9 L80.6,19.4 L82.3,22.9 L85.2,25.4 L89.2,27.3 L92.2,30.3 L92.8,34.4 L92.8,38.5 L91.9,42.6 L93.9,46.2 Z";

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=block" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1080px}
  body{font-family:"Plus Jakarta Sans",sans-serif;color:#fff;-webkit-font-smoothing:antialiased}
  .card{position:relative;width:1080px;height:1080px;overflow:hidden;
    background:radial-gradient(900px 620px at 50% 36%,#23446D 0%,#193251 38%,#0F223A 70%,#0A1626 100%)}
  .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.09) 1.3px,transparent 1.6px);background-size:30px 30px;
    -webkit-mask-image:radial-gradient(620px 520px at 50% 40%,#000 0%,transparent 100%)}
  .glow{position:absolute;left:50%;top:400px;width:760px;height:420px;margin-left:-380px;margin-top:-210px;border-radius:50%;
    background:radial-gradient(closest-side,rgba(246,226,122,.20),rgba(212,175,55,.07) 55%,transparent);filter:blur(6px)}
  .frame{position:absolute;inset:28px;border-radius:40px;border:1.5px solid rgba(246,226,122,.22)}

  .top{position:absolute;left:72px;right:72px;top:68px;display:flex;align-items:center;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:16px}
  .brand-ico{width:60px;height:60px;border-radius:17px;background:#0A1626;color:#A1C945;border:1.5px solid rgba(161,201,69,.45);display:grid;place-items:center}
  .brand-ico svg{width:32px;height:32px}
  .brand div b{display:block;font-family:"Space Grotesk";font-size:25px;font-weight:700;letter-spacing:-.01em;line-height:1.1}
  .brand div span{display:block;font-size:18px;font-weight:600;color:rgba(229,236,244,.68);margin-top:3px}
  .term{font-family:"JetBrains Mono";font-size:19px;font-weight:700;color:#FFF3B8;padding:10px 18px;border-radius:999px;
    border:1.5px solid rgba(246,226,122,.4);background:rgba(255,255,255,.05)}

  .badge{position:absolute;left:50%;top:186px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;white-space:nowrap;
    padding:11px 24px;border-radius:999px;font-size:17px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#3A2504;
    background:linear-gradient(100deg,#B8860B 0%,#F6E27A 30%,#FFF3B8 50%,#F6E27A 70%,#B8860B 100%);
    box-shadow:0 10px 26px -12px rgba(212,175,55,.7),inset 0 1px 0 rgba(255,255,255,.6)}
  .badge svg{width:20px;height:20px}

  .env{position:absolute;left:50%;top:262px;width:520px;height:333px;margin-left:-260px;transform:rotate(-3deg)}
  .env-shadow{position:absolute;left:7%;right:7%;bottom:-40px;height:40px;background:radial-gradient(ellipse at center,rgba(4,10,20,.6),transparent 70%);filter:blur(6px)}
  .env-back{position:absolute;inset:0;border-radius:22px;background:linear-gradient(175deg,#0F223A,#193251);
    box-shadow:0 40px 70px -30px rgba(0,0,0,.75),inset 0 0 0 1.5px rgba(255,255,255,.08)}
  .env svg.part{position:absolute;inset:0;width:100%;height:100%}
  .env .front{border-radius:22px}
  .env .flap{height:56%;border-radius:22px 22px 0 0;overflow:hidden;filter:drop-shadow(0 7px 7px rgba(4,10,20,.4))}
  .seal{position:absolute;left:50%;top:56%;width:116px;height:116px;margin:-58px 0 0 -58px;filter:drop-shadow(0 7px 10px rgba(40,25,2,.55))}
  .seal .ic{position:absolute;inset:0;display:grid;place-items:center;color:#5C3D0A}
  .seal .ic svg{width:46px;height:46px}
  .seal-ring{position:absolute;inset:-13px;border-radius:50%;border:2px solid rgba(246,226,122,.45)}
  .spark{position:absolute;color:#F6E27A}
  .spark svg{width:100%;height:100%}

  .lead{position:absolute;left:0;right:0;top:648px;text-align:center;font-family:"Space Grotesk";font-size:38px;font-weight:500;color:rgba(229,236,244,.82);letter-spacing:-.01em}
  .lead b{color:#fff;font-weight:700}
  .head{position:absolute;left:0;right:0;top:700px;text-align:center;font-family:"Space Grotesk";font-size:96px;font-weight:700;letter-spacing:-.035em;line-height:1}
  .head .ti{position:relative;color:#A1C945;white-space:nowrap}
  .head .ti svg{position:absolute;left:-2%;bottom:-24px;width:104%;height:22px}

  .cta{position:absolute;left:50%;top:880px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;white-space:nowrap;
    padding:14px 34px 14px 14px;border-radius:999px;background:#fff;color:#0F223A;font-size:28px;font-weight:800;letter-spacing:-.01em;
    box-shadow:0 20px 40px -18px rgba(0,0,0,.6)}
  .cta i{width:56px;height:56px;border-radius:999px;background:#A1C945;display:grid;place-items:center;color:#0A1626}
  .cta i svg{width:30px;height:30px}
  .foot{position:absolute;left:0;right:0;bottom:62px;text-align:center;font-size:19px;font-weight:600;color:rgba(229,236,244,.55)}
</style></head>
<body><div class="card">
  <div class="dots"></div><div class="glow"></div><div class="frame"></div>

  <div class="top">
    <div class="brand"><span class="brand-ico">${ico("fill", "book-open-text")}</span>
      <div><b>Carrera de Economía</b><span>FCEE, UAGRM</span></div></div>
    <span class="term">Pasantías 1/2027</span>
  </div>

  <div class="badge">${ico("fill", "sparkle")}Invitación especial</div>

  <span class="spark" style="left:200px;top:300px;width:34px;height:34px;opacity:.9">${ico("fill", "sparkle")}</span>
  <span class="spark" style="left:852px;top:268px;width:24px;height:24px;opacity:.7">${ico("fill", "sparkle")}</span>
  <span class="spark" style="left:870px;top:548px;width:30px;height:30px;opacity:.8">${ico("fill", "sparkle")}</span>
  <span class="spark" style="left:178px;top:560px;width:18px;height:18px;opacity:.55">${ico("fill", "sparkle")}</span>

  <div class="env">
    <div class="env-shadow"></div><div class="env-back"></div>
    <svg class="part front" viewBox="0 0 100 64" preserveAspectRatio="none">
      <defs>
        <linearGradient id="s1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#23446D"/><stop offset="1" stop-color="#193251"/></linearGradient>
        <linearGradient id="s2" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#23446D"/><stop offset="1" stop-color="#193251"/></linearGradient>
        <linearGradient id="s3" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2E5687"/><stop offset="1" stop-color="#23446D"/></linearGradient>
      </defs>
      <path d="M0 0 L50 35 L0 64 Z" fill="url(#s1)"/><path d="M100 0 L50 35 L100 64 Z" fill="url(#s2)"/>
      <path d="M0 64 L50 29 L100 64 Z" fill="url(#s3)"/>
      <path d="M0 64 L50 29 L100 64" fill="none" stroke="#F6E27A" stroke-opacity=".35" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    </svg>
    <svg class="part flap" viewBox="0 0 100 56" preserveAspectRatio="none">
      <defs><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2E5687"/><stop offset="1" stop-color="#23446D"/></linearGradient></defs>
      <path d="M0 0 H100 L50 56 Z" fill="url(#fl)"/>
      <path d="M2 .5 L50 53 L98 .5" fill="none" stroke="#F6E27A" stroke-opacity=".45" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    </svg>
    <div class="seal"><span class="seal-ring"></span>
      <svg viewBox="0 0 100 100" width="100%" height="100%"><defs><radialGradient id="sg" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#FFF3B8"/><stop offset=".35" stop-color="#F6E27A"/><stop offset=".7" stop-color="#D4AF37"/><stop offset="1" stop-color="#8A6209"/></radialGradient></defs>
        <path d="${SEAL}" fill="url(#sg)"/><circle cx="50" cy="50" r="31" fill="none" stroke="#5C3D0A" stroke-opacity=".35" stroke-width="1.6"/><circle cx="50" cy="50" r="35" fill="none" stroke="#FFF3B8" stroke-opacity=".55" stroke-width=".8"/></svg>
      <span class="ic">${ico("fill", "book-open-text")}</span>
    </div>
  </div>

  <p class="lead">La <b>Carrera de Economía</b> tiene</p>
  <h1 class="head">algo especial <span class="ti">para ti.<svg viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M4 14 C 50 4, 120 3, 196 11" fill="none" stroke="#D4AF37" stroke-width="5" stroke-linecap="round"/></svg></span></h1>

  <div class="cta"><i>${ico("bold", "link-simple")}</i>Abre el enlace de tu invitación</div>
  <p class="foot">Dirección de Carrera de Economía</p>
</div></body></html>`;

writeFileSync("difusion/imagen-whatsapp.html", html);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
await p.goto("file://" + process.cwd() + "/difusion/imagen-whatsapp.html");
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(500);
const fonts = await p.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family + " " + f.weight));
const over = await p.evaluate(() => [...document.querySelectorAll(".card *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.top < 0 || r.right > 1080 || r.bottom > 1080); }).map((e) => e.className));
await p.screenshot({ path: "difusion/invitacion-whatsapp.png" });
console.log(JSON.stringify({ fonts: [...new Set(fonts)], outside: over }));
await b.close();
