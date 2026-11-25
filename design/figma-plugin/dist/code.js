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

// ==== MatePaletas · Ilustración (fuente única de SVG para Figma y para la app) ====
// Estilo: 2D de caricatura, contorno grueso #2B3A55, un tono de sombra, brillos blancos suaves.
// Sin texto dentro de los dibujos (los números de monedas y bloques son trazos simples).
const ART = (() => {
  const O = '#2B3A55';
  const svg = (w, h, body, vb) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + (vb || '0 0 ' + w + ' ' + h) + '">' + body + '</svg>';
  const g = (x, y, s, body, extra) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + (extra || '') + '>' + body + '</g>';
  const st = (w) => ' stroke="' + O + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"';
  const C = (cx, cy, r, f, w) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + (w === 0 ? '' : st(w)) + '/>';
  const E = (cx, cy, rx, ry, f, w, op) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (w === 0 ? '' : st(w)) + (op != null ? ' opacity="' + op + '"' : '') + '/>';
  const R = (x, y, w, h, r, f, sw, op) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (sw === 0 ? '' : st(sw)) + (op != null ? ' opacity="' + op + '"' : '') + '/>';
  const Pth = (d, f, sw, op) => '<path d="' + d + '" fill="' + (f || 'none') + '"' + (sw === 0 ? '' : st(sw)) + (op != null ? ' opacity="' + op + '"' : '') + '/>';
  const line = (d, col, w, op) => '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (op != null ? ' opacity="' + op + '"' : '') + '/>';
  // Brazo con contorno: trazo grueso oscuro + trazo de color encima.
  const arm = (d, col, hx, hy, hr) => line(d, O, 11) + line(d, col, 6) + C(hx, hy, hr || 7, col, 3.5);
  const shine = (d) => line(d, '#FFFFFF', 5, 0.65);
  const sparkle = (x, y, s) => g(x, y, s || 1, Pth('M0 -8 Q1.5 -1.5 8 0 Q1.5 1.5 0 8 Q-1.5 1.5 -8 0 Q-1.5 -1.5 0 -8Z', '#FFD166', 2));

  // ---------- Paletín (120 × 150) ----------
  const BLUE = '#2F80ED', BLUE_D = '#1E5FB8';
  const eyes = (kind) => {
    if (kind === 'happy') return line('M39 57 Q46 49 53 57', O, 4.5) + line('M67 57 Q74 49 81 57', O, 4.5);
    const dx = kind === 'right' ? 3 : 0, dy = kind === 'up' ? -3 : 0;
    return E(46, 56, 7.5, 9.5, O, 0) + E(74, 56, 7.5, 9.5, O, 0) +
      C(48.5 + dx, 52 + dy, 2.8, '#FFFFFF', 0) + C(76.5 + dx, 52 + dy, 2.8, '#FFFFFF', 0) +
      C(44 + dx, 60 + dy, 1.2, '#FFFFFF', 0) + C(72 + dx, 60 + dy, 1.2, '#FFFFFF', 0);
  };
  const cheeks = E(33, 72, 7, 4, '#FF8E7A', 0, 0.75) + E(87, 72, 7, 4, '#FF8E7A', 0, 0.75);
  const MOUTH = {
    smile: line('M48 74 Q60 86 72 74', O, 4),
    open: Pth('M46 72 Q60 96 74 72 Z', O, 0) + Pth('M51 81 Q60 89 69 81 Q60 84 51 81Z', '#FF8E7A', 0),
    hmm: line('M53 80 Q60 76 68 79', O, 4),
    grin: Pth('M47 73 Q60 90 73 73 Z', O, 0) + Pth('M50 74 L70 74 L68 77 L52 77Z', '#FFFFFF', 0)
  };
  function paletinBody(face, armsBack, armsFront) {
    return E(60, 146, 28, 4, O, 0, 0.15) + armsBack +
      R(50, 102, 20, 42, 8, '#F2C48D', 4) + line('M56 114 L56 132', '#D9A36A', 2.5) + line('M64 120 L64 138', '#D9A36A', 2.5) +
      R(18, 6, 84, 106, 40, BLUE, 4) +
      Pth('M80 10 Q100 20 100.5 58 L100.5 72 Q100 106 62 110 Q90 98 92 66 Q94 30 80 10Z', BLUE_D, 0, 0.45) +
      shine('M33 34 Q37 20 52 15') + C(30, 46, 3, '#FFFFFF', 0).replace('/>', ' opacity="0.6"/>') +
      face + armsFront;
  }
  const POSES = {
    greeting: () => paletinBody(eyes() + cheeks + MOUTH.smile, '',
      arm('M100 66 Q114 52 110 34', BLUE, 110, 30, 8) + line('M118 20 L122 14', O, 3) + line('M120 30 L126 28', O, 3) + arm('M20 76 Q10 86 14 98', BLUE, 15, 101)),
    thinking: () => paletinBody(eyes('up') + cheeks + MOUTH.hmm, '',
      arm('M100 78 Q102 96 82 96', BLUE, 79, 94, 8) + arm('M20 78 Q10 88 14 100', BLUE, 15, 103) +
      C(106, 22, 4, '#FFFFFF', 3) + C(114, 10, 6, '#FFFFFF', 3)),
    cheer: () => paletinBody(eyes() + cheeks + MOUTH.grin, '',
      arm('M100 64 Q114 50 112 32', BLUE, 112, 28, 8) + arm('M20 64 Q6 50 8 32', BLUE, 8, 28, 8) + sparkle(14, 12, 0.7) + sparkle(108, 10, 0.7)),
    joy: () => paletinBody(eyes('happy') + cheeks + MOUTH.open, '',
      arm('M100 62 Q116 52 116 36', BLUE, 116, 32, 8) + arm('M20 62 Q4 52 4 36', BLUE, 4, 32, 8) +
      sparkle(10, 12, 0.8) + sparkle(112, 8, 0.9) + sparkle(104, 30, 0.5)),
    pointing: () => paletinBody(eyes('right') + cheeks + MOUTH.smile, '',
      arm('M100 72 L116 66', BLUE, 117, 65, 7) + line('M120 62 L128 59', O, 7) + line('M120 62 L128 59', BLUE, 3) + arm('M20 76 Q10 86 14 98', BLUE, 15, 101))
  };
  const paletin = (pose) => svg(120, 150, POSES[pose || 'greeting'](), '0 0 130 152');

  // ---------- Amigos de área (120 × 120): 3 poses ----------
  const friendArms = (pose, col, y) => pose === 'wave'
    ? arm('M84 ' + y + ' Q98 ' + (y - 14) + ' 96 ' + (y - 30), col, 96, y - 34, 6) + arm('M36 ' + y + ' Q28 ' + (y + 8) + ' 30 ' + (y + 16), col, 30, y + 18, 6)
    : pose === 'joy'
      ? arm('M84 ' + y + ' Q98 ' + (y - 10) + ' 100 ' + (y - 28), col, 100, y - 32, 6) + arm('M36 ' + y + ' Q22 ' + (y - 10) + ' 20 ' + (y - 28), col, 20, y - 32, 6)
      : arm('M84 ' + y + ' Q92 ' + (y + 8) + ' 90 ' + (y + 16), col, 90, y + 18, 6) + arm('M36 ' + y + ' Q28 ' + (y + 8) + ' 30 ' + (y + 16), col, 30, y + 18, 6);
  const fEyes = (pose, x1, x2, y) => pose === 'joy'
    ? line('M' + (x1 - 5) + ' ' + y + ' Q' + x1 + ' ' + (y - 6) + ' ' + (x1 + 5) + ' ' + y, O, 3.5) + line('M' + (x2 - 5) + ' ' + y + ' Q' + x2 + ' ' + (y - 6) + ' ' + (x2 + 5) + ' ' + y, O, 3.5)
    : E(x1, y, 5, 6.5, O, 0) + E(x2, y, 5, 6.5, O, 0) + C(x1 + 1.8, y - 2.4, 1.8, '#FFFFFF', 0) + C(x2 + 1.8, y - 2.4, 1.8, '#FFFFFF', 0);
  const fMouth = (pose, x, y) => pose === 'joy' ? Pth('M' + (x - 7) + ' ' + y + ' Q' + x + ' ' + (y + 12) + ' ' + (x + 7) + ' ' + y + 'Z', O, 0) : line('M' + (x - 6) + ' ' + y + ' Q' + x + ' ' + (y + 6) + ' ' + (x + 6) + ' ' + y, O, 3);
  const shadow0 = E(60, 114, 32, 4, O, 0, 0.15);
  const FRIENDS = {
    // Números · parque: ajolote
    axolotl: { name: 'Ajolote', area: 'numbers', draw: (p) => {
      const P = '#FFB3C6', PD = '#FF7FA3';
      const gill = (x, y, dir) => [0, 1, 2].map(i => line('M' + x + ' ' + (y + i * 9) + ' Q' + (x + dir * 14) + ' ' + (y - 6 + i * 9) + ' ' + (x + dir * 20) + ' ' + (y + 2 + i * 10), O, 8) + line('M' + x + ' ' + (y + i * 9) + ' Q' + (x + dir * 14) + ' ' + (y - 6 + i * 9) + ' ' + (x + dir * 20) + ' ' + (y + 2 + i * 10), PD, 4)).join('');
      return shadow0 + Pth('M78 96 Q104 100 110 84 Q100 92 84 88Z', P, 3) +
        E(60, 88, 26, 22, P, 3) + E(60, 94, 14, 10, '#FFE1EA', 0) +
        gill(30, 34, -1) + gill(90, 34, 1) + E(60, 50, 34, 27, P, 3) + Pth('M84 34 Q93 46 92 60 Q88 72 70 76 Q88 64 84 34Z', PD, 0, 0.35) +
        fEyes(p, 47, 73, 48) + fMouth(p, 60, 62) + E(38, 60, 5, 3, '#FF7FA3', 0, 0.7) + E(82, 60, 5, 3, '#FF7FA3', 0, 0.7) +
        friendArms(p, P, 86) + E(46, 108, 9, 6, P, 3) + E(74, 108, 9, 6, P, 3);
    } },
    // Sumas · mercado: colibrí
    hummingbird: { name: 'Colibrí', area: 'addition', draw: (p) => {
      const G = '#4CC38A', GD = '#2E9E6B';
      const wing = p === 'normal' ? Pth('M70 62 Q104 50 112 66 Q96 76 72 74Z', '#9FE3C4', 3) : Pth('M70 60 Q96 22 112 30 Q100 56 74 70Z', '#9FE3C4', 3);
      const wing2 = p === 'joy' ? Pth('M50 60 Q24 22 8 30 Q20 56 46 70Z', '#9FE3C4', 3) : '';
      return shadow0 + wing2 + Pth('M52 92 L44 112 L60 100 L72 112 L66 92Z', GD, 3) +
        E(60, 72, 22, 26, G, 3) + E(60, 82, 12, 12, '#FFF3D5', 0) + Pth('M46 60 Q60 72 74 60 Q70 72 60 74 Q50 72 46 60Z', '#FF6B6B', 0) +
        C(60, 40, 22, G, 3) + Pth('M78 36 L112 30 L80 44Z', '#5D7087', 3) + fEyes(p, 53, 69, 38) + wing +
        Pth('M60 18 Q66 8 74 12 Q66 14 64 22Z', GD, 2.5);
    } },
    // Restas · paletería: tlacuache
    opossum: { name: 'Tlacuache', area: 'subtraction', draw: (p) => {
      const Gy = '#B8C2CC', W = '#F4F1EC';
      return shadow0 + line('M82 96 Q110 96 108 76 Q106 64 96 68', '#F2A7B5', 6) + line('M82 96 Q110 96 108 76 Q106 64 96 68', O, 1.5) +
        E(60, 88, 24, 22, Gy, 3) + E(60, 92, 13, 12, W, 0) +
        C(34, 26, 11, '#5D7087', 3) + C(86, 26, 11, '#5D7087', 3) + C(34, 26, 5, '#F2A7B5', 0) + C(86, 26, 5, '#F2A7B5', 0) +
        Pth('M28 50 Q30 22 60 22 Q90 22 92 50 Q92 68 60 76 Q28 68 28 50Z', W, 3) + Pth('M60 22 Q50 34 52 44 L60 40 L68 44 Q70 34 60 22Z', Gy, 0) +
        fEyes(p, 47, 73, 48) + C(60, 60, 4.5, '#F2A7B5', 2.5) + fMouth(p, 60, 66) + friendArms(p, Gy, 86) +
        E(46, 108, 9, 6, '#5D7087', 3) + E(74, 108, 9, 6, '#5D7087', 3);
    } },
    // Multiplicación · huerto: teporingo (conejo de los volcanes)
    rabbit: { name: 'Teporingo', area: 'multiplication', draw: (p) => {
      const B = '#B98A62', Cr = '#F3E2C3';
      return shadow0 + E(60, 88, 24, 22, B, 3) + E(60, 92, 13, 13, Cr, 0) +
        E(42, 22, 9, 13, B, 3) + E(78, 22, 9, 13, B, 3) + E(42, 23, 4, 7, '#F2A7B5', 0) + E(78, 23, 4, 7, '#F2A7B5', 0) +
        E(60, 50, 30, 26, B, 3) + Pth('M82 34 Q92 48 88 62 Q82 72 70 74 Q86 60 82 34Z', '#8C6648', 0, 0.35) + E(60, 60, 12, 9, Cr, 0) +
        fEyes(p, 48, 72, 46) + Pth('M56 56 L64 56 L60 61Z', '#F2A7B5', 2) + fMouth(p, 60, 63) + friendArms(p, B, 86) +
        E(46, 108, 10, 6, Cr, 3) + E(74, 108, 10, 6, Cr, 3);
    } },
    // División · día de campo: tortuga
    turtle: { name: 'Tortuga', area: 'division', draw: (p) => {
      const Gs = '#A6D98A', Sh = '#6CBF6A';
      return shadow0 + E(36, 106, 10, 7, Gs, 3) + E(84, 106, 10, 7, Gs, 3) +
        Pth('M24 98 Q24 58 60 56 Q96 58 96 98Z', Sh, 3) +
        Pth('M48 64 L60 60 L72 64 L72 78 L60 82 L48 78Z', '#4E9E4D', 2) + Pth('M34 80 L46 78 L48 92 L36 96Z', '#4E9E4D', 2) + Pth('M86 80 L74 78 L72 92 L84 96Z', '#4E9E4D', 2) +
        R(22, 94, 76, 8, 4, '#F3E2C3', 3) + friendArms(p, Gs, 76) +
        C(60, 38, 22, Gs, 3) + fEyes(p, 52, 68, 36) + fMouth(p, 60, 46) + E(44, 44, 4, 2.5, '#FF8E7A', 0, 0.6) + E(76, 44, 4, 2.5, '#FF8E7A', 0, 0.6);
    } }
  };
  const FRIEND_POSES = { normal: 'Normal', wave: 'Saludo', joy: 'Alegría' };
  const friend = (id, pose) => svg(120, 120, FRIENDS[id].draw(pose || 'normal'));

  // ---------- Objetos contables (48 × 48) ----------
  const leaf = (x, y, r) => Pth('M' + x + ' ' + y + ' q6 -7 12 -3 q-5 7 -12 3z', '#78C9A8', 2).replace('<path', '<path transform="rotate(' + (r || 0) + ' ' + x + ' ' + y + ')"');
  const hl = (cx, cy, r) => E(cx, cy, r, r * 0.6, '#FFFFFF', 0, 0.55);
  const OBJECTS = {
    orange: ['naranja', 'naranjas', () => C(24, 27, 17, '#FFA94D', 3) + Pth('M34 18 Q40 28 36 38 Q30 44 22 44 Q36 36 34 18Z', '#E8862F', 0, 0.5) + hl(17, 21, 4) + C(24, 11, 1.8, '#8B5E3C', 0) + leaf(25, 10, -20)],
    strawberry: ['fresa', 'fresas', () => Pth('M24 44C12 36 7 26 9 19c2-5 8-7 15-4 7-3 13-1 15 4 2 7-3 17-15 25z', '#FF6B6B', 3) + Pth('M32 22 Q36 30 28 38 Q34 28 32 22Z', '#E04E4E', 0, 0.6) + Pth('M14 13l10 4 10-4-4 6h-12z', '#78C9A8', 2) + C(18, 25, 1.4, '#FFD166', 0) + C(27, 27, 1.4, '#FFD166', 0) + C(22, 33, 1.4, '#FFD166', 0) + C(30, 22, 1.4, '#FFD166', 0) + C(16, 19, 1.4, '#FFD166', 0)],
    apple: ['manzana', 'manzanas', () => Pth('M24 16 C14 10 6 18 7 28 C8 38 16 45 24 41 C32 45 40 38 41 28 C42 18 34 10 24 16Z', '#F25C54', 3) + Pth('M34 18 Q42 30 34 40 Q30 42 27 41 Q38 32 34 18Z', '#D63F3A', 0, 0.6) + hl(15, 22, 3.5) + line('M24 16 L25 9', O, 3) + leaf(25, 11, -25)],
    cookie: ['galleta', 'galletas', () => C(24, 24, 18, '#E5A93B', 3) + Pth('M36 12 Q44 24 38 34 Q30 42 20 42 Q36 34 36 12Z', '#C98B2A', 0, 0.45) + C(17, 18, 3, '#8B5E3C', 0) + C(29, 20, 3, '#8B5E3C', 0) + C(21, 30, 3, '#8B5E3C', 0) + C(31, 31, 2.5, '#8B5E3C', 0) + C(14, 28, 2, '#8B5E3C', 0)],
    popsicle: ['paleta', 'paletas', () => R(20, 32, 8, 13, 3, '#F2C48D', 2.5) + R(11, 3, 26, 33, 12, '#FF8E7A', 3) + Pth('M30 6 Q36 12 36 22 L36 26 Q35 34 26 35 Q33 28 32 20 Q32 12 30 6Z', '#E5705C', 0, 0.5) + line('M16 12 Q17 8 21 7', '#FFFFFF', 3, 0.7)],
    concha: ['concha', 'conchas', () => Pth('M5 34 Q6 12 24 11 Q42 12 43 34Z', '#F7C6D3', 3) + R(4, 32, 40, 7, 3.5, '#E5A93B', 3) + line('M24 13 L24 33 M14 16 L18 33 M34 16 L30 33 M8 24 Q24 18 40 24', '#E79AB0', 2.2)],
    corn: ['elote', 'elotes', () => Pth('M24 4 Q34 8 34 24 Q34 38 24 44 Q14 38 14 24 Q14 8 24 4Z', '#FFD166', 3) + [8, 14, 20, 26, 32, 38].map(y => line('M17 ' + y + ' L31 ' + y, '#E5A93B', 1.5)).join('') + line('M20 6 L20 42 M28 6 L28 42', '#E5A93B', 1.5) + Pth('M14 26 Q6 36 14 46 Q18 40 22 44 Q18 34 14 26Z', '#78C9A8', 2.5) + Pth('M34 26 Q42 36 34 46 Q30 40 26 44 Q30 34 34 26Z', '#5DB38A', 2.5)],
    mango: ['mango', 'mangos', () => Pth('M12 30 Q8 14 24 8 Q40 6 42 22 Q42 38 26 42 Q14 42 12 30Z', '#FFB347', 3) + Pth('M12 30 Q14 40 26 42 Q18 34 22 22 Q14 24 12 30Z', '#F25C54', 0, 0.55) + hl(31, 16, 4) + leaf(28, 8, -40)],
    banana: ['plátano', 'plátanos', () => Pth('M8 14 Q10 36 30 40 Q42 41 44 34 Q30 34 22 26 Q14 18 14 10Z', '#FFE066', 3) + Pth('M14 18 Q20 32 34 36', '#E5C14A', 0) + line('M14 18 Q20 32 36 37', '#E5C14A', 2) + R(10, 6, 5, 6, 2, '#8B5E3C', 2)],
    watermelon: ['sandía', 'sandías', () => Pth('M4 16 Q24 52 44 16Z', '#FF6B6B', 3) + Pth('M4 16 Q24 52 44 16 L40 16 Q24 44 8 16Z', '#78C9A8', 0) + line('M4 16 L44 16', O, 3) + Pth('M4 16 Q24 52 44 16', null, 3) + E(18, 24, 1.6, 2.4, O, 0) + E(26, 28, 1.6, 2.4, O, 0) + E(31, 21, 1.6, 2.4, O, 0) + E(22, 33, 1.6, 2.4, O, 0)],
    lemon: ['limón', 'limones', () => E(24, 26, 16, 14, '#9CD86A', 3) + Pth('M34 16 Q42 26 34 36 Q28 40 22 40 Q36 30 34 16Z', '#6FB548', 0, 0.5) + hl(18, 21, 3.5) + C(9, 26, 2.2, '#9CD86A', 2)],
    avocado: ['aguacate', 'aguacates', () => Pth('M24 4 Q34 6 36 22 Q42 32 36 40 Q30 46 24 46 Q18 46 12 40 Q6 32 12 22 Q14 6 24 4Z', '#4E9E4D', 3) + Pth('M24 10 Q31 12 32 24 Q36 32 32 38 Q28 42 24 42 Q20 42 16 38 Q12 32 16 24 Q17 12 24 10Z', '#D7EFA0', 0) + C(24, 31, 7, '#A4704A', 2.5) + hl(21, 28, 2)],
    carrot: ['zanahoria', 'zanahorias', () => Pth('M18 14 Q24 10 32 16 Q30 30 16 44 Q14 30 18 14Z', '#FF9F43', 3) + line('M20 22 L25 23 M19 30 L23 31', '#E07E22', 2) + Pth('M26 13 Q28 2 34 4 Q32 10 28 15 Q36 8 42 12 Q36 16 30 17Z', '#78C9A8', 2.5)],
    tomato: ['jitomate', 'jitomates', () => E(24, 28, 18, 15, '#F25C54', 3) + Pth('M36 20 Q44 30 36 40 Q30 44 24 43 Q38 34 36 20Z', '#D63F3A', 0, 0.55) + hl(16, 23, 3.5) + Pth('M24 14 L18 10 L22 16 L14 16 L22 18 L24 22 L26 18 L34 16 L26 16 L30 10Z', '#78C9A8', 2)],
    flower: ['flor de cempasúchil', 'flores de cempasúchil', () => line('M24 30 L24 46', '#5DB38A', 4) + leaf(24, 40, -150) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => E(24 + 11 * Math.cos(a * Math.PI / 180), 20 + 11 * Math.sin(a * Math.PI / 180), 7, 7, '#FFA51F', 2.5)).join('') + C(24, 20, 9, '#FF8A00', 2.5) + C(24, 20, 4, '#E5A93B', 0)],
    balloon: ['globo', 'globos', () => E(24, 18, 14, 16, '#BBA7F2', 3) + Pth('M21 34 L27 34 L24 38Z', '#BBA7F2', 2) + line('M24 38 Q20 42 26 46', O, 2) + hl(18, 12, 4)],
    marble: ['canica', 'canicas', () => C(24, 24, 16, '#59B9F2', 3) + Pth('M14 24 Q24 14 34 26 Q26 20 14 24Z', '#FFFFFF', 0, 0.8) + Pth('M16 30 Q24 36 32 30', '#2F80ED', 0) + line('M16 30 Q24 36 33 29', '#1E5FB8', 3) + hl(18, 17, 3.5)],
    ball: ['pelota', 'pelotas', () => C(24, 24, 17, '#FFFFFF', 3) + Pth('M24 7 A17 17 0 0 1 41 24 L24 24Z', '#FF6B6B', 0) + Pth('M24 41 A17 17 0 0 1 7 24 L24 24Z', '#59B9F2', 0) + C(24, 24, 17, 'none', 3) + C(24, 24, 4, '#FFD166', 2.5)],
    pencil: ['lápiz', 'lápices', () => '<g transform="translate(24 24) rotate(35)">' + R(-5, -20, 10, 30, 1.5, '#FFD166', 2.5) + Pth('M-5 10 L5 10 L0 20Z', '#F3E2C3', 2.5) + Pth('M-1.6 16.8 L1.6 16.8 L0 20Z', O, 0) + R(-5, -22, 10, 6, 2, '#FF8E7A', 2.5) + line('M0 -16 L0 8', '#E5A93B', 1.5) + '</g>'],
    crayon: ['crayola', 'crayolas', () => '<g transform="translate(24 26) rotate(30)">' + R(-6, -14, 12, 26, 3, '#8C70D6', 2.5) + Pth('M-5 -14 L0 -24 L5 -14Z', '#8C70D6', 2.5) + R(-6, -6, 12, 6, 0, '#BBA7F2', 0) + R(-6, 6, 12, 4, 0, '#BBA7F2', 0) + '</g>'],
    book: ['libro', 'libros', () => Pth('M6 12 Q15 8 24 13 L24 40 Q15 35 6 39Z', '#59B9F2', 3) + Pth('M42 12 Q33 8 24 13 L24 40 Q33 35 42 39Z', '#2F80ED', 3) + line('M10 18 Q15 16 20 18 M10 24 Q15 22 20 24 M28 18 Q33 16 38 18', '#FFFFFF', 2, 0.8)],
    star: ['estrella', 'estrellas', () => Pth('M24 4 L29.5 17 L43 18 L32.5 27 L36 41 L24 33.5 L12 41 L15.5 27 L5 18 L18.5 17Z', '#FFD166', 3) + Pth('M24 4 L29.5 17 L43 18 L32.5 27 L36 41 L24 33.5Z', '#E5A93B', 0, 0.35) + C(19, 22, 1.8, O, 0) + C(29, 22, 1.8, O, 0) + line('M20 28 Q24 31 28 28', O, 2)],
    chick: ['pollito', 'pollitos', () => E(24, 30, 15, 13, '#FFE066', 3) + C(24, 16, 10, '#FFE066', 3) + Pth('M34 15 L41 17 L34 20Z', '#FF9F43', 2) + C(27, 14, 1.8, O, 0) + Pth('M14 30 Q20 26 22 34 Q16 36 14 30Z', '#F5CF3E', 2) + line('M20 43 L19 47 M28 43 L29 47', '#FF9F43', 2.5) + Pth('M22 6 Q24 2 26 6', null, 2)],
    fish: ['pez', 'peces', () => Pth('M6 24 Q16 10 30 14 Q40 18 42 24 Q40 30 30 34 Q16 38 6 24Z', '#59B9F2', 3) + Pth('M8 24 L2 16 L4 24 L2 32Z', '#59B9F2', 3) + C(33, 22, 2.2, O, 0) + line('M18 18 Q22 24 18 30', '#2F80ED', 2.5) + hl(25, 17, 3)],
    butterfly: ['mariposa', 'mariposas', () => E(15, 17, 10, 11, '#FF8E7A', 3) + E(33, 17, 10, 11, '#FF8E7A', 3) + E(16, 33, 8, 8, '#FFD166', 3) + E(32, 33, 8, 8, '#FFD166', 3) + R(21.5, 10, 5, 30, 2.5, O, 0) + line('M22 10 Q18 4 15 4 M26 10 Q30 4 33 4', O, 2) + C(14, 16, 3, '#FFFFFF', 0) + C(34, 16, 3, '#FFFFFF', 0)],
    leaf: ['hoja', 'hojas', () => Pth('M8 40 Q6 12 40 8 Q42 38 8 40Z', '#78C9A8', 3) + line('M8 40 Q22 26 34 14 M18 30 L16 22 M24 24 L30 26', '#4E9E4D', 2)],
    egg: ['huevo', 'huevos', () => Pth('M24 6 Q38 8 38 28 Q38 43 24 43 Q10 43 10 28 Q10 8 24 6Z', '#FFF3D5', 3) + Pth('M32 14 Q38 24 34 36 Q30 41 24 42 Q36 30 32 14Z', '#E9D9B5', 0, 0.7) + hl(18, 18, 3.5)],
    tortilla: ['tortilla', 'tortillas', () => E(24, 26, 20, 16, '#F3E2C3', 3) + E(24, 24, 20, 16, '#F7EBD3', 3) + C(16, 20, 2, '#D9B98A', 0) + C(29, 18, 2.5, '#D9B98A', 0) + C(22, 30, 1.6, '#D9B98A', 0) + C(33, 28, 2, '#D9B98A', 0)],
    tamal: ['tamal', 'tamales', () => Pth('M24 4 Q38 14 36 36 Q30 46 24 46 Q18 46 12 36 Q10 14 24 4Z', '#E9D9A0', 3) + Pth('M24 12 Q32 18 31 34 Q28 40 24 40 Q20 40 17 34 Q16 18 24 12Z', '#FFE58A', 2) + line('M10 30 Q24 34 38 30', '#C9B26A', 3) + line('M24 4 L24 12', '#C9B26A', 2)],
    toy_car: ['carrito', 'carritos', () => Pth('M4 30 L4 22 Q6 18 12 18 L16 10 Q18 8 22 8 L32 8 Q36 8 38 12 L40 18 Q44 18 44 22 L44 30Z', '#FF6B6B', 3) + Pth('M18 18 L21 12 L26 12 L26 18Z', '#BFE3FF', 2) + Pth('M29 18 L29 12 L34 12 L37 18Z', '#BFE3FF', 2) + C(14, 32, 6, '#5D7087', 3) + C(34, 32, 6, '#5D7087', 3) + C(14, 32, 2, '#FFFFFF', 0) + C(34, 32, 2, '#FFFFFF', 0)]
  };
  const EXTRA = {
    plate: () => E(24, 30, 21, 9, '#FFFFFF', 3) + E(24, 29, 13, 5, '#EAF6FF', 2),
    friend: () => g(0, 0, 0.4, FRIENDS.turtle.draw('normal'))
  };
  const object = (id) => svg(48, 48, OBJECTS[id] ? OBJECTS[id][2]() : EXTRA[id]());

  // ---------- Paletas de valores (90 × 140) ----------
  const SYM = {
    heart: 'M12 21s-7-4.5-9.5-9A5 5 0 0 1 12 6a5 5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z',
    hands: 'M3 15c0-3 2-5 4-6l5 3 5-3c2 1 4 3 4 6v5H3z M8 2a3 3 0 1 0 0.01 0z M16 2a3 3 0 1 0 0.01 0z',
    star: 'M12 2l3 6.5 7 .8-5.2 4.7 1.5 7L12 17.5 5.7 21l1.5-7L2 9.3l7-.8z',
    backpack: 'M7 7a5 5 0 0 1 10 0h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm2 0h6a3 3 0 0 0-6 0z',
    snail: 'M12 5a7 7 0 1 1-7 7 5 5 0 1 1 5 5 3 3 0 1 1 3-3',
    gift: 'M4 11h16v10H4zM3 7h18v4H3zM11 7h2v14h-2z'
  };
  const VALUES = { kindness: ['Amabilidad', '#FF8E7A', 'heart'], respect: ['Respeto', '#FFD166', 'hands'], honesty: ['Honestidad', '#59B9F2', 'star'],
    responsibility: ['Responsabilidad', '#FFB36B', 'backpack'], patience: ['Paciencia', '#BBA7F2', 'snail'], solidarity: ['Solidaridad', '#65CDBB', 'gift'] };
  const darker = (h, k) => { const n = parseInt(h.slice(1), 16); const f = (v) => Math.max(0, Math.round(v * (k || 0.82))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  function popsicle(id, earned) {
    const v = VALUES[id], col = v[1];
    if (!earned) return svg(90, 140, R(36, 96, 18, 40, 7, '#E6EDF5', 0) + '<rect x="36" y="96" width="18" height="40" rx="7" fill="none" stroke="#C9D3DE" stroke-width="4"/>' +
      '<rect x="8" y="6" width="74" height="100" rx="34" fill="#EDF2F8" stroke="#C9D3DE" stroke-width="4" stroke-dasharray="8 6"/>' +
      g(25, 34, 1.67, v[2] === 'snail' ? line(SYM.snail, '#C9D3DE', 2.6) : '<path d="' + SYM[v[2]] + '" fill="#C9D3DE"/>'));
    return svg(90, 140, E(45, 136, 22, 3.5, O, 0, 0.15) + R(36, 96, 18, 40, 7, '#F2C48D', 4) + line('M42 108 L42 126', '#D9A36A', 2.5) +
      R(8, 6, 74, 100, 34, col, 4) + Pth('M62 10 Q80 20 80 50 L80 70 Q80 100 50 104 Q72 92 72 64 Q74 28 62 10Z', darker(col), 0, 0.6) +
      Pth('M12 80 Q10 96 16 98 Q22 98 21 88 Q20 84 16 82Z', col, 3) + shine('M22 30 Q25 18 36 14') +
      g(25, 34, 1.67, v[2] === 'snail' ? line(SYM.snail, '#FFFFFF', 2.6) : '<path d="' + SYM[v[2]] + '" fill="#FFFFFF" fill-rule="evenodd"/>'));
  }

  // ---------- Dinero (diseño propio, sin copiar billetes ni monedas reales) ----------
  // Dígitos con trazos (7 segmentos redondeados) para no depender de fuentes.
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcfgd' };
  function digit(d, x, y, h, col, w) {
    const W = h * 0.55, H = h / 2; const P = { a: [0, 0, W, 0], b: [W, 0, W, H], c: [W, H, W, h], d: [0, h, W, h], e: [0, H, 0, h], f: [0, 0, 0, H], g: [0, H, W, H] };
    return SEG[d].split('').map(s => { const p = P[s]; return line('M' + (x + p[0]) + ' ' + (y + p[1]) + ' L' + (x + p[2]) + ' ' + (y + p[3]), col, w); }).join('');
  }
  function number(n, cx, cy, h, col, w) { const s = String(n), W = h * 0.55, gap = h * 0.35, tot = s.length * W + (s.length - 1) * gap; let x = cx - tot / 2, out = ''; for (const ch of s) { out += digit(+ch, x, cy - h / 2, h, col, w); x += W + gap; } return out; }
  const MONEY = {
    coin1: ['Moneda de $1', () => svg(48, 48, C(24, 24, 18, '#CBD3DC', 3) + C(24, 24, 13, 'none', 1.5).replace('stroke="' + O + '"', 'stroke="#9AA6B2"') + number(1, 24, 24, 12, O, 3) + hl(17, 15, 3))],
    coin2: ['Moneda de $2', () => svg(48, 48, C(24, 24, 19, '#CBD3DC', 3) + C(24, 24, 14, 'none', 1.5).replace('stroke="' + O + '"', 'stroke="#9AA6B2"') + number(2, 24, 24, 12, O, 3) + hl(16, 15, 3))],
    coin5: ['Moneda de $5', () => svg(48, 48, C(24, 24, 21, '#CBD3DC', 3) + [0, 60, 120, 180, 240, 300].map(a => C(24 + 17 * Math.cos(a * Math.PI / 180), 24 + 17 * Math.sin(a * Math.PI / 180), 1.4, '#9AA6B2', 0)).join('') + number(5, 24, 24, 13, O, 3) + hl(16, 14, 3))],
    coin10: ['Moneda de $10', () => svg(48, 48, C(24, 24, 22, '#CBD3DC', 3) + C(24, 24, 14, '#E5C76B', 2.5) + number(10, 24, 24, 11, O, 2.6) + hl(15, 12, 3))],
    bill20: ['Billete de $20', () => svg(96, 48, R(3, 3, 90, 42, 6, '#9FD8C9', 3) + R(9, 9, 78, 30, 4, 'none', 1.5).replace('stroke="' + O + '"', 'stroke="#5FAE9A"') + C(70, 24, 11, '#C9EDE3', 2) + Pth('M70 16 L72.5 21.5 L78 22 L74 26 L75 32 L70 29 L65 32 L66 26 L62 22 L67.5 21.5Z', '#5FAE9A', 0) + number(20, 30, 24, 16, O, 3.2))],
    bill50: ['Billete de $50', () => svg(96, 48, R(3, 3, 90, 42, 6, '#F4B6C8', 3) + R(9, 9, 78, 30, 4, 'none', 1.5).replace('stroke="' + O + '"', 'stroke="#D97C9A"') + C(70, 24, 11, '#FADCE5', 2) + Pth('M70 15 Q76 24 70 33 Q64 24 70 15Z', '#D97C9A', 0) + number(50, 30, 24, 16, O, 3.2))]
  };

  // ---------- Bloques de valor posicional ----------
  const BLOCKS = {
    unit: ['Unidad', () => svg(20, 20, R(1.5, 1.5, 17, 17, 3, '#FFB36B', 2.5) + R(4, 4, 6, 3, 1.5, '#FFFFFF', 0, 0.6))],
    ten: ['Decena', () => svg(20, 200, R(1.5, 1.5, 17, 197, 4, '#59B9F2', 2.5) + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => line('M2 ' + (i * 19.7 + 1.5) + ' L18 ' + (i * 19.7 + 1.5), '#2F80ED', 1.5)).join(''))],
    hundred: ['Centena', () => svg(200, 200, R(1.5, 1.5, 197, 197, 6, '#7ED3A8', 3) + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => line('M' + (i * 19.7 + 1.5) + ' 2 L' + (i * 19.7 + 1.5) + ' 198 M2 ' + (i * 19.7 + 1.5) + ' L198 ' + (i * 19.7 + 1.5), '#3FAF7A', 1.5)).join(''))]
  };

  // ---------- Escenarios (W × H paramétricos) ----------
  const prop = {
    tree: (s, c) => R(-6, -44, 12, 46, 4, '#C99A6B', 3) + C(0, -62, 30, c || '#8FD3A8', 3) + C(-20, -48, 18, c || '#8FD3A8', 3) + C(20, -48, 18, c || '#8FD3A8', 3) + Pth('M8 -86 Q30 -72 24 -50 Q14 -70 8 -86Z', '#5DB38A', 0, 0.45),
    pine: () => R(-5, -20, 10, 22, 3, '#C99A6B', 3) + Pth('M0 -96 L26 -50 L14 -50 L32 -18 L-32 -18 L-14 -50 L-26 -50Z', '#78C9A8', 3),
    bush: (s, c) => E(-14, -12, 18, 14, c || '#A3DDB0', 3) + E(12, -14, 20, 16, c || '#A3DDB0', 3) + E(0, -20, 16, 14, c || '#A3DDB0', 3),
    house: (s, c, door) => R(-46, -78, 92, 78, 4, c, 3) + R(-50, -84, 100, 10, 4, '#FFFFFF', 3) + Pth('M-10 0 L-10 -30 Q0 -42 10 -30 L10 0Z', door || '#C99A6B', 3) +
      R(-36, -60, 18, 20, 3, '#BFE3FF', 3) + R(18, -60, 18, 20, 3, '#BFE3FF', 3) + R(-38, -40, 22, 4, 2, '#FFFFFF', 2) + R(16, -40, 22, 4, 2, '#FFFFFF', 2),
    kiosk: () => R(-66, -16, 132, 16, 4, '#F3E2C3', 3) + [-52, -18, 18, 52].map(x => R(x - 4, -86, 8, 72, 3, '#FFFFFF', 2.5)).join('') +
      Pth('M-74 -84 Q0 -132 74 -84Z', '#FF8E7A', 3) + R(-76, -88, 152, 8, 4, '#FFD166', 3) + line('M0 -118 L0 -140', O, 3) + Pth('M0 -140 L18 -134 L0 -128Z', '#59B9F2', 2.5) +
      line('M-60 -60 Q-35 -52 -10 -60 M10 -60 Q35 -52 60 -60', '#FFFFFF', 3),
    lamp: () => R(-3, -80, 6, 80, 2, '#5D7087', 2.5) + Pth('M-10 -80 L10 -80 L6 -94 L-6 -94Z', '#FFD166', 2.5) + R(-8, -2, 16, 4, 2, '#5D7087', 2),
    bench: () => R(-34, -26, 68, 8, 3, '#C99A6B', 3) + R(-34, -40, 68, 8, 3, '#C99A6B', 3) + R(-28, -18, 6, 18, 2, '#8B5E3C', 2) + R(22, -18, 6, 18, 2, '#8B5E3C', 2),
    stall: (s, c) => R(-52, -86, 6, 86, 2, '#C99A6B', 2.5) + R(46, -86, 6, 86, 2, '#C99A6B', 2.5) +
      [0, 1, 2, 3, 4].map(i => Pth('M' + (-56 + i * 22.4) + ' -96 L' + (-56 + (i + 1) * 22.4) + ' -96 L' + (-56 + (i + 1) * 22.4) + ' -74 Q' + (-56 + (i + 0.5) * 22.4) + ' -66 ' + (-56 + i * 22.4) + ' -74Z', i % 2 ? '#FFFFFF' : c, 2.5)).join('') +
      R(-58, -40, 116, 40, 6, '#F3E2C3', 3) + [-40, -20, 0, 20, 40].map((x, i) => C(x, -46, 9, ['#FFA94D', '#F25C54', '#FFD166', '#9CD86A', '#FF6B6B'][i], 2.5)).join('') + line('M-58 -24 L58 -24', '#D9B98A', 2),
    crate: (s, c) => R(-18, -22, 36, 22, 3, '#E5A93B', 3) + line('M-18 -11 L18 -11', '#C98B2A', 2) + [-9, 0, 9].map(x => C(x, -26, 7, c || '#FFA94D', 2)).join(''),
    shop: () => R(-90, -110, 180, 110, 6, '#FFFFFF', 3) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => R(-90 + i * 22.5, -116, 22.5, 26, 0, i % 2 ? '#FFFFFF' : '#59B9F2', 2.5)).join('') +
      R(-74, -76, 60, 44, 6, '#BFE3FF', 3) + [-64, -48, -32].map((x, i) => R(x, -68, 10, 18, 5, ['#FF8E7A', '#FFD166', '#BBA7F2'][i], 2)).join('') +
      Pth('M18 0 L18 -56 Q36 -72 54 -56 L54 0Z', '#E4F0FF', 3) + R(-8, -170, 16, 56, 5, '#F2C48D', 3) + R(-26, -224, 52, 66, 24, '#FF8E7A', 3) + line('M-12 -206 Q-10 -214 -2 -216', '#FFFFFF', 4, 0.7),
    fence: (s, w) => { let o = R(-w / 2, -26, w, 6, 2, '#FFFFFF', 2.5) + R(-w / 2, -12, w, 6, 2, '#FFFFFF', 2.5); for (let x = -w / 2 + 6; x < w / 2; x += 24) o += Pth('M' + (x - 5) + ' 0 L' + (x - 5) + ' -32 L' + x + ' -38 L' + (x + 5) + ' -32 L' + (x + 5) + ' 0Z', '#FFFFFF', 2.5); return o; },
    plants: (s, w, rows) => { let o = ''; for (let r = 0; r < rows; r++) { o += R(-w / 2, r * 26 - 6, w, 14, 7, '#B98A62', 2.5); for (let x = -w / 2 + 16; x < w / 2 - 8; x += 30) o += Pth('M' + x + ' ' + (r * 26) + ' q-10 -14 -2 -20 q4 8 2 20z M' + x + ' ' + (r * 26) + ' q10 -14 2 -20 q-4 8 -2 20z', r % 2 ? '#78C9A8' : '#5DB38A', 2); } return o; },
    sunflower: () => line('M0 0 L0 -70', '#5DB38A', 5) + [0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => E(Math.cos(a * Math.PI / 180) * 14, -80 + Math.sin(a * Math.PI / 180) * 14, 7, 7, '#FFD166', 2.5)).join('') + C(0, -80, 10, '#8B5E3C', 2.5),
    blanket: (s, w) => { let o = ''; const n = 6, cw = w / n; for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) o += Pth('M' + (-w / 2 + i * cw + r * 10) + ' ' + (-r * 18) + ' l' + cw + ' 0 l10 -18 l-' + cw + ' 0z', (r + i) % 2 ? '#FFFFFF' : '#FF8E7A', 1.5); return o; },
    basket: () => Pth('M-26 -30 L26 -30 L20 0 L-20 0Z', '#E5A93B', 3) + line('M-22 -20 L22 -20 M-21 -10 L21 -10', '#C98B2A', 2) + Pth('M-20 -30 Q0 -62 20 -30', null, 4),
    stones: (s, w) => { let o = Pth('M' + (-w / 2) + ' 10 Q0 -30 ' + (w / 2) + ' 10 L' + (w / 2) + ' 40 Q0 0 ' + (-w / 2) + ' 40Z', '#F3E2C3', 3); for (let i = 0; i < 5; i++) { const x = -w / 2 + w * (i + 0.5) / 5, y = 18 - Math.sin(Math.PI * (i + 0.5) / 5) * 22; o += E(x, y, 18, 9, '#FFFFFF', 2.5) + number(i + 1, x, y, 9, '#5D7087', 2); } return o; },
    pond: (s, w) => E(0, 0, w / 2, w / 7, '#9ED8F5', 3) + line('M' + (-w / 4) + ' -2 Q' + (-w / 8) + ' -6 0 -2', '#FFFFFF', 3, 0.8),
    bunting: (s, w) => { let o = line('M' + (-w / 2) + ' 0 Q0 24 ' + (w / 2) + ' 0', O, 2); const cols = ['#FF8E7A', '#FFD166', '#59B9F2', '#78C9A8', '#BBA7F2']; const n = Math.round(w / 34); for (let i = 1; i < n; i++) { const t = i / n, x = -w / 2 + w * t, y = 24 * 4 * t * (1 - t) * 0.5 * 2; o += Pth('M' + (x - 10) + ' ' + y + ' L' + (x + 10) + ' ' + y + ' L' + (x + 10) + ' ' + (y + 18) + ' L' + x + ' ' + (y + 13) + ' L' + (x - 10) + ' ' + (y + 18) + 'Z', cols[i % 5], 1.5); } return o; },
    cloud: () => E(0, 0, 34, 14, '#FFFFFF', 0) + E(-16, -8, 18, 14, '#FFFFFF', 0) + E(12, -12, 20, 16, '#FFFFFF', 0)
  };
  const SCENES = {
    plaza: { name: 'Plaza', area: 'home', ground: '#BFE6A8' },
    park: { name: 'Parque', area: 'numbers', ground: '#A8DDA0' },
    market: { name: 'Mercado', area: 'addition', ground: '#F3E2C3' },
    ice_cream_shop: { name: 'Paletería', area: 'subtraction', ground: '#F7EBD3' },
    garden: { name: 'Huerto', area: 'multiplication', ground: '#A8DDA0' },
    picnic: { name: 'Día de campo', area: 'division', ground: '#B5E3A0' }
  };
  function scene(id, W, H) {
    const s = H / 360, gy = H * 0.64, wide = W / H > 1.3;
    const P = (name, xf, dy, k, a, b, c) => g(Math.round(W * xf), Math.round(gy + (dy || 0) * s), +(s * (k || 1)).toFixed(3), prop[name](s, a, b, c));
    let o = '<defs><linearGradient id="sky-' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE3FF"/><stop offset="1" stop-color="#EAF6FF"/></linearGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#sky-' + id + ')"/>' +
      C(W * 0.84, H * 0.13, 26 * s, '#FFE7A0', 0) + C(W * 0.84, H * 0.13, 19 * s, '#FFD166', 0) +
      P('cloud', 0.16, -150, 1) + P('cloud', 0.5, -170, 0.8) + (wide ? P('cloud', 0.68, -140, 1.1) : '') +
      Pth('M0 ' + (gy - 40 * s) + ' Q' + W * 0.25 + ' ' + (gy - 90 * s) + ' ' + W * 0.5 + ' ' + (gy - 40 * s) + ' Q' + W * 0.75 + ' ' + (gy - 80 * s) + ' ' + W + ' ' + (gy - 36 * s) + ' L' + W + ' ' + H + ' L0 ' + H + 'Z', '#D3EDC8', 0) +
      '<rect x="0" y="' + gy + '" width="' + W + '" height="' + (H - gy) + '" fill="' + SCENES[id].ground + '"/>' + line('M0 ' + gy + ' L' + W + ' ' + gy, O, 3 * Math.min(s, 1.6), 0.25);
    if (id === 'plaza') {
      o += P('house', 0.08, 0, 1, '#FFB3C6') + P('house', 0.92, 0, 1, '#BBA7F2') + (wide ? P('house', 0.22, 0, 0.9, '#FFE066', '#59B9F2') + P('house', 0.78, 0, 0.9, '#9FD8C9') : '') +
        P('bunting', 0.5, -150, 1, W / s * 0.8) + P('kiosk', 0.5, 0, 1) + P('tree', 0.28, 6, 0.8) + P('tree', 0.72, 6, 0.8) + P('lamp', wide ? 0.36 : 0.2, 40, 1) + P('lamp', wide ? 0.64 : 0.8, 40, 1) + (wide ? P('bench', 0.3, 80, 0.9) + P('bench', 0.7, 80, 0.9) : '');
    } else if (id === 'park') {
      o += P('tree', 0.1, 0, 1.1) + P('tree', 0.9, 0, 1) + (wide ? P('pine', 0.24, -6, 1) + P('pine', 0.76, -4, 1.1) + P('pond', 0.84, 70, 1, 220) : '') +
        P('bush', 0.3, 4, 1) + P('bush', 0.7, 4, 1) + P('stones', 0.5, 50, 1, wide ? 520 : 300) + P('bench', 0.5, 0, 0.9);
    } else if (id === 'market') {
      const xs = wide ? [0.14, 0.38, 0.62, 0.86] : [0.18, 0.5, 0.82], cols = ['#FF8E7A', '#59B9F2', '#78C9A8', '#FFD166'];
      o += P('bunting', 0.5, -150, 1, W / s * 0.9) + xs.map((x, i) => P('stall', x, 0, wide ? 0.82 : 0.85, cols[i])).join('') +
        P('crate', 0.08, 40, 1, '#F25C54') + P('crate', 0.92, 40, 1, '#9CD86A') + (wide ? P('crate', 0.5, 48, 1.1, '#FFD166') : '');
    } else if (id === 'ice_cream_shop') {
      o += P('house', 0.1, 0, 1, '#9FD8C9') + P('house', 0.9, 0, 1, '#FFE066', '#59B9F2') + P('shop', 0.5, 0, wide ? 0.8 : 0.9) +
        P('bench', wide ? 0.28 : 0.26, 50, 0.9) + P('lamp', wide ? 0.72 : 0.78, 40, 1) + (wide ? P('tree', 0.24, 0, 0.9) + P('tree', 0.76, 0, 0.9) : '');
    } else if (id === 'garden') {
      o += P('tree', 0.08, 0, 1) + P('tree', 0.92, 0, 1) + P('fence', 0.5, 0, 1, W / s * 0.8) + P('sunflower', 0.2, 0, 1) + P('sunflower', 0.8, 0, 1.1) +
        (wide ? P('sunflower', 0.34, 0, 0.9) + P('sunflower', 0.66, 0, 0.95) : '') + P('plants', 0.5, 40, 1, W / s * 0.9, wide ? 4 : 3);
    } else if (id === 'picnic') {
      o += P('tree', 0.14, 0, 1.3) + P('tree', 0.88, 0, 1.1) + (wide ? P('pine', 0.3, -4, 1) + P('pine', 0.7, -2, 1.1) + P('bush', 0.6, 4, 1) : '') +
        P('bush', 0.4, 4, 1) + P('blanket', 0.46, 70, 1, wide ? 360 : 200) + P('basket', 0.58, 52, 1);
    }
    return svg(W, H, o);
  }

  // ---------- Icono de la app (512 × 512, sin texto) ----------
  function appIcon(size, adaptive) {
    const bg = '<defs><linearGradient id="ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59B9F2"/><stop offset="1" stop-color="#2F80ED"/></linearGradient></defs>' +
      '<rect width="512" height="512" fill="url(#ic)"/>' + C(420, 96, 52, '#FFD166', 0) + C(420, 96, 70, '#FFD166', 0).replace('/>', ' opacity="0.25"/>') +
      E(256, 520, 340, 120, '#8FD3A8', 0) + E(256, 512, 300, 90, '#A8DDA0', 0) +
      g(96, 110, 0.7, number(1, 0, 0, 40, '#FFFFFF', 9)).replace('<g', '<g opacity="0.5"') + g(400, 230, 0.7, line('M-20 0 L20 0 M0 -20 L0 20', '#FFFFFF', 12)).replace('<g', '<g opacity="0.5"');
    const mascot = g(116, 66, 2.4, POSES.cheer());
    if (adaptive === 'background') return svg(size, size, bg, '0 0 512 512');
    if (adaptive === 'foreground') return svg(size, size, g(146, 126, 1.8, POSES.cheer()), '0 0 512 512');
    return svg(size, size, bg + mascot, '0 0 512 512');
  }

  return { O, svg, paletin, POSES: Object.keys(POSES), friend, FRIENDS, FRIEND_POSES, object, OBJECTS, EXTRA: Object.keys(EXTRA),
    popsicle, VALUES, MONEY, BLOCKS, scene, SCENES, appIcon, number };
})();
if (typeof module !== 'undefined') module.exports = ART;

