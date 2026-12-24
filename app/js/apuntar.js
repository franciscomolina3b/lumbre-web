// Botón redondo del menú: escribe una frase y la app la coloca en su día. Todo ocurre en el dispositivo.
import { h, key, plus, parse, fmt, cap, today } from './util.js';
import { S, save, uid } from './store.js';
import { dialog, close, toast, catChoice, choice } from './ui.js';
import { part } from './forms.js';

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const flat = s => s.normalize('NFD').replace(/[\u0300-\u0302\u0304-\u036f]/g, '').normalize('NFC').toLowerCase();
export function understand(text, now = new Date()) {
  let s = ' ' + text.normalize('NFC').replace(/\s+/g, ' ').trim() + ' ', date, when, flag = false;
  // Busca sobre una copia sin acentos ni mayúsculas, de igual longitud, y recorta el original
  const take = (re, f) => { const m = re.exec(flat(s)); if (!m) return false; const rest = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)); if (!rest.replace(/[\s!.,]/g, '')) return false; if (f(m) === false) return false; s = rest.replace(/\s+/g, ' '); return true; };
  take(/ ?!+ $/, () => { flag = true; }); s = s.trimEnd() + ' ';
  take(/ (?:por la|esta|de la) (mañana|tarde|noche)(?=[ ,.])/, m => { when = { m: 'm', t: 't', n: 'n' }[m[1][0]]; if (/ esta /.test(m[0])) date = key(now); });
  take(/ algun dia(?=[ ,.])/, () => { date = null; }) ||
  take(/ (?:para )?pasado mañana(?=[ ,.])/, () => { date = key(plus(now, 2)); }) ||
  take(/ (?:para )?mañana(?=[ ,.])/, () => { date = key(plus(now, 1)); }) ||
  take(/ (?:para )?hoy(?=[ ,.])/, () => { date = key(now); }) ||
  take(new RegExp(' (?:para )?el (\\d{1,2})(?: de (' + MONTHS.join('|') + ')|/(\\d{1,2}))(?=[ ,.])'), m => {
    const d = +m[1], mo = m[2] ? MONTHS.indexOf(m[2]) : +m[3] - 1; let x = new Date(now.getFullYear(), mo, d); if (mo < 0 || mo > 11 || x.getDate() !== d) return false;
    if (key(x) < key(now)) x = new Date(now.getFullYear() + 1, mo, d); date = key(x); }) ||
  take(new RegExp(' (?:para )?(?:el |este )(?:proximo )?(' + DAYS.map(flat).join('|') + ')(?=[ ,.])'), m => { const n = DAYS.map(flat).indexOf(m[1]); date = key(plus(now, (n - now.getDay() + 7) % 7 || 7)); });
  const name = s.replace(/^[\s,.]+|[\s,]+$/g, ''); if (date === undefined) date = key(now);
  return { name: name && cap(name).slice(0, 80), date, part: when || (date === key(now) ? part() : 'm'), flag };
}
export function apuntar(ctx) {
  const seen = h('p', { class: 'seen', 'aria-live': 'polite' }), box = h('textarea', { class: 'say jot', rows: 3, maxlength: 600, 'aria-label': 'Qué quieres apuntar', placeholder: 'Mañana por la tarde llamar a Ana' });
  const f = h('form', { onsubmit: e => { e.preventDefault(); const t = box.value.trim(); if (!t) { box.focus(); return; } const v = Object.fromEntries(new FormData(f)); close();
    if (v.kind === 'diario') { const k = today(); S.journal[k] = ((S.journal[k] ? S.journal[k] + '\n' : '') + t).slice(0, 6000); save(); ctx.refresh(); toast('Guardado en tu diario de hoy'); return; }
    const u = understand(t); S.tasks.push({ id: uid(), done: null, cat: v.cat, ...u }); save(); ctx.refresh(); toast(where(u)); } },
    box, seen, choice('Guardar en', 'kind', [{ id: 'tarea', name: 'Tareas' }, { id: 'diario', name: 'Diario' }], 'tarea'), h('div', { class: 'areas' }, catChoice('mente')), h('div', { class: 'acts' }, h('button', { class: 'btn main' }, 'Guardar'), h('button', { type: 'button', class: 'btn', onclick: close }, 'Cancelar')));
  const where = u => (!u.date ? 'Algún día' : (u.date === today() ? 'Hoy' : u.date === key(plus(new Date(), 1)) ? 'Mañana' : cap(fmt(parse(u.date), { weekday: 'long', day: 'numeric', month: 'long' }))) + ', ' + { m: 'por la mañana', t: 'por la tarde', n: 'por la noche' }[u.part]) + (u.flag ? ', importante' : '') + ': ' + u.name;
  const show = () => { const d = new FormData(f).get('kind') === 'diario'; f.querySelector('.areas').hidden = d; const t = box.value.trim(); seen.textContent = d ? 'Se añadirá a la página de hoy.' : t ? where(understand(t)) : 'Di cuándo con tus palabras: «el viernes», «esta noche», «algún día».'; };
  f.addEventListener('input', show); box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && new FormData(f).get('kind') === 'tarea') { e.preventDefault(); f.requestSubmit(); } });
  dialog('Apuntar', f); show(); box.focus();
}
