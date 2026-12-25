import { $, h, icon, calm, today, plural, monday, key, parse, plus } from './util.js';
import { S, DEMO, clean, replace, reload, save, setOnFail, isEmpty, dayState, uid, live, cat } from './store.js';
import { dialog, close, toast, tips } from './ui.js';
import { vision } from './vision.js';
import { hoy, clock } from './hoy.js';
import { habitos } from './habitos.js';
import { tareas } from './tareas.js';
import { metas } from './metas.js';
import { apuntar } from './apuntar.js';
import { habitForm } from './forms.js';

const VIEWS = { vision: ['Visión', 'flame', vision], hoy: ['Hoy', 'sun', hoy], habitos: ['Hábitos', 'bars', habitos], tareas: ['Tareas', 'list', tareas], metas: ['Metas', 'target', metas] };
const EXTRA = ['tareas', 'metas'];
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ctx = {
  refresh: () => paint(),
  // La habitación se caldea con lo hecho hoy y con tu energía
  heat: () => { const d = dayState(); document.documentElement.style.setProperty('--heat', (.25 + .5 * d.ratio + .25 * (d.energy ?? 50) / 100).toFixed(3)); },
};
let shownDay = today();
const view = () => location.hash.slice(1) in VIEWS ? location.hash.slice(1) : 'vision';
// Cada cuadro anima lo que lleva dentro la primera vez que se ve; en móvil, al llegar a él bajando
let eye = null;
function stage(el, later) {
  if (eye) eye.disconnect(); eye = null; if (calm() || document.hidden) return;
  el.querySelectorAll('.card').forEach(c => { c.classList.add('play', 'wait'); let n = 0; c.querySelectorAll('li, .wk7:not(.whead), .row, .part h3, .list h3').forEach(x => { x.dataset.r = ''; x.style.setProperty('--r', Math.min(n++, 14)); }); });
  // Los cuadros arrancan de uno en uno: así el trabajo se reparte y no hay parón
  eye = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => { const c = e.target; if (eye) eye.unobserve(c);
    setTimeout(() => { if (!c.isConnected) return; c.classList.remove('wait'); c.dispatchEvent(new CustomEvent('seen', { detail: 0 })); setTimeout(() => c.classList.remove('play'), 3200); }, i * 90); }), { rootMargin: '0px 0px -12% 0px' });
  const mine = eye, run = () => { if (mine === eye) el.querySelectorAll('.card').forEach(c => mine.observe(c)); };
  if (later) return run; run();
}
// El menú se crea una sola vez; al cambiar de página sólo se mueve la marca
function menu() {
  const v = view(), r = $('rail'); r.hidden = false;
  if (!r.firstChild) r.append(h('div', { class: 'pill' }, h('button', { class: 'jotb', 'aria-label': 'Apuntar', 'data-tip': 'Apuntar', onclick: () => apuntar(ctx) }, icon('pen')), ...Object.keys(VIEWS).map(id => h('a', { href: '#' + id, class: 'n-' + id + (EXTRA.includes(id) ? ' wide-only' : '') }, icon(VIEWS[id][1]), VIEWS[id][0])),
    h('button', { class: 'n-mas', onclick: more }, icon('more'), 'Más')), h('button', { class: 'datab', onclick: data }, icon('box'), DEMO ? 'Ejemplo' : 'Datos'));
  r.querySelectorAll('.pill a').forEach(a => { if (a.hash === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  r.querySelector('.n-mas').classList.toggle('cur', EXTRA.includes(v)); document.body.dataset.view = v;
}
function paint(open) {
  if (isEmpty()) { $('rail').hidden = true; welcome(); return; }
  menu(); ctx.heat(); ctx.open = !!open;
  let box = $('view').querySelector(':scope > .page:not(.old)'); if (!box) { box = h('div', { class: 'page' }); $('view').replaceChildren(box); }
  VIEWS[view()][2](box, ctx); if (open) stage(box.firstElementChild);
}
// La página anterior se queda quieta mientras la nueva se prepara por detrás; después se funden
let turn = 0;
function go() {
  const me = ++turn, root = $('view'), half = root.querySelector('.prep');
  // Si se toca otra sección antes de acabar, sigue a la vista la que ya se veía
  if (half) half.remove(); else root.querySelectorAll('.old').forEach(o => o.remove());
  const old = root.firstElementChild;
  if (isEmpty() || !old || calm() || document.hidden) { scrollTo(0, 0); old && old.classList.contains('page') && old.remove(); paint(true); return; }
  menu();
  requestAnimationFrame(() => setTimeout(() => {
    if (me !== turn) return;
    const r = old.getBoundingClientRect(), box = h('div', { class: 'page prep' });
    for (const [k, v] of [['left', r.x], ['top', r.y], ['width', r.width]]) old.style[k] = v + 'px';
    old.classList.add('page', 'old'); old.inert = true; root.append(box); scrollTo(0, 0);
    ctx.heat(); ctx.open = true; VIEWS[view()][2](box, ctx); const run = stage(box.firstElementChild, true);
    const show = () => { if (me !== turn || !box.classList.contains('prep')) return; box.classList.remove('prep'); old.classList.add('out'); setTimeout(() => { if (run) run(); }, 170); setTimeout(() => old.remove(), 300); };
    requestAnimationFrame(() => requestAnimationFrame(show)); setTimeout(show, 400);
  }));
}
addEventListener('hashchange', () => { if ($('dlg').open) $('dlg').close(); $('toast').classList.remove('on'); $('tip').hidden = true; go(); });

function more() {
  dialog('Más', h('div', { class: 'sheet' }, EXTRA.map(id => h('a', { href: '#' + id, onclick: close, 'aria-current': id === view() ? 'page' : null }, icon(VIEWS[id][1]), VIEWS[id][0])), h('button', { onclick: data }, icon('box'), 'Tus datos')), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: close }, 'Cerrar')));
}
function welcome() {
  const picks = [['drop', 'Beber agua', 'cuerpo', 7, 8], ['weight', 'Hacer ejercicio', 'cuerpo', 3, 1], ['moon', 'Dormir 8 horas', 'cuerpo', 7, 1], ['book', 'Leer', 'mente', 5, 1], ['lotus', 'Meditar', 'mente', 5, 1], ['phone', 'Menos móvil', 'mente', 5, 1], ['coin', 'Día sin gastar', 'dinero', 4, 1], ['chat', 'Llamar a alguien', 'gente', 2, 1], ['pen', 'Escribir', 'crear', 3, 1]];
  // Lo elegido se guarda al pulsar «Encender»; antes se puede cambiar todo
  let mine = [];
  const go = h('button', { class: 'btn main', disabled: true, onclick: () => {
    S.habits.push(...mine); save(); anota(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); if (view() === 'hoy') paint(true); else location.hash = 'hoy'; } }, 'Encender');
  const toggle = (p, i) => {
    if (mine.some(x => x.pick === i)) mine = mine.filter(x => x.pick !== i);
    else { const x = { id: uid(), icon: p[0], name: p[1], cat: p[2], goal: p[3], units: p[4], from: key(monday(new Date())), to: null }; Object.defineProperty(x, 'pick', { value: i }); mine.push(x); }
    show();
  };
  const box = h('div', { class: 'picks' }, picks.map((p, i) => h('button', { 'data-n': i, 'aria-pressed': 'false', onclick: () => toggle(p, i) }, icon(p[0]), p[1])),
    h('button', { class: 'own', onclick: () => habitForm(null, show, x => mine.push(x)) }, icon('plus'), 'Crear el mío'));
  const list = h('ul', { class: 'mine', 'aria-label': 'Lo que has elegido' });
  function show() {
    mine = mine.filter(x => !x.to); go.disabled = !mine.length;
    box.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', String(mine.some(x => x.pick === +b.dataset.n))));
    list.replaceChildren(...mine.map(x => h('li', { style: { '--c': cat(x.cat).color } }, h('button', { 'aria-label': 'Cambiar ' + x.name, onclick: () => habitForm(x, show) }, icon(x.icon),
      h('span', {}, x.name, h('small', {}, (x.goal === 7 ? 'Todos los días' : plural(x.goal, 'día', 'días') + ' por semana') + (x.units > 1 ? ', ' + x.units + ' veces al día' : ''))), h('em', {}, 'Cambiar')))));
  }
  $('view').replaceChildren(h('div', { class: 'hello' }, h('h1', {}, 'Enciende tu año'), h('p', {}, 'Cada cosa que haces alimenta el fuego. Elige tus hábitos o crea los tuyos. Podrás cambiarlo todo cuando quieras.'),
    ios && !standalone ? h('p', { class: 'install' }, h('b', {}, 'Antes, instálala. '), 'En Safari, toca Compartir y «Añadir a pantalla de inicio», y ábrela desde ahí. Lo que marques en Safari no pasa a la app instalada.') : '', box, list, h('div', { class: 'acts' }, go, h('button', { class: 'btn', onclick: () => $('file').click() }, 'Restaurar una copia'), h('span', { id: 'instala' }))));
  offer();
}