// ==== Parte A · Páginas, variables, estilos de texto y componentes ====
const O = ART.O;
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// Nombres en español de las variantes (los archivos de la app conservan sus ids en inglés).
const POSE_ES = { greeting: 'Saludo', thinking: 'Pensando', cheer: 'Ánimo', joy: 'Alegría', pointing: 'Señalando' };
const OBJ_ES = {}; for (const id in ART.OBJECTS) OBJ_ES[id] = cap(ART.OBJECTS[id][0]);
const OBJ_ID = {}; for (const id in OBJ_ES) OBJ_ID[OBJ_ES[id]] = id;
const VALUES = Object.keys(ART.VALUES).map(id => [ART.VALUES[id][0], id]);
const SCENE_ES = {}; for (const id in ART.SCENES) SCENE_ES[id] = ART.SCENES[id].name;
const FRIEND_ES = {}; for (const id in ART.FRIENDS) FRIEND_ES[id] = ART.FRIENDS[id].name;
// Ilustración como nodo exportable: el nombre de la capa es la ruta del archivo en src/assets.
function artNode(svgStr, assetPath, w, h) {
  const n = SVG(svgStr, assetPath, w, h); n.exportSettings = [{ format: 'SVG', contentsOnly: true, suffix: '' }];
  scaleAll(n); return n;
}

