import { key, parse, plus, monday, today, HABIT_ICONS } from './util.js';

export const DEMO = new URLSearchParams(location.search).has('demo');
const KEY = 'lumbre.v2', OLD = 'lumbre.v1';
// El orden está comprobado: las categorías vecinas se distinguen también con daltonismo
export const CATS = [
  { id: 'cuerpo', name: 'Cuerpo', color: '#f0641e' }, { id: 'mente', name: 'Mente', color: '#5b86d8' },
  { id: 'dinero', name: 'Dinero', color: '#d08f0c' }, { id: 'gente', name: 'Gente', color: '#dc3f63' },
  { id: 'crear', name: 'Crear', color: '#8f86e0' },
];
export const cat = id => CATS.find(c => c.id === id) || CATS[0];
export const PARTS = [{ id: 'm', name: 'Mañana' }, { id: 't', name: 'Tarde' }, { id: 'n', name: 'Noche' }];
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const blank = () => ({ v: 2, phrase: '', habits: [], marks: {}, tasks: [], energy: {}, goals: [], journal: {} });
const FROM_EMOJI = { '📖': ['book', 'mente'], '💧': ['drop', 'cuerpo'], '🏃': ['weight', 'cuerpo'], '🧘': ['lotus', 'mente'], '🌙': ['moon', 'cuerpo'], '✍️': ['pen', 'crear'], '🥗': ['leaf', 'cuerpo'], '📵': ['phone', 'mente'] };

const DATE = /^\d{4}-\d\d-\d\d$/, str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
const int = (x, a, b, d) => Number.isFinite(+x) && x !== null && x !== '' ? Math.min(b, Math.max(a, Math.round(+x))) : d;
const catId = x => CATS.some(c => c.id === x) ? x : 'cuerpo';

// Admite datos de la versión 1 y de la 2, y descarta lo que no tenga la forma esperada
export function clean(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.habits) || !o.marks || typeof o.marks !== 'object') return null;
  const r = blank(), ids = new Set(), t = today();
  r.phrase = str(o.phrase, 90);
  for (const x of o.habits) {
    if (!x || typeof x.id !== 'string' || !str(x.name, 40).trim() || ids.has(x.id)) return null;
    ids.add(x.id);
    const m = FROM_EMOJI[x.emoji] || ['spark', 'cuerpo'];
    r.habits.push({ id: x.id, name: str(x.name, 40), icon: HABIT_ICONS.includes(x.icon) ? x.icon : m[0], cat: x.cat ? catId(x.cat) : m[1], goal: int(x.goal, 1, 7, 7), units: int(x.units, 1, 12, 1), from: DATE.test(x.from) ? x.from : t, to: DATE.test(x.to) ? x.to : null });
  }
  for (const [k, v] of Object.entries(o.marks)) {
    if (!DATE.test(k) || !v) continue;
    const d = {};
    if (Array.isArray(v)) v.forEach(i => { if (ids.has(i)) d[i] = 1; });
    else for (const [i, n] of Object.entries(v)) if (ids.has(i) && int(n, 0, 12, 0)) d[i] = int(n, 0, 12, 0);
    if (Object.keys(d).length) r.marks[k] = d;
  }
  for (const x of Array.isArray(o.tasks) ? o.tasks : []) if (x && str(x.name, 80).trim() && (x.date === null || DATE.test(x.date)))
    r.tasks.push({ id: str(x.id, 40) || uid(), name: str(x.name, 80), cat: catId(x.cat), part: PARTS.some(p => p.id === x.part) ? x.part : 'm', date: x.date, done: DATE.test(x.done) ? x.done : null, flag: !!x.flag });
  for (const [k, v] of Object.entries(o.energy || {})) if (DATE.test(k)) r.energy[k] = int(v, 0, 100, 50);
  for (const [k, v] of Object.entries(o.journal || {})) if (DATE.test(k) && str(v, 6000).trim()) r.journal[k] = str(v, 6000);
  for (const x of Array.isArray(o.goals) ? o.goals : []) if (x && str(x.name, 50).trim())
    r.goals.push({ id: str(x.id, 40) || uid(), name: str(x.name, 50), cat: catId(x.cat), target: int(x.target, 1, 1e6, 1), now: int(x.now, 0, 1e6, 0) });
  return r;
}

