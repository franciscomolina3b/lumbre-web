import { h, icon, key, parse, plus, fmt, cap, today, buzz, calm } from './util.js';
import { S, CATS, cat, save } from './store.js';
import { flip, toast } from './ui.js';
import { taskForm } from './forms.js';
import { dissolve } from './dust.js';

let area = null;
export function tareas(root) {
  const el = h('div', { class: 'tareasV' }), busy = new Set(); let open = false;
  const paint = () => flip(el, () => el.replaceChildren(...body()));
  function complete(t, row) {
    if (busy.has(t.id)) return; busy.add(t.id); buzz(12); row.classList.add('going'); dissolve(row.querySelector('.tname'), null); t.done = today(); save();
    setTimeout(() => { busy.delete(t.id); paint(); }, calm() ? 0 : 620);
    toast('Hecha: ' + t.name, 'Deshacer', () => { t.done = null; save(); busy.delete(t.id); paint(); });
  }
  const when = t => { const k = today(); if (!t.date) return ''; if (t.date < k) return 'Desde el ' + fmt(parse(t.date), { weekday: 'short', day: 'numeric' }); if (t.date === k) return { m: 'Por la mañana', t: 'Por la tarde', n: 'Por la noche' }[t.part]; if (t.date === key(plus(new Date(), 1))) return 'Mañana'; return cap(fmt(parse(t.date), t.date <= key(plus(new Date(), 7)) ? { weekday: 'long' } : { day: 'numeric', month: 'short' })); };
  const row = t => { const r = h('li', { 'data-flip': t.id }, h('button', { class: 'box', 'data-f': 'c' + t.id, 'aria-label': 'Completar ' + t.name, onclick: () => complete(t, r) }, h('i', {}, icon('check'))),
    h('button', { class: 'tmain', onclick: () => taskForm(t, {}, paint) }, h('span', { class: 'tname' }, t.name), h('small', {}, h('i', { class: 'sw', style: { '--c': cat(t.cat).color } }), cat(t.cat).name + (when(t) ? ', ' + when(t).toLowerCase() : ''))),
    h('button', { class: 'flag' + (t.flag ? ' on' : ''), 'data-f': 'f' + t.id, 'aria-pressed': String(t.flag), 'aria-label': 'Importante: ' + t.name, onclick: () => { t.flag = !t.flag; save(); paint(); } }, icon('flag'))); return r; };
  function body() {
    const k = today(), now = new Date(), w = key(plus(now, 7)), ok = t => (!area || t.cat === area), pend = S.tasks.filter(t => (!t.done || busy.has(t.id)) && ok(t)), order = { m: 0, t: 1, n: 2 };
    const sort = q => q.sort((a, b) => b.flag - a.flag || (a.date || '').localeCompare(b.date || '') || order[a.part] - order[b.part]);
    const cols = [['Hoy', t => t.date && t.date <= k, k, 'Nada pendiente para hoy.'], ['Próximos 7 días', t => t.date > k && t.date <= w, key(plus(now, 1)), 'Semana despejada.'], ['Más adelante', t => t.date && t.date > w, key(plus(now, 14)), 'Nada a lo lejos.'], ['Algún día', t => !t.date, null, 'Guarda aquí ideas sin fecha.']];
    const did = S.tasks.filter(t => t.done && !busy.has(t.id) && ok(t)).sort((a, b) => b.done.localeCompare(a.done)).slice(0, 30);
    return [h('header', { class: 'vhead', 'data-flip': 'head' }, h('h1', {}, 'Tareas'), h('div', { class: 'chips' }, [{ id: null, name: 'Todas' }, ...CATS].map(c => h('button', { class: 'chip', 'data-f': 'a' + c.id, 'aria-pressed': String(area === c.id), onclick: () => { area = c.id; paint(); } }, c.color && h('i', { class: 'sw', style: { '--c': c.color } }), c.name)))),
      h('div', { class: 'cols' }, cols.map(([name, f, date, none], i) => { const q = sort(pend.filter(f)); return h('section', { class: 'card col', style: { '--i': i }, 'aria-label': name }, h('div', { class: 'top' }, h('h2', {}, name, h('small', {}, q.length || '')), h('button', { class: 'round', 'data-f': 'n' + i, 'aria-label': 'Nueva tarea: ' + name, onclick: () => taskForm(null, { date, cat: area }, paint) }, icon('plus'))), q.length ? h('ul', {}, q.map(row)) : h('p', { class: 'soft empty' }, none)); })),
      did.length ? h('details', { class: 'card dids', style: { '--i': 4 }, 'data-flip': 'did', open, ontoggle: e => { open = e.target.open; } }, h('summary', {}, 'Últimas hechas'), h('ul', {}, did.map(t => h('li', { class: 'did' }, h('button', { class: 'box on', 'aria-label': 'Marcar como pendiente: ' + t.name, onclick: () => { t.done = null; save(); paint(); } }, h('i', {}, icon('check'))), h('span', { class: 'tname' }, t.name), h('small', {}, fmt(parse(t.done), { day: 'numeric', month: 'short' })))))) : ''];
  }
  el.append(...body()); root.replaceChildren(el);
}
