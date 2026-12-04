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
