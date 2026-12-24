import { h, icon, key, parse, plus, monday, fmt, cap, plural, today, buzz, LETTERS } from './util.js';
import { S, cat, live, habitsOn, units, isDone, setUnits } from './store.js';
import { flip } from './ui.js';
import { habitForm } from './forms.js';
import { sparks } from './dust.js';

let filter = null;
const doneDays = x => Object.keys(S.marks).filter(k => isDone(x, k));
// La racha se cuenta en semanas cumplidas: así un hábito de 3 días por semana no se rompe por descansar
export function streak(x) {
  const mon = monday(new Date()), per = {}; doneDays(x).forEach(k => { const w = key(monday(parse(k))); per[w] = (per[w] || 0) + 1; });
  const ok = w => (per[key(w)] || 0) >= x.goal; let now = ok(mon) ? 1 : 0, w = plus(mon, -7); while (ok(w)) { now++; w = plus(w, -7); }
  let best = now, run = 0; const ks = Object.keys(per).sort(); if (ks.length) for (let d = parse(ks[0]); d <= mon; d = plus(d, 7)) { run = ok(d) ? run + 1 : 0; best = Math.max(best, run); }
  return { now, best };
}
export function habitos(root) {
  let week = monday(new Date()), year = new Date().getFullYear(), sel = today(), pop = null;
  if (filter && !live().some(x => x.id === filter)) filter = null;
  const el = h('div', { class: 'habitos' }), a = h('section', { class: 'card hsem', style: { '--i': 0 }, 'aria-label': 'Semana' }), b = h('section', { class: 'card hrach', style: { '--i': 1 }, 'aria-label': 'Rachas' }), c = h('section', { class: 'card hano', style: { '--i': 2 }, 'aria-label': 'Año' });
  const paint = () => { const left = c.querySelector('.chips').scrollLeft; flip(el, () => { a.replaceChildren(...semana()); b.replaceChildren(...rachas()); c.replaceChildren(...ano()); c.querySelector('.chips').scrollLeft = left; }); };
  const nav = (id, prev, next, stop) => h('div', { class: 'daynav' }, h('button', { class: 'round', 'data-f': id + 'p', 'aria-label': id === 'w' ? 'Semana anterior' : 'Año anterior', onclick: prev }, icon('left')), h('button', { class: 'round', 'data-f': id + 'n', disabled: stop, 'aria-label': id === 'w' ? 'Semana siguiente' : 'Año siguiente', onclick: next }, icon('right')));

  function semana() {
    const ks = [...Array(7)].map((_, i) => key(plus(week, i))), t = today(), now = ks.includes(t), s = { day: 'numeric', month: 'short' };
    return [h('div', { class: 'top' }, h('h2', {}, now ? 'Esta semana' : fmt(week, s) + ' – ' + fmt(plus(week, 6), s)), nav('w', () => { week = plus(week, -7); paint(); }, () => { week = plus(week, 7); paint(); }, now)),
      h('div', { class: 'wk7 whead' }, h('span'), ks.map((k, i) => h('b', { class: k === t ? 'now' : '' }, LETTERS[i], h('em', {}, parse(k).getDate()))), h('span')),
      ...live().map(x => { const n = ks.filter(k => isDone(x, k)).length;
        return h('div', { class: 'wk7', 'data-flip': 'w' + x.id, style: { '--c': cat(x.cat).color } }, h('button', { class: 'wname', 'aria-label': 'Editar ' + x.name, onclick: () => habitForm(x, paint) }, icon(x.icon), h('span', {}, x.name)),
          ks.map((k, i) => { const u = units(x, k), d = isDone(x, k); return h('button', { class: 'cell', 'data-f': x.id + k, disabled: k > t, 'aria-pressed': String(d), style: { '--f': u / x.units, '--d': i }, 'aria-label': `${x.name}, ${fmt(parse(k), { weekday: 'long', day: 'numeric' })}${x.units > 1 ? `: ${u} de ${x.units}` : ''}`,
            onclick: e => { const on = !isDone(x, k); if (on) { sparks(e.currentTarget, null); buzz(12); } setUnits(x, k, on ? x.units : 0); year = +k.slice(0, 4); sel = pop = k; paint(); pop = null; } }, h('i', {}, icon('check'))); }),
          h('small', { class: n >= x.goal ? 'ok' : '' }, n + '/' + x.goal)); }),
      h('button', { class: 'btn wide', onclick: () => habitForm(null, paint) }, 'Añadir hábito')];
  }
  function rachas() {
    const rows = live().map(x => ({ x, ...streak(x) })).sort((p, q) => q.now - p.now || q.best - p.best), top = Math.max(1, ...rows.map(r => r.best));
    return [h('div', { class: 'top' }, h('h2', {}, 'Rachas'), h('span', { class: 'soft' }, 'Semanas cumplidas')), rows.length ? h('ul', { class: 'rachas' }, rows.map(({ x, now, best }) => h('li', { 'data-flip': 'r' + x.id, style: { '--c': cat(x.cat).color } }, h('span', { class: 'tile' + (now ? ' lit-tile' : '') }, icon(x.icon)), h('div', {}, h('p', {}, h('span', {}, x.name), h('b', {}, now ? plural(now, 'semana', 'semanas') : '–')), h('i', { class: 'track' }, h('u', { class: 'best', style: { '--v': best / top } }), h('u', { style: { '--v': now / top } })), h('small', {}, best ? 'Mejor racha: ' + plural(best, 'semana', 'semanas') : 'Cumple tu meta semanal para empezar'))))) : h('p', { class: 'soft empty' }, 'Añade un hábito para ver sus rachas.')];
  }
  function ano() {
    const t = today(), f = live().find(x => x.id === filter), months = [], grid = h('div', { class: 'ygrid', tabindex: 0, 'data-f': 'grid', role: 'application', 'aria-label': 'Calendario del año. Usa las flechas para recorrer los días', style: { '--c': f ? cat(f.cat).color : '#ff8a3a' } });
    const val = k => { if (f) return Math.min(1, units(f, k) / f.units); const hs = habitsOn(k); return hs.length ? hs.filter(x => isDone(x, k)).length / hs.length : 0; };
    for (let m = 0; m < 12; m++) {
      const name = fmt(new Date(year, m, 1), { month: 'long' }), n = new Date(year, m + 1, 0).getDate(); let full = 0; grid.append(h('em', {}, name.slice(0, 3)));
      for (let d = 1; d <= 31; d++) { if (d > n) { grid.append(h('span')); continue; } const k = key(new Date(year, m, d)), v = k > t ? 0 : val(k); if (v) full++;
        grid.append(h('i', { 'data-k': k, class: (k > t ? 'fut' : '') + (k === sel ? ' sel' : '') + (k === pop ? ' popd' : ''), style: { '--o': v ? (.22 + .78 * v).toFixed(2) : 0, '--m': m, '--d': d } })); }
      months.push(h('tr', {}, h('th', { scope: 'row' }, cap(name)), h('td', {}, full)));
    }
    const say = h('p', { 'aria-live': 'polite' }), go = h('button', { class: 'btn', onclick: () => { week = monday(parse(sel)); paint(); a.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 'Ver esa semana');
    const tell = k => { const d = cap(fmt(parse(k), { weekday: 'long', day: 'numeric', month: 'long' })) + ': ', hs = habitsOn(k); say.textContent = +k.slice(0, 4) !== year ? 'Toca un día para ver qué hiciste' : d + (k > t ? 'por llegar' : f ? (f.units > 1 ? units(f, k) + ' de ' + f.units : isDone(f, k) ? 'hecho' : 'sin marcar') : hs.length ? hs.filter(x => isDone(x, k)).length + ' de ' + plural(hs.length, 'hábito', 'hábitos') : 'sin hábitos ese día'); go.hidden = +k.slice(0, 4) !== year || k > t || key(monday(parse(k))) === key(week); };
    const pick = k => { const o = grid.querySelector('.sel'); if (o) o.classList.remove('sel'); sel = k; const n = grid.querySelector('[data-k="' + k + '"]'); if (n) n.classList.add('sel'); tell(k); };
    // Elige el día más cercano al dedo: en móvil las casillas son pequeñas
    grid.onclick = e => { let q, m = 1e9; for (const i of grid.querySelectorAll('[data-k]')) { const r = i.getBoundingClientRect(), z = (r.x + r.width / 2 - e.clientX) ** 2 + (r.y + r.height / 2 - e.clientY) ** 2; if (z < m) { m = z; q = i; } } if (q) pick(q.dataset.k); };
    grid.onpointermove = e => { if (e.pointerType === 'mouse' && e.target.dataset.k) tell(e.target.dataset.k); }; grid.onpointerleave = () => tell(sel);
    grid.onkeydown = e => { const x = { ArrowLeft: -1, ArrowRight: 1 }[e.key], y = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!x && !y) return; e.preventDefault(); let d = +sel.slice(0, 4) === year ? parse(sel) : new Date(year, 0, 1);
      if (x) d = plus(d, x); else { const l = new Date(d.getFullYear(), d.getMonth() + y + 1, 0); d = new Date(l.getFullYear(), l.getMonth(), Math.min(d.getDate(), l.getDate())); } if (d.getFullYear() === year) pick(key(d)); };
    tell(sel);
    const chip = (id, name, color) => h('button', { class: 'chip', 'data-f': 'c' + id, 'aria-pressed': String(filter === id), onclick: () => { filter = id; paint(); } }, color && h('i', { class: 'sw', style: { '--c': color } }), name);
    return [h('div', { class: 'top' }, h('h2', {}, 'Tu ' + year), nav('y', () => { year--; paint(); }, () => { year++; paint(); }, year >= new Date().getFullYear())), h('div', { class: 'chips' }, chip(null, 'Todos'), live().map(x => chip(x.id, x.name, cat(x.cat).color))), grid,
      h('div', { class: 'yfoot' }, say, go), h('details', {}, h('summary', {}, 'Ver el año por meses'), h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Mes'), h('th', {}, 'Días con algo hecho'))), h('tbody', {}, months)))];
  }
  a.append(...semana()); b.append(...rachas()); c.append(...ano()); el.append(a, b, c); root.replaceChildren(el);
}
