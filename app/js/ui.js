import { $, h, icon, calm } from './util.js';
import { CATS, PARTS } from './store.js';

let tt;
export function toast(text, action, run) {
  const t = $('toast'); clearTimeout(tt);
  t.replaceChildren(h('span', {}, text), action ? h('button', { type: 'button', onclick: () => { t.classList.remove('on'); run(); } }, action) : '');
  t.classList.add('on'); tt = setTimeout(() => t.classList.remove('on'), action ? 6000 : 3500);
}
export const close = () => $('dlg').close();
export function dialog(title, ...body) {
  const d = $('dlg'); d.replaceChildren(h('h2', { id: 'dlgT' }, title), ...body); d.setAttribute('aria-labelledby', 'dlgT'); if (!d.open) d.showModal(); return d;
}
export const field = (label, attrs) => h('label', { class: 'field' }, label, h('input', { autocomplete: 'off', ...attrs }));
export const choice = (label, name, opts, value) => h('fieldset', { class: 'choice' }, h('legend', {}, label), h('div', {}, opts.map(o =>
  h('label', { class: o.icon ? 'pick sq' : 'pick', style: o.color ? { '--c': o.color } : null }, h('input', { type: 'radio', name, value: o.id, checked: o.id === value, 'aria-label': o.name }), h('span', {}, o.color ? h('i', { class: 'sw' }) : '', o.icon ? icon(o.icon) : o.name)))));
export const catChoice = v => choice('Área', 'cat', CATS, v);
export const partChoice = v => choice('Momento', 'part', PARTS, v);
export function form(title, fields, onSave, remove) {
  let sure = false;
  const f = h('form', { onsubmit: e => { e.preventDefault(); const v = Object.fromEntries(new FormData(f)); if (!String(v.name || '').trim()) return; v.name = v.name.trim(); close(); onSave(v); } }, ...fields,
    h('div', { class: 'acts' }, h('button', { class: 'btn main' }, 'Guardar'), h('button', { type: 'button', class: 'btn', onclick: close }, 'Cancelar'),
      remove && h('button', { type: 'button', class: 'btn quiet', onclick: e => { if (!sure) { sure = true; e.target.textContent = remove.ask; return; } close(); remove.run(); } }, 'Quitar')),
    remove && remove.note ? h('p', { class: 'note' }, remove.note) : '');
  dialog(title, f);
}
// Mueve con suavidad lo que cambia de sitio al volver a pintar
export function flip(root, mutate) {
  const pos = () => new Map([...root.querySelectorAll('[data-flip]')].map(e => [e.dataset.flip, e.getBoundingClientRect()]));
  const f = document.activeElement && document.activeElement.dataset.f, a = pos(); root.querySelectorAll('.play').forEach(c => c.classList.remove('play', 'wait')); mutate();
  if (f) { const n = root.querySelector('[data-f="' + CSS.escape(f) + '"]'); if (n) n.focus({ preventScroll: true }); }
  if (calm()) return; const b = pos();
  root.querySelectorAll('[data-flip]').forEach(e => {
    const o = a.get(e.dataset.flip), n = b.get(e.dataset.flip);
    if (!o) e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 350, easing: 'ease-out' });
    else if (Math.abs(o.y - n.y) > 1 || Math.abs(o.x - n.x) > 1) e.animate([{ transform: `translate(${o.x - n.x}px,${o.y - n.y}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.9,.25,1)' });
  });
}
export function tips() {
  const tip = $('tip');
  const show = e => {
    const t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { tip.hidden = true; return; }
    tip.textContent = t.dataset.tip; tip.hidden = false;
    const r = t.getBoundingClientRect(), w = tip.offsetWidth, hh = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.x + r.width / 2 - w / 2)) + 'px'; tip.style.top = (r.y - hh - 8 < 8 ? r.bottom + 8 : r.y - hh - 8) + 'px';
  };
  addEventListener('pointerover', show); addEventListener('pointerdown', show); addEventListener('scroll', () => { tip.hidden = true; }, true);
}