async function makeSet(name, variants, textProps, parent) {
  const comps = [];
  for (const v of variants) { const c = await v.build(); c.name = v.name; parent.appendChild(c); comps.push(c); }
  const set = figma.combineAsVariants(comps, parent); set.name = name;
  set.layoutMode = 'HORIZONTAL'; set.layoutWrap = 'WRAP'; set.itemSpacing = 24; set.counterAxisSpacing = 24; pad(set, 24);
  set.primaryAxisSizingMode = 'AUTO'; set.counterAxisSizingMode = 'AUTO';
  set.fills = [S('#FFFFFF')]; set.strokes = [S('#9747FF')]; set.dashPattern = [8, 6]; set.cornerRadius = 12;
  for (const tp of (textProps || [])) {
    const key = set.addComponentProperty(tp[0], 'TEXT', tp[1]);
    for (const c of set.children) { const t = c.findOne(n => n.type === 'TEXT' && n.name === tp[2]); if (t) t.componentPropertyReferences = { characters: key }; }
  }
  return set;
}
function textProp(comp, label, def, tnode) { const k = comp.addComponentProperty(label, 'TEXT', def); tnode.componentPropertyReferences = { characters: k }; }

async function partA() {
  await loadFonts();
  // Páginas
  // El plan Starter de Figma admite 3 páginas: se reutilizan páginas vacías o de ejecuciones anteriores.
  for (const n of PAGES) if (!findPage(n)) {
    const free = figma.root.children.find(x => !PAGES.includes(x.name) && OLD_PAGES.includes(x.name));
    if (free) free.name = n; else { const p = figma.createPage(); p.name = n; }
  }
  PAGES.forEach((n, i) => figma.root.insertChild(i, findPage(n)));
  // Variables de color
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) if (c.name.startsWith('MatePaletas')) c.remove();
  const col = figma.variables.createVariableCollection('MatePaletas · Color'); const m = col.modes[0].modeId; col.renameMode(m, 'Claro');
  for (const k in HEX) {
    const v = figma.variables.createVariable(k, col, 'COLOR'); v.setValueForMode(m, Object.assign(rgb(HEX[k]), { a: 1 }));
    v.scopes = k.startsWith('text') ? ['TEXT_FILL', 'SHAPE_FILL'] : ['ALL_FILLS', 'STROKE_COLOR']; V[k] = v;
  }
  const num = figma.variables.createVariableCollection('MatePaletas · Medidas'); const nm = num.modes[0].modeId; num.renameMode(nm, 'Base');
  const NUM = [['space/xs', 8, 'GAP'], ['space/s', 12, 'GAP'], ['space/m', 16, 'GAP'], ['space/l', 24, 'GAP'], ['space/xl', 32, 'GAP'],
    ['radius/ficha', 18, 'CORNER_RADIUS'], ['radius/boton', 20, 'CORNER_RADIUS'], ['radius/tarjeta', 24, 'CORNER_RADIUS'],
    ['size/tactil-min', 48, 'WIDTH_HEIGHT'], ['size/ficha-min', 72, 'WIDTH_HEIGHT'], ['size/boton-alto', 60, 'WIDTH_HEIGHT']];
  for (const n of NUM) { const v = figma.variables.createVariable(n[0], num, 'FLOAT'); v.setValueForMode(nm, n[1]); v.scopes = [n[2]]; }
  // Estilos de texto
  for (const s of await figma.getLocalTextStylesAsync()) if (s.name.startsWith('MP/')) s.remove();
  for (const k in TS) { const d = TS[k]; const s = figma.createTextStyle(); s.name = 'MP/' + TSN[k]; s.fontName = FS[d[1]]; s.fontSize = d[0]; s.lineHeight = { unit: 'PERCENT', value: d[2] }; STY[k] = s; }

  const page = findPage('Sistema de diseño'); await figma.setCurrentPageAsync(page); clear(page);
  const rows = []; // [titulo, [nodos]]
  const label = async (s) => T(s, 'title', 'text-primary');

  // --- Botones ---
  const bP = CAL('Botón/Principal', 'HORIZONTAL', { pad: [18, 28], gap: 10, fill: 'brand-blue', r: 20, just: 'CENTER', align: 'CENTER' });
  bP.effects = [shadow('#1E5FB8', 5, 0, 1)]; const tP = await T('Continuar', 'button', 'surface'); bP.appendChild(tP); textProp(bP, 'Texto', 'Continuar', tP);
  bP.description = 'Acción principal. Texto blanco bold ≥ 20 dp sobre brand-blue (≈3.6:1, texto grande). Una por pantalla.';
  const bS = CAL('Botón/Secundario', 'HORIZONTAL', { pad: [16, 24], gap: 10, fill: 'surface', r: 20, just: 'CENTER', align: 'CENTER', stroke: 'border', sw: 2 });
  const tS = await T('Seguir', 'button', 'text-primary'); bS.appendChild(tS); textProp(bS, 'Texto', 'Seguir', tS);
  const bC = CAL('Botón/Continuar', 'HORIZONTAL', { pad: [18, 24], gap: 16, fill: 'brand-blue', r: 24, align: 'CENTER' });
  bC.effects = [shadow('#1E5FB8', 6, 0, 1)];
  const playC = AL('VERTICAL', { fill: 'brand-blue-dark', r: 28, just: 'CENTER', align: 'CENTER' }); fixWH(playC, 56, 56); playC.appendChild(SVG(ICON.play, 'icono/play', 30)); bC.appendChild(playC);
  const colC = AL('VERTICAL', { gap: 2 }); const tC1 = await T('CONTINUAR', 'title', 'surface'); const tC2 = await T('Sumas · Sumamos hasta 20', 'label', 'surface');
  colC.appendChild(tC1); colC.appendChild(tC2); bC.appendChild(colC); fixW(bC, 350); textProp(bC, 'Detalle', 'Sumas · Sumamos hasta 20', tC2);
  bC.description = 'Botón principal del Inicio. Muestra qué abrirá: área y módulo.';
  const bL = CAL('Botón/Escuchar', 'HORIZONTAL', { fill: 'surface', r: 28, just: 'CENTER', align: 'CENTER', stroke: 'brand-blue-soft', sw: 3 });
  fixWH(bL, 56, 56); bL.appendChild(SVG(ICON.speaker, 'icono/altavoz', 28)); bL.description = 'Narración a demanda (🔊). Siempre junto a la consigna, pista o mensaje.';
  const bB = CAL('Botón/Volver', 'HORIZONTAL', { pad: [10, 18, 10, 10], gap: 6, fill: 'surface', r: 28, align: 'CENTER', stroke: 'border', sw: 2 });
  bB.appendChild(SVG(ICON.back, 'icono/volver', 26)); bB.appendChild(await T('Volver', 'label', 'text-primary'));
  const bI = CAL('Botón/Información', 'HORIZONTAL', { fill: 'surface', r: 24, just: 'CENTER', align: 'CENTER', stroke: 'border', sw: 2 });
  fixWH(bI, 48, 48); bI.appendChild(await T('i', 'prompt', 'brand-blue'));
  const chip = CAL('Chip de grado', 'HORIZONTAL', { pad: [10, 14, 10, 16], gap: 6, fill: 'surface', r: 24, align: 'CENTER', stroke: 'border', sw: 2 });
  const tG = await T('1.º primaria', 'label', 'text-primary'); chip.appendChild(tG); chip.appendChild(SVG(ICON.down, 'icono/abrir', 20)); textProp(chip, 'Grado', '1.º primaria', tG);
  rows.push(['Botones', [bP, bS, bC, bL, bB, bI, chip]]);

  // --- Fichas de respuesta ---
  const tile = (st) => async () => {
    const c = CAL('x', 'VERTICAL', { fill: st === 'Atenuada' ? 'disabled' : 'answer-tile', r: 18, just: 'CENTER', align: 'CENTER' }); fixWH(c, 96, 96);
    if (st !== 'Atenuada') c.effects = [shadow('#E5A93B', 6, 0, 1)];
    if (st === 'Correcta' || st === 'Marcada') { c.strokes = [P('brand-blue-dark')]; c.strokeWeight = 4; if (st === 'Marcada') c.dashPattern = [10, 6]; }
    c.appendChild(await T('13', 'tile', st === 'Atenuada' ? 'text-secondary' : 'text-primary', { name: 'Valor' }));
    if (st === 'Correcta') { const b = AL('VERTICAL', { fill: 'brand-blue-dark', r: 15, just: 'CENTER', align: 'CENTER' }); fixWH(b, 30, 30); b.appendChild(SVG(ICON.check, 'icono/check', 20)); abs(c, b, 70, -6); }
    return c;
  };
  const tiles = await makeSet('Ficha de respuesta', ['Normal', 'Atenuada', 'Correcta', 'Marcada'].map(s => ({ name: 'Estado=' + s, build: tile(s) })), [['Valor', '13', 'Valor']], page);
  tiles.description = 'Respuesta tocable (≥ 72 dp). Atenuada: tras un error (gris, sin cruz, inactiva). Correcta: ✓ + contorno. Marcada: solución guiada.';
  const steps = await makeSet('Barra de avance', [0, 1, 2, 3, 4, 5].map(n => ({
    name: 'Paso=' + n, build: async () => { const c = CAL('x', 'HORIZONTAL', { gap: 6 }); for (let i = 0; i < 5; i++) { const r = figma.createRectangle(); r.resize(44, 10); r.cornerRadius = 5; r.fills = [P(i < n ? 'brand-blue' : 'border')]; c.appendChild(r); } return c; }
  })), [], page);
  rows.push(['Respuestas y avance', [tiles, steps]]);

  // --- Tarjetas ---
  const ex = CAL('Tarjeta/Ejercicio', 'HORIZONTAL', { pad: [18, 18, 18, 24], gap: 12, fill: 'surface', r: 24, align: 'CENTER', just: 'SPACE_BETWEEN' });
  ex.effects = SOFT(); const tE = await T('8 + 5 =', 'op', 'text-primary'); ex.appendChild(tE); ex.appendChild(bL.createInstance()); fixW(ex, 350); textProp(ex, 'Consigna', '8 + 5 =', tE);
  const bub = CAL('Globo de ayuda', 'HORIZONTAL', { pad: [14, 14, 14, 18], gap: 10, fill: 'surface', r: 20, align: 'CENTER', stroke: 'brand-blue-soft', sw: 3 });
  bub.effects = SOFT(); const tH = await T('Primero llena el 10.', 'body', 'text-primary'); add(bub, tH, { fillW: true }); tH.textAutoResize = 'HEIGHT';
  const sl = bL.createInstance(); bub.appendChild(sl); fixW(bub, 270); textProp(bub, 'Mensaje', 'Primero llena el 10.', tH);
  bub.description = 'Pista sutil, solución guiada y felicitaciones. Sin ventanas emergentes.';
  const AREAS = [['Números', 'numbers', '123'], ['Sumas', 'addition', '+'], ['Restas', 'subtraction', '−'], ['Multiplicación', 'multiplication', '×'], ['División', 'division', '÷'], ['Fracciones', 'fractions', '½']];
  const areas = await makeSet('Tarjeta de área', AREAS.map(a => ({
    name: 'Área=' + a[0], build: async () => {
      const c = CAL('x', 'HORIZONTAL', { pad: [14, 18, 14, 14], gap: 16, fill: 'area/' + a[1] + '-bg', r: 24, align: 'CENTER' });
      const ic = AL('VERTICAL', { fill: 'area/' + a[1], r: 18, just: 'CENTER', align: 'CENTER' }); fixWH(ic, 68, 68); ic.appendChild(await T(a[2], a[2].length > 1 ? 'prompt' : 'op', 'surface')); c.appendChild(ic);
      add(c, await T(a[0], 'prompt', 'text-primary'), { fillW: true }); c.appendChild(SVG(ICON.chevron, 'icono/chevron', 24)); fixW(c, 350); return c;
    }
  })), [], page);
  const STATES = [['Por descubrir', 'st0'], ['Explorando', 'st1'], ['Practicando', 'st2'], ['Con más autonomía', 'st3']];
  const mods = await makeSet('Tarjeta de módulo', STATES.map(s => ({
    name: 'Estado=' + s[0], build: async () => {
      const c = CAL('x', 'HORIZONTAL', { pad: [14, 16, 14, 14], gap: 14, fill: 'surface', r: 22, align: 'CENTER', stroke: 'border', sw: 2 });
      const n = AL('VERTICAL', { fill: 'brand-blue-soft', r: 24, just: 'CENTER', align: 'CENTER' }); fixWH(n, 48, 48); n.appendChild(await T('02', 'label', 'brand-blue-dark', { name: 'Número' })); c.appendChild(n);
      const colm = AL('VERTICAL', { gap: 4 }); colm.appendChild(await T('Sumamos hasta 20', 'label', 'text-primary', { name: 'Nombre' }));
      const st = AL('HORIZONTAL', { gap: 6, align: 'CENTER' }); st.appendChild(SVG(ICON[s[1]], 'icono/estado', 20)); st.appendChild(await T(s[0], 'small', 'text-secondary')); colm.appendChild(st);
      add(c, colm, { fillW: true }); const star = SVG(ICON.star, 'Recomendado', 26); c.appendChild(star); c.appendChild(SVG(ICON.chevron, 'icono/chevron', 24)); fixW(c, 350); return c;
    }
  })), [['Número', '02', 'Número'], ['Nombre', 'Sumamos hasta 20', 'Nombre']], page);
  const rk = mods.addComponentProperty('Recomendado', 'BOOLEAN', false);
  for (const v of mods.children) { const s = v.findOne(n => n.name === 'Recomendado'); if (s) s.componentPropertyReferences = { visible: rk }; }
  const grade = await makeSet('Tarjeta de grado', ['Disponible', 'Seleccionada', 'Próximamente'].map(s => ({
    name: 'Estado=' + s, build: async () => {
      const c = CAL('x', 'HORIZONTAL', { pad: [16, 18], gap: 12, fill: s === 'Seleccionada' ? 'brand-blue-soft' : 'surface', r: 22, align: 'CENTER', stroke: s === 'Seleccionada' ? 'brand-blue' : 'border', sw: s === 'Seleccionada' ? 3 : 2 });
      const colg = AL('VERTICAL', { gap: 2 }); colg.appendChild(await T('1.º de primaria', 'prompt', s === 'Próximamente' ? 'text-secondary' : 'text-primary', { name: 'Grado' }));
      colg.appendChild(await T(s === 'Próximamente' ? 'Próximamente' : '6 a 7 años', 'small', 'text-secondary', { name: 'Detalle' })); add(c, colg, { fillW: true });
      if (s === 'Seleccionada') { const b = AL('VERTICAL', { fill: 'brand-blue', r: 15, just: 'CENTER', align: 'CENTER' }); fixWH(b, 30, 30); b.appendChild(SVG(ICON.check, 'icono/check', 20)); c.appendChild(b); }
      if (s === 'Próximamente') c.opacity = 0.7; fixW(c, 350); return c;
    }
  })), [['Grado', '1.º de primaria', 'Grado'], ['Detalle', '6 a 7 años', 'Detalle']], page);
  rows.push(['Tarjetas', [ex, bub, areas, mods, grade]]);

  // --- Interruptor y teclado ---
  const tog = await makeSet('Interruptor', ['Apagado', 'Encendido'].map(s => ({
    name: 'Estado=' + s, build: async () => {
      const c = CAL('x', 'HORIZONTAL', { pad: 4, fill: s === 'Encendido' ? 'brand-blue' : 'disabled', r: 18, align: 'CENTER', just: s === 'Encendido' ? 'MAX' : 'MIN' }); fixWH(c, 60, 36);
      const k = figma.createEllipse(); k.resize(28, 28); k.fills = [S('#FFFFFF')]; k.effects = [shadow('#20344D', 1, 3, 0.25)]; c.appendChild(k); return c;
    }
  })), [], page);
  const key = CAL('Tecla numérica', 'VERTICAL', { fill: 'surface', r: 16, just: 'CENTER', align: 'CENTER', stroke: 'border', sw: 2 }); fixWH(key, 88, 64);
  key.effects = [shadow('#D9E5F2', 4, 0, 1)]; const tk = await T('7', 'title', 'text-primary'); key.appendChild(tk); textProp(key, 'Tecla', '7', tk);
  rows.push(['Controles', [tog, key]]);

  // --- Ilustración (arte final en SVG, ver 05_art.js) ---
  const mascot = await makeSet('Paletín', ART.POSES.map(p => ({ name: 'Pose=' + POSE_ES[p], build: async () => { const c = CAL('x', 'VERTICAL', {}); c.appendChild(artNode(ART.paletin(p), 'mascot/' + p, 120, 150)); return c; } })), [], page);
  mascot.description = 'Mascota. 5 poses (§3). Nunca triste ni en peligro. Exporta cada capa «mascot/…» como SVG a src/assets.';
  const fr = [];
  for (const id in ART.FRIENDS) for (const p in ART.FRIEND_POSES) fr.push({ name: 'Personaje=' + FRIEND_ES[id] + ', Pose=' + ART.FRIEND_POSES[p], build: async () => { const c = CAL('x', 'VERTICAL', {}); c.appendChild(artNode(ART.friend(id, p), 'characters/' + id + '_' + p, 120, 120)); return c; } });
  const friends = await makeSet('Amigo de área', fr, [], page);
  friends.description = 'Un amigo por área: Ajolote (Números · parque), Colibrí (Sumas · mercado), Tlacuache (Restas · paletería), Teporingo (Multiplicación · huerto), Tortuga (División · día de campo). Máximo dos personajes por pantalla.';
  const objs = await makeSet('Objeto', Object.keys(ART.OBJECTS).concat(ART.EXTRA).map(o => ({ name: 'Tipo=' + (OBJ_ES[o] || cap(o === 'plate' ? 'plato' : 'amigo')), build: async () => { const c = CAL('x', 'VERTICAL', {}); c.appendChild(artNode(ART.object(o), 'objects/' + o, 48, 48)); return c; } })), [], page);
  objs.description = 'Biblioteca de 30 objetos contables + plato y amigo para repartir. Mismo tamaño dentro de un ejercicio.';
  const pv = [];
  for (const vv of VALUES) for (const st of ['Obtenida', 'Pendiente']) pv.push({
    name: 'Valor=' + vv[0] + ', Estado=' + st, build: async () => {
      const c = CAL('x', 'VERTICAL', { gap: 8, align: 'CENTER' }); c.appendChild(artNode(ART.popsicle(vv[1], st === 'Obtenida'), 'popsicles/' + vv[1] + (st === 'Obtenida' ? '' : '_pending'), 90, 140));
      c.appendChild(await T(vv[0], 'label', st === 'Pendiente' ? 'text-secondary' : 'text-primary', { align: 'CENTER' })); fixW(c, 120); return c;
    }
  });
  const pops = await makeSet('Paleta de valor', pv, [], page);
  const money = await makeSet('Dinero', Object.keys(ART.MONEY).map(k => ({ name: 'Pieza=' + ART.MONEY[k][0], build: async () => { const c = CAL('x', 'VERTICAL', {}); const big = k.startsWith('bill'); c.appendChild(artNode(ART.MONEY[k][1](), 'money/' + k, big ? 96 : 48, 48)); return c; } })), [], page);
  money.description = 'Monedas y billetes de diseño propio (sin copiar los de Banxico). Para el diseño «coins».';
  const blocks = await makeSet('Bloque', Object.keys(ART.BLOCKS).map(k => ({ name: 'Tipo=' + ART.BLOCKS[k][0], build: async () => { const c = CAL('x', 'VERTICAL', {}); const d = { unit: [20, 20], ten: [20, 200], hundred: [200, 200] }[k]; c.appendChild(artNode(ART.BLOCKS[k][1](), 'blocks/' + k, d[0], d[1])); return c; } })), [], page);
  blocks.description = 'Bloques de valor posicional: unidad, decena (10) y centena (100).';
  const sc = [];
  for (const id in ART.SCENES) for (const fm of [['Teléfono', 390, 360], ['Tableta', 1194, 834]]) sc.push({
    name: 'Lugar=' + SCENE_ES[id] + ', Formato=' + fm[0], build: async () => { const c = figma.createComponent(); c.resize(fm[1], fm[2]); c.clipsContent = true; c.appendChild(artNode(ART.scene(id, fm[1], fm[2]), 'scenes/' + id + (fm[0] === 'Tableta' ? '_tablet' : ''), fm[1], fm[2])); return c; }
  });
  const scenes = await makeSet('Escenario', sc, [], page);
  scenes.primaryAxisSizingMode = 'FIXED'; scenes.resize(390 + 1194 + 24 + 48, Math.max(1, scenes.height));
  scenes.description = 'Escenarios estáticos por área, en teléfono (390×360) y tableta (1194×834). Plaza=Inicio, Parque=Números, Mercado=Sumas, Paletería=Restas, Huerto=Multiplicación, Día de campo=División.';
  rows.push(['Ilustración · personajes', [mascot, friends]]);
  rows.push(['Ilustración · objetos, paletas, dinero y bloques', [objs, pops, money, blocks]]);
  rows.push(['Ilustración · escenarios', [scenes]]);

  // Colocar filas
  let y = 0; const created = [];
  const head = await T('Componentes', 'display'); head.x = 0; head.y = -90; page.appendChild(head);
  for (const r of rows) {
    const t = await label(r[0]); t.x = 0; t.y = y; page.appendChild(t); y += 56;
    let x = 0, h = 0; for (const n of r[1]) { if (n.parent !== page) page.appendChild(n); n.x = x; n.y = y; x += n.width + 64; h = Math.max(h, n.height); created.push(n.id); }
    y += h + 120;
  }
  return { paginas: PAGES, variables: Object.keys(V).length, estilos: Object.keys(STY).length, componentes: created.length, bottom: y };
}

