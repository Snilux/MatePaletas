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
