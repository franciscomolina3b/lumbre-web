export const $ = id => document.getElementById(id);
export function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
}
// Solo para marcado fijo escrito en el código, nunca para texto del usuario
export const markup = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; };

export const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const parse = k => { const [a, b, c] = k.split('-').map(Number); return new Date(a, b - 1, c); };
export const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const monday = d => plus(d, -((d.getDay() + 6) % 7));
export const today = () => key(new Date());
export const fmt = (d, o) => new Intl.DateTimeFormat('es-ES', o).format(d);
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
export const LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const letter = k => LETTERS[(parse(k).getDay() + 6) % 7];
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} };

const P = {
  flame: '<path d="M12 3c1 4 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2 1-3.400 2-4.500.4 1.500 1 2 1.800 2.300C10 8.500 10.500 5.500 12 3z"/>',
  bolt: '<path d="M13 3 5 13.500h6L10 21l9-11h-6.500z"/>',
  grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  wave: '<path d="M3 17c3 0 3-7 6-7s3 4 6 4 3-8 6-8M3 21h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400"/>',
  box: '<path d="M4 8h16v11H4zM3 4h18v4H3zM10 12h4"/>',
  drop: '<path d="M12 3.500c3 3.800 5.500 6.800 5.500 10.200a5.500 5.500 0 0 1-11 0C6.500 10.300 9 7.300 12 3.500z"/>',
  book: '<path d="M12 6.500C10 5 7 4.700 4 5v13c3-.3 6 0 8 1.500 2-1.500 5-1.800 8-1.500V5c-3-.3-6 0-8 1.500zM12 6.500v13"/>',
  weight: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  lotus: '<path d="M12 6c2.500 2.500 3 7 0 12-3-5-2.500-9.500 0-12zM12 18c-5 0-8-2.500-8.500-7 3 0 5 1 6.300 3M12 18c5 0 8-2.500 8.500-7-3 0-5 1-6.300 3"/>',
  moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
  pen: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM13.500 7l3.500 3.500"/>',
  leaf: '<path d="M5 19c0-9 5-14 15-14 0 10-5 15-13 13M5 19c2-4 5-7 9-9"/>',
  phone: '<path d="M8 3h8v18H8zM4 4l16 16"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M14.800 9.200c-.8-.8-1.800-1.200-2.800-1.200-1.700 0-2.800.8-2.800 2s1.100 1.700 2.800 2 2.800.9 2.800 2-1.100 2-2.800 2c-1.100 0-2.200-.4-3-1.200M12 6.500V8M12 16v1.500"/>',
  heart: '<path d="M12 20C6 15.500 3.500 12.500 3.500 9a4.200 4.200 0 0 1 8.500-1.500A4.200 4.200 0 0 1 20.500 9c0 3.500-2.500 6.500-8.500 11z"/>',
  chat: '<path d="M4 5h16v11h-8l-4 4v-4H4z"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
  camera: '<path d="M4 8h4l1.500-3h5L16 8h4v11H4z"/><circle cx="12" cy="13" r="3.200"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5.500 5 11.500 0 17-5-5.500-5-11.500 0-17z"/>',
  home: '<path d="M4 11l8-7 8 7v9h-5v-5H9v5H4z"/>',
  spark: '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path class="tick" pathLength="1" d="M5.500 12.500l4.200 4.200L18.500 8"/>',
  left: '<path d="M14.500 5.500 8 12l6.500 6.500"/>', right: '<path d="M9.500 5.500 16 12l-6.500 6.500"/>',
  bars: '<path d="M4 20h16M7 16v-5M12 16V5M17 16V9"/>',
  list: '<path d="M4 7l1.500 1.500L8 6M4 16l1.500 1.500L8 15M12 7.500h8M12 16.500h8"/>',
  target: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12h.01"/>',
  page: '<path d="M6 3.500h12v17H6zM9.500 8h5M9.500 12h5M9.500 16h2.500"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
  flag: '<path d="M6 21V4h11l-2.500 4L17 12H6"/>',
  share: '<path d="M12 15V3.5M8 7l4-3.8L16 7M7 10.5H5.5v10h13v-10H17"/>',
};
export const icon = n => markup('<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.spark) + '</svg>');
export const HABIT_ICONS = ['drop', 'weight', 'leaf', 'moon', 'book', 'lotus', 'phone', 'globe', 'coin', 'home', 'heart', 'chat', 'pen', 'music', 'camera', 'spark'];