// ==== Dibujos de ejercicio (layouts paramétricos) · 9 diseños × 3 estados × 2 formatos ====
// Normal: lo que ve el niño al empezar. Pista: lo que se resalta tras el 1.er error (amarillo, punteado, sin rojo).
// Solución: la resolución guiada tras el 2.º error (azul oscuro, paso a paso).
const VIS = [
  ['Recta numérica', 'number_line', 'g2_addition_01 · 8 + 5'],
  ['Bloques', 'place_value', 'g2_numbers_01 · 124'],
  ['Filas y columnas', 'rows_columns', 'g1_multiplication_03 · 3 filas de 4'],
  ['Comparar', 'compare', 'g1_subtraction_03 · 5 y 7'],
  ['Solo operación', 'plain', 'g2_addition_04 · 36 + 20'],
  ['Columna', 'column', 'g2_addition_03 · 47 + 35'],
  ['Tabla del 100', 'number_grid', 'g1_numbers_03 · el número que falta'],
  ['Monedas', 'coins', 'p3_numbers_04 · ¿me alcanza?'],
  ['Fila', 'ordinal_row', 'p3_numbers_03 · ¿quién va primero?']
];
const ESTADOS = ['Normal', 'Pista', 'Solución'];

function hlBox(f, solid) {
  f.strokes = [P(solid ? 'brand-blue-dark' : 'answer-tile-edge')]; f.strokeWeight = 3;
  if (!solid) f.dashPattern = [7, 5]; f.fills = [P(solid ? 'brand-blue-soft' : 'answer-tile', solid ? 1 : 0.28)];
}
async function note(parent, s, solid) {
  const n = AL('HORIZONTAL', { pad: [8, 14], r: 14, fill: solid ? 'brand-blue-soft' : 'answer-tile', op: solid ? 1 : 0.35, name: solid ? 'Solución' : 'Pista', just: 'CENTER' });
  add(n, await T(s, 'label', solid ? 'brand-blue-dark' : 'text-primary', { align: 'CENTER' }), { fillW: true }); add(parent, n, { fillW: true }); return n;
}
async function centerText(area, s, key, col, cx, y) { const t = await T(s, key, col); area.appendChild(t); t.x = Math.round(cx - t.width / 2); t.y = y; return t; }
function canvas(parent, w, h, name) { const a = figma.createFrame(); a.name = name || 'Lienzo'; a.fills = []; a.clipsContent = false; a.resize(w, h); parent.appendChild(a); return a; }
function dot(area, cx, cy, r, col, ring) { const e = figma.createEllipse(); e.resize(r * 2, r * 2); e.x = cx - r; e.y = cy - r; e.fills = [P(col)]; if (ring) { e.strokes = [P('outline')]; e.strokeWeight = 2.5; } area.appendChild(e); return e; }
function inst(name, variant, k) { const i = I(name, variant); if (k && k !== 1) i.rescale(k); return i; }

