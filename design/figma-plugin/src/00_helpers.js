// ==== MatePaletas · Generador de diseño (helpers compartidos) ====
const HEX = {
  'brand-blue': '#2F80ED', 'brand-blue-dark': '#1E5FB8', 'brand-blue-soft': '#E4F0FF',
  'sky-top': '#BFE3FF', 'sky-bottom': '#EAF6FF', 'background': '#F5F9FF', 'surface': '#FFFFFF',
  'text-primary': '#20344D', 'text-secondary': '#5D7087', 'outline': '#2B3A55', 'border': '#D9E5F2',
  'answer-tile': '#FFD166', 'answer-tile-edge': '#E5A93B', 'disabled': '#C9D3DE',
  'area/numbers-bg': '#E9F7EF', 'area/numbers': '#3FAF7A',
  'area/addition-bg': '#E4F0FF', 'area/addition': '#2F80ED',
  'area/subtraction-bg': '#FFE8E2', 'area/subtraction': '#E98270',
  'area/multiplication-bg': '#EEE8FF', 'area/multiplication': '#8C70D6',
  'area/division-bg': '#DFF6F3', 'area/division': '#35AFA3',
  'area/fractions-bg': '#FFF3D5', 'area/fractions': '#D99B25',
  'value/kindness': '#FF8E7A', 'value/respect': '#FFD166', 'value/honesty': '#59B9F2',
  'value/responsibility': '#FFB36B', 'value/patience': '#BBA7F2', 'value/solidarity': '#65CDBB'
};
const TS = { display: [34, 'Black', 120], title: [28, 'ExtraBold', 125], op: [44, 'Black', 110], tile: [40, 'ExtraBold', 100],
  prompt: [24, 'Bold', 125], body: [18, 'SemiBold', 140], button: [20, 'ExtraBold', 110], label: [16, 'Bold', 125], small: [14, 'SemiBold', 130] };
const TSN = { display: 'Display', title: 'Título', op: 'Operación', tile: 'Ficha', prompt: 'Consigna', body: 'Cuerpo', button: 'Botón', label: 'Etiqueta', small: 'Pequeño' };
const PAGES = ['Sistema de diseño', 'Pantallas · Teléfono', 'Pantallas · Tableta'];
const OLD_PAGES = ['Portada', 'Fundamentos', 'Componentes', 'Page 1', 'Página 1'];
let FS = {}, V = {}, STY = {}, COMP = {};

function rgb(h) { h = h.replace('#', ''); return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 }; }
function S(h, o) { return { type: 'SOLID', color: rgb(h), opacity: o == null ? 1 : o }; }
function P(name, o) { const p = S(HEX[name] || name, o); const v = V[name]; return v ? figma.variables.setBoundVariableForPaint(p, 'color', v) : p; }
function shadow(h, y, blur, a) { const c = rgb(h); return { type: 'DROP_SHADOW', color: { r: c.r, g: c.g, b: c.b, a: a }, offset: { x: 0, y: y }, radius: blur, spread: 0, visible: true, blendMode: 'NORMAL' }; }
const SOFT = () => [shadow('#20344D', 6, 18, 0.10)];

async function loadFonts() {
  const all = await figma.listAvailableFontsAsync();
  let fam = all.filter(f => f.fontName.family === 'Nunito').map(f => f.fontName);
  if (!fam.length) fam = all.filter(f => f.fontName.family === 'Inter').map(f => f.fontName);
  const norm = s => s.replace(/\s/g, '').toLowerCase();
  const pick = w => fam.find(f => norm(f.style) === norm(w)) || fam.find(f => norm(f.style) === 'bold') || fam[0];
  for (const w of ['Regular', 'SemiBold', 'Bold', 'ExtraBold', 'Black']) { FS[w] = pick(w); await figma.loadFontAsync(FS[w]); }
}
async function loadVars() { for (const v of await figma.variables.getLocalVariablesAsync('COLOR')) V[v.name] = v; }
async function loadStyles() { const ss = await figma.getLocalTextStylesAsync(); for (const k in TSN) { const s = ss.find(x => x.name === 'MP/' + TSN[k]); if (s) STY[k] = s; } }
function findPage(name) { return figma.root.children.find(x => x.name === name); }
async function loadComps() {
  const p = findPage('Sistema de diseño');
  if (!p) throw new Error('Falta la página «Sistema de diseño»: ejecuta primero la parte A.');
  await p.loadAsync();
  for (const n of p.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    if (n.type === 'COMPONENT' && n.parent && n.parent.type === 'COMPONENT_SET') continue;
    COMP[n.name] = n;
  }
}
async function init(withComps) { await loadFonts(); await loadVars(); await loadStyles(); if (withComps) await loadComps(); }
function clear(page) { for (const c of [...page.children]) c.remove(); }

