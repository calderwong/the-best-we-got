// The clock of the playback on the page "Flow". No page and no picture in here, so it can be tested.
// Hapa Overwatch, (c) 2026 Hapa.ai / Calder Wong. Additional terms: LICENSE-ADDITIONS.md. SPDX-License-Identifier: AGPL-3.0-or-later
export const PACES = [.5, 1, 2, 4], HOUR = 3_600_000, QUIET = 40 * 60_000, HASTE = 8;
/** Every moment at which something moved, in order and once. */
export const beats = (items) => [...new Set(items.flatMap((i) => i.steps.map((s) => s.at)))].sort((a, b) => a - b);
/** How many of these lie at or before a moment. */
export function until(times, t) { let lo = 0, hi = times.length; while (lo < hi) { const m = (lo + hi) >> 1; if (times[m] <= t) lo = m + 1; else hi = m; } return lo; }
export const stateAt = (item, t) => { const s = item.steps; let k = s.length - 1; while (k >= 0 && s[k].at > t) k--; return k < 0 ? null : s[k]; };
/** Where the clock stands `dt` seconds later. One second is one hour at pace 1. Where nothing moves for a long time it hurries, and it never leaps over a movement. */
export function onward(times, t, dt, pace, end) { let left = dt; for (let guard = 0; left > 1e-9 && t < end && guard < 400; guard++) { const next = times[until(times, t)] ?? end, last = times[until(times, t) - 1] ?? t, quiet = next - last > QUIET, speed = HOUR * pace * (quiet ? HASTE : 1), need = (next - t) / speed / 1; if (need > left) return Math.min(end, t + left * speed); left -= need; t = next; } return Math.min(end, t); }
export const quietAt = (times, t) => { const k = until(times, t); return k > 0 && k < times.length && times[k] - times[k - 1] > QUIET; };
/** How many seconds it takes from here to the end. */
export function lasts(times, t, pace, end) { let ms = 0, was = t; for (let k = until(times, t); k <= times.length; k++) { const next = times[k] ?? end; if (next <= was) continue; const gap = next - (times[k - 1] ?? was) > QUIET; ms += (next - was) / (HOUR * pace * (gap ? HASTE : 1)); was = next; } return Math.round(ms); }
/** How much moved, in `n` parts of the time, for the hills of the timeline. */
export function hills(items, from, to, n) { const out = Array.from({ length: n }, () => ({ flight: 0, main: 0, dev: 0, nightly: 0 })), w = (to - from) / n || 1; for (const i of items) for (const s of i.steps) { const z = s.zone === 'play' ? 'dev' : s.zone; if (z) out[Math.min(n - 1, Math.max(0, Math.floor((s.at - from) / w)))][z]++; } return out; }
/** The midnights in between, by the clock of this Mac. */
export function days(from, to) { const out = [], d = new Date(from); d.setHours(0, 0, 0, 0); for (d.setDate(d.getDate() + 1); d.getTime() < to; d.setDate(d.getDate() + 1)) out.push(d.getTime()); return out; }
const ORDER = { build: 0, play: 1 };
/** What lies where at a moment: the cards of each game in each place in their order, and how many went into the main line and into the build. */
export function spread(items, t) {
  const lanes = {}, states = new Map(), of = (r) => (lanes[r] ||= { flight: [], dev: [], nightly: [], main: 0, played: 0 }); for (const i of items) { const s = stateAt(i, t); states.set(i.id, s); if (!s?.zone) continue; const l = of(i.repo); if (s.zone === 'main') l.main++; else if (s.zone === 'nightly' && !['build', 'play'].includes(i.kind)) l.played++; else if (l[s.zone]) l[s.zone].push([i, since(i, t)]); }
  for (const l of Object.values(lanes)) for (const k of ['flight', 'dev', 'nightly']) l[k] = l[k].sort((a, b) => (ORDER[a[0].kind] ?? 2) - (ORDER[b[0].kind] ?? 2) || (k === 'flight' ? a[1] - b[1] : b[1] - a[1]) || (a[0].id < b[0].id ? -1 : 1)).map(([i]) => i); return { lanes, states };
}
/** Since when it lies where it is. */
function since(i, t) { let at = 0, zone = null; for (const s of i.steps) { if (s.at > t) break; if (s.zone !== zone) { at = s.at; zone = s.zone; } } return at; }
/** The most cards that ever lie in one place, for the size of the table. */
export function most(items, times) { const out = {}; for (const t of times) for (const [r, l] of Object.entries(spread(items, t).lanes)) { const m = (out[r] ||= { flight: 0, dev: 0, nightly: 0 }); for (const k of ['flight', 'dev']) m[k] = Math.max(m[k], l[k].length); m.nightly = Math.max(m.nightly, l.nightly.filter((i) => i.kind === 'play').length); } return out; }
