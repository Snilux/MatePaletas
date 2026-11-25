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
