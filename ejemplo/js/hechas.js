// Tareas completadas, agrupadas por el día en que se hicieron
import { h, icon, key, parse, plus, fmt, cap, today } from './util.js';
import { S, cat, save } from './store.js';
import { toast } from './ui.js';
import { taskForm } from './forms.js';

const PASO = 40;
let ver = 'pend', tope = PASO;
export const viendoHechas = () => ver === 'hechas';
export const cuantas = ok => S.tasks.filter(t => t.done && ok(t)).length;
// Selector: lo pendiente o lo completado
export const selector = (n, paint) => h('div', { class: 'vista', role: 'group', 'aria-label': 'Qué tareas ver' }, [['pend', 'Pendientes'], ['hechas', 'Completadas']].map(([id, name]) =>
  h('button', { 'data-f': 'v' + id, 'aria-pressed': String(ver === id), onclick: () => { ver = id; tope = PASO; paint(); } }, name, id === 'hechas' && n ? h('small', {}, n) : '')));
const dia = k => k === today() ? 'Hoy' : k === key(plus(new Date(), -1)) ? 'Ayer' : cap(fmt(parse(k), { weekday: 'long', day: 'numeric', month: 'long', ...(k.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) }));

export function hechas(ok, paint) {
  const todas = S.tasks.filter(t => t.done && ok(t)).sort((a, b) => b.done.localeCompare(a.done)), grupos = new Map();
  for (const t of todas.slice(0, tope)) grupos.set(t.done, [...(grupos.get(t.done) || []), t]);
  const volver = t => { const d = t.done; t.done = null; save(); paint(); toast('Vuelve a pendientes: ' + t.name, 'Deshacer', () => { t.done = d; save(); paint(); }); };
  const fila = t => h('li', { class: 'did', 'data-flip': t.id }, h('button', { class: 'box on', 'data-f': 'c' + t.id, 'aria-label': 'Devolver a pendientes: ' + t.name, onclick: () => volver(t) }, h('i', {}, icon('check'))),
    h('button', { class: 'tmain', onclick: () => taskForm(t, {}, paint) }, h('span', { class: 'tname' }, t.name), h('small', {}, h('i', { class: 'sw', style: { '--c': cat(t.cat).color } }), cat(t.cat).name)));
  return h('section', { class: 'card dids', style: { '--i': 0 }, 'aria-label': 'Tareas completadas', 'data-flip': 'hechas' },
    todas.length ? [...grupos].map(([k, q]) => h('div', { class: 'grupo' }, h('h2', {}, dia(k), h('small', {}, q.length + (q.length === 1 ? ' hecha' : ' hechas'))), h('ul', {}, q.map(fila))))
      : h('p', { class: 'soft empty' }, 'Aquí verás cada tarea que completes.'),
    todas.length > tope ? h('button', { class: 'btn wide', 'data-f': 'mas', onclick: () => { tope += PASO; paint(); } }, 'Ver más') : '');
}
