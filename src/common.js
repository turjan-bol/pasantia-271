/* =====================================================================
   NUCLEO COMUN DE LAS INVITACIONES 1/2027
   Lee la configuracion de window.INVITE:
   { defaultName, areaLong, whatsapp }
   ===================================================================== */
const Invite = (function () {
  const CFG = window.INVITE || {};
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, REDUCED ? Math.min(ms, 60) : ms));

  /* ---------- Nombre desde la URL: ?nombre=Ana ---------- */
  function getName() {
    let name = CFG.defaultName || "";
    try {
      const params = new URLSearchParams(location.search);
      const raw = (params.get("nombre") || params.get("n") || "").trim().replace(/\s+/g, " ");
      if (raw) name = raw.slice(0, 28);
    } catch (e) { /* se usa el nombre por defecto */ }
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  function applyName(name) {
    document.querySelectorAll(".guest-name").forEach((el) => { el.textContent = name; });
    document.title = `${name}, tienes una invitación • ${CFG.areaLong} | Economía UAGRM 1/2027`;
  }

  /* ---------- Letras animadas ---------- */
  function splitLetters(el) {
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.textContent = "";
    let i = 0;
    for (const c of text) {
      const s = document.createElement("span");
      s.setAttribute("aria-hidden", "true");
      if (c === " ") { s.className = "sp"; } else { s.className = "ch"; s.textContent = c; s.style.setProperty("--i", i++); }
      el.appendChild(s);
    }
    return el;
  }

  // Reparte un degradado continuo sobre letras separadas
  function gradientLetters(el, gradient) {
    const chars = el.querySelectorAll(".ch");
    const w = el.scrollWidth;
    chars.forEach((c) => {
      c.style.backgroundImage = gradient;
      c.style.backgroundSize = `${w}px 100%`;
      c.style.backgroundPosition = `-${c.offsetLeft}px 0`;
      c.style.webkitBackgroundClip = "text";
      c.style.backgroundClip = "text";
      c.style.color = "transparent";
    });
  }

  /* ---------- Confeti ---------- */
  const confettiState = { parts: [], running: false, ctx: null, canvas: null };
  function confetti({ x, y, count = 80, spread = 1, power = 1 } = {}) {
    if (REDUCED) return;
    const canvas = confettiState.canvas || (confettiState.canvas = document.getElementById("confetti"));
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== innerWidth * dpr) {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    }
    const ctx = confettiState.ctx || (confettiState.ctx = canvas.getContext("2d"));
    const colors = ["#D4AF37", "#F6E27A", "#FFF3B8", "#A1C945", "#D9F08A", "#FFFFFF", "#193251"];
    const ox = (x ?? innerWidth / 2) * dpr;
    const oy = (y ?? innerHeight * 0.55) * dpr;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9 * spread;
      const v = (7 + Math.random() * 9) * power * dpr;
      confettiState.parts.push({
        x: ox, y: oy,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: (5 + Math.random() * 6) * dpr, h: (3 + Math.random() * 4) * dpr,
        round: Math.random() < 0.3,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
        wob: Math.random() * 10, life: 0, max: 90 + Math.random() * 50
      });
    }
    if (confettiState.running) return;
    confettiState.running = true;
    (function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiState.parts = confettiState.parts.filter((p) => p.life < p.max && p.y < canvas.height + 40);
      for (const p of confettiState.parts) {
        p.life++;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.34 * dpr;
        p.wob += 0.12;
        p.x += p.vx + Math.sin(p.wob) * 0.6 * dpr;
        p.y += p.vy;
        p.rot += p.vr;
        const alpha = p.life > p.max - 30 ? (p.max - p.life) / 30 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.abs(Math.cos(p.wob * 0.6)) * 0.8 + 0.2);
        ctx.fillStyle = p.color;
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.h, 0, Math.PI * 2); ctx.fill(); }
        else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (confettiState.parts.length) requestAnimationFrame(frame);
      else { confettiState.running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    })();
  }

  /* ---------- Revelado al entrar en pantalla ---------- */
  function onceVisible(el, cb, { threshold = 0.2, rootMargin = "0px 0px -8% 0px" } = {}) {
    if (!("IntersectionObserver" in window)) { cb(el); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { io.disconnect(); cb(el); } });
    }, { threshold, rootMargin });
    io.observe(el);
  }

  function observeReveal(root = document) {
    root.querySelectorAll("[data-reveal], [data-stagger], [data-io]").forEach((el) => {
      if (REDUCED) { el.classList.add("is-in"); return; }
      onceVisible(el, (t) => t.classList.add("is-in"), { threshold: Number(el.dataset.threshold || 0.18) });
    });
  }

  /* ---------- Transicion de portada a invitacion ---------- */
  const flash = () => document.getElementById("shutter-flash");
  const curtain = () => document.getElementById("curtain");

  async function openSequence({ cover, main, onSwap, onRevealed }) {
    const f = flash();
    const c = curtain();
    if (f) { f.classList.add("is-on"); setTimeout(() => f.classList.remove("is-on"), 170); }
    await wait(60);
    if (c) c.classList.add("is-closed");
    await wait(500);
    cover.style.display = "none";
    main.style.display = "block";
    document.body.classList.remove("is-locked");
    window.scrollTo(0, 0);
    if (onSwap) onSwap();
    await wait(60);
    if (c) c.classList.remove("is-closed");
    main.classList.add("is-visible", "is-entered");
    confetti({ x: innerWidth / 2, y: innerHeight * 0.42, count: 70, spread: 1.1 });
    if (onRevealed) onRevealed();
  }

  function initReplay(btn, { cover, main, onReset }) {
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const c = curtain();
      if (c) c.classList.add("is-closed");
      await wait(480);
      main.classList.remove("is-visible", "is-entered");
      main.style.display = "none";
      cover.style.display = "";
      document.body.classList.add("is-locked");
      window.scrollTo(0, 0);
      if (onReset) onReset();
      await wait(80);
      if (c) c.classList.remove("is-closed");
    });
  }

  /* ---------- Pase dorado con inclinacion y brillo ---------- */
  function initPass(pass) {
    if (!pass) return;
    if (REDUCED) return;
    let resumeTimer = null;
    pass.classList.add("is-floating");
    const tilt = (cx, cy) => {
      const r = pass.getBoundingClientRect();
      const px = Math.min(Math.max((cx - r.left) / r.width, 0), 1);
      const py = Math.min(Math.max((cy - r.top) / r.height, 0), 1);
      pass.classList.remove("is-floating");
      pass.classList.add("is-tracking");
      pass.style.setProperty("--ry", `${(px - 0.5) * 16}deg`);
      pass.style.setProperty("--rx", `${(0.5 - py) * 14}deg`);
      pass.style.setProperty("--mx", `${px * 100}%`);
      pass.style.setProperty("--my", `${py * 100}%`);
      clearTimeout(resumeTimer);
    };
    const release = () => {
      pass.classList.remove("is-tracking");
      pass.style.setProperty("--rx", "0deg");
      pass.style.setProperty("--ry", "0deg");
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => pass.classList.add("is-floating"), 1400);
    };
    pass.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") tilt(e.clientX, e.clientY); });
    pass.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") release(); });
    pass.addEventListener("touchstart", (e) => { const t = e.touches[0]; if (t) tilt(t.clientX, t.clientY); }, { passive: true });
    pass.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) tilt(t.clientX, t.clientY); }, { passive: true });
    pass.addEventListener("touchend", release);
  }

  /* ---------- Aceptar por WhatsApp ---------- */
  function initAccept(link, name) {
    if (!link) return;
    const label = link.querySelector(".btn-label");
    const msg = `Hola, soy ${name}. Acepto con mucho gusto la invitación para formar parte del ${CFG.areaLong} en la Dirección de Carrera de Economía - UAGRM (Semestre 1/2027).`;
    link.href = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`;
    link.addEventListener("click", () => {
      const r = link.getBoundingClientRect();
      confetti({ x: r.left + r.width / 2, y: r.top, count: 110, spread: 1.3, power: 1.1 });
      if (!label) return;
      const original = label.textContent;
      label.classList.add("is-swapping");
      setTimeout(() => { label.textContent = "Abriendo WhatsApp"; label.classList.remove("is-swapping"); }, 200);
      setTimeout(() => {
        label.classList.add("is-swapping");
        setTimeout(() => { label.textContent = original; label.classList.remove("is-swapping"); }, 200);
      }, 3200);
    });
  }

  /* ---------- Acordeon (uno abierto a la vez) ---------- */
  function initAccordion(root) {
    if (!root) return;
    const items = [...root.querySelectorAll(".acc-item")];
    items.forEach((item) => {
      const btn = item.querySelector(".acc-btn");
      btn.addEventListener("click", () => {
        const open = !item.classList.contains("is-open");
        items.forEach((o) => { o.classList.remove("is-open"); o.querySelector(".acc-btn").setAttribute("aria-expanded", "false"); });
        if (open) { item.classList.add("is-open"); btn.setAttribute("aria-expanded", "true"); }
      });
    });
  }

  /* ---------- Control segmentado ---------- */
  function initSeg(seg, onChange) {
    if (!seg) return null;
    const btns = [...seg.querySelectorAll(".seg-btn")];
    const ind = seg.querySelector(".seg-indicator");
    let current = 0;
    const place = () => {
      const b = btns[current];
      ind.style.width = `${b.offsetWidth}px`;
      ind.style.transform = `translateX(${b.offsetLeft}px)`;
    };
    const select = (i, silent) => {
      current = i;
      btns.forEach((b, j) => { b.setAttribute("aria-selected", String(j === i)); b.tabIndex = j === i ? 0 : -1; });
      place();
      if (!silent && onChange) onChange(i);
    };
    btns.forEach((b, i) => b.addEventListener("click", () => select(i)));
    seg.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const n = (current + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length;
      select(n);
      btns[n].focus();
    });
    new ResizeObserver(place).observe(seg);
    select(0, true);
    return { select, get index() { return current; } };
  }

  /* ---------- Contador ---------- */
  function countUp(el) {
    const to = Number(el.dataset.to || 0);
    const from = Number(el.dataset.from || 0);
    if (REDUCED) { el.textContent = String(to); return; }
    const start = performance.now();
    const dur = 1200;
    (function tick(now) {
      const k = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))));
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  }

  return { CFG, REDUCED, wait, getName, applyName, splitLetters, gradientLetters, confetti, onceVisible, observeReveal, openSequence, initReplay, initPass, initAccept, initAccordion, initSeg, countUp };
})();
