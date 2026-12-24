import { h, markup, icon, key, parse, plus, fmt, cap, today, buzz, calm } from './util.js';
import { S, PARTS, cat, save, habitsOn, units, isDone, setUnits, dayState } from './store.js';
import { flip, toast } from './ui.js';
import { part, taskForm, habitForm } from './forms.js';
import { dissolve, sparks } from './dust.js';

let day = null;
export const clock = () => new Date().toLocaleTimeString('es-ES', { hour: 'numeric', minute: '2-digit' });

export function hoy(root, ctx) {
  day = today();
  const el = h('div', { class: 'hoy' }), paint = () => flip(el, () => { tasks.replaceChildren(...tasksBody()); habits.replaceChildren(...habitsBody()); fire(); });

  // Fuego del día
  const flame = markup('<svg class="flame" viewBox="0 0 120 150" aria-hidden="true"><g class="f1"><path d="M60 8c8 30 42 48 42 88a42 42 0 0 1-84 0c0-18 9-30 18-40 3 13 8 18 15 21-3-26 0-48 9-69z"/></g><g class="f2"><path d="M60 52c5 18 25 30 25 53a25 25 0 0 1-50 0c0-11 5-18 11-24 2 8 5 11 9 12-1-15 1-28 5-41z"/></g><g class="f3"><path d="M60 88c3 9 13 14 13 26a13 13 0 0 1-26 0c0-10 9-14 13-26z"/></g></svg>');
  const said = h('p', { class: 'big', 'aria-live': 'polite' }), more = h('p', { class: 'soft' }), stove = h('div', { class: 'stove' }, flame);
  function fire() {
    const d = dayState(); stove.style.setProperty('--p', (.58 + .42 * d.ratio).toFixed(3)); stove.classList.toggle('full', d.all > 0 && d.done === d.all);
    said.replaceChildren(String(d.done), h('small', {}, ' de ' + d.all)); more.textContent = !d.all ? 'Añade algo para encenderlo' : d.done === d.all ? 'Todo hecho. Disfruta del calor.' : d.done ? 'Cada cosa hecha lo aviva' : 'Haz la primera y prende'; ctx.heat();
  }
  const fuego = h('section', { class: 'card fdia', style: { '--i': 0 }, 'aria-label': 'Tu fuego de hoy' }, h('div', {}, h('p', { class: 'kick' }, cap(fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long' }))), h('p', { class: 'clock' }, clock())), stove, h('div', {}, said, more));

  // Energía
  const N = 25, words = v => v < 20 ? 'Hoy, lo justo y a descansar.' : v < 45 ? 'Día para cosas suaves.' : v < 70 ? 'Buen ritmo, sin prisa.' : v < 90 ? 'Aprovecha para lo importante.' : 'Hoy puedes con lo difícil.';
  const ticks = [...Array(N)].map((_, i) => h('i', { style: { '--h': (.35 + .65 * (i / (N - 1)) ** 1.3).toFixed(2), '--d': i } }));
  const val = h('span', { class: 'big' }), hint = h('p', { class: 'soft' });
  const range = h('input', { type: 'range', min: 0, max: 100, step: 5, value: S.energy[day] ?? 50, 'aria-label': 'Energía de hoy', oninput: e => { S.energy[day] = +e.target.value; show(); ctx.heat(); }, onchange: () => save() });
  function show() { const v = S.energy[day], set = v != null; val.textContent = set ? v + '%' : '–'; hint.textContent = set ? words(v) : 'Desliza para apuntarla'; range.setAttribute('aria-valuetext', set ? v + '%' : 'Sin apuntar'); ticks.forEach((t, i) => t.classList.toggle('on', set && i / (N - 1) * 100 <= v)); }
  const energia = h('section', { class: 'card edia', style: { '--i': 1 } }, h('div', { class: 'top' }, h('h2', { class: 'kick' }, '¿Cuánta energía tienes?'), val), h('div', { class: 'gauge' }, ticks, range), hint);

  // Tareas
  const editTask = t => taskForm(t, { date: day }, o => { paint(); if (!o) return; if (!o.date) toast('Guardada en Algún día'); else if (o.date > day) toast('Guardada para el ' + fmt(parse(o.date), { weekday: 'long', day: 'numeric' })); });
  const busy = new Set();
  function complete(t, row) {
    if (busy.has(t.id)) return; busy.add(t.id); buzz(12);
    const name = row.querySelector('.tname'); row.classList.add('going'); dissolve(name, flame);
    t.done = day; save(); fire();
    setTimeout(() => { busy.delete(t.id); paint(); }, calm() ? 0 : 620);
    toast('Hecha: ' + t.name, 'Deshacer', () => { t.done = null; save(); busy.delete(t.id); paint(); });
  }
  const taskRow = t => { const row = h('li', { 'data-flip': 't' + t.id },
    h('button', { class: 'box', 'data-f': 'c' + t.id, 'aria-label': 'Completar ' + t.name, onclick: () => complete(t, row) }, h('i', {}, icon('check'))),
    h('button', { class: 'tmain', onclick: () => editTask(t) }, h('span', { class: 'tname' }, t.name), h('small', {}, h('i', { class: 'sw', style: { '--c': cat(t.cat).color } }), cat(t.cat).name + (t.date < day ? ', pendiente desde el ' + fmt(parse(t.date), { weekday: 'short', day: 'numeric' }) : ''))),
    h('button', { class: 'flag' + (t.flag ? ' on' : ''), 'data-f': 'f' + t.id, 'aria-pressed': String(t.flag), 'aria-label': 'Importante: ' + t.name, onclick: () => { t.flag = !t.flag; save(); paint(); } }, icon('flag'))); return row; };
  let open = false;
  function tasksBody() {
    const pend = S.tasks.filter(t => (!t.done || busy.has(t.id)) && t.date && t.date <= day).sort((a, b) => b.flag - a.flag), did = S.tasks.filter(t => t.done === day && !busy.has(t.id));
    return [h('div', { class: 'top' }, h('h2', {}, 'Tareas'), h('button', { class: 'round', 'aria-label': 'Nueva tarea', onclick: () => editTask() }, icon('plus'))),
      ...PARTS.map(p => { const q = pend.filter(t => t.part === p.id); return q.length ? h('div', { class: 'part', 'data-flip': 'p' + p.id }, h('h3', {}, p.name, p.id === part() ? h('em', {}, 'Ahora') : ''), h('ul', {}, q.map(taskRow))) : ''; }),
      pend.length ? '' : h('p', { class: 'soft empty' }, did.length ? 'No queda nada pendiente.' : 'Sin tareas para hoy. Añade la primera con el botón +.'),
      did.length ? h('details', { 'data-flip': 'done', open, ontoggle: e => { open = e.target.open; } }, h('summary', {}, 'Hechas hoy: ' + did.length), h('ul', {}, did.map(t => h('li', { class: 'did' }, h('button', { class: 'box on', 'aria-label': 'Marcar como pendiente: ' + t.name, onclick: () => { t.done = null; save(); paint(); } }, h('i', {}, icon('check'))), h('span', { class: 'tname' }, t.name))))) : ''];
  }
  const tasks = h('section', { class: 'card tdia', style: { '--i': 2 }, 'aria-label': 'Tareas' });

  // Hábitos
  const editHabit = x => habitForm(x, paint);
  const lit = (x, k, was) => { if (!was && isDone(x, k)) { buzz(12); const i = habits.querySelector('[data-h="' + CSS.escape(x.id) + '"] .tile'); i.classList.add('burst'); sparks(i, k === today() ? flame : null); } else buzz(6); };
  const set = (x, n) => { const k = day0(), was = isDone(x, k); setUnits(x, k, n); update(x); fire(); lit(x, k, was); };
  let off = 0; const day0 = () => key(plus(parse(day), off));
  function update(x) {
    const r = habits.querySelector('[data-h="' + CSS.escape(x.id) + '"]'), n = units(x, day0()), d = isDone(x, day0()); r.classList.toggle('on', d);
    const b = r.querySelector('.ring, .pips'); if (x.units === 1) b.setAttribute('aria-pressed', d);
    else { r.querySelectorAll('.pips i').forEach((i, j) => i.classList.toggle('on', j < n)); r.querySelector('.cnt').textContent = n + '/' + x.units; r.querySelector('.less').disabled = !n; b.setAttribute('aria-label', `${x.name}: ${n} de ${x.units}. Sumar uno`); }
  }
  function habitsBody() {
    const k = day0(), hs = habitsOn(k).filter(x => !x.to || k < x.to);
    const rows = hs.map(x => { const n = units(x, k), d = isDone(x, k), one = x.units === 1;
      return h('li', { 'data-h': x.id, 'data-flip': 'h' + x.id, class: (d ? 'on' : '') + (one ? '' : ' multi'), style: { '--c': cat(x.cat).color } }, h('button', { class: 'hmain', 'aria-label': 'Editar ' + x.name, onclick: () => editHabit(x) }, h('span', { class: 'tile' }, icon(x.icon)), h('span', { class: 'hname' }, x.name)),
        one ? h('button', { class: 'ring', 'aria-pressed': String(d), 'aria-label': x.name, onclick: () => set(x, isDone(x, k) ? 0 : 1) }, h('i', {}, icon('check')))
          : h('div', { class: 'count' }, h('button', { class: 'less', disabled: !n, 'aria-label': 'Restar uno a ' + x.name, onclick: () => set(x, units(x, k) - 1) }, icon('minus')), h('button', { class: 'pips', 'aria-label': `${x.name}: ${n} de ${x.units}. Sumar uno`, onclick: () => { if (units(x, k) < x.units) set(x, units(x, k) + 1); } }, [...Array(x.units)].map((_, j) => h('i', { class: j < n ? 'on' : '' }))), h('span', { class: 'cnt' }, n + '/' + x.units))); });
    const go = d => { off += d; paint(); };
    return [h('div', { class: 'top' }, h('h2', {}, 'Hábitos'), h('div', { class: 'daynav' }, h('button', { class: 'round', 'data-f': 'prev', 'aria-label': 'Día anterior', onclick: () => go(-1) }, icon('left')), h('span', { 'aria-live': 'polite' }, off === 0 ? 'Hoy' : off === -1 ? 'Ayer' : fmt(parse(k), { day: 'numeric', month: 'short' })), h('button', { class: 'round', 'data-f': 'next', 'aria-label': 'Día siguiente', disabled: off === 0, onclick: () => go(1) }, icon('right')))),
      rows.length ? h('ul', {}, rows) : h('p', { class: 'soft empty' }, off ? 'Ese día aún no tenías hábitos.' : 'Añade tu primer hábito.'), h('button', { class: 'btn wide', onclick: () => editHabit() }, 'Añadir hábito')];
  }
  const habits = h('section', { class: 'card hdia', style: { '--i': 3 }, 'aria-label': 'Hábitos' });

  tasks.append(...tasksBody()); habits.append(...habitsBody()); show(); fire();
  el.append(h('div', { class: 'side' }, fuego, energia), tasks, habits); root.replaceChildren(el);
}
