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
