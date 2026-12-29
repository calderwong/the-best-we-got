// The body of a card, its metal and the light in the room. Taken from Hapa Card Foundation (table/rail.mjs and table/metal.mjs, MIT), so a card here looks like a card there: a tablet of brushed metal with a pane of glass on both sides.
// This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file,
// You can obtain one at https://mozilla.org/MPL/2.0/. From Hapa, (c) 2026 Hapa.ai / Calder Wong. SPDX-License-Identifier: MPL-2.0
import * as THREE from '../vendor/three/three.module.min.js';

export const CARD = { width: .92, height: 1.48, depth: .055, radius: .085, bezel: .03 };
/** Clockwise along a rounded rectangle, with how far along each point lies. */
function rim(w, h, r, steps) {
  const x = w / 2 - r, y = h / 2 - r, length = 4 * (x + y) + 2 * Math.PI * r, path = []; let far = 0;
  [[x, y], [-x, y], [-x, -y], [x, -y]].forEach(([cx, cy], q) => { for (let j = 0; j <= steps; j++) { const a = (q + j / steps) * Math.PI / 2; path.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, nx: Math.cos(a), ny: Math.sin(a), at: (far + r * j * Math.PI / (2 * steps)) / length }); } far += r * Math.PI / 2 + (q % 2 ? 2 * y : 2 * x); });
  path.push({ ...path[0], at: 1 }); return { path, length };
}
const made = (p, n, uv, index) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeBoundingSphere(); return g; };
/** Lies in XY and looks along +Z. The body, the glass opening with picture coordinates, and the thin line at the edge of the glass that carries the light. */
export function shell({ width, height, depth, radius, bezel }, steps = 8) {
  const { path, length } = rim(width, height, radius, steps), top = depth / 2, roll = Math.min(depth * .35, bezel * .66), side = []; for (const s of [1, -1]) for (let i = 0; i <= 5; i++) { const a = (s > 0 ? 1 - i / 5 : -i / 5) * Math.PI / 2; side.push({ out: -roll + roll * Math.cos(a), z: s * (top - roll) + roll * Math.sin(a), r: Math.cos(a), u: Math.sin(a) }); }
  const p = [], n = [], uv = [], ix = []; for (const q of path) for (let j = 0; j < side.length; j++) { const s = side[j], k = p.length / 3; p.push(q.x + s.out * q.nx, q.y + s.out * q.ny, s.z); n.push(s.r * q.nx, s.r * q.ny, s.u); uv.push(q.at * Math.round(length / .6), j / side.length); if (k >= side.length && j) ix.push(k - side.length - 1, k - side.length, k - 1, k - side.length, k, k - 1); }
  const cap = (z, up) => { const c = p.length / 3; p.push(0, 0, z); n.push(0, 0, up); uv.push(0, 0); path.forEach((q, i) => { const x = q.x - q.nx * roll, y = q.y - q.ny * roll; p.push(x, y, z); n.push(0, 0, up); uv.push(x, y); if (i) up > 0 ? ix.push(c, c + i, c + i + 1) : ix.push(c, c + i + 1, c + i); }); }; cap(top, 1); cap(-top, -1);
  const gp = [0, 0, 0], gn = [0, 0, 1], gu = [.5, .5], gi = [], lp = [], ln = [], lu = [], li = []; path.forEach((q, i) => { const x = q.x - q.nx * bezel, y = q.y - q.ny * bezel; gp.push(x, y, 0); gn.push(0, 0, 1); gu.push(.5 + x / (width - 2 * bezel), .5 + y / (height - 2 * bezel)); if (i) gi.push(0, i, i + 1); for (const k of [1.25, .6]) { lp.push(q.x - q.nx * bezel * k, q.y - q.ny * bezel * k, 0); ln.push(0, 0, 1); lu.push(q.at, k); } if (i) { const k = i * 2; li.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  return { body: made(p, n, uv, ix), glass: made(gp, gn, gu, gi), line: made(lp, ln, lu, li) };
}
/** A flat window with round corners for the film on a card. */
export function pane(w, h, r) { const { path } = rim(w, h, r, 6), p = [0, 0, 0], n = [0, 0, 1], u = [.5, .5], ix = []; path.forEach((q, i) => { p.push(q.x, q.y, 0); n.push(0, 0, 1); u.push(.5 + q.x / w, .5 + q.y / h); if (i) ix.push(0, i, i + 1); }); return made(p, n, u, ix); }
export const ALLOY = { bronze: 0xb5693f, silver: 0xb9cadb, gold: 0xf3b23f, black: 0x353e4b };

function brush() {
  let v = 41917; const chance = () => { v ^= v << 13; v ^= v >>> 17; v ^= v << 5; return (v >>> 0) / 4294967296; }, grid = (n, m) => { const l = Float32Array.from({ length: n * m }, () => chance() * 2 - 1), at = (i, j) => l[(j % m) * n + i % n], f = (x) => x * x * (3 - 2 * x); return (a, b) => { const x = a * n, y = b * m, i = Math.floor(x), j = Math.floor(y), p = f(x - i), q = f(y - j); return (1 - q) * ((1 - p) * at(i, j) + p * at(i + 1, j)) + q * ((1 - p) * at(i, j + 1) + p * at(i + 1, j + 1)); }; };
  const S = 256, a = grid(4, 122), b = grid(2, 31), c = grid(55, 110), tall = new Float32Array(S * S), color = new Uint8Array(S * S * 4), normal = new Uint8Array(S * S * 4), rough = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) { const x = (i % S) / S, y = Math.floor(i / S) / S; tall[i] = a(x, y) * .62 + b(x, y) * .28 + c(x, y) * .1; } const t = (x, y) => tall[((y + S) % S) * S + (x + S) % S];
  for (let i = 0; i < S * S; i++) { const x = i % S, y = Math.floor(i / S), k = 4 * i, dx = t(x - 1, y) - t(x + 1, y), dy = t(x, y - 1) - t(x, y + 1), l = 127.5 / Math.hypot(1, dx, dy); color[k] = color[k + 1] = color[k + 2] = Math.round(234 + 20 * tall[i]); rough[k] = rough[k + 1] = rough[k + 2] = Math.round(218 - 36 * tall[i]); normal[k] = Math.round(127.5 + dx * l); normal[k + 1] = Math.round(127.5 + dy * l); normal[k + 2] = Math.round(127.5 + l); color[k + 3] = rough[k + 3] = normal[k + 3] = 255; }
  const tex = (d, s) => { const m = new THREE.DataTexture(d, S, S); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.colorSpace = s ? THREE.SRGBColorSpace : THREE.NoColorSpace; m.minFilter = THREE.LinearMipmapLinearFilter; m.magFilter = THREE.LinearFilter; m.generateMipmaps = true; m.anisotropy = 8; m.needsUpdate = true; return m; }; return { map: tex(color, true), normalMap: tex(normal), roughnessMap: tex(rough) };
}
/** Softboxes around the table: one long, one warm, one cool. */
export function studio() {
  const w = 256, h = 128, d = new Uint16Array(w * h * 4), half = THREE.DataUtils.toHalfFloat, g = (x, s) => Math.exp(-(x * x) / (s * s));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = ((i + .5) / w - .5) * Math.PI * 2, b = ((j + .5) / h - .5) * Math.PI, x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b), strip = g(y - .54 + x * .24, .085) * (.58 + 2.8 * Math.abs(z) ** 4), warm = 4.8 * g(x + .58, .24) * g(y - .32, .65) * Math.max(0, -z), cool = 3.6 * g(x - .56, .18) * g(y + .22, .42) * Math.max(0, z), base = .012 + .04 * Math.max(0, y) + 2.5 * g(y - .92, .038) + strip + .36 * g(y + .76 + x * .23, .12) + .16 * g(y + .12, .072), k = (j * w + i) * 4; d[k] = half(base + warm + cool * .58); d[k + 1] = half(base * 1.04 + warm * .81 + cool * .84); d[k + 2] = half(base * 1.12 + warm * .62 + cool); d[k + 3] = half(1); }
  const e = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); e.mapping = THREE.EquirectangularReflectionMapping; e.minFilter = e.magFilter = THREE.LinearFilter; e.colorSpace = THREE.LinearSRGBColorSpace; e.needsUpdate = true; return e;
}
export function metals(env) { const maps = brush(), of = (color, more = {}) => new THREE.MeshStandardMaterial({ ...maps, envMap: env, color, roughness: .29, metalness: .985, envMapIntensity: .6, normalScale: new THREE.Vector2(.04, .04), ...more }); return { bronze: of(ALLOY.bronze), silver: of(ALLOY.silver), gold: of(ALLOY.gold), black: of(ALLOY.black, { envMapIntensity: 1.1 }), maps }; }

