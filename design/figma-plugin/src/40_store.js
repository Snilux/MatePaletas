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