// 1 · Recta numérica: 8 + 5
async function vNumberLine(c, st, W, tab) {
  const H = tab ? 150 : 120, a = canvas(c, W - 24, H, 'Recta 0–20'), L = W - 64, x0 = 20, y = H - 44, step = L / 20;
  vec(a, 'M ' + (x0 - 8) + ' ' + y + ' L ' + (x0 + L + 8) + ' ' + y, 'text-primary', 3);
  for (let i = 0; i <= 20; i++) {
    const x = x0 + i * step, major = i % 5 === 0;
    vec(a, 'M ' + x + ' ' + (y - (major ? 9 : 6)) + ' L ' + x + ' ' + (y + (major ? 9 : 6)), 'text-primary', major ? 3 : 2);
    const show = tab || major || (st !== 'Normal' && (i === 8 || (st === 'Solución' && i === 13)));
    if (show) await centerText(a, String(i), major || i === 8 || i === 13 ? 'label' : 'small', i === 8 && st !== 'Normal' ? 'brand-blue-dark' : 'text-primary', x, y + 14);
  }
  if (st !== 'Normal') dot(a, x0 + 8 * step, y, 9, 'answer-tile', true);
  if (st === 'Solución') {
    for (let j = 0; j < 5; j++) {
      const xa = x0 + (8 + j) * step, xb = xa + step, h = tab ? 38 : 30;
      vec(a, 'M ' + xa + ' ' + (y - 8) + ' Q ' + (xa + step / 2) + ' ' + (y - 8 - h) + ' ' + xb + ' ' + (y - 8), 'brand-blue-dark', 3);
      await centerText(a, String(j + 1), 'small', 'brand-blue-dark', xa + step / 2, y - 8 - h - 4);
    }
    dot(a, x0 + 13 * step, y, 10, 'brand-blue-dark', false);
  }
  if (st === 'Pista') await note(c, 'Empieza en el 8 y da 5 saltos.');
  if (st === 'Solución') await note(c, '8, 9, 10, 11, 12, 13. Llegamos al 13.', true);
}

// 2 · Bloques de valor posicional: 124
async function vPlaceValue(c, st, W, tab) {
  const k = tab ? 0.75 : 0.5, row = AL('HORIZONTAL', { gap: tab ? 24 : 12, just: 'CENTER', align: 'MAX', name: 'Columnas' }); add(c, row, { fillW: true });
  const cols = [['Centenas', [['Centena', 1]], '1', '100'], ['Decenas', [['Decena', 2]], '2', '20'], ['Unidades', [['Unidad', 4]], '4', '4']];
  for (const col of cols) {
    const box = AL('VERTICAL', { gap: 8, pad: [10, 10], r: 16, fill: 'background', align: 'CENTER', name: col[0] }); row.appendChild(box);
    if (st !== 'Normal') box.appendChild(await T(col[0], 'small', 'text-secondary'));
    const blk = AL(col[0] === 'Unidades' ? 'VERTICAL' : 'HORIZONTAL', { gap: 6, align: 'MAX' }); box.appendChild(blk);
    if (col[0] === 'Unidades') { for (let r = 0; r < 2; r++) { const rr = AL('HORIZONTAL', { gap: 6 }); blk.appendChild(rr); for (let i = 0; i < 2; i++) rr.appendChild(inst('Bloque', { Tipo: 'Unidad' }, k)); } }
    else for (let i = 0; i < col[1][0][1]; i++) blk.appendChild(inst('Bloque', { Tipo: col[1][0][0] }, k));
    if (st === 'Pista' && col[0] === 'Decenas') hlBox(box);
    if (st === 'Solución') box.appendChild(await T(col[2], 'title', 'brand-blue-dark'));
  }
  if (st === 'Pista') await note(c, 'Cada barra vale 10. Cuenta de 10 en 10.');
  if (st === 'Solución') await note(c, '100 + 20 + 4 = 124', true);
}

// 3 · Filas y columnas: 3 filas de 4 zanahorias
async function vRowsColumns(c, st, W, tab) {
  const k = tab ? 1.25 : 0.95, grid = AL('VERTICAL', { gap: 8, pad: 10, r: 18, fill: 'background', name: 'Arreglo' }); c.appendChild(grid);
  for (let r = 0; r < 3; r++) {
    const line = AL('HORIZONTAL', { gap: 10, align: 'CENTER', pad: [4, 8], r: 14 }); grid.appendChild(line);
    for (let i = 0; i < 4; i++) line.appendChild(inst('Objeto', { Tipo: 'Zanahoria' }, k));
    if (st === 'Pista' && r === 0) hlBox(line);
    if (st === 'Solución') { const t = AL('HORIZONTAL', { fill: 'brand-blue-soft', r: 12, pad: [2, 10], just: 'CENTER' }); fixW(t, 52); t.appendChild(await T(String(4 * (r + 1)), 'label', 'brand-blue-dark')); line.appendChild(t); }
  }
  if (st === 'Pista') await note(c, 'En cada fila hay 4. ¿Cuántas filas hay?');
  if (st === 'Solución') await note(c, '4, 8, 12. Tres filas de 4 son 12.', true);
}

// 4 · Comparar: 5 globos y 7 globos (correspondencia uno a uno)
async function vCompare(c, st, W, tab) {
  const s = tab ? 58 : 32, gap = tab ? 14 : 7, H = s * 2 + (tab ? 70 : 52), a = canvas(c, W - 24, H, 'Dos grupos'), x0 = 10;
  const rows = [[5, 'Globo', 4], [7, 'Globo', H - s - 4]];
  for (const [n, obj, y] of rows) for (let i = 0; i < n; i++) { const o = inst('Objeto', { Tipo: obj }, s / 48); a.appendChild(o); o.x = x0 + i * (s + gap); o.y = y; }
  if (st !== 'Normal') {
    for (let i = 0; i < 5; i++) { const x = x0 + i * (s + gap) + s / 2; vec(a, 'M ' + x + ' ' + (s + 8) + ' L ' + x + ' ' + (H - s - 8), st === 'Pista' ? 'answer-tile-edge' : 'brand-blue-dark', 2.5, [5, 4]); }
    for (let i = 5; i < 7; i++) { const b = figma.createRectangle(); b.resize(s + 8, s + 8); b.x = x0 + i * (s + gap) - 4; b.y = H - s - 8; b.cornerRadius = 12; b.fills = [P(st === 'Pista' ? 'answer-tile' : 'brand-blue-soft', st === 'Pista' ? 0.3 : 1)]; b.strokes = [P(st === 'Pista' ? 'answer-tile-edge' : 'brand-blue-dark')]; b.strokeWeight = 2.5; b.dashPattern = st === 'Pista' ? [6, 4] : []; a.insertChild(0, b); }
  }
  if (st === 'Solución') { await centerText(a, '5', 'title', 'brand-blue-dark', W - 50, 4); await centerText(a, '7', 'title', 'brand-blue-dark', W - 50, H - s); }
  if (st === 'Pista') await note(c, 'Une cada globo de arriba con uno de abajo.');
  if (st === 'Solución') await note(c, 'Abajo sobran 2: hay 2 más.', true);
}

// 5 · Solo operación (cálculo mental): 36 + 20
async function vPlain(c, st, W, tab) {
  const b = AL('VERTICAL', { gap: 10, pad: [18, 20], r: 20, fill: 'background', align: 'CENTER', name: 'Pizarra' }); add(c, b, { fillW: true });
  const r = AL('HORIZONTAL', { gap: 12, align: 'CENTER' }); b.appendChild(r);
  const t36 = AL('HORIZONTAL', { pad: [2, 6], r: 10 }); t36.appendChild(await T('36', 'op')); r.appendChild(t36);
  r.appendChild(await T('+ 20', 'op'));
  if (st === 'Pista') { hlBox(t36); b.appendChild(await T('36 es 30 y 6', 'prompt', 'text-primary')); }
  if (st === 'Solución') { b.appendChild(await T('30 + 20 = 50', 'prompt', 'brand-blue-dark')); b.appendChild(await T('50 + 6 = 56', 'prompt', 'brand-blue-dark')); }
  if (st === 'Pista') await note(c, 'Suma primero las decenas.');
  if (st === 'Solución') await note(c, '36 + 20 = 56', true);
}

// 6 · Columna (algoritmo con reagrupación): 47 + 35
async function vColumn(c, st, W, tab) {
  const cw = tab ? 76 : 58, g = AL('VERTICAL', { gap: 4, pad: 14, r: 20, fill: 'background', align: 'MAX', name: 'Algoritmo' }); c.appendChild(g);
  const cell = async (txt, key, col, o) => { o = o || {}; const f = AL('VERTICAL', { r: 12, just: 'CENTER', align: 'CENTER' }); fixWH(f, cw, o.h || cw); if (o.box) { f.strokes = [P('border')]; f.strokeWeight = 2; f.fills = [P('surface')]; } if (o.hl) hlBox(f, o.hl === 'solid'); if (txt) f.appendChild(await T(txt, key || 'op', col || 'text-primary')); return f; };
  const rowOf = async (cells) => { const r = AL('HORIZONTAL', { gap: 6, align: 'CENTER' }); g.appendChild(r); for (const x of cells) r.appendChild(await x); return r; };
  await rowOf([cell('', 'small'), cell('D', 'label', 'text-secondary', { h: 26 }), cell('U', 'label', 'text-secondary', { h: 26 })]);
  await rowOf([cell('', 'small', null, { h: 34 }), cell(st === 'Solución' ? '1' : '', 'label', 'brand-blue-dark', { h: 34, hl: st === 'Pista' ? 'dash' : st === 'Solución' ? 'solid' : null }), cell('', 'small', null, { h: 34 })]);
  await rowOf([cell(''), cell('4'), cell('7', 'op', null, { hl: st === 'Pista' ? 'dash' : null })]);
  await rowOf([cell('+'), cell('3'), cell('5', 'op', null, { hl: st === 'Pista' ? 'dash' : null })]);
  const ln = figma.createRectangle(); ln.resize(cw * 3 + 12, 4); ln.cornerRadius = 2; ln.fills = [P('text-primary')]; g.appendChild(ln);
  await rowOf([cell(''), cell(st === 'Solución' ? '8' : '', 'op', 'brand-blue-dark', { box: true }), cell(st === 'Solución' ? '2' : '', 'op', 'brand-blue-dark', { box: true })]);
  if (st === 'Pista') await note(c, 'Empieza por las unidades: 7 + 5.');
  if (st === 'Solución') await note(c, '7 + 5 = 12: escribe 2 y lleva 1.', true);
}

// 7 · Tabla del 100 (filas 31–60): falta el 45
async function vNumberGrid(c, st, W, tab) {
  const cs = tab ? 56 : 28, g = AL('VERTICAL', { gap: 4, pad: 8, r: 16, fill: 'background', name: 'Tabla 31–60' }); c.appendChild(g);
  for (let r = 0; r < 3; r++) {
    const row = AL('HORIZONTAL', { gap: tab ? 6 : 2 }); g.appendChild(row);
    for (let i = 1; i <= 10; i++) {
      const n = 30 + r * 10 + i, hole = n === 45, col5 = i === 5;
      const f = AL('VERTICAL', { r: 8, just: 'CENTER', align: 'CENTER', fill: 'surface' }); fixWH(f, cs, cs); f.strokes = [P('border')]; f.strokeWeight = 1.5; row.appendChild(f);
      if (hole) { if (st === 'Solución') { hlBox(f, true); f.appendChild(await T('45', tab ? 'label' : 'small', 'brand-blue-dark')); } else { hlBox(f); f.appendChild(await T('?', tab ? 'label' : 'small', 'text-primary')); } }
      else { if (st === 'Pista' && col5) { f.fills = [P('answer-tile', 0.35)]; } f.appendChild(await T(String(n), tab ? 'label' : 'small', 'text-primary')); }
    }
  }
  if (st === 'Pista') await note(c, 'Mira la columna: 35, …, 55.');
  if (st === 'Solución') await note(c, 'Después del 44 va el 45.', true);
}

// 8 · Monedas: ¿me alcanza para una paleta de $7?
async function vCoins(c, st, W, tab) {
  const k = tab ? 1.5 : 1, r = AL('HORIZONTAL', { gap: tab ? 40 : 16, align: 'CENTER', just: 'CENTER', name: 'Compra' }); add(c, r, { fillW: true });
  const purse = AL('HORIZONTAL', { gap: 8, pad: 12, r: 18, fill: 'background', align: 'MAX', name: 'Monedero' }); r.appendChild(purse);
  for (const [p, v] of [['Moneda de $5', '$5'], ['Moneda de $2', '$2'], ['Moneda de $1', '$1']]) {
    const col = AL('VERTICAL', { gap: 4, align: 'CENTER' }); purse.appendChild(col); col.appendChild(inst('Dinero', { Pieza: p }, k));
    if (st !== 'Normal') col.appendChild(await T(v, 'label', st === 'Solución' ? 'brand-blue-dark' : 'text-primary'));
  }
  const item = AL('VERTICAL', { gap: 6, align: 'CENTER', name: 'Paleta con precio' }); r.appendChild(item);
  item.appendChild(inst('Objeto', { Tipo: 'Paleta' }, tab ? 2.2 : 1.5));
  const tag = AL('HORIZONTAL', { pad: [4, 12], r: 12, fill: 'surface', stroke: 'outline', sw: 2.5 }); tag.appendChild(await T('$7', 'prompt')); item.appendChild(tag);
  if (st === 'Pista') { hlBox(purse); await note(c, 'Junta lo que vale cada moneda.'); }
  if (st === 'Solución') await note(c, '5 + 2 + 1 = 8. Sí alcanza y sobra $1.', true);
}

// 9 · Fila (ordinales): ¿quién va primero en la fila de la paletería?
async function vOrdinalRow(c, st, W, tab) {
  const k = tab ? 0.8 : 0.38, r = AL('HORIZONTAL', { gap: tab ? 14 : 4, align: 'MAX', name: 'Fila' }); c.appendChild(r);
  const who = ['Tortuga', 'Teporingo', 'Tlacuache', 'Colibrí', 'Ajolote'];
  for (let i = 0; i < 5; i++) {
    const col = AL('VERTICAL', { gap: 4, align: 'CENTER', r: 14, pad: [4, 2] }); r.appendChild(col);
    col.appendChild(inst('Amigo de área', { Personaje: who[i], Pose: 'Normal' }, k));
    if (st === 'Solución') col.appendChild(await T((5 - i) + '.º', 'label', 'brand-blue-dark'));
    if (st === 'Pista' && i === 4) hlBox(col);
  }
  const stand = AL('VERTICAL', { gap: 2, align: 'CENTER', name: 'Ventanilla' }); r.appendChild(stand);
  stand.appendChild(inst('Objeto', { Tipo: 'Paleta' }, tab ? 1.8 : 1)); const bar = figma.createRectangle(); bar.resize(tab ? 70 : 40, 10); bar.cornerRadius = 4; bar.fills = [P('area/subtraction')]; stand.appendChild(bar);
  if (st === 'Pista') await note(c, 'La fila empieza junto a la ventanilla.');
  if (st === 'Solución') await note(c, 'El ajolote va primero: es el 1.º', true);
}

const VIS_FN = { number_line: vNumberLine, place_value: vPlaceValue, rows_columns: vRowsColumns, compare: vCompare, plain: vPlain,
  column: vColumn, number_grid: vNumberGrid, coins: vCoins, ordinal_row: vOrdinalRow };

async function exerciseVisuals(page, y0) {
  const variants = [];
  for (const v of VIS) for (const fm of ['Teléfono', 'Tableta']) for (const st of ESTADOS) variants.push({
    name: 'Diseño=' + v[0] + ', Estado=' + st + ', Formato=' + fm,
    build: async () => {
      const W = fm === 'Teléfono' ? 350 : 720;
      const c = CAL('x', 'VERTICAL', { gap: 10, pad: [14, 12], fill: 'surface', r: 24, align: 'CENTER' }); fixW(c, W);
      await VIS_FN[v[1]](c, st, W, fm === 'Tableta'); return c;
    }
  });
  const set = await makeSet('Dibujo de ejercicio', variants, [], page);
  set.description = 'Diseños visuales paramétricos (layout) en sus 3 estados: Normal, Pista (1.er error, amarillo punteado) y Solución (2.º error, azul). Cada variante usa los datos de un módulo de ejemplo: ' + VIS.map(v => v[0] + ' = ' + v[2]).join(' · ') + '.';
  const title = await T('Dibujos de ejercicio', 'display'); page.appendChild(title); title.x = 0; title.y = y0;
  const sub = await T('9 diseños nuevos × 3 estados × teléfono (350) y tableta (720). Los 4 diseños existentes (marco de diez, grupos, quitar y repartir) están en las pantallas 09–14.', 'body', 'text-secondary', { w: 1400 }); page.appendChild(sub); sub.x = 0; sub.y = y0 + 56;
  set.x = 0; set.y = y0 + 120; set.layoutWrap = 'WRAP'; set.primaryAxisSizingMode = 'FIXED'; set.resize(3 * 350 + 3 * 720 + 6 * 24 + 48, Math.max(1, set.height));
  return { node: set, bottom: set.y + set.height };
}

// ==== Pantallas (definición única para teléfono y tableta) ====
// Cada pantalla es una especificación: cómo se construye en teléfono, su escenario y pose para la tableta,
// su sección, su nota y a qué pantalla lleva cada botón (prototipo).
let FMT = 'phone';                  // formato que se está construyendo
const LINKS = { phone: [], tablet: [] }; // [nodo, nombre de pantalla destino]
function link(node, to) { if (node && to) LINKS[FMT].push([node, to]); return node; }

