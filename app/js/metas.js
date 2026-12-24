import { h, icon, buzz, calm } from './util.js';
import { S, cat, save } from './store.js';
import { flip, form, field, toast } from './ui.js';
import { goalForm } from './forms.js';
import { sparks } from './dust.js';

const num = x => Math.round(x).toLocaleString('es-ES');
let seen = {};
function count(e, a, b) {
  if (e.dataset.go) return; e.dataset.go = 1; let t0 = 0; const end = () => { e.textContent = Math.floor(b * 100) + '%'; };
  if (a === b || calm()) return end();
  const step = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1000); if (p === 1) return end(); e.textContent = Math.floor((a + (b - a) * (1 - (1 - p) ** 3)) * 100) + '%'; requestAnimationFrame(step); }; requestAnimationFrame(step); setTimeout(end, 1300);
}
export function metas(root, ctx) {
  seen = {}; const el = h('div', { class: 'metasV' }), paint = () => flip(el, () => el.replaceChildren(...body()));
  function add(g, n) {
    const was = g.now >= g.target, old = g.now; g.now = Math.max(0, Math.min(1e6, g.now + n)); if (g.now === old) return; save(); buzz(10); paint();
    const card = el.querySelector('[data-g="' + CSS.escape(g.id) + '"]'); if (n > 0) sparks(card.querySelector('.tip'), null);
    if (!was && g.now >= g.target) { sparks(card.querySelector('.gpct'), null); toast('Meta lograda: ' + g.name); }
  }
  // Compara lo avanzado con la parte del año que ha pasado
  function pace(g) {
    if (g.now >= g.target) return 'Lograda. Ya es tuya.';
    const d = new Date(), y = d.getFullYear(), left = Math.round((new Date(y, 11, 31) - new Date(y, d.getMonth(), d.getDate())) / 864e5), part = (d - new Date(y, 0, 1)) / (new Date(y + 1, 0, 1) - new Date(y, 0, 1)), due = g.target * part, dif = g.now - due;
    const rest = left ? `Quedan ${num(g.target - g.now)} y ${left === 1 ? '1 día' : left + ' días'}` : `Quedan ${num(g.target - g.now)} y es el último día`;
    return rest + (Math.abs(dif) < g.target * .03 ? '. Vas al ritmo del año.' : dif > 0 ? '. Vas por delante.' : '.');
  }
  function body() {
    const done = S.goals.filter(g => g.now >= g.target).length;
    return [h('header', { class: 'vhead', 'data-flip': 'head' }, h('div', {}, h('h1', {}, 'Metas del año'), S.goals.length ? h('p', { class: 'soft' }, `${done} de ${S.goals.length} ${done === 1 ? 'lograda' : 'logradas'}`) : ''), h('button', { class: 'btn main', onclick: () => goalForm(null, paint) }, 'Nueva meta')),
      S.goals.length ? h('div', { class: 'gcards' }, S.goals.map((g, i) => {
        const p = Math.min(1, g.now / g.target), from = calm() ? p : seen[g.id] ?? 0, big = g.target > 100, fill = h('u', { style: { '--p': from } }), tip = h('i', { class: 'tip', style: { '--p': from } }); seen[g.id] = p;
        const pct = h('p', { class: 'gpct' }, Math.floor(from * 100) + '%'), go = () => { fill.style.setProperty('--p', p); tip.style.setProperty('--p', p); count(pct, from, p); };
        const box = h('section', { class: 'card gcard' + (p === 1 ? ' won' : ''), 'data-g': g.id, 'data-flip': 'g' + g.id, style: { '--i': i, '--c': cat(g.cat).color }, 'aria-label': g.name },
          h('button', { class: 'gname', onclick: () => goalForm(g, paint), 'aria-label': 'Editar ' + g.name }, h('small', {}, h('i', { class: 'sw' }), cat(g.cat).name), h('span', {}, g.name)),
          pct, h('div', { class: 'fuse' }, fill, tip, [25, 50, 75].map(q => h('b', { style: { left: q + '%' } }))),
          h('div', { class: 'gfoot' }, h('p', {}, h('strong', {}, num(g.now) + ' de ' + num(g.target)), h('span', { class: 'soft' }, pace(g))),
            h('div', {}, big ? h('button', { class: 'btn', 'data-f': 's' + g.id, onclick: () => form('Sumar a «' + g.name + '»', [h('input', { type: 'hidden', name: 'name', value: 'x' }), field('Cuánto. En negativo, resta', { name: 'n', type: 'number', required: true, inputmode: 'numeric' })], v => add(g, Math.round(+v.n) || 0)) }, 'Sumar') : [h('button', { class: 'round', 'data-f': 'm' + g.id, disabled: !g.now, 'aria-label': 'Restar uno: ' + g.name, onclick: () => add(g, -1) }, icon('minus')), h('button', { class: 'round lit-round', 'data-f': 'p' + g.id, 'aria-label': 'Sumar uno: ' + g.name, onclick: () => add(g, 1) }, icon('plus'))])));
        // Al abrir, la mecha avanza cuando se ve la tarjeta; al sumar, enseguida
        if (opening) box.addEventListener('seen', e => setTimeout(go, 150 + e.detail * 1.6), { once: true }); else { requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 300); }
        return box; }))
        : h('section', { class: 'card none' }, h('p', { class: 'say' }, '¿Qué te haría ilusión haber hecho al acabar el año?'), h('p', { class: 'soft' }, 'Ponle un número: 12 excursiones, 24 libros, 500 € ahorrados.'))];
  }
  let opening = ctx.open && !calm() && !document.hidden; el.append(...body()); opening = false; root.replaceChildren(el);
}
