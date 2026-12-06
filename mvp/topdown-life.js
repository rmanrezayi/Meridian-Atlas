(() => {
  "use strict";
  const svgNS = "http://www.w3.org/2000/svg";
  const overlay = document.getElementById("mapOverlay");
  const WORLD = window.MERIDIAN_WORLD;
  const nav = window.MeridianNavigation;
  if (!overlay || !WORLD || !nav) return;

  const W = WORLD.width, H = WORLD.height;
  const grid = WORLD.biomeGrid;

  function biomeAt(x, y) {
    const gx = Math.max(0, Math.min(grid.w - 1, Math.floor((x / W) * grid.w)));
    const gy = Math.max(0, Math.min(grid.h - 1, Math.floor((y / H) * grid.h)));
    return grid.cells[gy][gx];
  }

  const isSafeWater = (x, y, m = 34) =>
    !nav.isLandPoint(x, y) && !nav.isLandPoint(x + m, y) && !nav.isLandPoint(x - m, y) &&
    !nav.isLandPoint(x, y + m) && !nav.isLandPoint(x, y - m);

  const isSafeLand = (x, y, m = 22) =>
    nav.isLandPoint(x, y) && nav.isLandPoint(x + m, y) && nav.isLandPoint(x - m, y) &&
    nav.isLandPoint(x, y + m) && nav.isLandPoint(x, y - m);

  let seed = 88421;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const add = (tag, attrs, parent) => {
    const n = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    parent.appendChild(n);
    return n;
  };

  const old = document.getElementById("topdownNature");
  if (old) old.remove();

  const root = document.createElementNS(svgNS, "g");
  root.setAttribute("id", "topdownNature");
  root.style.pointerEvents = "none";

  const defs = add("defs", {}, root);
  defs.innerHTML = `
    <linearGradient id="simurghWingG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff7cc"/><stop offset="28%" stop-color="#f59e0b"/><stop offset="72%" stop-color="#dc2626"/><stop offset="100%" stop-color="#6b1414"/>
    </linearGradient>
    <linearGradient id="simurghTailG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
    <linearGradient id="levSpineG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#1e1b4b"/><stop offset="45%" stop-color="#312e81"/><stop offset="80%" stop-color="#0e7490"/><stop offset="100%" stop-color="#082f49"/>
    </linearGradient>
    <linearGradient id="wyrmWingG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#6ee7b7"/><stop offset="45%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/>
    </linearGradient>
    <linearGradient id="stagCoatG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
  `;

  const waveGroupA = add("g", { class: "wave-phase-a" }, root);
  const waveGroupB = add("g", { class: "wave-phase-b" }, root);
  const shoreLayer = add("g", { id: "shorelineCrashWaves" }, root);
  const seaLifeLayer = add("g", { id: "natureSeaLife" }, root);
  const treeShadowGroup = add("g", { opacity: "0.24" }, root);
  const treeCanopyA = add("g", { class: "wind-phase-a" }, root);
  const treeCanopyB = add("g", { class: "wind-phase-b" }, root);
  const treeCanopyC = add("g", { class: "wind-phase-c" }, root);
  const landLifeLayer = add("g", { id: "natureLandLife" }, root);
  const skyLifeLayer = add("g", { id: "natureSkyLife" }, root);
  const mythicLayer = add("g", { id: "natureMythics" }, root);
  mythicLayer.style.pointerEvents = "auto";

  // 1. Directional shoreline waves rolling INWARD toward land
  let waveIdx = 0;
  for (const poly of WORLD.landPolygons) {
    const pts = poly.points;
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 36) continue;
      const tx = dx / len, ty = dy / len;
      let nx = -ty, ny = tx;
      const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      if (nav.isLandPoint(mx + nx * 16, my + ny * 16)) { nx = -nx; ny = -ny; }
      if (nav.isLandPoint(mx + nx * 20, my + ny * 20)) continue;

      const deg = (Math.atan2(-ny, -nx) * 180 / Math.PI) - 90;
      const count = Math.max(1, Math.floor(len / 95));
      for (let k = 0; k < count; k++) {
        const frac = (k + 0.5) / count;
        const sx = a[0] + dx * frac, sy = a[1] + dy * frac;
        const halfW = Math.min(28, Math.max(13, (len / count) * 0.36));
        const phase = (waveIdx++ % 4);
        const holder = add("g", { transform: `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${deg.toFixed(1)})` }, shoreLayer);
        add("path", { d: `M${(-halfW).toFixed(1)} 0 Q0 -4.5 ${halfW.toFixed(1)} 0`, class: `shore-wave shore-p${phase}` }, holder);
        add("path", { d: `M${(-halfW * 0.72).toFixed(1)} -7 Q0 -10 ${(halfW * 0.72).toFixed(1)} -7`, class: `shore-foam shore-p${(phase + 2) % 4}` }, holder);
      }
    }
  }

  const sampleBiome = (targetBiomes, margin = 26, waterCheck = false) => {
    for (let k = 0; k < 220; k++) {
      const x = 60 + rand() * (W - 120), y = 60 + rand() * (H - 120);
      const b = biomeAt(x, y);
      if (!targetBiomes.includes(b)) continue;
      if (waterCheck ? isSafeWater(x, y, margin) : isSafeLand(x, y, margin)) return { x, y, b };
    }
    return null;
  };

  // 2. Open-ocean current waves
  for (let i = 0; i < 58; i++) {
    const p = sampleBiome([0], 54, true);
    if (!p) break;
    const len = 18 + rand() * 24;
    add("path", {
      d: `M${(p.x - len).toFixed(1)} ${p.y.toFixed(1)} Q${p.x.toFixed(1)} ${(p.y - len * 0.24).toFixed(1)} ${(p.x + len).toFixed(1)} ${p.y.toFixed(1)}`,
      class: "ocean-wave"
    }, i % 2 === 0 ? waveGroupA : waveGroupB);
  }

  // 3. Biome-matched 100% top-down trees (interactive for autonomous Carpenters!)
  const canopyGroups = [treeCanopyA, treeCanopyB, treeCanopyC];
  const forestCols = ["#1d4d30", "#29603a", "#367041", "#235737"];
  const pineCols = ["#224b45", "#2c5b53", "#1d403c"];
  const trees = [];
  for (let i = 0; i < 200; i++) {
    const p = sampleBiome([2, 5], 22, false);
    if (!p) break;
    const isPine = p.b === 5;
    const r = (isPine ? 6 : 7.5) + rand() * 6.5;
    const grp = canopyGroups[i % 3];
    const col = isPine ? pineCols[i % pineCols.length] : forestCols[i % forestCols.length];
    const sh = add("circle", { cx: (p.x + 2.5).toFixed(1), cy: (p.y + 3).toFixed(1), r: (r * 0.92).toFixed(1), fill: "#05140e" }, treeShadowGroup);
    const tg = add("g", {}, grp);
    if (isPine) {
      add("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: r.toFixed(1), fill: col, stroke: "#6c9188", "stroke-width": 1 }, tg);
      add("circle", { cx: (p.x - 1).toFixed(1), cy: (p.y - 1).toFixed(1), r: (r * 0.42).toFixed(1), fill: "#d7e6ea", opacity: "0.52" }, tg);
    } else {
      add("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: r.toFixed(1), fill: col, stroke: "#6f9c60", "stroke-width": 1 }, tg);
      add("circle", { cx: (p.x - r * 0.25).toFixed(1), cy: (p.y - r * 0.25).toFixed(1), r: (r * 0.48).toFixed(1), fill: "#74a862", opacity: "0.58" }, tg);
    }
    trees.push({ id: "tree_" + i, x: p.x, y: p.y, alive: true, el: tg, shadowEl: sh, regrowAt: 0 });
  }

  // 4. Sea Wildlife
  const seaCreatures = [];
  for (let i = 0; i < 7; i++) {
    const p = sampleBiome([0], 64, true);
    if (!p) break;
    const g = add("g", { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, seaLifeLayer);
    g.innerHTML = `<path d="M-8 -11 Q4 -16 17 -8 M-8 11 Q4 16 17 8" fill="none" stroke="#9be3e8" stroke-width="1.3" opacity="0.38"/><path d="M18 0 C12 -6.5 2 -7.5 -10 -3.5 L-22 -8 L-18 0 L-22 8 L-10 3.5 C2 7.5 12 6.5 18 0 Z" fill="#18546b" stroke="#85d7de" stroke-width="1.1" opacity="0.82"/><path d="M6 -5 L1 -14 L-2 -5 M6 5 L1 14 L-2 5" fill="#18546b" opacity="0.76"/>`;
    seaCreatures.push({ el: g, x: p.x, y: p.y, vx: (rand() - 0.5) * 16, vy: (rand() - 0.5) * 12, speed: 15 + rand() * 7 });
  }
  for (let i = 0; i < 7; i++) {
    const p = sampleBiome([0], 46, true);
    if (!p) break;
    const g = add("g", { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, seaLifeLayer);
    if (i % 2 === 0) {
      g.innerHTML = `<path d="M9 0 L0 -12 L-5 -2 L-16 0 L-5 2 L0 12 Z" fill="#236b82" stroke="#9ce6ec" stroke-width="0.9" opacity="0.74"/>`;
    } else {
      g.innerHTML = `<ellipse cx="0" cy="0" rx="6.5" ry="5" fill="#2b6e56" stroke="#87c9a6" stroke-width="1" opacity="0.84"/><circle cx="7.5" cy="0" r="2.2" fill="#4f997c"/><path d="M3 -4 L5 -9 M3 4 L5 9 M-4 -3 L-7 -6 M-4 3 L-7 6" stroke="#4f997c" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    seaCreatures.push({ el: g, x: p.x, y: p.y, vx: (rand() - 0.5) * 20, vy: (rand() - 0.5) * 16, speed: 20 + rand() * 8 });
  }

  // 5. Biome-Matched Top-Down Land Herds (interactive game for autonomous Hunters!)
  const landHerds = [];
  const herdSpecs = [
    { biomes: [2], count: 10, name: "گوزن جنگلی", col: "#b58b52", head: "#d9b77c", speed: 7 },
    { biomes: [3], count: 7,  name: "شتر وحشی",   col: "#c99f62", head: "#e6c993", speed: 6 },
    { biomes: [5], count: 6,  name: "گوزن شمالی", col: "#cfd9df", head: "#eef5f8", speed: 8 },
    { biomes: [1], count: 9,  name: "آهوی دشت",   col: "#8a5a36", head: "#b57d50", speed: 9 },
  ];
  let herdIdSeq = 0;
  for (const spec of herdSpecs) {
    for (let i = 0; i < spec.count; i++) {
      const p = sampleBiome(spec.biomes, 30, false);
      if (!p) break;
      const g = add("g", { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, landLifeLayer);
      g.innerHTML = `<ellipse cx="0" cy="0" rx="6.2" ry="3.2" fill="${spec.col}" stroke="#332617" stroke-width="0.9"/><circle cx="6.2" cy="0" r="2.1" fill="${spec.head}"/><ellipse cx="-6.5" cy="5.5" rx="5" ry="2.6" fill="${spec.col}" stroke="#332617" stroke-width="0.8"/><circle cx="-1.5" cy="5.5" r="1.7" fill="${spec.head}"/>`;
      landHerds.push({
        id: "herd_" + (herdIdSeq++), name: spec.name,
        el: g, x: p.x, y: p.y, homeX: p.x, homeY: p.y,
        ang: rand() * Math.PI * 2, speed: spec.speed, turn: 2 + rand() * 4,
        alive: true, respawnAt: 0
      });
    }
  }

  // 6. Top-Down Birds & Mountain Eagles
  const birds = [];
  for (let i = 0; i < 12; i++) {
    const isEagle = i < 4;
    const x = 140 + rand() * (W - 280), y = 120 + rand() * (H - 240);
    const g = add("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, skyLifeLayer);
    if (isEagle) {
      g.innerHTML = `<path d="M-13 12 Q-4 5 0 13 Q4 5 13 12" fill="none" stroke="#041018" stroke-width="2.4" opacity="0.24"/><path d="M-13 0 Q-5 -7 0 2 Q5 -7 13 0" fill="none" stroke="#d9a55b" stroke-width="2.6" stroke-linecap="round"/><circle cx="0" cy="-1" r="2.2" fill="#f7e3bd"/>`;
    } else {
      g.innerHTML = `<path d="M-7 9 Q-2 4 0 10 Q2 4 7 9" fill="none" stroke="#041018" stroke-width="1.6" opacity="0.22"/><path d="M-7 0 Q-2 -5 0 1 Q2 -5 7 0" fill="none" stroke="#f0f6e4" stroke-width="2" stroke-linecap="round"/><path d="M8 7 Q12 3 14 8 Q16 3 20 7" fill="none" stroke="#d5e2c6" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`;
    }
    birds.push({ el: g, x, y, ang: rand() * Math.PI * 2, speed: isEagle ? 30 : (22 + rand() * 12) });
  }

  // 7. FOUR 2.5D ANIMATED MYTHICAL CREATURES (ZERO circles, ZERO labels — Event-Only Hunting!)
  const MYTHIC_DEFS = [
    {
      id: "simurgh", name: "سیمرغ زرین", reward: 320, domain: "air",
      x: 1080, y: 460, homeX: 1080, homeY: 460, radius: 320, speed: 40,
      shadowOffset: [26, 30],
      shadowSvg: `<path d="M22 0 C12 -14 -4 -30 -16 -34 C-12 -18 -14 -6 -28 0 C-14 6 -12 18 -16 34 C-4 30 12 14 22 0 Z" fill="#030d14" opacity="0.34"/>`,
      bodySvg: `
        <g class="myth-wing-l">
          <path d="M12 -3 C4 -18 -8 -36 -20 -42 C-16 -28 -18 -20 -26 -24 C-18 -15 -14 -8 -16 -2 Z" fill="url(#simurghWingG)" stroke="#fef08a" stroke-width="1.1"/>
          <path d="M8 -4 C2 -15 -7 -26 -14 -30 C-10 -19 -10 -11 -12 -3 Z" fill="#fef08a" opacity="0.45"/>
        </g>
        <g class="myth-wing-r">
          <path d="M12 3 C4 18 -8 36 -20 42 C-16 28 -18 20 -26 24 C-18 15 -14 8 -16 2 Z" fill="url(#simurghWingG)" stroke="#fef08a" stroke-width="1.1"/>
          <path d="M8 4 C2 15 -7 26 -14 30 C-10 19 -10 11 -12 3 Z" fill="#fef08a" opacity="0.45"/>
        </g>
        <g class="myth-tail">
          <path d="M-12 0 C-24 -7 -36 -6 -46 -11 C-38 -2 -38 2 -46 11 C-36 6 -24 7 -12 0 Z" fill="url(#simurghTailG)" stroke="#fde047" stroke-width="0.9"/>
          <path d="M-12 0 L-42 0" stroke="#fef08a" stroke-width="1.4" opacity="0.8"/>
        </g>
        <ellipse cx="4" cy="0" rx="16" ry="6.2" fill="url(#simurghWingG)" stroke="#fff7cc" stroke-width="1"/>
        <circle cx="19" cy="0" r="4.8" fill="#fbbf24" stroke="#78350f" stroke-width="0.9"/>
        <path d="M23 -1.6 L30 0 L23 1.6 Z" fill="#fef08a"/>
        <path d="M15 -2 L10 -6 M15 2 L10 6" stroke="#fde047" stroke-width="1.3" stroke-linecap="round"/>
      `
    },
    {
      id: "leviathan", name: "لویاتان اعماق", reward: 360, domain: "sea",
      x: 2040, y: 1380, homeX: 2040, homeY: 1380, radius: 280, speed: 26,
      shadowOffset: [4, 7],
      shadowSvg: `<ellipse cx="-4" cy="0" rx="34" ry="12" fill="#020a14" opacity="0.48"/>`,
      bodySvg: `
        <path d="M16 -12 Q-6 -24 -36 -18 M16 12 Q-6 24 -36 18" fill="none" stroke="#7fe3dc" stroke-width="2" stroke-linecap="round" opacity="0.48"/>
        <path d="M26 -5 Q35 0 26 5" fill="none" stroke="#e0f7fa" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
        <g class="myth-tail">
          <path d="M-14 0 C-26 -5 -36 5 -48 -1 L-58 -12 L-51 0 L-58 12 L-48 1 C-36 -5 -26 5 -14 0 Z" fill="url(#levSpineG)" stroke="#38bdf8" stroke-width="1.1"/>
        </g>
        <path d="M10 -7 L-4 -25 L-9 -7 M10 7 L-4 25 L-9 7" fill="#1e293b" stroke="#67e8f9" stroke-width="1" opacity="0.9"/>
        <path d="M32 0 C22 -12 4 -13 -18 -7 L-24 0 L-18 7 C4 13 22 12 32 0 Z" fill="url(#levSpineG)" stroke="#67e8f9" stroke-width="1.2"/>
        <path d="M22 0 L12 -3 L4 0 L-5 -2.5 L-14 0" fill="none" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round" opacity="0.78"/>
        <circle cx="22" cy="-3.5" r="1.8" fill="#f43f5e"/><circle cx="22" cy="3.5" r="1.8" fill="#f43f5e"/>
      `
    },
    {
      id: "jade_wyrm", name: "اژدهای یشم", reward: 380, domain: "air",
      x: 3740, y: 660, homeX: 3740, homeY: 660, radius: 260, speed: 36,
      shadowOffset: [24, 28],
      shadowSvg: `<path d="M24 0 L2 -32 L-12 -10 L-40 0 L-12 10 L2 32 Z" fill="#030d14" opacity="0.34"/>`,
      bodySvg: `
        <g class="myth-wing-l">
          <path d="M10 -4 L4 -36 L-8 -28 L-16 -34 L-20 -18 L-12 -4 Z" fill="url(#wyrmWingG)" stroke="#a7f3d0" stroke-width="1.1"/>
          <path d="M6 -5 L3 -32 M1 -5 L-7 -26 M-5 -5 L-15 -30" stroke="#064e3b" stroke-width="1.2" opacity="0.65"/>
        </g>
        <g class="myth-wing-r">
          <path d="M10 4 L4 36 L-8 28 L-16 34 L-20 18 L-12 4 Z" fill="url(#wyrmWingG)" stroke="#a7f3d0" stroke-width="1.1"/>
          <path d="M6 5 L3 32 M1 5 L-7 26 M-5 5 L-15 30" stroke="#064e3b" stroke-width="1.2" opacity="0.65"/>
        </g>
        <g class="myth-tail">
          <path d="M-12 0 Q-28 -6 -44 0 L-50 -5 L-46 0 L-50 5 L-44 0 Q-28 6 -12 0 Z" fill="#047857" stroke="#6ee7b7" stroke-width="1"/>
        </g>
        <path d="M28 0 C20 -8 2 -9 -14 -5 L-18 0 L-14 5 C2 9 20 8 28 0 Z" fill="url(#wyrmWingG)" stroke="#d1fae5" stroke-width="1.1"/>
        <path d="M18 -3 L10 -10 M18 3 L10 10" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M16 0 L-12 0" stroke="#fde047" stroke-width="1.5" stroke-dasharray="3 3"/>
        <circle cx="22" cy="-2.2" r="1.4" fill="#fef08a"/><circle cx="22" cy="2.2" r="1.4" fill="#fef08a"/>
      `
    },
    {
      id: "crystal_stag", name: "گوزن بلورین", reward: 290, domain: "land",
      x: 705, y: 695, homeX: 705, homeY: 695, radius: 190, speed: 16,
      shadowOffset: [5, 6],
      shadowSvg: `<ellipse cx="0" cy="0" rx="16" ry="8" fill="#03120c" opacity="0.42"/>`,
      bodySvg: `
        <ellipse cx="0" cy="0" rx="18" ry="10" fill="#67e8f9" opacity="0.16"/>
        <ellipse cx="-2" cy="0" rx="13" ry="6.2" fill="url(#stagCoatG)" stroke="#0284c7" stroke-width="1"/>
        <ellipse cx="4" cy="0" rx="6" ry="4.5" fill="#ffffff" opacity="0.65"/>
        <path d="M-15 0 L-20 -2 L-19 0 L-20 2 Z" fill="#e0f2fe"/>
        <g class="myth-head">
          <ellipse cx="13" cy="0" rx="5.2" ry="3.4" fill="#f0f9ff" stroke="#0369a1" stroke-width="0.9"/>
          <path d="M12 -3 L20 -13 M16 -8 L24 -10 M15 -6 L17 -15 M12 3 L20 13 M16 8 L24 10 M15 6 L17 15" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>
          <path d="M12 -3 L20 -13 M12 3 L20 13" fill="none" stroke="#7dd3fc" stroke-width="0.9" stroke-linecap="round"/>
        </g>
      `
    }
  ];

  const mythics = MYTHIC_DEFS.map(def => {
    const outer = add("g", { class: "mythic-creature", "data-mythic": def.id, transform: `translate(${def.x} ${def.y})`, style: "cursor:pointer" }, mythicLayer);
    add("circle", { r: 44, fill: "transparent" }, outer);
    const sh = add("g", { transform: `translate(${def.shadowOffset[0]} ${def.shadowOffset[1]})` }, outer);
    sh.innerHTML = def.shadowSvg;
    const body = add("g", {}, outer);
    body.innerHTML = def.bodySvg;
    return { ...def, el: outer, shEl: sh, bodyEl: body, ang: rand() * Math.PI * 2, alive: true };
  });

  overlay.insertBefore(root, overlay.firstChild);

  let wind = { dx: 1, dy: 0 };
  function setWind(dx, dy, strength = 1) {
    wind = { dx, dy };
    const el = document.documentElement;
    el.style.setProperty("--wind-x", (dx * 4.0 * strength).toFixed(2) + "px");
    el.style.setProperty("--wind-y", (dy * 2.6 * strength).toFixed(2) + "px");
    el.style.setProperty("--wave-x", (dx * 26 * strength).toFixed(1) + "px");
    el.style.setProperty("--wave-y", (dy * 16 * strength).toFixed(1) + "px");
  }
  setWind(1, 0, 1);

  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min(0.08, (now - lastT) / 1000);
    if (dt >= 0.033 && !document.hidden) {
      lastT = now;

      // Regrow chopped trees & respawn hunted herds
      for (const tr of trees) {
        if (!tr.alive && tr.regrowAt && now >= tr.regrowAt) {
          tr.alive = true; tr.regrowAt = 0;
          tr.el.style.opacity = ""; tr.shadowEl.style.opacity = "";
        }
      }
      for (const h of landHerds) {
        if (!h.alive) {
          if (h.respawnAt && now >= h.respawnAt) {
            h.alive = true; h.respawnAt = 0;
            h.x = h.homeX; h.y = h.homeY;
            h.el.style.display = "";
          }
          continue;
        }
        h.turn -= dt;
        if (h.turn <= 0) { h.ang += (rand() - 0.5) * 1.4; h.turn = 2.5 + rand() * 4; }
        const nx = h.x + Math.cos(h.ang) * h.speed * dt, ny = h.y + Math.sin(h.ang) * h.speed * dt;
        if (isSafeLand(nx, ny, 24)) { h.x = nx; h.y = ny; }
        else h.ang += Math.PI * (0.75 + rand() * 0.5);
        h.el.setAttribute("transform", `translate(${h.x.toFixed(1)} ${h.y.toFixed(1)}) rotate(${(h.ang * 180 / Math.PI).toFixed(1)})`);
      }

      for (const w of seaCreatures) {
        w.vx = w.vx * 0.93 + wind.dx * w.speed * 0.07;
        w.vy = w.vy * 0.93 + wind.dy * w.speed * 0.07;
        const nx = w.x + w.vx * dt, ny = w.y + w.vy * dt;
        if (nx < 60 || nx > W - 60 || ny < 60 || ny > H - 60 || !isSafeWater(nx, ny, 44)) {
          w.vx = -w.vx + (rand() - 0.5) * 14;
          w.vy = -w.vy + (rand() - 0.5) * 14;
        } else { w.x = nx; w.y = ny; }
        w.el.setAttribute("transform", `translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) rotate(${(Math.atan2(w.vy, w.vx) * 180 / Math.PI).toFixed(1)})`);
      }

      for (const b of birds) {
        const vx = Math.cos(b.ang) * b.speed + wind.dx * 8, vy = Math.sin(b.ang) * b.speed + wind.dy * 8;
        b.x += vx * dt; b.y += vy * dt;
        if (b.x < 40) b.x = W - 45; else if (b.x > W - 40) b.x = 45;
        if (b.y < 40) b.y = H - 45; else if (b.y > H - 40) b.y = 45;
        b.el.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${(Math.atan2(vy, vx) * 180 / Math.PI + 90).toFixed(1)})`);
      }

      for (const m of mythics) {
        if (!m.alive) continue;
        m.ang += dt * (m.domain === "air" ? 0.34 : 0.22);
        const tx = m.homeX + Math.cos(m.ang) * m.radius * 0.72;
        const ty = m.homeY + Math.sin(m.ang * 1.25) * m.radius * 0.52;
        const dx = tx - m.x, dy = ty - m.y;
        const d = Math.hypot(dx, dy) || 1;
        const nx = m.x + (dx / d) * m.speed * dt, ny = m.y + (dy / d) * m.speed * dt;
        const ok = m.domain === "air" || (m.domain === "sea" ? isSafeWater(nx, ny, 38) : isSafeLand(nx, ny, 22));
        if (ok) { m.x = nx; m.y = ny; }
        else m.ang += 1.2;
        const deg = Math.atan2(dy, dx) * 180 / Math.PI;
        m.el.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`);
        m.bodyEl.setAttribute("transform", `rotate(${deg.toFixed(1)})`);
        m.shEl.setAttribute("transform", `translate(${m.shadowOffset[0]} ${m.shadowOffset[1]}) rotate(${deg.toFixed(1)})`);
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  window.MeridianNature = {
    setWind,
    trees,
    herds: landHerds,
    mythics,
    chopTree(id) {
      const tr = trees.find(x => x.id === id);
      if (!tr || !tr.alive) return false;
      tr.alive = false;
      tr.regrowAt = performance.now() + 26000;
      tr.el.style.opacity = "0.14";
      tr.shadowEl.style.opacity = "0.06";
      return true;
    },
    huntHerd(id) {
      const h = landHerds.find(x => x.id === id);
      if (!h || !h.alive) return false;
      h.alive = false;
      h.respawnAt = performance.now() + 22000;
      h.el.style.display = "none";
      return true;
    },
    markMythicHunted(id) {
      const m = mythics.find(x => x.id === id);
      if (m) { m.alive = false; m.el.style.display = "none"; }
    },
    resetMythics() {
      for (const m of mythics) { m.alive = true; m.el.style.display = ""; }
    }
  };
})();
