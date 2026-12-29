// The past of the page "Flow" on its table: every card there ever was, flying from place to place at the moment it really moved (OW-Q340).
// Hundreds of cards are drawn in a few calls: one body for each metal, one sheet with all faces. Whoever takes a card into the hand gets a whole one, made by flowscene.js.
// Hapa Overwatch, (c) 2026 Hapa.ai / Calder Wong. Additional terms: LICENSE-ADDITIONS.md. SPDX-License-Identifier: AGPL-3.0-or-later
import * as THREE from '../vendor/three/three.module.min.js';
import { LOOPS } from './loops.js'; import { CARD } from './cardshell.js';
import { front, H, LIGHTS, plate, REPO, W } from './flowface.js';
import { beats, most, spread, stateAt, until } from './flowpast.js';

const SHEET = 4096, FACE = `attribute vec4 aSpot; attribute float aDim; varying vec2 vUv; varying float vDim; void main(){ vUv = aSpot.xy + uv*aSpot.zw; vDim = aDim; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }`, SHOW = `uniform sampler2D uMap; varying vec2 vUv; varying float vDim; void main(){ gl_FragColor = vec4(texture2D(uMap, vUv).rgb*vDim, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const alloyOf = (i) => (i.kind === 'build' ? 'gold' : i.kind === 'play' ? 'silver' : i.kind === 'branch' ? 'bronze' : 'black'), damp = (rate, dt) => 1 - Math.exp(-rate * dt);

/** `kit` is what flowscene.js lends: its world, its metals, its trays and its strips of light. */
export function replay(past, kit, { still = false, names, films: most2 = 24 }) {
  const { world, own, tex, lay, tray, flow, body, metal, lineOf, filmOf, FILM, X, TRAY, ROW, GAP, LEAN } = kit, items = past.items, times = beats(items), max = most(items, times), repos = past.repos.filter((r) => items.some((i) => i.repo === r.id)), lanes = new Map(); let z = 0;
  for (const r of repos) { const m = max[r.id] || { flight: 0, dev: 0, nightly: 0 }, rows = Math.max(m.flight > 6 || m.nightly ? 2 : 1, Math.min(3, Math.ceil(m.dev / 24))); lanes.set(r.id, { r, z, rows, mid: z + (rows - 1) * ROW / 2 }); z += rows * ROW + GAP; }
  const deep = z - GAP; tray(...TRAY.dev, -.86, deep - .52, 'silver', LIGHTS.main); tray(...TRAY.night, -.86, deep - .52, 'gold', LIGHTS.nightly);
  lay('On their way', 'branches', '#fff5dc', X.flight - .5, -2.12, 5.6); lay('Main line', 'taken in', '#fff5dc', X.main - .55, -2.12, 5.6); lay('Nightly', 'played every evening', LIGHTS.nightly, TRAY.night[0], -2.12, 5.6);
  const hour = (t) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), early = lay('In the main line', past.since ? `and in no build yet. Dev-Test began on ${hour(past.since)}` : 'and in no build yet', LIGHTS.main, TRAY.dev[0] + 1.6, -2.12, 8.2, { width: 1500 }), late = lay('Dev-Test', 'everything new, together', LIGHTS.main, TRAY.dev[0] + 1.6, -2.12, 8.2, { width: 1500 });
  /** A number that lies on the table and changes. */
  const number = (word, x, at) => { let was = null, mesh = null; return (n, y) => { if (n !== was) { was = n; if (mesh) { world.remove(mesh); mesh.geometry.dispose(); mesh.material.map.dispose(); mesh.material.dispose(); mesh = null; } if (n) { mesh = new THREE.Mesh(new THREE.PlaneGeometry(.8, .58), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(plate(String(n), word, '#fff5dc', { width: 220, height: 160, align: 'center' })), transparent: true, depthWrite: false, toneMapped: false })); mesh.material.map.colorSpace = THREE.SRGBColorSpace; mesh.rotation.x = -Math.PI / 2; mesh.renderOrder = 2; world.add(mesh); own({ dispose() { mesh?.geometry.dispose(); mesh?.material.map.dispose(); mesh?.material.dispose(); } }); } } if (mesh) mesh.position.set(x, y + .014, at); }; };
  const PILE = 10, slabs = new THREE.InstancedMesh(body.body, metal.black, Math.max(1, lanes.size * PILE * 2)); slabs.frustumCulled = false; world.add(slabs); own(slabs); let slab = 0; const dummy = new THREE.Object3D(), none = new THREE.Matrix4().makeScale(0, 0, 0);
  const pile = (x, at, word) => { const first = slab, tag = number(word, x, at + .02); slab += PILE; let was = -1; return (n) => { const k = n ? Math.min(PILE, Math.ceil(n / 5)) : 0; if (k !== was) { was = k; for (let i = 0; i < PILE; i++) { if (i >= k) slabs.setMatrixAt(first + i, none); else { dummy.position.set(x, .05 + i * .062, at); dummy.rotation.set(-Math.PI / 2, 0, ((i * 37) % 11 - 5) * .008); dummy.scale.set(.86, .62, 1); dummy.updateMatrix(); slabs.setMatrixAt(first + i, dummy.matrix); } } slabs.instanceMatrix.needsUpdate = true; } tag(n, .05 + Math.max(0, k - 1) * .062 + .034); }; };
  for (const l of lanes.values()) {
    const hue = REPO[l.r.id] || '#85ebef', wide = l.rows * ROW; lay(l.r.name, '', hue, X.name, l.mid + .1, 3.4, { width: 640 }); const strip = new THREE.Mesh(own(new THREE.PlaneGeometry(TRAY.dev[0] - X.name + .1, wide - .02)), own(new THREE.MeshBasicMaterial({ color: hue, transparent: true, opacity: .045, depthWrite: false }))); strip.rotation.x = -Math.PI / 2; strip.position.set((X.name + TRAY.dev[0]) / 2 - .1, .002, l.mid + .06); world.add(strip);
    l.main = pile(X.main, l.mid + .08, 'merged'); l.played = pile(X.night + 1.02, l.z + .08, 'played'); flow([[X.main + .5, l.mid + .1], [TRAY.dev[0] + .04, l.mid + .1]], hue, { alpha: .55, speed: .4 }); flow([[TRAY.dev[1] - .04, l.mid + .1], [TRAY.night[0] + .05, l.mid + .1]], LIGHTS.nightly, { alpha: .5, speed: .25 });
  }

  // ── All cards ──
  const count = {}; for (const i of items) count[alloyOf(i)] = (count[alloyOf(i)] || 0) + 1; const bodies = Object.fromEntries(Object.entries(count).map(([k, n]) => { const m = new THREE.InstancedMesh(body.body, metal[k], n); m.frustumCulled = false; world.add(m); own(m); return [k, m]; })), used = {};
  const rims = new THREE.InstancedMesh(own(body.line.clone().translate(0, 0, CARD.depth / 2 + .008)), own(lineOf('#ffffff', .8)), items.length); rims.frustumCulled = false; rims.setColorAt(0, new THREE.Color()); world.add(rims); own(rims);
  // The sheet: as large as it can be with at most two of them.
  let tile = 204; for (const w of [204, 160, 128, 100]) { tile = w; if (items.length <= 2 * Math.floor(SHEET / w) * Math.floor(SHEET / Math.round(w * H / W))) break; } const tall = Math.round(tile * H / W), cols = Math.floor(SHEET / tile), per = cols * Math.floor(SHEET / tall), sheets = Array.from({ length: Math.ceil(items.length / per) }, (_, k) => {
    const n = Math.min(per, items.length - k * per), high = Math.ceil(n / cols) * tall, c = document.createElement('canvas'); c.width = SHEET; c.height = high; const t = tex(c), g = own(body.glass.clone().translate(0, 0, CARD.depth / 2 + .004)), spot = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), dim = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(.95), 1); g.setAttribute('aSpot', spot); g.setAttribute('aDim', dim); const m = new THREE.InstancedMesh(g, own(new THREE.ShaderMaterial({ vertexShader: FACE, fragmentShader: SHOW, uniforms: { uMap: { value: t } } })), n); m.frustumCulled = false; world.add(m); own(m); return { c, g: c.getContext('2d'), t, m, spot, dim, high };
  });
  const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + LEAN, 0, 0)), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), high = Math.sin(LEAN) * CARD.height / 2 + .03, color = new THREE.Color();
  const cards = items.map((i, k) => { const a = alloyOf(i), n = used[a] = (used[a] ?? -1) + 1, s = sheets[Math.floor(k / per)], j = k % per, x = (j % cols) * tile, y = Math.floor(j / cols) * tall; s.spot.setXYZW(j, (x + 1) / SHEET, 1 - (y + tall - 1) / s.high, (tile - 2) / SHEET, (tall - 2) / s.high); return { i, k, body: bodies[a], n, sheet: s, j, x, y, pos: new THREE.Vector3(), q: lean.clone(), size: 0, to: new THREE.Vector3(), state: null, shown: false, flash: 0, hover: 0, taken: false, tint: new THREE.Color(LIGHTS.main) }; }), by = new Map(cards.map((c) => [c.i.id, c]));
  /** A card as flowface.js draws it, for a moment. */
  const faceOf = (i, s) => ({ ...i, light: s?.light || 'main', zone: i.zone || s?.zone, state: s?.light, commits: i.count ? { length: i.count } : undefined, commit: i.commit || null });
  let drawn = 0; const paint = (n) => { const upto = Math.min(cards.length, drawn + n), dirty = new Set(); for (; drawn < upto; drawn++) { const c = cards[drawn], g = c.sheet.g; g.imageSmoothingQuality = 'high'; g.drawImage(front(faceOf(c.i, { light: '' }), { repo: names(c.i.repo), maker: c.i.who?.name }), c.x, c.y, tile, tall); dirty.add(c.sheet); if (c.i.loop) { const p = new Image(); p.onload = () => { const w = tile * .86, h = w * .77, cut = p.width - p.height * w / h; g.save(); g.beginPath(); g.roundRect(c.x + tile * .045, c.y + tall * .093, tile * .91, tall * .467, tile * .03); g.clip(); g.drawImage(p, cut / 2, 0, p.width - cut, p.height, c.x + tile * .045, c.y + tall * .093, tile * .91, tall * .467); g.restore(); c.sheet.t.needsUpdate = true; }; p.src = `${LOOPS}${c.i.loop.picture}`; } } if (drawn >= cards.length) for (const s of sheets) s.t.needsUpdate = true; else for (const s of dirty) s.t.needsUpdate = drawn % 120 < n; return drawn / cards.length; };

  let now = past.from, index = -1, count2 = null, first = true;
  const stand = (l) => [X.main, .5, l.mid + .1], night = (l) => [X.night + 1.02, .5, l.z + .1];
  /** Where a card belongs that lies nowhere at this moment: where it came from, or where it went. */
  function place() {
    const s = spread(items, now), sums = { flight: 0, main: 0, dev: 0, nightly: 0 }; for (const l of lanes.values()) {
      const got = s.lanes[l.r.id] || { flight: [], dev: [], nightly: [], main: 0, played: 0 }; l.main(got.main); l.played(got.played); sums.flight += got.flight.length; sums.main += got.main; sums.dev += got.dev.filter((i) => i.kind !== 'build').length; sums.nightly += got.played + got.nightly.filter((i) => i.kind === 'play').length;
      const row = (list, x0, x1, y, rows, fits) => { const each = Math.ceil(list.length / rows) > fits ? Math.ceil(list.length / rows) : fits, step = Math.min(1.03, (x1 - x0) / Math.max(1, each - 1)); list.forEach((i, k) => by.get(i.id).to.set(x0 + (k % each) * step, high + y + (step < .9 ? (k % each) * .004 : 0), l.z + Math.floor(k / each) * ROW)); };
      row(got.flight, X.flight, X.flight + 4.1, 0, l.rows, 5); row(got.dev, X.dev, X.dev + 11.33, .05, l.rows, 12); const [b, ...p] = got.nightly; if (b) by.get(b.id).to.set(X.night, high + .05, l.z); p.forEach((i, k) => by.get(i.id).to.set(X.night + k * Math.min(1, 1.1 / Math.max(1, p.length - 1)), high + .05, l.z + (b?.kind === 'build' && l.rows > 1 ? ROW : 0)));
    }
    for (const c of cards) {
      const l = lanes.get(c.i.repo), st = s.states.get(c.i.id), was = c.state; c.state = st; const kind = c.i.kind, seen = Boolean(st?.zone) && (st.zone === 'flight' || st.zone === 'dev' || (st.zone === 'nightly' && (kind === 'build' || kind === 'play'))); if (st !== was && st?.zone && !first) c.flash = 1; c.tint.set(LIGHTS[st?.light] || LIGHTS.main);
      if (!seen) { const next = st || c.i.steps[0], z2 = st ? st.zone : null, into = z2 === 'play' && by.get(st.into); if (into) c.to.copy(into.to); else if (z2 === 'main') c.to.set(...stand(l)); else if (z2 === 'nightly') c.to.set(...night(l)); else if (!st && kind !== 'play' && kind !== 'build') c.to.set(...(next.zone === 'flight' ? [X.name + 1.6, .4, l.mid] : stand(l))); else if (!c.shown) c.to.set(kind === 'play' ? X.dev : X.night, 3.4, l.z); }
      if (seen && !c.shown && c.size < .02) { const from = kind === 'branch' ? [X.name + 1.6, .4, l.mid] : kind === 'feature' || kind === 'loose' ? stand(l) : [c.to.x, 3.6, c.to.z]; c.pos.set(...from); if (first || still) c.pos.copy(c.to); } c.shown = seen;
    }
    if (early) early.visible = !past.since || now < past.since; if (late) late.visible = !early.visible; count2 = sums; first = false;
  }
  // ── The films ──
  // While the clock runs, or somebody pulls at it, a card shows one still picture. As soon as it rests, the cards one sees get their films back, the nearest first (Calder, December 29, 2026).
  const REST = .3, LOOK = .5, films = new Map(), put = new THREE.Matrix4().makeTranslation(...FILM), eye2 = new THREE.Vector3(), looped = cards.filter((c) => c.i.loop); let rest = 0, look = 0; own({ dispose() { for (const f of films.values()) f.stop(); films.clear(); } });
  const drop = (c) => { films.get(c)?.stop(); films.delete(c); };
  function rolls(dt, { cam, calm, dim }) {
    if (still) return; rest = calm ? rest + dt : 0; if (!calm) { if (films.size) for (const c of [...films.keys()]) drop(c); look = 0; return; }
    if (rest > REST && (look -= dt) <= 0) {
      look = LOOK; const sees = looped.filter((c) => { if (!c.shown || c.taken || c.size < .5) return false; eye2.copy(c.seenAt).project(cam); return eye2.z < 1 && Math.abs(eye2.x) < 1.1 && Math.abs(eye2.y) < 1.1; }).map((c) => [cam.position.distanceToSquared(c.seenAt), c]).sort((a, b) => a[0] - b[0]).slice(0, most2).map((x) => x[1]), wanted = new Set(sees);
      for (const c of [...films.keys()]) if (!wanted.has(c)) drop(c); for (const c of sees) if (!films.has(c)) { const f = filmOf(c.i.loop); f.m.matrixAutoUpdate = false; world.add(f.m); films.set(c, f); }
    }
    for (const [c, f] of films) { if (c.taken || !c.shown) { drop(c); continue; } f.m.matrix.compose(c.seenAt, c.seenQ, scale.setScalar(c.seenSize || 1e-6)).multiply(put); f.skin.emissiveIntensity = dim ? .3 : .95; }
  }
  const m4 = new THREE.Matrix4(), scale = new THREE.Vector3(), at = new THREE.Vector3(), turn = new THREE.Quaternion(), ray2 = new THREE.Vector3();
  return {
    deep, times, by, names, faceOf, paint, get now() { return now; }, get counts() { return count2; }, state: (id) => by.get(id)?.state || null,
    set(t) { now = t; const k = until(times, t); if (k !== index) { index = k; place(); return true; } return false; },
    /** One picture: every card a little nearer to where it belongs. `eye` is the camera, for the card one points at. */
    step(dt, { cam, far, hover, dim, calm = false }) {
      const k = still ? 1 : damp(6.5, dt); for (const c of cards) {
        const gone = !c.shown, dx = c.to.x - c.pos.x, dz = c.to.z - c.pos.z, away = Math.hypot(dx, dz), h = hover === c && !dim ? 1 : 0; c.hover += (h - c.hover) * damp(14, dt); c.pos.x += dx * k; c.pos.z += dz * k; const lift = still ? 0 : Math.min(1.7, away * .34); c.pos.y += (c.to.y + lift - c.pos.y) * (still ? 1 : damp(10, dt)); const want = c.taken ? 0 : gone ? (away < .5 ? 0 : c.size) : 1; c.size += (want - c.size) * (still ? 1 : damp(gone ? 14 : 9, dt)); if (c.size < .004 && gone) c.size = 0; c.flash *= Math.exp(-dt * 1.7);
        turn.copy(gone && away < 1.5 ? flat : lean); c.q.slerp(turn, damp(8, dt)); at.copy(c.pos); turn.copy(c.q); if (c.hover > .002) { at.y += c.hover * 1.1; at.z += c.hover * (c.to.z < 1.6 ? 1.5 : .3); turn.slerp(cam.quaternion, c.hover * .6); } const size = c.size * (1 + c.hover * Math.min(2.4, far * .036) + c.flash * .1); m4.compose(at, turn, scale.setScalar(size || 1e-6)); c.body.setMatrixAt(c.n, m4); rims.setMatrixAt(c.k, m4); c.sheet.m.setMatrixAt(c.j, m4); c.sheet.dim.setX(c.j, (dim ? .3 : .92) + c.flash * .5); color.copy(c.tint).multiplyScalar((dim ? .2 : .55) + c.hover * .6 + c.flash * 1.6); rims.setColorAt(c.k, color); c.seenAt = at.clone(); c.seenQ = turn.clone(); c.seenSize = size;
      }
      for (const m of [...Object.values(bodies), rims, ...sheets.map((s) => s.m)]) m.instanceMatrix.needsUpdate = true; rims.instanceColor.needsUpdate = true; for (const s of sheets) s.dim.needsUpdate = true; rolls(dt, { cam, calm, dim });
    }, get films() { return [...films].map(([c, f]) => [c.i.id, f.m.visible && !f.v.paused]); },
    /** The card under the pointer, the nearest one first. */
    under(ray) { let best = null, near = Infinity; const n = new THREE.Vector3(), q = new THREE.Quaternion(); for (const c of cards) { if (!c.shown || c.size < .5 || c.taken) continue; n.set(0, 0, 1).applyQuaternion(c.seenQ); const d = n.dot(ray.direction); if (Math.abs(d) < 1e-5) continue; const t = ray2.copy(c.seenAt).sub(ray.origin).dot(n) / d; if (t < 0 || t > near) continue; ray2.copy(ray.direction).multiplyScalar(t).add(ray.origin).sub(c.seenAt).applyQuaternion(q.copy(c.seenQ).invert()); if (Math.abs(ray2.x) < CARD.width / 2 * c.seenSize && Math.abs(ray2.y) < CARD.height / 2 * c.seenSize) { best = c; near = t; } } return best; },
    asCard: (id, t = now) => { const c = by.get(id); return c ? faceOf(c.i, stateAt(c.i, t) || c.i.steps[0]) : null; },
  };
}