function screen(name, bg) {
  const f = figma.createFrame(); f.name = name; f.layoutMode = 'VERTICAL';
  f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED'; f.resize(390, 844);
  f.fills = [P(bg || 'background')]; f.clipsContent = true; pad(f, [48, 20, 28, 20]); f.itemSpacing = 16; f.counterAxisAlignItems = 'CENTER';
  return f;
}
// Escenario como fondo: escala uniforme para cubrir (sin deformar) y recorte por el marco.
function sceneBg(f, lugar, h) {
  const tab = f.width > 600, s = I('Escenario', { Lugar: lugar, Formato: tab ? 'Tableta' : 'Teléfono' });
  f.appendChild(s); s.layoutPositioning = 'ABSOLUTE';
  const k = Math.max(f.width / s.width, (h || f.height) / s.height); if (Math.abs(k - 1) > 0.001) s.rescale(k);
  s.x = Math.round((f.width - s.width) / 2); s.y = 0; f.insertChild(0, s); s.name = 'Escenario'; return s;
}
async function header(f, title, chip, back) {
  const r = AL('HORIZONTAL', { gap: 12, align: 'CENTER', name: 'Encabezado' }); add(f, r, { fillW: true });
  link(r.appendChild(I('Botón/Volver')), back); if (title) add(r, await T(title, 'prompt', 'text-primary'), { fillW: true }); else spacer(r);
  if (chip) r.appendChild(I('Chip de grado', {}, { Grado: chip })); return r;
}
function btn(f, kind, text, to) { const b = I(kind === 'P' ? 'Botón/Principal' : 'Botón/Secundario', {}, { Texto: text }); add(f, b, { fillW: true }); return link(b, to); }
function setText(node, from, to) { const t = node.findOne(n => n.type === 'TEXT' && n.characters === from); if (t) t.characters = to; return node; }
async function tenFrame(filled, obj, o) {
  o = o || {}; const g = AL('VERTICAL', { gap: 6, pad: 8, fill: 'surface', r: 16, stroke: 'border', sw: 2, name: 'Marco de diez' });
  const cs = o.cell || 40;
  for (let r = 0; r < 2; r++) {
    const row = AL('HORIZONTAL', { gap: 6 }); g.appendChild(row);
    for (let c = 0; c < 5; c++) {
      const i = r * 5 + c; const cell = AL('VERTICAL', { fill: 'background', r: 10, just: 'CENTER', align: 'CENTER', stroke: 'border', sw: 1.5 }); fixWH(cell, cs, cs);
      if (o.hl && o.hl.includes(i)) { cell.strokes = [P('answer-tile-edge')]; cell.strokeWeight = 3; cell.dashPattern = [6, 4]; cell.fills = [P('answer-tile', 0.3)]; }
      if (i < filled) { const ob = I('Objeto', { Tipo: obj }); ob.rescale(cs * 0.84 / 48); cell.appendChild(ob); }
      if (o.start != null && i < filled) abs(cell, await T(String(o.start + i), 'small', 'brand-blue-dark'), 3, 0);
      row.appendChild(cell);
    }
  }
  return g;
}
async function visualSum(a, b, obj, o) {
  o = o || {}; const v = AL(o.row ? 'HORIZONTAL' : 'VERTICAL', { gap: o.row ? 20 : 4, align: 'CENTER', name: 'Visual' });
  v.appendChild(await tenFrame(a, obj, { hl: o.hlA, start: o.numbers ? 1 : null, cell: o.cell }));
  v.appendChild(await T('+', 'title', 'text-secondary'));
  v.appendChild(await tenFrame(b, obj, { start: o.numbers ? a + 1 : null, cell: o.cell })); return v;
}
function helpRow(f, pose, msg, k) {
  const r = AL('HORIZONTAL', { gap: 10, align: 'CENTER', name: 'Ayuda' }); add(f, r, { fillW: true });
  const m = I('Paletín', { Pose: pose }); m.rescale(k || 0.5); r.appendChild(m);
  if (msg) add(r, I('Globo de ayuda', {}, { Mensaje: msg }), { fillW: true }); else spacer(r);
  return r;
}
function tileRow(f, values, states, to) {
  const r = AL('HORIZONTAL', { gap: FMT === 'tablet' ? 24 : 16, just: 'CENTER', align: 'CENTER', name: 'Fichas' }); add(f, r, { fillW: true });
  values.forEach((n, i) => link(r.appendChild(I('Ficha de respuesta', { Estado: states[i] }, { Valor: String(n) })), to && to[i])); return r;
}
function overlayOn(f, w) {
  const veil = figma.createRectangle(); veil.name = 'Velo'; veil.resize(f.width, f.height); veil.fills = [S('#20344D', 0.45)]; f.appendChild(veil); veil.layoutPositioning = 'ABSOLUTE'; veil.x = 0; veil.y = 0;
  const d = AL('VERTICAL', { gap: 14, pad: 24, fill: 'surface', r: 28, align: 'CENTER', name: 'Diálogo' }); d.effects = SOFT(); fixW(d, w || 340);
  f.appendChild(d); d.layoutPositioning = 'ABSOLUTE'; return d;
}
function centerAbs(f, d, bottom) { d.x = Math.round((f.width - d.width) / 2); d.y = bottom ? f.height - d.height : Math.round((f.height - d.height) / 2); }

// Pantalla de ejercicio genérica (teléfono). vis: función que agrega el visual; tiles: [valores, estados, destinos]
async function exerciseScreen(name, prompt, part, visFn, help, tiles, next) {
  const root = FMT === 'tablet' ? tabletExercise(name) : screen(name); root.itemSpacing = 14;
  const f = FMT === 'tablet' ? root.findOne(n => n.name === 'Columna') : root;
  const top = AL('HORIZONTAL', { gap: 12, align: 'CENTER' }); add(f, top, { fillW: true });
  link(top.appendChild(I('Botón/Volver')), '07 · Módulos del área'); spacer(top); top.appendChild(await T(part, 'label', 'text-secondary'));
  add(f, I('Tarjeta/Ejercicio', {}, { Consigna: prompt }), { fillW: true });
  f.appendChild(I('Barra de avance', { Paso: 1 }));
  await visFn(f);
  if (help) helpRow(f, help[0], help[1]);
  if (tiles) tileRow(f, tiles[0], tiles[1], tiles[2]);
  if (next) btn(f, 'P', next[0], next[1]);
  return root;
}
function visInst(f, diseño, estado) { const i = I('Dibujo de ejercicio', { 'Diseño': diseño, Estado: estado, Formato: FMT === 'tablet' ? 'Tableta' : 'Teléfono' }); f.appendChild(i); return i; }

const EX = { normal: '11 · Ejercicio', pista: '12 · Ejercicio · Pista sutil (1.er error)', solucion: '13 · Ejercicio · Solución guiada (2.º error)', acierto: '14 · Ejercicio · Acierto' };
async function sExercise(state) {
  const vis = async (f) => {
    const o = { row: FMT === 'tablet', cell: FMT === 'tablet' ? 52 : 40 };
    if (state === 'normal') f.appendChild(await visualSum(8, 5, 'Naranja', o));
    if (state === 'pista') f.appendChild(await visualSum(8, 5, 'Naranja', Object.assign({ hlA: [8, 9] }, o)));
    if (state === 'solucion' || state === 'acierto') f.appendChild(await visualSum(10, 3, 'Naranja', Object.assign({ numbers: state === 'solucion' }, o)));
  };
  const help = { normal: ['Saludo'], pista: ['Pensando', 'Primero llena el 10.'], solucion: ['Señalando', '8 y 2 son 10. 10 y 3 son 13. Toca el 13.'], acierto: ['Alegría', '¡Lo lograste! Son trece.'] }[state];
  const states = { normal: ['Normal', 'Normal', 'Normal'], pista: ['Atenuada', 'Normal', 'Normal'], solucion: ['Atenuada', 'Marcada', 'Atenuada'], acierto: ['Normal', 'Correcta', 'Normal'] }[state];
  const to = { normal: [EX.pista, EX.acierto, EX.pista], pista: [null, EX.acierto, EX.solucion], solucion: [null, EX.acierto, null], acierto: [] }[state];
  return exerciseScreen(EX[state], '8 + 5 =', 'Parte 1 · 2 de 5', vis, help, [[12, 13, 14], states, to], state === 'acierto' ? ['Siguiente', '15 · Pausa'] : null);
}