function demo() {
  const s = blank(), now = new Date(), y = now.getFullYear(), t = today();
  let n = 11; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
  s.phrase = 'Poco a poco también es avanzar.';
  [['Agua', 'drop', 'cuerpo', 7, 8], ['Moverme', 'weight', 'cuerpo', 4, 1], ['Dormir 8 horas', 'moon', 'cuerpo', 6, 1], ['Leer 20 páginas', 'book', 'mente', 5, 1], ['Meditar', 'lotus', 'mente', 5, 1], ['Día sin gastar', 'coin', 'dinero', 4, 1], ['Llamar a alguien', 'chat', 'gente', 3, 1], ['Tocar la guitarra', 'music', 'crear', 3, 1]]
    .forEach((x, i) => s.habits.push({ id: 'd' + i, name: x[0], icon: x[1], cat: x[2], goal: x[3], units: x[4], from: y + '-01-01', to: null }));
  for (let d = new Date(y, 0, 1); key(d) <= t; d = plus(d, 1)) {
    const k = key(d), wave = .5 + .28 * Math.sin(d / 7e8) + .16 * (d.getMonth() / 11), m = {};
    s.habits.forEach(x => { if (rnd() < wave * (.45 + x.goal / 12)) m[x.id] = x.units; });
    if (Object.keys(m).length) s.marks[k] = m;
    s.energy[k] = Math.round(35 + 50 * wave + 18 * (rnd() - .5));
  }
  s.marks[t] = { d0: 3, d2: 1 };
  const T = (name, c, part, off, done, flag) => s.tasks.push({ id: 't' + s.tasks.length, name, cat: c, part, date: key(plus(now, off)), done: done ? key(plus(now, off)) : null, flag: !!flag });
  for (let d = new Date(y, 0, 3); key(plus(d, 8)) < t; d = plus(d, 2)) s.tasks.push({ id: 'o' + key(d), name: 'Recado', cat: CATS[Math.floor(rnd() * 5)].id, part: 'm', date: key(d), done: key(d), flag: false });
  T('Enviar la factura de diciembre', 'dinero', 'm', 0, 0, 1); T('Comprar pan y fruta', 'cuerpo', 'm', 0);
  T('Elegir las fotos del viaje', 'crear', 't', 0); T('Responder a Marta', 'gente', 't', 0);
  T('Preparar la mochila', 'cuerpo', 'n', 0); T('Escribir tres líneas', 'mente', 'n', 0);
  T('Ordenar el escritorio', 'mente', 'm', 0, 1);
  const w = (now.getDay() + 6) % 7;
  for (let i = 0; i < 7; i++) if (i !== w) for (let j = 0; j < (i < w ? 3 + i % 3 : 1 + i % 2); j++) { const q = [['Revisar cuentas', 'dinero'], ['Paseo largo', 'cuerpo'], ['Llamar a casa', 'gente'], ['Editar el video', 'crear'], ['Leer un capítulo', 'mente']][(i + j) % 5]; T(q[0], q[1], 'mtn'[j % 3], i - w, i < w); }
  [['Leer 24 libros', 'mente', 24, 19], ['Ahorrar 3.000 €', 'dinero', 3000, 2350], ['12 canciones', 'crear', 12, 7]].forEach((g, i) => s.goals.push({ id: 'g' + i, name: g[0], cat: g[1], target: g[2], now: g[3] }));
  T('Pedir cita en el dentista', 'cuerpo', 'm', 12); T('Buscar vuelos de verano', 'gente', 't', 24);
  ['Aprender a hacer pan', 'Imprimir el álbum de fotos', 'Curso de cerámica'].forEach((name, i) => s.tasks.push({ id: 'a' + i, name, cat: ['cuerpo', 'gente', 'crear'][i], part: 'm', date: null, done: null, flag: false }));
  ['Paseo largo al salir de trabajar. Hacía frío, pero volví con la cabeza despejada.', 'Terminé el libro. Me quedo con la idea de hacer menos cosas y mejor.', 'Llamé a casa. Hablamos una hora y se me pasó volando.', 'Día lento. Dormí poco y se notó. Mañana, a la cama antes de las once.', 'Por fin me salió la canción entera sin parar.'].forEach((x, i) => { s.journal[key(plus(now, -[1, 2, 4, 7, 11][i]))] = x; });
  return s;
}

function load() {
  if (DEMO) return demo();
  for (const k of [KEY, OLD]) {
    let raw; try { raw = localStorage.getItem(k); } catch (e) { return blank(); }
    if (!raw) continue;
    try { const c = clean(JSON.parse(raw)); if (c) return c; } catch (e) {}
    try { localStorage.setItem(k + '.dañado', raw); } catch (e) {}
  }
  return blank();
}
export let S = load();
export const reload = () => { S = load(); };
export function replace(o) { const old = S; S = o; if (!save()) { S = old; return false; } return true; }
let onFail = () => {};
export const setOnFail = f => { onFail = f; };
export function save() {
  if (DEMO) return true;
  try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { onFail(); return false; }
}
export const isEmpty = () => !S.habits.length && !S.tasks.length && !S.goals.length && !Object.keys(S.journal).length;