// Copias de seguridad
let prompt0 = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt0 = e; offer(); });
function offer() { const s = $('instala'); if (s && prompt0) s.replaceChildren(h('button', { class: 'btn', onclick: () => { prompt0.prompt(); prompt0 = null; s.replaceChildren(); } }, 'Instalar la app')); }
function data() {
  dialog('Tus datos', h('p', {}, 'Todo se guarda solo en este dispositivo. No se sincroniza y se pierde si borras los datos del navegador, así que guarda una copia de vez en cuando.'),
    h('div', { class: 'stack' }, h('button', { class: 'btn main', onclick: backup }, 'Guardar una copia'), h('button', { class: 'btn', onclick: () => $('file').click() }, 'Restaurar una copia'), prompt0 && h('button', { class: 'btn', onclick: () => { prompt0.prompt(); prompt0 = null; close(); } }, 'Instalar la app'), Object.keys(S.journal).length ? h('button', { class: 'btn', onclick: paginas }, 'Descargar mi diario') : ''),
    standalone ? '' : h('p', { class: 'note' }, 'Para instalarla en iPhone: abre esta página en Safari, toca Compartir y «Añadir a pantalla de inicio». La app instalada empieza vacía, así que guarda antes una copia y restáurala allí. En Android: menú de Chrome, «Instalar aplicación».'),
    h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: close }, 'Cerrar')));
}
// El diario ya no está en la app; quien escribió en él puede llevarse sus páginas
function paginas() { descarga(new File([Object.keys(S.journal).sort().map(k => k + '\n' + S.journal[k]).join('\n\n')], 'lumbre-diario.txt', { type: 'text/plain' }), 'Diario enviado a tus descargas'); }
async function descarga(f, dicho) {
  if (ios && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); close(); toast('Compartido'); return true; } catch (e) { if (e.name !== 'AbortError') { close(); toast('No se ha podido guardar'); } } return; }
  const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2e4); close(); toast(dicho); return true;
}
function backup() {
  descarga(new File([JSON.stringify(S)], 'lumbre-copia-' + today() + '.json', { type: 'application/json' }), 'Copia enviada a tus descargas').then(ok => { if (ok) anota(); });
}
// Una vez al mes, al abrir Lumbre, recuerda guardar la copia. Cuenta desde la última copia o el último aviso
const AVISO = 'lumbre.copia'; let avisado = '';
function anota() { if (DEMO) return; avisado = today(); try { localStorage.setItem(AVISO, avisado); } catch (e) {} }
function recuerda() {
  if (DEMO || isEmpty() || document.hidden || $('dlg').open || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
  let u = avisado; try { u = localStorage.getItem(AVISO) || u; } catch (e) {}
  // Quien ya usaba Lumbre antes de este aviso cuenta desde su primer hábito
  if (!/^\d{4}-\d\d-\d\d$/.test(u)) u = S.habits.map(x => x.from).sort()[0] || today();
  if (u > today()) { anota(); return; }
  if (key(plus(parse(u), 30)) > today()) { if (!avisado) { avisado = u; try { localStorage.setItem(AVISO, u); } catch (e) {} } return; }
  const d = dialog('Guarda tu copia del mes', h('p', {}, 'Lo que apuntas sólo está en este dispositivo. Si se borran los datos del navegador o quitas el icono, puedes perderlo.'), h('p', {}, 'Guarda el archivo fuera de Lumbre, por ejemplo en tu correo o en la nube.'),
    h('div', { class: 'acts' }, h('button', { class: 'btn main', onclick: backup }, 'Guardar una copia'), h('button', { class: 'btn', onclick: () => { anota(); close(); } }, 'Ahora no')),
    h('p', { class: 'note' }, 'Te lo recordamos una vez al mes. También puedes guardarla cuando quieras desde Datos.'));
  d.addEventListener('cancel', anota); d.addEventListener('close', () => d.removeEventListener('cancel', anota), { once: true });
}
setTimeout(recuerda, 1800); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(recuerda, 1800); });
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; let o = null; try { o = clean(JSON.parse(await f.text())); } catch (x) {}
  if (!o) { dialog('No es una copia de Lumbre', h('p', {}, 'Elige el archivo que guardaste desde Datos. Su nombre empieza por «lumbre-copia».'), h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: close }, 'Cerrar'))); return; }
  dialog('Restaurar esta copia', h('p', {}, `Tiene ${plural(o.habits.filter(x => !x.to).length, 'hábito', 'hábitos')}, ${plural(o.tasks.length, 'tarea', 'tareas')} y ${plural(Object.keys(o.marks).length, 'día marcado', 'días marcados')}. Sustituirá todo lo que tienes ahora.`),
    h('div', { class: 'acts' }, h('button', { class: 'btn main', onclick: () => { close(); if (replace(o)) { anota(); paint(); toast('Copia restaurada'); } } }, 'Sustituir'), h('button', { class: 'btn', onclick: close }, 'Cancelar')));
};
setOnFail(() => toast('No se ha podido guardar. Libera espacio o sal del modo privado.'));

function tickClock() { if (today() !== shownDay) { shownDay = today(); if (!$('dlg').open) paint(); else shownDay = ''; return; } const c = document.querySelector('.clock'); if (c) c.textContent = clock(); }
setInterval(tickClock, 5000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tickClock(); });
addEventListener('storage', e => { if (e.key === 'lumbre.v2' && !DEMO) { reload(); paint(); } });
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
tips(); paint(true);