async function T(s, key, col, o) {
  o = o || {}; const d = TS[key]; const t = figma.createText();
  t.fontName = FS[d[1]]; t.fontSize = d[0]; t.characters = s; t.lineHeight = { unit: 'PERCENT', value: d[2] };
  if (STY[key]) await t.setTextStyleIdAsync(STY[key].id);
  t.fills = [P(col || 'text-primary')];
  if (o.w) { t.resize(o.w, t.height); t.textAutoResize = 'HEIGHT'; }
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || s.slice(0, 32);
  return t;
}
function pad(f, p) {
  if (p == null) return;
  const a = Array.isArray(p) ? (p.length === 2 ? [p[0], p[1], p[0], p[1]] : p) : [p, p, p, p];
  f.paddingTop = a[0]; f.paddingRight = a[1]; f.paddingBottom = a[2]; f.paddingLeft = a[3];
}
function setupAL(f, dir, o) {
  o = o || {}; f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO';
  f.fills = o.fill ? [P(o.fill, o.op)] : []; f.itemSpacing = o.gap || 0; pad(f, o.pad);
  if (o.name) f.name = o.name; if (o.align) f.counterAxisAlignItems = o.align; if (o.just) f.primaryAxisAlignItems = o.just;
  if (o.r) f.cornerRadius = o.r; if (o.stroke) { f.strokes = [P(o.stroke)]; f.strokeWeight = o.sw || 2; }
  f.clipsContent = false; return f;
}
function AL(dir, o) { return setupAL(figma.createFrame(), dir || 'VERTICAL', o); }
function CAL(name, dir, o) { const c = figma.createComponent(); setupAL(c, dir || 'VERTICAL', o); c.name = name; return c; }
function fixW(f, w) {
  f.resize(w, Math.max(1, f.height));
  if (f.layoutMode === 'HORIZONTAL') { f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'AUTO'; }
  else { f.counterAxisSizingMode = 'FIXED'; f.primaryAxisSizingMode = 'AUTO'; }
  return f;
}
function fixWH(f, w, h) { f.resize(w, h); f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; return f; }
function add(p, c, o) {
  p.appendChild(c); o = o || {};
  if (o.fillW) { c.layoutSizingHorizontal = 'FILL'; if (c.type === 'TEXT') c.textAutoResize = 'HEIGHT'; }
  if (o.fillH) c.layoutSizingVertical = 'FILL'; return c;
}
function abs(p, c, x, y) { p.appendChild(c); c.layoutPositioning = 'ABSOLUTE'; c.x = x; c.y = y; return c; }
function spacer(p, size) {
  const s = figma.createFrame(); s.name = 'Espacio'; s.fills = []; s.resize(size || 1, size || 1); p.appendChild(s);
  if (!size) s.layoutGrow = 1; return s;
}
function scaleAll(n) { if ('constraints' in n && n.parent && n.parent.type !== 'GROUP' && n.parent.type !== 'BOOLEAN_OPERATION') { try { n.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; } catch (e) {} } if ('children' in n) for (const c of n.children) scaleAll(c); }
function vec(p, d, col, w, dash) { const v = figma.createVector(); p.appendChild(v); v.vectorPaths = [{ windingRule: 'NONE', data: d }]; v.strokes = [P(col || 'brand-blue-dark')]; v.strokeWeight = w || 3; v.strokeCap = 'ROUND'; v.fills = []; if (dash) v.dashPattern = dash; return v; }
function SVG(str, name, w, h) { const n = figma.createNodeFromSvg(str); n.name = name; if (w) n.resize(w, h || w); return n; }
function rect(p, x, y, w, h, col, r, st) {
  const n = figma.createRectangle(); n.resize(w, h); n.x = x; n.y = y; n.fills = [S(col)]; if (r) n.cornerRadius = r;
  if (st) { n.strokes = [S('#2B3A55')]; n.strokeWeight = st; } p.appendChild(n); n.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; return n;
}
function oval(p, x, y, w, h, col, st) {
  const n = figma.createEllipse(); n.resize(w, h); n.x = x; n.y = y; n.fills = [S(col)];
  if (st) { n.strokes = [S('#2B3A55')]; n.strokeWeight = st; } p.appendChild(n); n.constraints = { horizontal: 'SCALE', vertical: 'SCALE' }; return n;
}
function variantOf(setNode, variant) {
  if (setNode.type !== 'COMPONENT_SET') return setNode;
  const want = Object.entries(variant || {}).map(e => e[0] + '=' + e[1]);
  const found = setNode.children.find(ch => want.every(w => ch.name.split(', ').includes(w)));
  if (!found && typeof STRICT !== 'undefined' && STRICT) throw new Error('Variante no encontrada: ' + setNode.name + ' ' + want.join(', '));
  return found || setNode.defaultVariant;
}
function I(name, variant, props) {
  const n = COMP[name]; if (!n) throw new Error('Componente no encontrado: ' + name);
  const i = variantOf(n, variant).createInstance();
  for (const k in (props || {})) {
    const key = Object.keys(i.componentProperties).find(x => x.split('#')[0] === k);
    if (key) { const o = {}; o[key] = props[k]; i.setProperties(o); }
  }
  return i;
}
function place(nodes, x0, y0, gap) { let x = x0; for (const n of nodes) { n.x = x; n.y = y0; x += n.width + (gap || 80); } return x; }

const ICON = {
  speaker: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="#2F80ED"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#2F80ED" stroke-width="2" stroke-linecap="round"/></svg>',
  back: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 5l-7 7 7 7" stroke="#20344D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevron: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 5l7 7-7 7" stroke="#5D7087" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  down: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9l6 6 6-6" stroke="#20344D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8 5.5v13l11-6.5z" fill="#FFFFFF"/></svg>',
  check: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg width="26" height="26" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 2l3 6.5 7 .8-5.2 4.7 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z" fill="#FFD166" stroke="#E5A93B" stroke-width="1.5"/></svg>',
  st0: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="#5D7087" stroke-width="2.5"/></svg>',
  st1: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="#2F80ED" stroke-width="2.5"/><path d="M12 3a9 9 0 0 1 0 18z" fill="#2F80ED"/></svg>',
  st2: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="9" stroke="#2F80ED" stroke-width="2.5"/><circle cx="12" cy="12" r="4" fill="#2F80ED"/></svg>',
  st3: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#1E5FB8"/><path d="M7 12.5l3.5 3.5L17 9" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
