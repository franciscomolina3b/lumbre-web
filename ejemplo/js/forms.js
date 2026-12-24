import { h, key, plus, monday, today, HABIT_ICONS } from './util.js';
import { S, save, uid } from './store.js';
import { form, field, choice, catChoice, partChoice } from './ui.js';

export const part = () => { const x = new Date().getHours(); return x < 13 ? 'm' : x < 20 ? 't' : 'n'; };
const DATE = /^\d{4}-\d\d-\d\d$/;

export const taskForm = (t, preset, done) => form(t ? 'Editar tarea' : 'Nueva tarea', [field('Tarea', { name: 'name', maxlength: 80, required: true, value: t ? t.name : '' }), partChoice(t ? t.part : part()), catChoice(t ? t.cat : preset.cat || 'mente'), field('Día. Déjalo vacío para «Algún día»', { name: 'date', type: 'date', value: (t ? t.date : preset.date) || '' })],
  v => { const o = { name: v.name, part: v.part, cat: v.cat, date: DATE.test(v.date) ? v.date : null }; if (t) Object.assign(t, o); else S.tasks.push({ id: uid(), done: null, flag: false, ...o }); save(); done(o); },
  t && { ask: 'Sí, quitar', run: () => { S.tasks = S.tasks.filter(x => x !== t); save(); done(); } });

// «add» recibe el hábito nuevo cuando todavía no hay que guardarlo, como en la bienvenida
export const habitForm = (x, done, add = y => S.habits.push(y)) => form(x ? 'Editar hábito' : 'Nuevo hábito', [field('Nombre', { name: 'name', maxlength: 40, required: true, value: x ? x.name : '' }), choice('Icono', 'icon', HABIT_ICONS.map(i => ({ id: i, name: i, icon: i })), x ? x.icon : 'spark'), catChoice(x ? x.cat : 'cuerpo'),
  h('div', { class: 'two' }, field('Días por semana', { name: 'goal', type: 'number', min: 1, max: 7, required: true, value: x ? x.goal : 7 }), field('Veces al día', { name: 'units', type: 'number', min: 1, max: 12, required: true, value: x ? x.units : 1 }))],
  v => { const o = { name: v.name, icon: v.icon, cat: v.cat, goal: +v.goal, units: +v.units };
    // Al cambiar las veces al día, los días ya cumplidos siguen cumplidos
    if (x) { if (o.units !== x.units) for (const k in S.marks) if (S.marks[k][x.id]) S.marks[k][x.id] = S.marks[k][x.id] >= x.units ? o.units : Math.min(S.marks[k][x.id], Math.max(1, o.units - 1)); Object.assign(x, o); }
    else add({ id: uid(), from: key(monday(new Date())), to: null, ...o }); save(); done(o); },
  x && { ask: 'Sí, quitar', note: 'Si lo quitas, lo que ya hiciste sigue contando en tu año.', run: () => { x.to = today(); if (S.marks[x.to]) { delete S.marks[x.to][x.id]; if (!Object.keys(S.marks[x.to]).length) delete S.marks[x.to]; } save(); done(); } });

export const goalForm = (g, done) => form(g ? 'Editar meta' : 'Nueva meta', [field('Nombre', { name: 'name', maxlength: 50, required: true, value: g ? g.name : '', placeholder: 'Leer 24 libros' }), h('div', { class: 'two' }, field('Llevo', { name: 'now', type: 'number', min: 0, max: 1000000, inputmode: 'numeric', value: g ? g.now : 0 }), field('Quiero llegar a', { name: 'target', type: 'number', min: 1, max: 1000000, required: true, inputmode: 'numeric', value: g ? g.target : 10 })), catChoice(g ? g.cat : 'mente')],
  v => { const o = { name: v.name, cat: v.cat, now: Math.max(0, Math.round(+v.now) || 0), target: Math.max(1, Math.round(+v.target) || 1) }; if (g) Object.assign(g, o); else S.goals.push({ id: uid(), ...o }); save(); done(o); },
  g && { ask: 'Sí, quitar', run: () => { S.goals = S.goals.filter(x => x !== g); save(); done(); } });
