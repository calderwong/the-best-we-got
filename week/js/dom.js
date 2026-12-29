// Small helpers every place uses. Text is always set as text, so nothing that was said can turn into markup.
// Hapa Overwatch, (c) 2026 Hapa.ai / Calder Wong. Additional terms: LICENSE-ADDITIONS.md. SPDX-License-Identifier: AGPL-3.0-or-later
const unquest = (t) => t;
const SVG = new Set(['svg', 'g', 'path', 'circle', 'line', 'rect', 'text', 'polyline', 'title', 'defs', 'radialGradient', 'linearGradient', 'stop', 'tspan', 'ellipse', 'clipPath', 'image']);

/** h('button.btn.main', { onclick }, 'Say it') */
export function h(what, props, ...kids) {
  if (props === null || typeof props !== 'object' || props instanceof Node || Array.isArray(props)) { kids.unshift(props); props = {}; }
  const [tag, ...classes] = what.split('.'), el = SVG.has(tag) || tag === 'svg:a' ? document.createElementNS('http://www.w3.org/2000/svg', tag.replace('svg:', '')) : document.createElement(tag);
  if (classes.length) el.setAttribute('class', classes.join(' '));
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value); else if (key === 'class') el.setAttribute('class', [el.getAttribute('class'), value].filter(Boolean).join(' ')); else if (key === 'muted') el.muted = Boolean(value); else if (key === 'value' && 'value' in el) el.value = value; else if (key === 'checked') el.checked = value; else if (key === 'tip') tip(el, value); else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...kids.flat(Infinity).filter((k) => k !== null && k !== undefined && k !== false).map((k) => (k instanceof Node ? k : document.createTextNode(k)))); return el;
}
export const fill = (el, ...kids) => { el.replaceChildren(...kids.flat(Infinity).filter(Boolean)); return el; };
export const $ = (id) => document.getElementById(id);
const last = new Map();
/** A part that fills itself a moment later shows what it had until then. Without this a page that is drawn again falls together and jumps up and down. */
export const kept = (key, el) => { const old = last.get(key); last.delete(key); last.set(key, el); if (last.size > 300) last.delete(last.keys().next().value); if (old?.childNodes.length) el.replaceChildren(...[...old.childNodes].map((n) => n.cloneNode(true))); return el; };

/** One panel for all explanations. It can be a text, a function, or a function that makes a small card, and never covers the pointer. */
export function tip(el, text) {
  const box = $('tip'), show = (x, y) => { const of = typeof text === 'function' ? text() : text; if (of instanceof Node) { if (box.dataset.of !== of.dataset.of || box.hidden) box.replaceChildren(of); box.dataset.of = of.dataset.of || ''; } else { box.textContent = of; delete box.dataset.of; } if (!box.textContent) return; box.hidden = false; const r = box.getBoundingClientRect(); box.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - r.width - 8))}px`; box.style.top = `${y + 20 + r.height > innerHeight ? y - r.height - 12 : y + 18}px`; }, hide = () => { box.hidden = true; };
  el.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') show(e.clientX, e.clientY); }); el.addEventListener('pointerleave', hide); el.addEventListener('click', hide);
  el.addEventListener('focus', () => { if (el.matches(':focus-visible')) { const r = el.getBoundingClientRect(); show(r.left, r.bottom - 14); } }); el.addEventListener('blur', hide); return el;
}
export function note(text, { bad = false, action, run, stay = bad ? 9000 : 4200 } = {}) {
  const gone = () => box.remove(), box = h('div', { class: bad ? 'bad' : '' }, h('span', text), action && h('button.btn.low.push', { onclick: () => { gone(); run(); } }, action)); $('notes').append(box); const t = setTimeout(gone, stay); return () => { clearTimeout(t); gone(); };
}
export async function copy(text, said = 'Copied') { try { await navigator.clipboard.writeText(text); note(said); } catch { const t = h('textarea', { readonly: true }, text); note('The browser did not allow copying. It is marked here instead.', { bad: true }); $('notes').lastChild.append(t); t.select(); } }

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
export function ago(at, now = Date.now()) {
  if (!at) return 'never'; const d = now - Date.parse(at); if (d < MIN) return 'just now'; if (d < HOUR) return `${Math.floor(d / MIN)} min ago`; if (d < DAY) return `${Math.floor(d / HOUR)} h ago`;
  return d < 7 * DAY ? `${Math.floor(d / DAY)} d ago` : new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
export const exact = (at) => (at ? new Date(at).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' }) : 'Nobody knows when');
export const when = (at) => h('time', { datetime: at || undefined, tip: exact(at) }, ago(at));
export const many = (n, one, more = one + 's') => `${n === null || n === undefined ? 'an unknown number of' : n.toLocaleString('en-US')} ${n === 1 ? one : more}`;
export const cut = (s, n) => (s && s.length > n ? s.slice(0, n - 1).replace(/(?<=.{12})\s\S*$/, '').trimEnd() + '…' : s || '');
/** Text without its Markdown, for one line. */
export const bare = (s) => unquest(s).replace(/!?\[([^\]]*)\]\([^)\s]*\)/g, '$1').replace(/\*\*|[`_]/g, '').replace(/\s+/g, ' ').trim();
export const COLUMN = { backlog: 'Backlog', ready: 'Ready', in_progress: 'Moving', review: 'Waits for you', blocked: 'Blocked', done: 'Done' };
export const ORDER = ['backlog', 'ready', 'in_progress', 'review', 'blocked', 'done'];