async function inicio(name, first) {
  const f = screen(name); sceneBg(f, 'Plaza', 470);
  let r = AL('HORIZONTAL', { gap: 12, align: 'CENTER' }); add(f, r, { fillW: true });
  link(r.appendChild(I('Chip de grado', {}, { Grado: '1.º primaria' })), '19 · Cambiar de grado'); spacer(r); link(r.appendChild(I('Botón/Información')), '17 · Información');
  spacer(f, 60); const m = I('Paletín', { Pose: 'Saludo' }); m.rescale(1.1); f.appendChild(m);
  f.appendChild(await T('¡Hola!', 'display')); f.appendChild(await T(first ? 'Empecemos por aquí.' : '¿Aprendemos un poquito?', 'body', 'text-secondary'));
  spacer(f); const c = I('Botón/Continuar', {}, { Detalle: first ? 'Números · Contamos hasta 20' : 'Sumas · Sumamos hasta 20' }); add(f, c, { fillW: true });
  if (first) setText(c, 'CONTINUAR', 'EMPEZAR'); link(c, '09 · Explicación del módulo');
  r = AL('HORIZONTAL', { gap: 12 }); add(f, r, { fillW: true });
  link(add(r, I('Botón/Secundario', {}, { Texto: 'Aprender' }), { fillW: true }), '06 · Áreas'); link(add(r, I('Botón/Secundario', {}, { Texto: 'Mis paletas' }), { fillW: true }), '08 · Mis paletas');
  return f;
}
async function modules(name) {
  const f = screen(name); await header(f, 'Sumas', null, '06 · Áreas');
  add(f, await T('1.º de primaria · 4 módulos', 'body', 'text-secondary'), { fillW: true });
  const mods = [['Con más autonomía', '01', 'El signo +', false, null], ['Explorando', '02', 'Sumamos hasta 20', true, '09 · Explicación del módulo'], ['Por descubrir', '03', 'El número que falta', false, null], ['Por descubrir', '04', 'Sumamos decenas', false, '07b · Módulo próximamente']];
  for (const md of mods) { const c = I('Tarjeta de módulo', { Estado: md[0] }, { 'Número': md[1], Nombre: md[2], Recomendado: md[3] }); add(f, c, { fillW: true }); link(c, md[4]); if (md[1] === '04') { c.opacity = 0.55; setText(c, 'Por descubrir', 'Próximamente'); } }
  add(f, await T('La estrella marca el módulo recomendado. Ningún módulo está bloqueado; los que aún no tienen contenido dicen «Próximamente».', 'small', 'text-secondary'), { fillW: true });
  return f;
}
async function info(name) {
  const f = screen(name); await header(f, 'Información', null, '05 · Inicio');
  let card = AL('VERTICAL', { pad: [4, 18], fill: 'surface', r: 24 }); card.effects = SOFT(); add(f, card, { fillW: true });
  const rowsInfo = [['Aviso para las familias', 'chev'], ['Grado · 1.º primaria', 'chev'], ['Efectos de sonido', 'tog'], ['Leer en voz alta automáticamente', 'tog']];
  for (let i = 0; i < rowsInfo.length; i++) {
    const rr = AL('HORIZONTAL', { gap: 12, pad: [16, 0], align: 'CENTER' }); add(card, rr, { fillW: true });
    add(rr, await T(rowsInfo[i][0], 'label'), { fillW: true });
    rr.appendChild(rowsInfo[i][1] === 'chev' ? SVG(ICON.chevron, 'icono/chevron', 24) : I('Interruptor', { Estado: 'Apagado' }));
    if (i === 1) link(rr, '19 · Cambiar de grado');
    if (i < rowsInfo.length - 1) { const ln = figma.createRectangle(); ln.resize(10, 2); ln.fills = [P('border')]; add(card, ln, { fillW: true }); }
  }
  card = AL('VERTICAL', { gap: 4, pad: 18, fill: 'surface', r: 24, stroke: 'border', sw: 2, name: 'Reiniciar progreso' }); add(f, card, { fillW: true }); link(card, '18 · Control para personas adultas');
  card.appendChild(await T('Reiniciar progreso', 'label', 'text-secondary')); add(card, await T('Para personas adultas. Borra avance y paletas de este dispositivo.', 'small', 'text-secondary'), { fillW: true });
  return f;
}
async function pauseOrSummary(kind) {
  let f, m;
  if (kind === 'pause') {
    f = screen('15 · Pausa'); f.primaryAxisAlignItems = 'CENTER'; spacer(f);
    m = I('Paletín', { Pose: 'Alegría' }); m.rescale(1.3); f.appendChild(m);
    f.appendChild(await T('¡Buen trabajo!', 'display'));
    add(f, await T('Ya terminaste esta parte. Puedes descansar, estirarte, tomar agua o jugar fuera de la pantalla.', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
    f.appendChild(await T('Tu avance quedó guardado.', 'label', 'brand-blue-dark'));
    spacer(f); btn(f, 'P', 'Terminar por ahora', '05 · Inicio'); btn(f, 'S', 'Seguir con la parte 2', '16 · Resumen del módulo'); return f;
  }
  const N = { pop: '16 · Resumen del módulo', plain: '16b · Resumen sin paleta nueva', review: '16c · Resumen con repaso sugerido' };
  f = screen(N[kind]); f.itemSpacing = 14;
  if (kind !== 'pop') { spacer(f, 20); m = I('Paletín', { Pose: kind === 'plain' ? 'Alegría' : 'Ánimo' }); m.rescale(1.1); f.appendChild(m); }
  add(f, await T('¡Terminaste el módulo!', 'title', 'text-primary', { align: 'CENTER' }), { fillW: true });
  const card = AL('VERTICAL', { gap: 6, pad: 18, fill: 'surface', r: 22 }); card.effects = SOFT(); add(f, card, { fillW: true });
  card.appendChild(await T('Practicaste', 'small', 'text-secondary')); add(card, await T('Sumar hasta 20 formando 10', 'prompt'), { fillW: true });
  if (kind === 'pop') {
    f.appendChild(await T('¡Paleta nueva!', 'prompt', 'brand-blue-dark'));
    const pop = I('Paleta de valor', { Valor: 'Amabilidad', Estado: 'Obtenida' }); pop.rescale(1.3); f.appendChild(pop);
    const r = AL('HORIZONTAL', { gap: 10, align: 'CENTER' }); add(f, r, { fillW: true });
    add(r, await T('«Podemos tratar a los demás con cariño»', 'body', 'text-secondary'), { fillW: true }); r.appendChild(I('Botón/Escuchar'));
    spacer(f); btn(f, 'P', 'Volver al inicio', '05 · Inicio');
  } else if (kind === 'plain') {
    add(f, await T('Tu avance quedó guardado. ¿Seguimos con el siguiente?', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
    spacer(f); const c = I('Botón/Continuar', {}, { Detalle: 'Sumas · El número que falta' }); add(f, c, { fillW: true }); link(c, '09 · Explicación del módulo');
    btn(f, 'S', 'Volver al inicio', '05 · Inicio');
  } else {
    add(f, await T('Este tema lo repasamos juntos otra vez: así se queda en la cabeza.', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
    spacer(f); btn(f, 'P', 'Repasar ahora', '20 · Repaso'); btn(f, 'S', 'Después', '05 · Inicio');
  }
  return f;
}

// --- Especificaciones de pantallas ---
// sec: sección · cap: nota · lugar/pose: panel izquierdo en tableta · tab: 'split' (por defecto), 'center' o 'custom'
const SCREENS = [
  { sec: '1 · Primer inicio', name: '01 · Carga', tab: 'center', cap: 'Mientras inicia la app. Nada suena al abrir. Pasa sola a la bienvenida.',
    build: async () => { const f = screen('01 · Carga', 'brand-blue'); f.primaryAxisAlignItems = 'CENTER'; f.itemSpacing = 20;
      const m = I('Paletín', { Pose: 'Saludo' }); m.rescale(1.4); f.appendChild(m); f.appendChild(await T('MatePaletas', 'display', 'surface'));
      const dots = AL('HORIZONTAL', { gap: 10 }); for (const o of [1, 0.6, 0.3]) { const d = figma.createEllipse(); d.resize(14, 14); d.fills = [S('#FFFFFF', o)]; dots.appendChild(d); } f.appendChild(dots);
      LINKS[FMT].push([f, '02 · Bienvenida', 'timeout']); return f; } },
  { sec: '1 · Primer inicio', name: '02 · Bienvenida', lugar: 'Plaza', pose: 'Saludo', cap: 'Solo en el primer inicio.',
    build: async () => { const f = screen('02 · Bienvenida'); sceneBg(f, 'Plaza', 560); spacer(f);
      const m = I('Paletín', { Pose: 'Saludo' }); m.rescale(1.3); abs(f, m, 117, 150);
      const card = AL('VERTICAL', { gap: 14, pad: 24, fill: 'surface', r: 28, align: 'CENTER' }); card.effects = SOFT(); add(f, card, { fillW: true });
      add(card, await T('¡Hola! Soy Paletín', 'title', 'text-primary', { align: 'CENTER' }), { fillW: true });
      add(card, await T('Vamos a aprender matemáticas paso a paso, con dibujos y un poquito cada día.', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
      btn(card, 'P', 'Comenzar', '03 · Aviso para las familias'); return f; } },
  { sec: '1 · Primer inicio', name: '03 · Aviso para las familias', lugar: 'Plaza', pose: 'Señalando', cap: 'Confirmación de lectura, no consentimiento. Sin enlaces externos. Consultable desde (i).',
    build: async () => { const f = screen('03 · Aviso para las familias');
      add(f, await T('Información para las familias', 'title'), { fillW: true });
      const card = AL('VERTICAL', { gap: 14, pad: 22, fill: 'surface', r: 24 }); card.effects = SOFT(); add(f, card, { fillW: true });
      for (const p of ['MatePaletas es una app para aprender matemáticas, para niñas y niños de 3.º de preescolar a 2.º de primaria, basada en el Plan de estudios de la SEP.',
        'Funciona sin internet. Todo viene incluido en la aplicación.',
        'No recopilamos ni enviamos datos. No pide nombre, correo, edad, escuela, ubicación, cámara, micrófono ni contactos. Sin anuncios, compras ni chat.',
        'El avance se guarda solo en este dispositivo. Si varios niños lo usan, comparten el mismo avance.',
        'Le recomendamos acompañar el uso y ayudar al niño a hacer pausas.']) add(card, await T(p, 'label', 'text-primary'), { fillW: true });
      card.layoutSizingVertical = 'FILL'; card.clipsContent = true;
      f.appendChild(await T('Desliza para leer todo', 'small', 'text-secondary'));
      const ok = btn(f, 'P', 'He leído y entiendo. Empezar', '04 · ¿En qué grado está?'); ok.paddingLeft = 12; ok.paddingRight = 12; return f; } },
  { sec: '1 · Primer inicio', name: '04 · ¿En qué grado está?', lugar: 'Plaza', pose: 'Pensando', cap: 'Se guarda solo el grado; no se pide la edad.',
    build: async () => { const f = screen('04 · ¿En qué grado está?');
      add(f, await T('¿En qué grado está?', 'title'), { fillW: true });
      add(f, await T('Elige el grado escolar. Se puede cambiar cuando quieras.', 'body', 'text-secondary'), { fillW: true });
      for (const g of [['Preescolar 3.º', 'Disponible', '5 a 6 años'], ['1.º de primaria', 'Seleccionada', '6 a 7 años'], ['2.º de primaria', 'Disponible', '7 a 8 años'], ['3.º de primaria', 'Próximamente', 'Próximamente'], ['4.º de primaria', 'Próximamente', 'Próximamente']])
        add(f, I('Tarjeta de grado', { Estado: g[1] }, { Grado: g[0], Detalle: g[2] }), { fillW: true });
      spacer(f); btn(f, 'P', 'Continuar', '05b · Inicio (primera vez)'); return f; } },

  { sec: '2 · Inicio y navegación', name: '05 · Inicio', tab: 'custom', cap: 'Continuar muestra qué abrirá. Escenario: plaza.', build: () => inicio('05 · Inicio') },
  { sec: '2 · Inicio y navegación', name: '05b · Inicio (primera vez)', tab: 'custom', cap: 'Sin avance todavía: el botón dice «Empezar» y propone el primer módulo de la ruta del grado.', build: () => inicio('05b · Inicio (primera vez)', true) },
  { sec: '2 · Inicio y navegación', name: '19 · Cambiar de grado', base: '05 · Inicio', cap: 'Hoja inferior desde el chip de grado o desde Información. El grado nunca cambia solo.',
    overlay: async (f) => { const tab = f.width > 600; const d = overlayOn(f, tab ? 520 : 390); d.topLeftRadius = 28; d.topRightRadius = 28; d.bottomLeftRadius = tab ? 28 : 0; d.bottomRightRadius = tab ? 28 : 0; d.counterAxisAlignItems = 'MIN';
      add(d, await T('¿En qué grado está?', 'title'), { fillW: true });
      for (const g of [['Preescolar 3.º', 'Disponible', '5 a 6 años'], ['1.º de primaria', 'Seleccionada', '6 a 7 años'], ['2.º de primaria', 'Disponible', '7 a 8 años'], ['3.º de primaria', 'Próximamente', 'Próximamente']]) link(add(d, I('Tarjeta de grado', { Estado: g[1] }, { Grado: g[0], Detalle: g[2] }), { fillW: true }), g[1] === 'Disponible' ? '05 · Inicio' : null);
      btn(d, 'S', 'Cerrar', '05 · Inicio'); centerAbs(f, d, !tab); } },
  { sec: '2 · Inicio y navegación', name: '06 · Áreas', lugar: 'Plaza', pose: 'Señalando', cap: '1.º de primaria: 4 áreas. Nada bloqueado.',
    build: async () => { const f = screen('06 · Áreas'); await header(f, 'Aprender', '1.º primaria', '05 · Inicio');
      add(f, await T('Elige un tema', 'body', 'text-secondary'), { fillW: true });
      for (const a of ['Números', 'Sumas', 'Restas', 'Multiplicación']) link(add(f, I('Tarjeta de área', { 'Área': a }), { fillW: true }), a === 'Sumas' ? '07 · Módulos del área' : null); return f; } },
  { sec: '2 · Inicio y navegación', name: '07 · Módulos del área', lugar: 'Mercado', friend: 'Colibrí', cap: 'Estados calculados del progreso. Un módulo sin contenido se ve atenuado y dice «Próximamente».', build: () => modules('07 · Módulos del área') },
  { sec: '2 · Inicio y navegación', name: '07b · Módulo próximamente', base: '07 · Módulos del área', cap: 'Al tocar un módulo que aún no tiene contenido. Mensaje amable, sin candado.',
    overlay: async (f) => { const d = overlayOn(f, f.width > 600 ? 440 : 330); const m = I('Paletín', { Pose: 'Señalando' }); m.rescale(0.8); d.appendChild(m);
      add(d, await T('¡Este módulo llega pronto!', 'title', 'text-primary', { align: 'CENTER' }), { fillW: true });
      add(d, await T('Mientras, puedes practicar los otros módulos de Sumas.', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
      btn(d, 'P', 'Entendido', '07 · Módulos del área'); centerAbs(f, d); } },
  { sec: '2 · Inicio y navegación', name: '08 · Mis paletas', lugar: 'Paletería', cap: 'Sin contadores, puntos ni tienda. Pendientes: silueta + pista amable.',
    build: async () => { const f = screen('08 · Mis paletas'); await header(f, 'Mis paletas', null, '05 · Inicio');
      for (const row of [[['Amabilidad', 'Obtenida'], ['Respeto', 'Obtenida'], ['Paciencia', 'Obtenida']], [['Honestidad', 'Pendiente'], ['Responsabilidad', 'Pendiente'], ['Solidaridad', 'Pendiente']]]) {
        const r = AL('HORIZONTAL', { gap: 8, just: 'CENTER' }); add(f, r, { fillW: true });
        for (const p of row) { const i = I('Paleta de valor', { Valor: p[0], Estado: p[1] }); i.rescale(0.9); r.appendChild(i); }
      }
      spacer(f); helpRow(f, 'Señalando', 'Esta paleta llega cuando termines 10 módulos.'); return f; } },

  { sec: '3 · Módulo y ejercicios', name: '09 · Explicación del módulo', lugar: 'Mercado', friend: 'Colibrí', cap: 'La explicación es por módulo (no por ejercicio). Escenario y amigo del área.',
    build: async () => { const f = screen('09 · Explicación del módulo'); sceneBg(f, 'Mercado', 330); await header(f, null, null, '07 · Módulos del área');
      const fr = I('Amigo de área', { Personaje: 'Colibrí', Pose: 'Saludo' }); fr.rescale(0.9); abs(f, fr, 250, 150);
      spacer(f, 150);
      const card = AL('VERTICAL', { gap: 14, pad: 20, fill: 'surface', r: 24, align: 'CENTER' }); card.effects = SOFT(); add(f, card, { fillW: true });
      const r = AL('HORIZONTAL', { gap: 12, align: 'CENTER' }); add(card, r, { fillW: true });
      add(r, await T('Formamos 10', 'title'), { fillW: true }); r.appendChild(I('Botón/Escuchar'));
      add(card, await T('Primero completamos 10 y luego sumamos lo que sobra.', 'body', 'text-secondary'), { fillW: true });
      card.appendChild(await tenFrame(8, 'Naranja', { hl: [8, 9] }));
      card.appendChild(await T('8 y 2 más son 10', 'prompt', 'brand-blue-dark'));
      spacer(f); btn(f, 'P', 'Ver ejemplo', '10 · Ejemplo guiado'); return f; } },
  { sec: '3 · Módulo y ejercicios', name: '10 · Ejemplo guiado', lugar: 'Mercado', cap: 'Paso a paso con resaltado y narración.',
    build: async () => { const f = screen('10 · Ejemplo guiado'); f.itemSpacing = 14; await header(f, 'Ejemplo · paso 1 de 2', null, '09 · Explicación del módulo');
      add(f, I('Tarjeta/Ejercicio', {}, { Consigna: '7 + 6 =' }), { fillW: true });
      f.appendChild(await visualSum(7, 6, 'Fresa', { hlA: [7, 8, 9] }));
      helpRow(f, 'Señalando', 'Hay 7. Faltan 3 para llegar a 10.');
      spacer(f); btn(f, 'P', 'Siguiente paso', '10b · Ejemplo guiado (último paso)'); return f; } },
  { sec: '3 · Módulo y ejercicios', name: '10b · Ejemplo guiado (último paso)', lugar: 'Mercado', cap: 'El ejemplo termina con la respuesta completa y el botón «¡A intentarlo!».',
    build: async () => { const f = screen('10b · Ejemplo guiado (último paso)'); f.itemSpacing = 14; await header(f, 'Ejemplo · paso 2 de 2', null, '10 · Ejemplo guiado');
      add(f, I('Tarjeta/Ejercicio', {}, { Consigna: '7 + 6 = 13' }), { fillW: true });
      f.appendChild(await visualSum(10, 3, 'Fresa', { numbers: true }));
      helpRow(f, 'Alegría', '7 y 3 son 10. 10 y 3 más son 13.');
      spacer(f); btn(f, 'P', '¡A intentarlo!', EX.normal); return f; } },
  { sec: '3 · Módulo y ejercicios', name: EX.normal, tab: 'exercise', cap: 'Una consigna, visual ordenado (marco de diez) y 3 fichas.', build: () => sExercise('normal') },
  { sec: '3 · Módulo y ejercicios', name: EX.pista, tab: 'exercise', cap: 'Automática: ficha atenuada e inactiva, Paletín pensando, resaltado y frase. Sin rojo ni sonido de error.', build: () => sExercise('pista') },
  { sec: '3 · Módulo y ejercicios', name: EX.solucion, tab: 'exercise', cap: 'Resolución paso a paso; el niño toca la ficha marcada para seguir.', build: () => sExercise('solucion') },
  { sec: '3 · Módulo y ejercicios', name: EX.acierto, tab: 'exercise', cap: '✓ + felicitación + resultado narrado. El niño controla el ritmo con «Siguiente».', build: () => sExercise('acierto') },
  { sec: '3 · Módulo y ejercicios', name: '15 · Pausa', lugar: 'Mercado', cap: 'Al terminar el ejercicio 5. Sin cuenta regresiva.', build: () => pauseOrSummary('pause') },
  { sec: '3 · Módulo y ejercicios', name: '16 · Resumen del módulo', lugar: 'Mercado', pose: 'Alegría', cap: 'Con paleta nueva: aparece una vez con movimiento corto y queda estática.', build: () => pauseOrSummary('pop') },
  { sec: '3 · Módulo y ejercicios', name: '16b · Resumen sin paleta nueva', lugar: 'Mercado', cap: 'Sin calificación ni conteo de aciertos. «Continuar» propone el siguiente de la ruta.', build: () => pauseOrSummary('plain') },
  { sec: '3 · Módulo y ejercicios', name: '16c · Resumen con repaso sugerido', lugar: 'Mercado', cap: 'Menos de 7 de 10 al primer intento (primera vez). Se propone repasar con tono positivo; nunca se bloquea.', build: () => pauseOrSummary('review') },
  { sec: '3 · Módulo y ejercicios', name: '20 · Repaso', lugar: 'Mercado', cap: 'Inicio del repaso: empieza por los ejercicios que necesitaron ayuda. Solo un repaso por módulo.',
    build: async () => { const f = screen('20 · Repaso'); sceneBg(f, 'Mercado', 330); await header(f, null, null, '05 · Inicio'); spacer(f, 150);
      const card = AL('VERTICAL', { gap: 12, pad: 22, fill: 'surface', r: 24, align: 'CENTER' }); card.effects = SOFT(); add(f, card, { fillW: true });
      const m = I('Paletín', { Pose: 'Ánimo' }); m.rescale(0.8); card.appendChild(m);
      add(card, await T('Repaso · Sumamos hasta 20', 'title', 'text-primary', { align: 'CENTER' }), { fillW: true });
      add(card, await T('Empezamos por los ejercicios que necesitaron ayuda. ¡Tú puedes!', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
      spacer(f); btn(f, 'P', 'Empezar repaso', EX.normal); btn(f, 'S', 'Ver la explicación otra vez', '09 · Explicación del módulo'); return f; } },
  { sec: '3 · Módulo y ejercicios', name: '21 · ¡Terminaste el grado!', lugar: 'Plaza', cap: 'Cuando no queda nada por hacer en el grado. El grado nunca cambia solo: la familia o el niño eligen.',
    build: async () => { const f = screen('21 · ¡Terminaste el grado!'); f.primaryAxisAlignItems = 'CENTER'; spacer(f);
      const m = I('Paletín', { Pose: 'Alegría' }); m.rescale(1.3); f.appendChild(m);
      add(f, await T('¡Terminaste 1.º!', 'display', 'text-primary', { align: 'CENTER' }), { fillW: true });
      add(f, await T('Hiciste todos los módulos de 1.º de primaria. ¿Pasamos a 2.º o repasamos?', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
      const r = AL('HORIZONTAL', { gap: 8, just: 'CENTER' }); add(f, r, { fillW: true });
      for (const v of ['Amabilidad', 'Respeto', 'Paciencia']) { const i = I('Paleta de valor', { Valor: v, Estado: 'Obtenida' }); i.rescale(0.7); r.appendChild(i); }
      spacer(f); btn(f, 'P', 'Pasar a 2.º de primaria', '05 · Inicio'); btn(f, 'S', 'Repasar 1.º', '06 · Áreas'); return f; } },

  { sec: '4 · Dibujos nuevos en pantalla', name: '25 · Ejercicio · Recta numérica (pista)', tab: 'exercise', cap: 'Diseño «Recta numérica» después del 1.er error: el 8 se resalta y la ficha 12 queda atenuada.',
    build: () => exerciseScreen('25 · Ejercicio · Recta numérica (pista)', '8 + 5 =', 'Parte 1 · 3 de 5', async (f) => visInst(f, 'Recta numérica', 'Pista'), ['Pensando', 'Empieza en el 8 y da 5 saltos.'], [[12, 13, 14], ['Atenuada', 'Normal', 'Normal']]) },
  { sec: '4 · Dibujos nuevos en pantalla', name: '26 · Ejercicio · Bloques', tab: 'exercise', cap: 'Diseño «Bloques»: centenas, decenas y unidades. Distractores: cifras al revés y olvidar las centenas.',
    build: () => exerciseScreen('26 · Ejercicio · Bloques', '¿Qué número es?', 'Parte 1 · 1 de 5', async (f) => visInst(f, 'Bloques', 'Normal'), ['Saludo'], [[142, 124, 24], ['Normal', 'Normal', 'Normal']]) },
  { sec: '4 · Dibujos nuevos en pantalla', name: '27 · Ejercicio · Comparar', tab: 'exercise', cap: 'Diseño «Comparar»: dos grupos alineados para comparar uno a uno.',
    build: () => exerciseScreen('27 · Ejercicio · Comparar', '¿Cuántos más hay abajo?', 'Parte 2 · 1 de 5', async (f) => visInst(f, 'Comparar', 'Normal'), ['Saludo'], [[1, 2, 12], ['Normal', 'Normal', 'Normal']]) },
  { sec: '4 · Dibujos nuevos en pantalla', name: '28 · Ejercicio · Monedas (sí o no)', tab: 'exercise', cap: 'Diseño «Monedas». Pregunta de sí o no: solo 2 fichas.',
    build: () => exerciseScreen('28 · Ejercicio · Monedas (sí o no)', '¿Te alcanza?', 'Parte 2 · 4 de 5', async (f) => visInst(f, 'Monedas', 'Normal'), ['Saludo'], [['Sí', 'No'], ['Normal', 'Normal']]) },
  { sec: '4 · Dibujos nuevos en pantalla', name: '29 · Ejercicio · Columna (pista)', tab: 'exercise', cap: 'Diseño «Columna» (2.º): la pista resalta las unidades y el lugar donde se lleva.',
    build: () => exerciseScreen('29 · Ejercicio · Columna (pista)', '47 + 35 =', 'Parte 1 · 4 de 5', async (f) => visInst(f, 'Columna', 'Pista'), ['Pensando', 'Empieza por las unidades.'], [[72, 82, 712], ['Atenuada', 'Normal', 'Normal']]) },

  { sec: '5 · Información (persona adulta) y errores', name: '17 · Información', lugar: 'Plaza', pose: 'Saludo', cap: 'Ajustes mínimos. Efectos y lectura automática apagados por defecto.', build: () => info('17 · Información') },
  { sec: '5 · Información (persona adulta) y errores', name: '18 · Control para personas adultas', lugar: 'Plaza', pose: 'Pensando', cap: 'Barrera contra toques accidentales: escribir con números un número dicho en palabras.',
    build: async () => { const f = screen('18 · Control para personas adultas'); f.itemSpacing = 14; await header(f, 'Para personas adultas', null, '17 · Información');
      add(f, await T('Para reiniciar el progreso, escribe con números:', 'body', 'text-secondary'), { fillW: true });
      f.appendChild(await T('cuarenta y siete', 'title', 'brand-blue-dark'));
      const inp = AL('HORIZONTAL', { fill: 'surface', r: 16, stroke: 'brand-blue', sw: 3, just: 'CENTER', align: 'CENTER' }); add(f, inp, { fillW: true }); inp.resize(inp.width, 64); inp.counterAxisSizingMode = 'FIXED';
      inp.appendChild(await T('47', 'title'));
      const kp = AL('VERTICAL', { gap: 8, align: 'CENTER' }); f.appendChild(kp);
      for (const row of [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['0']]) { const kr = AL('HORIZONTAL', { gap: 8 }); kp.appendChild(kr); for (const k of row) kr.appendChild(I('Tecla numérica', {}, { Tecla: k })); }
      const r = AL('HORIZONTAL', { gap: 12 }); add(f, r, { fillW: true });
      link(add(r, I('Botón/Secundario', {}, { Texto: 'Cancelar' }), { fillW: true }), '17 · Información'); link(add(r, I('Botón/Principal', {}, { Texto: 'Continuar' }), { fillW: true }), '22 · Confirmar reinicio'); return f; } },
  { sec: '5 · Información (persona adulta) y errores', name: '22 · Confirmar reinicio', base: '17 · Información', cap: 'Última confirmación. «Cancelar» es la acción principal; borrar es secundaria.',
    overlay: async (f) => { const d = overlayOn(f, f.width > 600 ? 460 : 340);
      add(d, await T('¿Borrar el avance?', 'title', 'text-primary', { align: 'CENTER' }), { fillW: true });
      add(d, await T('Se borran el avance y las paletas de este dispositivo. No se puede deshacer.', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
      btn(d, 'P', 'Cancelar', '17 · Información'); btn(d, 'S', 'Sí, borrar todo', '05b · Inicio (primera vez)'); centerAbs(f, d); } },
  { sec: '5 · Información (persona adulta) y errores', name: '24 · Algo no salió bien', lugar: 'Plaza', cap: 'Sin errores técnicos ni códigos. El avance guardado no se pierde.',
    build: async () => { const f = screen('24 · Algo no salió bien'); f.primaryAxisAlignItems = 'CENTER'; spacer(f);
      const m = I('Paletín', { Pose: 'Pensando' }); m.rescale(1.3); f.appendChild(m);
      add(f, await T('Algo no salió bien', 'title', 'text-primary', { align: 'CENTER' }), { fillW: true });
      add(f, await T('No te preocupes: tu avance está guardado. Volvamos al inicio.', 'body', 'text-secondary', { align: 'CENTER' }), { fillW: true });
      spacer(f); btn(f, 'P', 'Volver al inicio', '05 · Inicio'); return f; } }
];
const SPEC = {}; for (const s of SCREENS) SPEC[s.name] = s;

async function buildPhone(spec) {
  FMT = 'phone';
  if (spec.base) { const f = await SPEC[spec.base].build(); f.name = spec.name; await spec.overlay(f); return f; }
  return spec.build();
}

// Coloca marcos en secciones con su nota debajo.
async function layoutSections(page, frames, w, h) {
  let y = 0; const order = [];
  for (const s of SCREENS) if (!order.includes(s.sec)) order.push(s.sec);
  for (const title of order) {
    const list = SCREENS.filter(s => s.sec === title && frames[s.name]);
    const sec = figma.createSection(); sec.name = title; page.appendChild(sec);
    let x = 80;
    for (const s of list) {
      const fr = frames[s.name]; sec.appendChild(fr); fr.x = x; fr.y = 80;
      const c = await T(s.cap || '', 'small', 'text-secondary', { w: w }); sec.appendChild(c); c.x = x; c.y = 80 + h + 20;
      x += w + 80;
    }
    sec.resizeWithoutConstraints(x, 80 + h + 140); sec.x = 0; sec.y = y; y += h + 340;
  }
}

async function partB() {
  await init(true);
  const page = findPage('Pantallas · Teléfono'); await figma.setCurrentPageAsync(page); clear(page);
  LINKS.phone = []; const frames = {};
  for (const s of SCREENS) { frames[s.name] = await buildPhone(s); figma.notify('Teléfono: ' + s.name, { timeout: 600 }); }
  await layoutSections(page, frames, 390, 844);
  await wire(page, frames, 'phone', '01 · Carga');
  return frames;
}

// Prototipo: conecta botones con pantallas y marca el punto de inicio del flujo.
async function wire(page, frames, fmt, start) {
  let n = 0;
  for (const [node, to, kind] of LINKS[fmt]) {
    const dest = frames[to]; if (!dest || node.removed) continue;
    const r = [{ trigger: kind === 'timeout' ? { type: 'AFTER_TIMEOUT', timeout: 1.2 } : { type: 'ON_CLICK' },
      actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.2 }, resetVideoPosition: false }] }];
    try { if (node.setReactionsAsync) await node.setReactionsAsync(r); else node.reactions = r; n++; } catch (e) { /* un enlace que no se pueda crear no detiene el diseño */ }
  }
  try { if (frames[start]) page.flowStartingPoints = [{ nodeId: frames[start].id, name: fmt === 'phone' ? 'MatePaletas · teléfono' : 'MatePaletas · tableta' }]; } catch (e) {}
  return n;
}

// ==== Tableta horizontal (1194 × 834): mismas pantallas, composición de dos columnas ====
function tabletFrame(name, dir) {
  const f = figma.createFrame(); f.name = name; f.layoutMode = dir; f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED';
  f.resize(1194, 834); f.fills = [P('background')]; f.clipsContent = true; return f;
}
// Ejercicio en tableta (§4): escenario completo, columna central de 720 dp con tarjeta, visual y fichas.
function tabletExercise(name) {
  const f = tabletFrame(name, 'VERTICAL'); pad(f, [28, 72, 28, 72]); f.counterAxisAlignItems = 'CENTER';
  sceneBg(f, 'Mercado', 834);
  const veil = figma.createRectangle(); veil.name = 'Velo'; veil.resize(1194, 834); veil.fills = [S('#FFFFFF', 0.55)]; f.appendChild(veil); veil.layoutPositioning = 'ABSOLUTE'; veil.x = 0; veil.y = 0;
  const col = AL('VERTICAL', { gap: 16, align: 'CENTER', name: 'Columna' }); f.appendChild(col); fixW(col, 720); return f;
}
async function tInicio(name, first) {
  const f = tabletFrame(name, 'HORIZONTAL'); pad(f, [48, 72]); f.itemSpacing = 64; f.counterAxisAlignItems = 'CENTER';
  sceneBg(f, 'Plaza', 834);
  const c1 = AL('VERTICAL', { gap: 12, align: 'CENTER' }); add(f, c1, { fillW: true });
  const m = I('Paletín', { Pose: 'Saludo' }); m.rescale(2); c1.appendChild(m);
  c1.appendChild(await T('¡Hola!', 'display')); c1.appendChild(await T(first ? 'Empecemos por aquí.' : '¿Aprendemos un poquito?', 'body', 'text-secondary'));
  const c2 = AL('VERTICAL', { gap: 16, pad: 28, fill: 'surface', r: 32 }); c2.effects = SOFT(); f.appendChild(c2); fixW(c2, 480);
  let r = AL('HORIZONTAL', { gap: 12, align: 'CENTER' }); add(c2, r, { fillW: true });
  link(r.appendChild(I('Chip de grado', {}, { Grado: '1.º primaria' })), '19 · Cambiar de grado'); spacer(r); link(r.appendChild(I('Botón/Información')), '17 · Información');
  const c = I('Botón/Continuar', {}, { Detalle: first ? 'Números · Contamos hasta 20' : 'Sumas · Sumamos hasta 20' }); add(c2, c, { fillW: true });
  if (first) setText(c, 'CONTINUAR', 'EMPEZAR'); link(c, '09 · Explicación del módulo');
  r = AL('HORIZONTAL', { gap: 12 }); add(c2, r, { fillW: true });
  link(add(r, I('Botón/Secundario', {}, { Texto: 'Aprender' }), { fillW: true }), '06 · Áreas'); link(add(r, I('Botón/Secundario', {}, { Texto: 'Mis paletas' }), { fillW: true }), '08 · Mis paletas');
  return f;
}
async function tCarga(name) {
  const f = tabletFrame(name, 'VERTICAL'); f.fills = [P('brand-blue')]; f.primaryAxisAlignItems = 'CENTER'; f.counterAxisAlignItems = 'CENTER'; f.itemSpacing = 24;
  const m = I('Paletín', { Pose: 'Saludo' }); m.rescale(2); f.appendChild(m); f.appendChild(await T('MatePaletas', 'display', 'surface'));
  const dots = AL('HORIZONTAL', { gap: 12 }); for (const o of [1, 0.6, 0.3]) { const d = figma.createEllipse(); d.resize(16, 16); d.fills = [S('#FFFFFF', o)]; dots.appendChild(d); } f.appendChild(dots);
  LINKS[FMT].push([f, '02 · Bienvenida', 'timeout']); return f;
}
// Dos columnas: escenario con personaje a la izquierda y el contenido del teléfono en una tarjeta a la derecha.
async function tSplit(spec) {
  const ph = await spec.build();
  const f = tabletFrame(spec.name, 'HORIZONTAL'); pad(f, [32, 40, 32, 40]); f.itemSpacing = 40; f.counterAxisAlignItems = 'CENTER';
  sceneBg(f, spec.lugar || 'Plaza', 834);
  const left = AL('VERTICAL', { gap: 12, align: 'CENTER', just: 'MAX', name: 'Escena' }); add(f, left, { fillW: true, fillH: true }); pad(left, [0, 0, 40, 0]);
  if (spec.friend || spec.pose) { const who = spec.friend ? I('Amigo de área', { Personaje: spec.friend, Pose: 'Saludo' }) : I('Paletín', { Pose: spec.pose }); who.rescale(spec.friend ? 1.6 : 1.8); left.appendChild(who); }
  const card = AL('VERTICAL', { gap: ph.itemSpacing, pad: 28, fill: 'surface', r: 32, name: 'Contenido' }); card.effects = SOFT(); f.appendChild(card); fixWH(card, 540, 770);
  card.clipsContent = true; card.counterAxisAlignItems = ph.counterAxisAlignItems; card.primaryAxisAlignItems = ph.primaryAxisAlignItems;
  for (const ch of [...ph.children]) if (ch.layoutPositioning !== 'ABSOLUTE') card.appendChild(ch);
  ph.remove(); return f;
}
async function buildTablet(spec) {
  FMT = 'tablet';
  if (spec.base) { const f = await buildTablet(SPEC[spec.base]); f.name = spec.name; FMT = 'tablet'; await spec.overlay(f); return f; }
  if (spec.tab === 'center') return tCarga(spec.name);
  if (spec.tab === 'custom') return tInicio(spec.name, spec.name.startsWith('05b'));
  if (spec.tab === 'exercise') return spec.build();
  return tSplit(spec);
}
async function tablet() {
  const page = findPage('Pantallas · Tableta'); await figma.setCurrentPageAsync(page); clear(page);
  LINKS.tablet = []; const frames = {};
  for (const s of SCREENS) { frames[s.name] = await buildTablet(s); figma.notify('Tableta: ' + s.name, { timeout: 600 }); }
  await layoutSections(page, frames, 1194, 834);
  await wire(page, frames, 'tablet', '01 · Carga');
  return frames;
}
async function foundations() {
  const page = findPage('Sistema de diseño'); await figma.setCurrentPageAsync(page);
  for (const n of [...page.children]) if (n.name === 'Fundamentos' || n.name === 'Portada') n.remove();
  const root = AL('VERTICAL', { gap: 40, pad: 64, fill: 'surface', name: 'Fundamentos' }); fixW(root, 1440);
  root.appendChild(await T('Fundamentos visuales', 'display'));
  add(root, await T('Variables de la colección «MatePaletas · Color». Azul de marca para acciones; amarillo para fichas; acentos de área solo decorativos: la información siempre va en text-primary.', 'body', 'text-secondary'), { fillW: true });
  const groups = [['Marca y superficies', k => !k.includes('/') && !k.startsWith('answer') && k !== 'disabled'], ['Fichas y estados', k => k.startsWith('answer') || k === 'disabled'], ['Áreas', k => k.startsWith('area/')], ['Paletas de valores', k => k.startsWith('value/')]];
  for (const g of groups) {
    root.appendChild(await T(g[0], 'title'));
    const wrap = AL('HORIZONTAL', { gap: 20 }); add(root, wrap, { fillW: true }); wrap.layoutWrap = 'WRAP'; wrap.counterAxisSpacing = 20;
    for (const k of Object.keys(HEX).filter(g[1])) {
      const sw = AL('VERTICAL', { gap: 6, name: k }); wrap.appendChild(sw);
      const r = figma.createRectangle(); r.resize(150, 84); r.cornerRadius = 16; r.fills = [P(k)]; r.strokes = [S('#D9E5F2')]; r.strokeWeight = 1; sw.appendChild(r);
      sw.appendChild(await T(k, 'label')); sw.appendChild(await T(HEX[k], 'small', 'text-secondary'));
    }
  }
  root.appendChild(await T('Tipografía · Nunito', 'title'));
  for (const k in TS) {
    const r = AL('HORIZONTAL', { gap: 24, align: 'CENTER' }); add(root, r, { fillW: true });
    r.appendChild(await T('MP/' + TSN[k] + ' · ' + TS[k][0] + ' dp · ' + TS[k][1], 'small', 'text-secondary', { w: 260 }));
    r.appendChild(await T(k === 'op' ? '8 + 5 = 13' : k === 'tile' ? '13' : 'Aprendemos un poquito', k));
  }
  root.appendChild(await T('Reglas', 'title'));
  for (const rule of ['Contraste: texto ≥ 4.5:1; texto grande e iconos ≥ 3:1. Botón principal: texto blanco bold ≥ 20 dp.', 'Foco: contorno doble (blanco 2 dp + brand-blue-dark 3 dp).',
    'Objetivos táctiles ≥ 48 dp; fichas de respuesta ≥ 72 dp, separadas 12 dp o más.', 'Ilustración 2D, contorno grueso #2B3A55, un tono de sombra y brillos blancos; escenarios estáticos y menos saturados que los personajes.',
    'Pista = amarillo punteado. Solución guiada = azul oscuro. Nunca rojo, cruz ni sonido de error.', 'Máximo dos personajes por pantalla: Paletín y el amigo del área.',
    'Sin monedas de juego, candados, jaulas, rachas ni contadores.', 'Ilustración exportable: cada capa se llama como su archivo en src/assets (mascot/…, objects/…, scenes/…).'])
    add(root, await T('•  ' + rule, 'body'), { fillW: true });
  root.x = -1560; root.y = -90; return root.id;
}
async function cover() {
  const f = figma.createFrame(); f.name = 'Portada'; f.resize(1600, 900); f.fills = [P('brand-blue')]; f.clipsContent = true;
  const sc = I('Escenario', { Lugar: 'Plaza', Formato: 'Tableta' }); f.appendChild(sc); sc.rescale(1600 / 1194); sc.y = -120;
  const veil = figma.createRectangle(); veil.resize(1600, 900); veil.fills = [S('#20344D', 0.35)]; f.appendChild(veil);
  const col = AL('VERTICAL', { gap: 16, name: 'Título' }); f.appendChild(col); col.x = 120; col.y = 280;
  const t = await T('MatePaletas', 'display', 'surface'); t.fontSize = 112; col.appendChild(t);
  col.appendChild(await T('Fase 2 · Diseño — sistema, ilustración, dibujos de ejercicio y pantallas', 'title', 'surface'));
  col.appendChild(await T('Entrega 1.0: preescolar 3.º, 1.º y 2.º de primaria · Android teléfono y tableta · Flet', 'body', 'surface'));
  col.appendChild(await T('v2.0 · 24 de noviembre de 2026', 'label', 'surface'));
  const m = I('Paletín', { Pose: 'Alegría' }); f.appendChild(m); m.rescale(3); m.x = 1150; m.y = 230;
  f.x = 0; f.y = -1100; return f.id;
}
async function partC() { await init(true); const t = await tablet(); const fd = await foundations(); const cv = await cover(); return { tableta: t, fundamentos: fd, portada: cv }; }

// ==== Tienda (Google Play): icono, icono adaptable, gráfico destacado y capturas ====
async function store(page, y0, phone, tab) {
  await figma.setCurrentPageAsync(page);
  const sec = figma.createSection(); sec.name = 'Tienda · Google Play'; page.appendChild(sec); sec.x = 0; sec.y = y0;
  const put = async (node, x, y, label) => { sec.appendChild(node); node.x = x; node.y = y; if (label) { const t = await T(label, 'small', 'text-secondary', { w: Math.max(node.width, 260) }); sec.appendChild(t); t.x = x; t.y = y + node.height + 16; } return node; };
  const png = (n, k) => { n.exportSettings = [{ format: 'PNG', constraint: { type: 'SCALE', value: k || 1 } }]; };
  const frameOf = (name, w, h, fill) => { const f = figma.createFrame(); f.name = name; f.resize(w, h); f.fills = fill ? [P(fill)] : []; f.clipsContent = true; return f; };

  // Icono 512 × 512 (Google aplica la máscara redonda; sin texto)
  const ic = frameOf('Icono · Google Play 512', 512, 512); ic.appendChild(SVG(ART.appIcon(512), 'icono', 512, 512)); png(ic);
  await put(ic, 80, 120, 'Icono de la tienda: 512 × 512 PNG, sin transparencia. Exportar en 1x.');
  const bg = frameOf('Icono adaptable · fondo', 432, 432); bg.appendChild(SVG(ART.appIcon(432, 'background'), 'fondo', 432, 432)); png(bg);
  const fg = frameOf('Icono adaptable · frente', 432, 432); fg.appendChild(SVG(ART.appIcon(432, 'foreground'), 'frente', 432, 432)); png(fg);
  const safe = figma.createEllipse(); safe.name = 'Zona segura (no exportar)'; safe.resize(264, 264); safe.x = 84; safe.y = 84; safe.fills = []; safe.strokes = [S('#E98270')]; safe.strokeWeight = 2; safe.dashPattern = [8, 6]; fg.appendChild(safe); safe.visible = false;
  await put(bg, 680, 120, 'Icono adaptable de Android: capa de fondo (108 dp a 4x).'); await put(fg, 1152, 120, 'Capa de frente: Paletín dentro de la zona segura de 66 dp (círculo oculto de guía).');
  // Icono de la app (src/assets/icon.png)
  const app = frameOf('icon', 1024, 1024); app.appendChild(SVG(ART.appIcon(1024), 'icono', 1024, 1024));
  png(app, 2); app.rescale(0.5); await put(app, 1624, 120, 'src/assets/icon.png para flet build (1024 × 1024).');

  // Gráfico destacado 1024 × 500
  const fgph = frameOf('Gráfico destacado 1024 × 500', 1024, 500); fgph.appendChild(SVG(ART.scene('plaza', 1024, 500), 'escenario', 1024, 500));
  const veil = figma.createRectangle(); veil.resize(560, 500); veil.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 1, g: 1, b: 1, a: 0.92 } }, { position: 1, color: { r: 1, g: 1, b: 1, a: 0 } }] }]; fgph.appendChild(veil);
  const col = AL('VERTICAL', { gap: 10, name: 'Título' }); fgph.appendChild(col); col.x = 56; col.y = 150;
  const tt = await T('MatePaletas', 'display'); tt.fontSize = 76; col.appendChild(tt);
  col.appendChild(await T('Matemáticas paso a paso para niñas y niños', 'prompt'));
  col.appendChild(await T('Sin internet · Sin anuncios · Sin datos personales', 'label', 'brand-blue-dark'));
  const m = I('Paletín', { Pose: 'Alegría' }); fgph.appendChild(m); m.rescale(1.7); m.x = 790; m.y = 150; png(fgph);
  await put(fgph, 80, 760, 'Gráfico destacado: 1024 × 500 PNG. Mensajes clave sin promesas educativas ni sellos oficiales.');

  // Capturas de teléfono 1080 × 1920
  const shots = [['05 · Inicio', 'Aprende matemáticas paso a paso'], ['12 · Ejercicio · Pista sutil (1.er error)', 'Si te equivocas, una pista te ayuda'],
    ['25 · Ejercicio · Recta numérica (pista)', 'Dibujos que explican cada tema'], ['08 · Mis paletas', 'Gana paletas de valores']];
  let x = 80;
  for (const [nm, cap] of shots) {
    if (!phone[nm]) continue;
    const s = frameOf('Captura teléfono · ' + cap, 1080, 1920, 'brand-blue-soft'); s.layoutMode = 'VERTICAL'; s.counterAxisAlignItems = 'CENTER'; pad(s, [110, 60, 0, 60]); s.itemSpacing = 70;
    s.primaryAxisSizingMode = 'FIXED'; s.counterAxisSizingMode = 'FIXED'; s.resize(1080, 1920);
    const t = await T(cap, 'display', 'text-primary', { align: 'CENTER' }); t.fontSize = 72; add(s, t, { fillW: true });
    const c = phone[nm].clone(); c.rescale(1.78); c.cornerRadius = 56; c.effects = [shadow('#20344D', 24, 60, 0.25)]; s.appendChild(c);
    png(s); await put(s, x, 1500, 'Captura de teléfono (9:16).'); x += 1080 + 80;
  }
  // Capturas de tableta 1920 × 1080
  x = 80;
  for (const [nm, cap] of [['05 · Inicio', 'También en tableta'], ['11 · Ejercicio', 'Fichas grandes, a su ritmo']]) {
    if (!tab[nm]) continue;
    const s = frameOf('Captura tableta · ' + cap, 1920, 1080, 'brand-blue-soft');
    const t = await T(cap, 'display', 'text-primary', { w: 520 }); t.fontSize = 64; s.appendChild(t); t.x = 80; t.y = 120;
    const c = tab[nm].clone(); c.rescale(1.06); c.cornerRadius = 40; c.effects = [shadow('#20344D', 20, 50, 0.25)]; s.appendChild(c); c.x = 1920 - c.width - 60; c.y = Math.round((1080 - c.height) / 2);
    png(s); await put(s, x, 3700, 'Captura de tableta (16:9).'); x += 1920 + 80;
  }
  sec.resizeWithoutConstraints(Math.max(x, 4 * 1160 + 80), 4900);
  return sec;
}


// ==== Ejecución del plugin ====
(async () => {
  try {
    figma.notify('MatePaletas: generando el diseño… (tarda unos minutos)', { timeout: 4000 });
    const a = await partA();
    await loadComps();
    const sys = findPage('Sistema de diseño');
    const vis = await exerciseVisuals(sys, a.bottom + 200);
    const phone = await partB();
    const c = await partC();
    await store(sys, vis.bottom + 300, phone, c.tableta);
    await figma.setCurrentPageAsync(findPage('Pantallas · Teléfono'));
    figma.closePlugin('MatePaletas listo: sistema de diseño con ilustración final, 54 dibujos de ejercicio, ' + Object.keys(phone).length + ' pantallas de teléfono y ' + Object.keys(c.tableta).length + ' de tableta con prototipo, y recursos de tienda.');
  } catch (e) {
    figma.closePlugin('Error al generar: ' + (e && e.message ? e.message : e));
  }
})();
