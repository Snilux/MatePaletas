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
