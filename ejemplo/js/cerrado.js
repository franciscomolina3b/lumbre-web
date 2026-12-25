// Secciones del ejemplo público. Hábitos y Tareas enseñan una muestra; Metas viene con la app
import { h, icon, key, parse, plus, monday, fmt, today, buzz, calm, LETTERS } from './util.js';
import { S, cat, live, units, isDone, setUnits, save } from './store.js';
import { flip, toast } from './ui.js';
import { taskForm } from './forms.js';
import { dissolve, sparks } from './dust.js';
import { hechas, selector, cuantas, viendoHechas } from './hechas.js';
const COMPRA = '';
const boton = () => h('a', { class: 'btn main', href: '../app/', target: '_top' }, 'Abrir Lumbre');
const hoja = (n, titulo, texto) => root => root.replaceChildren(h('div', { class: 'cerrado' }, h('section', { class: 'card' }, icon(n), h('h1', {}, titulo), h('p', {}, texto), boton(), h('p', { class: 'note' }, 'Esta sección viene con la app completa. En el ejemplo puedes tocar Visión, Hoy, Hábitos, Tareas y Apuntar.'))));
const resto = (i, texto) => h('section', { class: 'card hrach', style: { '--i': i } }, h('div', { class: 'top' }, h('h2', {}, 'Y en la app')), h('p', { class: 'soft', style: { margin: '4px 0 18px', 'font-size': '16px' } }, texto), boton());
export const metas = hoja('target', 'Metas', 'Lo que quieres conseguir este año, con su avance.');

const FUERA = ['d2', 'd4', 'd6'];
// Que ningún hábito de la muestra salga con la semana vacía
for (let i = 0, w = monday(new Date()); key(plus(w, i)) < today(); i++) { const x = live().find(x => x.id === (i % 2 ? 'd7' : 'd5')); if (x) setUnits(x, key(plus(w, i)), 1); }
export function habitos(root) {
  const a = h('section', { class: 'card hsem', style: { '--i': 0 }, 'aria-label': 'Semana' }), paint = () => flip(a, () => a.replaceChildren(...semana()));
  function semana() {
    const t = today(), ks = [...Array(7)].map((_, i) => key(plus(monday(new Date()), i)));
    return [h('div', { class: 'top' }, h('h2', {}, 'Esta semana')),
      h('div', { class: 'wk7 whead' }, h('span'), ks.map((k, i) => h('b', { class: k === t ? 'now' : '' }, LETTERS[i], h('em', {}, parse(k).getDate()))), h('span')),
      ...live().filter(x => !FUERA.includes(x.id)).map(x => { const n = ks.filter(k => isDone(x, k)).length;
        return h('div', { class: 'wk7', style: { '--c': cat(x.cat).color } }, h('div', { class: 'wname' }, icon(x.icon), h('span', {}, x.name)),
          ks.map((k, i) => { const u = units(x, k), d = isDone(x, k); return h('button', { class: 'cell', 'data-f': x.id + k, disabled: k > t, 'aria-pressed': String(d), style: { '--f': u / x.units, '--d': i }, 'aria-label': `${x.name}, ${fmt(parse(k), { weekday: 'long', day: 'numeric' })}${x.units > 1 ? `: ${u} de ${x.units}` : ''}`,
            onclick: e => { if (!d) { sparks(e.currentTarget, null); buzz(12); } setUnits(x, k, d ? 0 : x.units); paint(); } }, h('i', {}, icon('check'))); }),
          h('small', { class: n >= x.goal ? 'ok' : '' }, n + '/' + x.goal)); })];
  }
  a.append(...semana()); root.replaceChildren(h('div', { class: 'habitos' }, a, resto(1, 'Tus propios hábitos, las rachas de cada uno y el año entero día a día.')));
}
export function tareas(root) {
  const el = h('div', { class: 'tareasV' }), busy = new Set(), paint = () => flip(el, () => el.replaceChildren(...body()));
  function complete(t, row) {
    if (busy.has(t.id)) return; busy.add(t.id); buzz(12); row.classList.add('going'); dissolve(row.querySelector('.tname'), null); t.done = today(); save();
    setTimeout(() => { busy.delete(t.id); paint(); }, calm() ? 0 : 620);
    toast('Hecha: ' + t.name, 'Deshacer', () => { t.done = null; save(); busy.delete(t.id); paint(); });
  }
  const row = t => { const r = h('li', { 'data-flip': t.id }, h('button', { class: 'box', 'data-f': 'c' + t.id, 'aria-label': 'Completar ' + t.name, onclick: () => complete(t, r) }, h('i', {}, icon('check'))),
    h('button', { class: 'tmain', onclick: () => taskForm(t, {}, paint) }, h('span', { class: 'tname' }, t.name), h('small', {}, h('i', { class: 'sw', style: { '--c': cat(t.cat).color } }), cat(t.cat).name + (t.date > today() ? ', ' + fmt(parse(t.date), { weekday: 'long', day: 'numeric' }) : '')))); return r; };
  function body() {
    const k = today(), pend = S.tasks.filter(t => t.date && (!t.done || busy.has(t.id))).sort((a, b) => a.date.localeCompare(b.date));
    const cols = [['Hoy', t => t.date <= k, k, 'Nada pendiente para hoy.'], ['Próximos días', t => t.date > k && t.date <= key(plus(new Date(), 14)), key(plus(new Date(), 1)), 'Días despejados.']];
    return [h('header', { class: 'vhead', 'data-flip': 'head' }, h('h1', {}, 'Tareas'), selector(cuantas(t => !busy.has(t.id)), paint)),
      viendoHechas() ? hechas(() => true, paint) : h('div', { class: 'cols', style: { 'grid-template-columns': 'repeat(auto-fit,minmax(min(100%,280px),1fr))' } }, cols.map(([name, f, date, none], i) => { const q = pend.filter(f); return h('section', { class: 'card col', style: { '--i': i }, 'aria-label': name }, h('div', { class: 'top' }, h('h2', {}, name, h('small', {}, q.length || '')), h('button', { class: 'round', 'data-f': 'n' + i, 'aria-label': 'Nueva tarea: ' + name, onclick: () => taskForm(null, { date }, paint) }, icon('plus'))), q.length ? h('ul', {}, q.map(row)) : h('p', { class: 'soft empty' }, none)); }),
        resto(2, 'Filtros por área, tareas importantes y lo que dejas para algún día.'))];
  }
  el.append(...body()); root.replaceChildren(el);
}
