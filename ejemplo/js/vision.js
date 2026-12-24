import { h, markup, icon, key, parse, plus, fmt, cap, plural, letter, LETTERS, calm, today } from './util.js';
import { S, CATS, cat, model, live, save } from './store.js';
import { goalForm } from './forms.js';

let last = null, run = 0;
const pc = x => Math.round(x * 100) + '%', num = x => Math.round(x).toLocaleString('es-ES');
const polar = (a, r) => (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1);
const R = 108, ICON = { flujo: 'wave', tareas: 'list', energia: 'bolt', metas: 'target', numeros: 'grid', lista: 'bars' };
const ang = i => i * Math.PI * 2 / CATS.length, web = r => 'M' + CATS.map((_, i) => polar(ang(i), r)).join('L') + 'Z';
// De brasa apagada a llama, según lo hecho ese día
const HEAT = [[74, 28, 14], [214, 76, 24], [255, 186, 92]], day = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
const heat = v => { const a = v < .55 ? 0 : 1, p = a ? (v - .55) / .45 : v / .55; return 'rgb(' + HEAT[a].map((x, i) => Math.round(x + (HEAT[a + 1][i] - x) * p)) + ')'; };
const lerp = (a, b, p) => typeof b === 'number' ? (typeof a === 'number' ? a : 0) + (b - (typeof a === 'number' ? a : 0)) * p
  : Array.isArray(b) ? b.map((x, i) => lerp(a && a[i], x, p)) : Object.fromEntries(Object.entries(b).map(([k, x]) => [k, lerp(a && a[k], x, p)]));

