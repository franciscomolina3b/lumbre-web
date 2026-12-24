import { h, key, parse, plus, fmt, cap, plural, today } from './util.js';
import { S, habitsOn, isDone, save } from './store.js';

const ASK = ['¿Qué te ha dado calor hoy?', '¿Qué quieres recordar de este día?', '¿Qué ha salido mejor de lo esperado?', '¿A quién le darías las gracias hoy?', '¿Qué has aprendido?', '¿Qué dejarías para mañana?', '¿En qué momento te has sentido en paz?'];
let flush = () => {};
export const saveDiary = () => flush();
export function diario(root) {
  let k = today(), timer = 0, dirty = false, find = '';
  const el = h('div', { class: 'diario' }), page = h('section', { class: 'card hoja', style: { '--i': 0 }, 'aria-label': 'Página' }), side = h('section', { class: 'card paginas', style: { '--i': 1 }, 'aria-label': 'Páginas anteriores' });
  const list = h('ul'), state = h('span', { class: 'soft', role: 'status' }), box = h('textarea', { maxlength: 6000, oninput: () => { dirty = true; state.textContent = ''; clearTimeout(timer); timer = setTimeout(flush, 500); }, onblur: () => flush() });
  flush = () => { clearTimeout(timer); if (!dirty) return; dirty = false; const t = box.value; if (t.trim()) S.journal[k] = t; else delete S.journal[k]; if (save()) state.textContent = 'Guardado'; pages(); };
  const facts = d => { const hs = habitsOn(d), n = hs.filter(x => isDone(x, d)).length, t = S.tasks.filter(x => x.done === d).length, e = S.energy[d]; return [n && plural(n, 'hábito', 'hábitos'), t && plural(t, 'tarea', 'tareas'), e != null && 'energía ' + e + '%'].filter(Boolean); };
  function openPage(d, focus) {
    flush(); k = d; box.value = S.journal[k] || ''; const ask = ASK[Math.round(parse(k).getTime() / 864e5) % ASK.length], f = facts(k); box.placeholder = ask; box.setAttribute('aria-label', 'Diario del ' + fmt(parse(k), { day: 'numeric', month: 'long' })); state.textContent = '';
    page.replaceChildren(h('div', { class: 'top' }, h('div', {}, h('p', { class: 'kick' }, k === today() ? 'Hoy' : cap(fmt(parse(k), { weekday: 'long' }))), h('h1', {}, fmt(parse(k), { day: 'numeric', month: 'long' }))), k !== today() ? h('button', { class: 'btn', onclick: () => openPage(today(), true) }, 'Ir a hoy') : ''), box, h('div', { class: 'hfoot' }, h('p', { class: 'soft' }, f.length ? (k === today() ? 'Llevas ' : 'Ese día: ') + f.join(', ') : 'Escribe una línea. Con eso basta.'), state));
    pages(); if (focus) box.focus();
  }
  function pages() {
    const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), ks = Object.keys(S.journal).filter(d => !find || flat(S.journal[d]).includes(flat(find))).sort().reverse();
    list.replaceChildren(...(ks.length ? ks.map(d => h('li', {}, h('button', { 'aria-current': d === k ? 'true' : null, onclick: () => { openPage(d); if (innerWidth < 700) page.scrollIntoView({ behavior: 'smooth' }); } }, h('b', {}, parse(d).getDate(), h('small', {}, fmt(parse(d), { month: 'short' }))), h('span', {}, S.journal[d])))) : [h('li', { class: 'soft empty' }, find ? 'Ninguna página lo menciona.' : 'Aquí se irán guardando tus páginas.')]));
  }
  const strip = h('div', { class: 'strip' }, [...Array(14)].map((_, i) => key(plus(new Date(), i - 13))).map((d, i) => h('button', { style: { '--d': i }, 'aria-label': fmt(parse(d), { weekday: 'long', day: 'numeric', month: 'long' }) + (S.journal[d] ? ', escrito' : ', en blanco'), class: S.journal[d] ? 'on' : '', onclick: () => openPage(d, true) }, parse(d).getDate())));
  side.append(h('div', { class: 'top' }, h('h2', {}, 'Tus páginas')), h('p', { class: 'kick' }, 'Últimos 14 días'), strip, h('input', { type: 'search', class: 'find', placeholder: 'Buscar en el diario', 'aria-label': 'Buscar en el diario', oninput: e => { find = e.target.value.trim(); pages(); } }), list);
  openPage(k); el.append(page, side); root.replaceChildren(el);
}