export const habitsOn = k => S.habits.filter(x => (x.from <= k && (!x.to || k < x.to)) || (S.marks[k] || {})[x.id]);
export const units = (x, k) => (S.marks[k] || {})[x.id] || 0;
export const isDone = (x, k) => units(x, k) >= x.units;
export function setUnits(x, k, n) {
  const d = { ...(S.marks[k] || {}) };
  if (n > 0) d[x.id] = Math.min(n, x.units); else delete d[x.id];
  if (Object.keys(d).length) S.marks[k] = d; else delete S.marks[k];
  save();
}
export const live = () => S.habits.filter(x => !x.to);
export const taskDay = t => t.done || t.date;
export function dayState() {
  const k = today(), hs = habitsOn(k), pend = S.tasks.filter(t => !t.done && t.date <= k), did = S.tasks.filter(t => t.done === k);
  const done = hs.filter(x => isDone(x, k)).length + did.length, all = hs.length + pend.length + did.length;
  return { done, all, ratio: all ? done / all : 0, energy: S.energy[k] };
}

// Todas las cifras de Visión salen de aquí
export function model() {
  const now = new Date(), t = today(), mon = monday(now), y = now.getFullYear();
  const week = [...Array(7)].map((_, i) => key(plus(mon, i))), last7 = [...Array(7)].map((_, i) => key(plus(now, i - 6)));
  const m = { cats: {}, weeks: [], flow: {}, energy: [], goals: {}, nums: [] }, info = { week, last7, has: {}, weeks: [], days: [], tasks: [], dots: {} };

  let got = 0, want = 0;
  for (const c of CATS) {
    let a = 0, b = 0;
    for (const x of S.habits.filter(x => x.cat === c.id)) {
      const days = last7.filter(k => x.from <= k && (!x.to || k < x.to));
      const goal = x.goal * days.length / 7;
      a += Math.min(goal, days.filter(k => isDone(x, k)).length); b += goal;
    }
    for (const q of S.tasks.filter(q => q.cat === c.id && taskDay(q) >= last7[0] && taskDay(q) <= t)) { b++; if (q.done) a++; }
    info.has[c.id] = b > 0; m.cats[c.id] = b ? a / b : 0; got += a; want += b;
    m.flow[c.id] = last7.map(k => S.habits.filter(x => x.cat === c.id && isDone(x, k)).length);
  }
  m.pct = want ? got / want : 0;

  const first = monday(new Date(y, 0, 1)), end = new Date(y, 11, 31);
  let habitsDone = 0;
  for (let w = first; w <= end; w = plus(w, 7)) {
    let a = 0, b = 0;
    for (let i = 0; i < 7; i++) {
      const k = key(plus(w, i)), out = +k.slice(0, 4) !== y; if (out || k > t) { info.days.push({ k, out, future: !out }); continue; }
      const hs = habitsOn(k), n = hs.filter(x => isDone(x, k)).length; a += n; b += hs.length; habitsDone += n; info.days.push({ k, n, all: hs.length, now: k === t });
    }
    m.weeks.push(b ? a / b : 0); info.weeks.push({ from: key(w), done: a, now: key(w) === week[0], future: key(w) > t });
  }
  info.left = info.weeks.filter(w => w.future).length;

  m.day = dayState().ratio; m.year = (now - new Date(y, 0, 1)) / (new Date(y + 1, 0, 1) - new Date(y, 0, 1));
  let streak = 0, d = now; const lit = k => habitsOn(k).some(x => isDone(x, k));
  if (!lit(t)) d = plus(d, -1); while (lit(key(d))) { streak++; d = plus(d, -1); }

  info.tasks = week.map(k => { const q = S.tasks.filter(x => taskDay(x) === k); return { done: q.filter(x => x.done).length, all: q.length }; });
  m.tasksDone = info.tasks.reduce((a, q) => a + q.done, 0); info.tasksAll = info.tasks.reduce((a, q) => a + q.all, 0);
  m.tasks = info.tasksAll ? m.tasksDone / info.tasksAll : 0;
  m.energy = last7.map(k => S.energy[k] ?? 0); info.energy = last7.map(k => S.energy[k] ?? null);
  const e = info.energy.filter(x => x != null); m.energyAvg = e.length ? e.reduce((a, b) => a + b) / e.length : 0; info.energySet = e.length;
  S.goals.forEach(g => { m.goals[g.id] = Math.min(1, g.now / g.target); });
  live().forEach(x => { info.dots[x.id] = week.map(k => isDone(x, k)); });
  const inYear = k => k && k.startsWith(y + '-');
  m.nums = [streak, habitsDone, S.tasks.filter(q => inYear(q.done)).length, Object.keys(S.journal).filter(inYear).length, Object.entries(S.energy).filter(([k, v]) => inYear(k) && v >= 70).length, S.goals.filter(g => g.now >= g.target).length];
  info.nums = [streak === 1 ? 'día seguido' : 'días seguidos', 'hábitos hechos', 'tareas hechas', 'páginas de diario', 'días con buena energía', 'metas logradas'];
  return { m, info };
}