export function vision(root, ctx) {
  const { m, info } = model(), draws = [], from = ctx.open ? null : last, me = ++run;
  let mark = 0; const changed = f => last && JSON.stringify(f(last)) !== JSON.stringify(f(m));
  let n = 0;
  // Cada dibujo sabe a qué cuadro pertenece y cuánto espera su turno (ms)
  const draw = (f, wait = 100) => draws.push({ f, wait });
  const card = (area, title, f, ...kids) => { const el = h('section', { class: 'card ' + area + (changed(f) ? ' lit' : ''), style: { '--i': n++ }, 'aria-label': title }, area === 'frase' || area === 'fuego' ? '' : h('h2', { class: 'kick' }, icon(ICON[area]), title), ...kids); draws.slice(mark).forEach(d => { d.el = el; }); mark = draws.length; return el; };
  const text = (cls, f, wait) => { const e = h('span', { class: cls }); draw(x => { e.textContent = f(x); }, wait); return e; };

  // Frase
  const say = h('textarea', { class: 'say', rows: 2, maxlength: 90, placeholder: 'Escribe aquí tu frase para el año', 'aria-label': 'Tu frase para el año', onchange: e => { S.phrase = e.target.value.trim(); save(); }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } } });
  say.value = S.phrase;
  const hour = new Date().getHours();
  const ns = (t, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const ring = markup('<svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="30"/><circle class="val" cx="34" cy="34" r="30" pathLength="100"/></svg>'), val = ring.querySelector('.val'), anual = h('u'), now = new Date();
  draw(z => { val.setAttribute('stroke-dasharray', z.day * 100 + ' 200'); val.style.opacity = z.day ? 1 : 0; }, 200); draw(z => { anual.style.transform = `scaleX(${z.year})`; }, 300);
  const frase = card('frase', 'Tu frase', () => 0, h('div', { class: 'fecha' }, h('p', { class: 'dia', 'aria-label': cap(fmt(now, { weekday: 'long', day: 'numeric', month: 'long' })) }, fmt(now, { month: 'short' }).replace('.', '') + ' ', h('em', {}, now.getDate())), h('div', { class: 'aro', role: 'img', 'aria-label': 'Hoy llevas el ' + pc(m.day), 'data-tip': 'Lo hecho hoy' }, ring, text('', z => pc(z.day), 200))), say,
    h('div', { class: 'fpie' }, h('p', { class: 'soft' }, h('span', {}, hour < 6 ? 'Es tarde. Descansa.' : hour < 13 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches'), h('span', {}, Math.floor(m.year * 100) + '% del año')), h('div', { class: 'anual' }, anual)));

  // Tu año: radar de las cinco áreas y, debajo, todos los días
  const svg = markup(`<svg viewBox="-200 -150 400 292" role="img"><defs><radialGradient id="fire" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}"><stop offset="0" stop-color="#7a2410" stop-opacity=".75"/><stop offset=".55" stop-color="#e2521a" stop-opacity=".82"/><stop offset="1" stop-color="#ff9a3c" stop-opacity=".9"/></radialGradient></defs><g class="web">${[.25, .5, .75, 1].map(r => `<path d="${web(R * r)}"${r === 1 ? ' class="out"' : ''}/>`).join('')}${CATS.map((_, i) => `<path d="M0 0L${polar(ang(i), R)}"/>`).join('')}</g></svg>`);
  const glow = markup('<svg class="glow" viewBox="-200 -150 400 292" aria-hidden="true"><path fill="#f2541a"/></svg>'), shape = ns('path', { class: 'shape' }), known = CATS.filter(c => info.has[c.id]);
  const low = known.length > 1 ? known.reduce((a, c) => m.cats[c.id] < m.cats[a.id] ? c : a) : null, reach = z => CATS.map(c => R * (.05 + .95 * z.cats[c.id]));
  svg.setAttribute('aria-label', 'Equilibrio de los últimos 7 días: ' + CATS.map(c => c.name + ' ' + (info.has[c.id] ? pc(m.cats[c.id]) : 'sin datos')).join(', '));
  if (low) { const [x, y] = polar(ang(CATS.indexOf(low)), R).split(' '); svg.append(ns('line', { x1: 0, y1: 0, x2: x, y2: y, class: 'weak' })); }
  svg.append(shape); const live5 = [0, 0, 0, 0, 0];
  const trace = () => { const d = 'M' + live5.map((r, i) => polar(ang(i), r)).join('L') + 'Z'; shape.setAttribute('d', d); glow.firstChild.setAttribute('d', d); };
  CATS.forEach((c, i) => {
    const a = ang(i), s = Math.sin(a), [x, y] = polar(a, R + 17).split(' ').map(Number), up = -Math.cos(a), anchor = s > .2 ? 'start' : s < -.2 ? 'end' : 'middle', y0 = i ? (up > 0 ? y + 14 : y + 2) : y - 14;
    const g = ns('g', { class: c === low ? 'low' : '', 'text-anchor': anchor }), v = ns('text', { x, y: y0, class: 'pv' }), t = ns('text', { x, y: y0 + 15, class: 'pn' }), dot = ns('circle', { r: 4.5, class: 'dot', stroke: c.color, 'data-tip': c.name + ': ' + (info.has[c.id] ? pc(m.cats[c.id]) + ' en los últimos 7 días' : 'sin hábitos todavía') });
    t.textContent = c.name; g.append(v, t); svg.append(g, dot);
    draw(z => { live5[i] = reach(z)[i]; const [p, q] = polar(a, live5[i]).split(' '); dot.setAttribute('cx', p); dot.setAttribute('cy', q); v.textContent = info.has[c.id] ? pc(z.cats[c.id]) : '–'; trace(); }, 260 + i * 130);
  });
  const dias = h('div', { class: 'dgrid', role: 'img', 'aria-label': 'Tu año día a día: ' + info.days.filter(d => d.n).length + ' días con algún hábito hecho' }, info.days.map((d, i) => { const v = d.n ? d.n / d.all : 0;
    return h('i', { class: d.out ? 'gap' : (d.future ? 'fut' : '') + (d.now ? ' cur' : ''), style: { '--w': Math.floor(i / 7), '--d': i % 7, '--b': v ? heat(v) : null }, 'data-tip': d.out ? null : cap(day.format(parse(d.k))) + ': ' + (d.future ? 'por llegar' : d.n ? d.n + ' de ' + plural(d.all, 'hábito', 'hábitos') : 'nada marcado') }); }));
  const fuego = card('fuego', 'Equilibrio', z => [z.cats, z.weeks], h('div', { class: 'fuegoH' }, h('h2', {}, 'Tu ', h('em', {}, now.getFullYear())), h('p', {}, text('big', z => pc(z.pct)), h('span', { class: 'kick' }, 'Últimos 7 días'))),
    h('div', { class: 'hearth', style: { '--pct': m.pct.toFixed(2) } }, h('i', { class: 'blaze' }), glow, h('div', { class: 'embers' }, [...Array(14)].map((_, i) => h('i', { style: { '--x': Math.round(Math.sin(i * 2.4) * (30 + i * 7)) + 'px', '--y': -(110 + i * 37 % 110) + 'px', '--t': (3.4 + i * .73 % 3).toFixed(2) + 's', '--o': (-i * .61).toFixed(2) + 's' } }))), svg),
    low ? h('p', { class: 'hint' }, m.cats[low.id] >= .995 ? 'Todas tus áreas van al máximo.' : ['Lo más bajo ahora: ', h('b', {}, low.name), '. Empieza por ahí.']) : '',
    h('div', { class: 'dias' }, h('p', { class: 'kick' }, h('span', {}, 'Día a día'), h('span', {}, info.left ? (info.left === 1 ? 'Queda 1 semana' : `Quedan ${info.left} semanas`) : 'Última semana')), dias));

  // Tareas de la semana
  const tareas = card('tareas', 'Tareas de la semana', z => z.tasksDone, h('p', { class: 'big' }, text('', z => num(z.tasksDone), 200), h('small', {}, ' de ' + info.tasksAll)),
    h('div', { class: 'segs' }, info.week.map((k, i) => { const q = info.tasks[i], max = Math.min(8, q.all), on = q.all ? Math.round(q.done / q.all * max) : 0;
      return h('div', { class: 'seg' + (k === today() ? ' now' : ''), 'data-tip': cap(fmt(parse(k), { weekday: 'long' })) + ': ' + q.done + ' de ' + plural(q.all, 'tarea', 'tareas') }, h('div', {}, [...Array(max)].map((_, j) => h('i', { class: j < on ? 'on' : '', style: { '--d': i * 4 + j } }))), h('b', {}, LETTERS[i])); })));

  // Hábitos por área, últimos 7 días
  const chart = markup('<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"></svg>'), paths = CATS.map(c => { const p = ns('path', { fill: c.color, class: 'area' }); chart.append(p); return p; });
  const totals = z => z.flow.cuerpo.map((_, i) => CATS.reduce((a, c) => a + z.flow[c.id][i], 0)), top = Math.max(1, ...totals(m));
  draw(z => { let base = Array(7).fill(0);
    CATS.forEach((c, j) => { const up = base.map((b, i) => b + z.flow[c.id][i]), pt = (v, i) => [i * 50, 98 - v / top * 94], line = a => a.reduce((s, [x, y], i) => s + (i ? `C${(a[i - 1][0] + x) / 2} ${a[i - 1][1]} ${(a[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `${x} ${y}`), '');
      paths[j].setAttribute('d', 'M' + line(up.map(pt)) + 'L' + line(base.map(pt).reverse()) + 'Z'); base = up; }); });
  const flujo = card('flujo', 'Hábitos, últimos 7 días', z => z.flow, h('div', { class: 'plot' }, chart, h('div', { class: 'hits' }, info.last7.map((k, i) => h('i', { 'data-tip': cap(fmt(parse(k), { weekday: 'long' })) + ': ' + (CATS.filter(c => m.flow[c.id][i]).map(c => c.name + ' ' + m.flow[c.id][i]).join(', ') || 'ninguno') })))),
    h('div', { class: 'axis' }, info.last7.map(k => h('b', { class: k === today() ? 'now' : '' }, letter(k)))), h('ul', { class: 'legend' }, CATS.filter(c => live().some(x => x.cat === c.id)).map(c => h('li', {}, h('i', { class: 'sw', style: { '--c': c.color } }), c.name))));

  // Energía
  const energia = card('energia', 'Energía, últimos 7 días', z => z.energy, h('p', { class: 'big' }, info.energySet ? [text('', z => Math.round(z.energyAvg) + '%'), h('small', {}, ' de media')] : h('small', {}, 'Apunta tu energía en Hoy')),
    h('div', { class: 'ebars' }, info.last7.map((k, i) => { const b = h('u'); draw(z => { b.style.transform = `scaleY(${Math.max(.03, z.energy[i] / 100)})`; }, 200 + i * 80);
      return h('div', { class: k === today() ? 'now' : '', 'data-tip': cap(fmt(parse(k), { weekday: 'long' })) + ': ' + (info.energy[i] == null ? 'sin apuntar' : info.energy[i] + '%') }, h('span', { class: info.energy[i] == null ? 'none' : '' }, b), h('b', {}, letter(k))); })));

  // Metas
  const edit = g => goalForm(g, ctx.refresh);
  const metas = card('metas', 'Metas del año', z => z.goals, h('button', { class: 'round corner', 'aria-label': 'Nueva meta', onclick: () => edit() }, icon('plus')),
    S.goals.length ? h('ul', { class: 'goals' }, S.goals.map((g, i) => { const b = h('u', { style: { '--c': cat(g.cat).color } }); draw(z => { b.style.transform = `scaleX(${z.goals[g.id]})`; }, 320 + i * 130);
      return h('li', {}, h('button', { onclick: () => edit(g), 'aria-label': `Editar ${g.name}: ${g.now} de ${g.target}` }, h('span', {}, g.name), h('small', {}, num(g.now) + ' / ' + num(g.target)), h('i', {}, b))); })) : h('p', { class: 'soft' }, '¿Qué te haría ilusión haber hecho al acabar el año?'));

  // Números
  const numeros = card('numeros', 'El año en números', z => z.nums, h('div', { class: 'tiles' }, info.nums.map((l, i) => h('div', { style: { '--t': i } }, text('', z => num(z.nums[i]), 300 + i * 130), h('small', {}, l)))));

  // Lista
  const lista = card('lista', 'Esta semana', () => info.dots, h('div', { class: 'list' }, CATS.map(c => { const hs = live().filter(x => x.cat === c.id); if (!hs.length) return '';
    return h('div', {}, h('h3', {}, c.name), hs.map(x => { const d = info.dots[x.id], k = d.filter(Boolean).length; return h('div', { class: 'row', 'aria-label': `${x.name}: ${k} de ${x.goal} días` }, icon(x.icon), h('span', {}, x.name), h('span', { class: 'dots', style: { '--c': c.color } }, d.map((v, i) => h('i', { class: v ? 'on' : '', style: { '--d': i } }))), h('small', { class: k >= x.goal ? 'ok' : '' }, k + '/' + x.goal)); })); }), live().length ? '' : h('p', { class: 'soft' }, 'Añade hábitos desde Hoy.')));

  const grid = h('div', { class: 'vision' }, frase, fuego, flujo, tareas, lista, energia, metas, numeros);
  grid.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; for (const c of grid.children) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - r.x + 'px'); c.style.setProperty('--my', e.clientY - r.y + 'px'); } });
  root.replaceChildren(grid);

  last = m; const put = (d, p) => d.f(p >= 1 ? m : lerp(from, m, 1 - (1 - p) ** 3)), all = p => draws.forEach(d => put(d, p));
  if (calm() || document.hidden) { all(1); return; }
  all(0);
  const D = 1000;
  function start(ds, at) {
    const end = Math.max(0, ...ds.map(d => d.wait)) + D; let t0 = 0, left = ds;
    const step = t => { if (me !== run) return; t0 = t0 || t; left = left.filter(d => { const p = Math.min(1, Math.max(0, (t - t0 - at - d.wait) / D)); if (p) put(d, p); return p < 1; }); if (left.length) requestAnimationFrame(step); };
    requestAnimationFrame(step); setTimeout(() => { if (me === run) { left.forEach(d => put(d, 1)); left = []; } }, end + at + 500);
  }
  for (const c of grid.children) { const ds = draws.filter(d => d.el === c); if (!ds.length) continue; if (ctx.open) c.addEventListener('seen', e => start(ds, e.detail), { once: true }); else start(ds, 0); }
}
