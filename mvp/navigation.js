(function(root, factory){
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.MeridianNavigation = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function(){
  "use strict";
  const WORLD = (typeof window !== "undefined" && window.MERIDIAN_WORLD) ? window.MERIDIAN_WORLD : null;
  const W = WORLD ? WORLD.width : 4096;
  const H = WORLD ? WORLD.height : 2048;
  const POLYGONS = WORLD ? WORLD.landPolygons : [];
  const COUNTRIES = WORLD ? WORLD.countries : [];
  const COUNTRY_BY_ID = new Map(COUNTRIES.map(c => [c.id, c]));

  const SIZE = 32;
  const COLS = Math.ceil(W / SIZE);
  const ROWS = Math.ceil(H / SIZE);

  function pointIn(px, py, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function landAt(x, y) {
    if (x < 0 || x > W || y < 0 || y > H) return true;
    for (let i = 0; i < POLYGONS.length; i++) {
      if (pointIn(x, y, POLYGONS[i].points)) return true;
    }
    return false;
  }

  const water = new Uint8Array(COLS * ROWS);
  const costPenalty = new Float32Array(COLS * ROWS);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const cx = x * SIZE + SIZE * 0.5, cy = y * SIZE + SIZE * 0.5;
      if (!landAt(cx, cy)) water[y * COLS + x] = 1;
    }
  }
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const idx = y * COLS + x;
      if (!water[idx]) continue;
      let nearLand = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || !water[ny * COLS + nx]) nearLand++;
        }
      }
      costPenalty[idx] = nearLand > 0 ? 1.55 : 1.0;
    }
  }

  function clearWaterSegment(a, b, step = 10) {
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(2, Math.ceil(dist / step));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (landAt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
    }
    return true;
  }

  const dockCache = new Map();
  function dockForCountry(countryId) {
    if (dockCache.has(countryId)) return dockCache.get(countryId);
    const c = COUNTRY_BY_ID.get(countryId);
    if (!c) return null;
    const dock = findNearestWaterPoint(c.x, c.y, 460);
    dockCache.set(countryId, dock);
    return dock;
  }

  function findNearestWaterPoint(sx, sy, maxRadius = 460) {
    if (!landAt(sx, sy)) return { x: sx, y: sy };
    for (let r = 20; r <= maxRadius; r += 16) {
      const steps = Math.max(12, Math.round((2 * Math.PI * r) / 28));
      let best = null, bestScore = Infinity;
      for (let k = 0; k < steps; k++) {
        const ang = (k / steps) * Math.PI * 2;
        const px = sx + Math.cos(ang) * r, py = sy + Math.sin(ang) * r;
        if (px < 16 || px > W - 16 || py < 16 || py > H - 16) continue;
        if (!landAt(px, py)) {
          const openBonus = (!landAt(px + 14, py) && !landAt(px - 14, py) && !landAt(px, py + 14) && !landAt(px, py - 14)) ? 0 : 14;
          const sc = r + openBonus;
          if (sc < bestScore) { bestScore = sc; best = { x: Math.round(px), y: Math.round(py) }; }
        }
      }
      if (best) return best;
    }
    return null;
  }

  function nearestWaterCell(p) {
    const cx = Math.floor(p.x / SIZE), cy = Math.floor(p.y / SIZE);
    let best = -1, bestD = Infinity;
    for (let r = 0; r <= 6; r++) {
      for (let y = Math.max(0, cy - r); y <= Math.min(ROWS - 1, cy + r); y++) {
        for (let x = Math.max(0, cx - r); x <= Math.min(COLS - 1, cx + r); x++) {
          const id = y * COLS + x;
          if (!water[id]) continue;
          const q = { x: x * SIZE + SIZE * 0.5, y: y * SIZE + SIZE * 0.5 };
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < bestD && clearWaterSegment(p, q, 10)) { bestD = d; best = id; }
        }
      }
      if (best >= 0) return best;
    }
    return best;
  }

  function smoothCurve(pts, samplesPerSeg = 6) {
    if (pts.length <= 2) return pts;
    const out = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const segDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const steps = Math.max(2, Math.min(samplesPerSeg, Math.ceil(segDist / 65)));
      let segOk = true;
      const cand = [];
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
        const y = 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
        if (i > 0 && i < pts.length - 2 && landAt(x, y)) { segOk = false; break; }
        cand.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
      }
      if (segOk) out.push(...cand);
      else out.push(p2);
    }
    return out;
  }

  function aStarWater(startCell, goalCell) {
    const N = COLS * ROWS;
    const gScore = new Float32Array(N); gScore.fill(1e9);
    const parent = new Int32Array(N); parent.fill(-1);
    const closed = new Uint8Array(N);
    const gx = goalCell % COLS, gy = Math.floor(goalCell / COLS);
    const heapNodes = [startCell], heapF = [0];
    gScore[startCell] = 0;

    const push = (node, f) => {
      let i = heapNodes.length;
      heapNodes.push(node); heapF.push(f);
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heapF[p] <= heapF[i]) break;
        const tn = heapNodes[p]; heapNodes[p] = heapNodes[i]; heapNodes[i] = tn;
        const tf = heapF[p]; heapF[p] = heapF[i]; heapF[i] = tf;
        i = p;
      }
    };
    const pop = () => {
      const top = heapNodes[0];
      const lastN = heapNodes.pop(), lastF = heapF.pop();
      if (heapNodes.length) {
        heapNodes[0] = lastN; heapF[0] = lastF;
        let i = 0, len = heapNodes.length;
        while (true) {
          let l = i * 2 + 1, r = l + 1, sm = i;
          if (l < len && heapF[l] < heapF[sm]) sm = l;
          if (r < len && heapF[r] < heapF[sm]) sm = r;
          if (sm === i) break;
          const tn = heapNodes[sm]; heapNodes[sm] = heapNodes[i]; heapNodes[i] = tn;
          const tf = heapF[sm]; heapF[sm] = heapF[i]; heapF[i] = tf;
          i = sm;
        }
      }
      return top;
    };

    const DIRS = [[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[1,1,1.4142]];
    while (heapNodes.length) {
      const cur = pop();
      if (cur === goalCell) break;
      if (closed[cur]) continue;
      closed[cur] = 1;
      const cx = cur % COLS, cy = Math.floor(cur / COLS), baseG = gScore[cur];
      for (let d = 0; d < 8; d++) {
        const dx = DIRS[d][0], dy = DIRS[d][1], stepC = DIRS[d][2];
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
        const ni = ny * COLS + nx;
        if (!water[ni] || closed[ni]) continue;
        if (dx !== 0 && dy !== 0 && (!water[cy * COLS + nx] || !water[ny * COLS + cx])) continue;
        const ng = baseG + stepC * costPenalty[ni];
        if (ng < gScore[ni]) { gScore[ni] = ng; parent[ni] = cur; push(ni, ng + Math.hypot(nx - gx, ny - gy)); }
      }
    }
    if (parent[goalCell] === -1 && startCell !== goalCell) return null;
    const raw = [];
    for (let cur = goalCell; cur !== -1; cur = parent[cur]) {
      raw.push({ x: (cur % COLS) * SIZE + SIZE * 0.5, y: Math.floor(cur / COLS) * SIZE + SIZE * 0.5 });
      if (cur === startCell) break;
    }
    raw.reverse();
    return raw;
  }

  function stringPull(pts) {
    if (pts.length <= 2) return pts;
    const out = [pts[0]];
    let i = 0;
    while (i < pts.length - 1) {
      let best = i + 1;
      for (let j = pts.length - 1; j > i + 1; j--) {
        if (clearWaterSegment(pts[i], pts[j], 10)) { best = j; break; }
      }
      out.push(pts[best]);
      i = best;
    }
    return out;
  }

  function routeSeaPoints(fromPt, toPt) {
    const da = findNearestWaterPoint(fromPt.x, fromPt.y, 460);
    const db = findNearestWaterPoint(toPt.x, toPt.y, 460);
    if (!da || !db) return null;
    let waterPts;
    if (clearWaterSegment(da, db, 12)) waterPts = [da, db];
    else {
      const sc = nearestWaterCell(da), gc = nearestWaterCell(db);
      if (sc < 0 || gc < 0) return null;
      const raw = aStarWater(sc, gc);
      if (!raw) return null;
      waterPts = stringPull([da, ...raw, db]);
    }
    const smoothed = smoothCurve(waterPts, 6);
    let distance = 0;
    for (let i = 1; i < smoothed.length; i++) distance += Math.hypot(smoothed[i].x - smoothed[i - 1].x, smoothed[i].y - smoothed[i - 1].y);
    return { points: smoothed, distance: Math.round(distance), kind: "sea" };
  }

  const routeCache = new Map();
  function route(fromId, toId) {
    if (fromId === toId) return null;
    const key = fromId + ">" + toId;
    if (routeCache.has(key)) return routeCache.get(key);
    const a = COUNTRY_BY_ID.get(fromId), b = COUNTRY_BY_ID.get(toId);
    if (!a || !b) return null;
    const res = routeSeaPoints({ x: a.x, y: a.y }, { x: b.x, y: b.y });
    if (res) routeCache.set(key, res);
    return res;
  }

  function routeLand(fromId, toId) {
    if (fromId === toId) return null;
    const a = COUNTRY_BY_ID.get(fromId), b = COUNTRY_BY_ID.get(toId);
    if (!a || !b || a.isIsland || b.isIsland || a.continent !== b.continent) return null;
    const distMap = new Map([[fromId, 0]]), prev = new Map(), open = [fromId], visited = new Set();
    while (open.length) {
      open.sort((u, v) => (distMap.get(u) + Math.hypot(COUNTRY_BY_ID.get(u).x - b.x, COUNTRY_BY_ID.get(u).y - b.y))
        - (distMap.get(v) + Math.hypot(COUNTRY_BY_ID.get(v).x - b.x, COUNTRY_BY_ID.get(v).y - b.y)));
      const curId = open.shift();
      if (curId === toId) break;
      if (visited.has(curId)) continue;
      visited.add(curId);
      const cur = COUNTRY_BY_ID.get(curId), baseD = distMap.get(curId);
      for (const nid of (cur.neighbors || [])) {
        if (visited.has(nid)) continue;
        const nb = COUNTRY_BY_ID.get(nid);
        if (!nb) continue;
        const nd = baseD + Math.hypot(nb.x - cur.x, nb.y - cur.y);
        if (!distMap.has(nid) || nd < distMap.get(nid)) { distMap.set(nid, nd); prev.set(nid, curId); open.push(nid); }
      }
    }
    if (!prev.has(toId)) return null;
    const chain = [];
    for (let cur = toId; cur; cur = prev.get(cur)) {
      const c = COUNTRY_BY_ID.get(cur);
      chain.push({ x: c.x, y: c.y, id: c.id });
      if (cur === fromId) break;
    }
    chain.reverse();
    let total = 0;
    for (let i = 1; i < chain.length; i++) total += Math.hypot(chain[i].x - chain[i - 1].x, chain[i].y - chain[i - 1].y);
    return { points: chain, distance: Math.round(total), kind: "land", hops: chain.length - 1 };
  }

  return { route, routeSeaPoints, routeLand, dockFor: dockForCountry, findNearestWaterPoint, isLandPoint: landAt, isNavigableSegment: clearWaterSegment, landPolygons: POLYGONS, grid: { size: SIZE, cols: COLS, rows: ROWS } };
});
