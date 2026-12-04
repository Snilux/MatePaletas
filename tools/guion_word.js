// Documento Word del guion de grabación (para la persona que graba).
// Uso: python tools/guion_json.py > guion.json && node tools/guion_word.js guion.json Guion_de_grabacion.docx
// Requiere: npm i docx
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  HeadingLevel, AlignmentType, Header, Footer, PageNumber, LevelFormat, PageBreak } = require('docx');

const [, , src, out] = process.argv;
const data = JSON.parse(fs.readFileSync(src, 'utf8'));
const FONT = 'Arial', MONO = 'Consolas';
const BLUE = '1E5FB8', SOFT = 'EAF6FF', GRAY = '5D7087', LINE = 'C9D3DE';
const W = [2900, 4020, 2300, 860];               // clave · texto · indicación · ✓  (suma 10080 = 7 in)
const TW = W.reduce((a, b) => a + b, 0);
const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border };
const margins = { top: 70, bottom: 70, left: 100, right: 100 };

const p = (text, o = {}) => new Paragraph({ spacing: { after: o.after ?? 120, before: o.before ?? 0 }, alignment: o.align,
  children: [].concat(text).map(t => typeof t === 'string' ? new TextRun({ text: t, font: FONT, size: o.size || 22, bold: o.bold, color: o.color }) : t) });
const run = (text, o = {}) => new TextRun({ text, font: o.mono ? MONO : FONT, size: o.size || 22, bold: o.bold, color: o.color, italics: o.italics });
const bullet = (children) => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, spacing: { after: 60 }, children: [].concat(children).map(t => typeof t === 'string' ? run(t) : t) });
const cell = (children, w, o = {}) => new TableCell({ borders, width: { size: w, type: WidthType.DXA }, margins,
  shading: o.fill ? { fill: o.fill, type: ShadingType.CLEAR, color: 'auto' } : undefined,
  children: [new Paragraph({ alignment: o.align, children: [].concat(children) })] });

function table(rows) {
  const head = new TableRow({ tableHeader: true, children: ['Clave (ID)', 'Texto a grabar', 'Indicación', 'Listo'].map((h, i) =>
    cell(run(h, { bold: true, color: 'FFFFFF', size: 20 }), W[i], { fill: BLUE, align: i === 3 ? AlignmentType.CENTER : undefined })) });
  const body = rows.map((c, i) => new TableRow({ cantSplit: true, children: [
    cell(run(c.key, { mono: true, size: 17 }), W[0], { fill: i % 2 ? 'F7FAFD' : undefined }),
    cell(run(c.text, { size: 22, bold: true }), W[1], { fill: i % 2 ? 'F7FAFD' : undefined }),
    cell(run(c.note || '', { size: 17, color: GRAY }), W[2], { fill: i % 2 ? 'F7FAFD' : undefined }),
    cell(run('☐', { size: 24 }), W[3], { fill: i % 2 ? 'F7FAFD' : undefined, align: AlignmentType.CENTER })] }));
  return new Table({ width: { size: TW, type: WidthType.DXA }, columnWidths: W, rows: [head, ...body] });
}

// Agrupar por sección en orden numérico
const sections = [];
for (const c of data.clips) { let s = sections.find(x => x.name === c.section); if (!s) sections.push(s = { name: c.section, clips: [] }); s.clips.push(c); }
sections.sort((a, b) => parseInt(a.name) - parseInt(b.name));  // estable: conserva P3 → 1.º → 2.º
const total = data.clips.length;

const intro = [
  p(run('MatePaletas', { size: 56, bold: true, color: BLUE }), { after: 60 }),
  p(run('Guion de grabación de voz · Entrega 1.0', { size: 32, bold: true }), { after: 60 }),
  p(run('3.º de preescolar, 1.º y 2.º de primaria · ' + total + ' clips de voz · 25 de noviembre de 2026', { color: GRAY }), { after: 240 }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run('Cómo usar este guion', { size: 30, bold: true })] }),
  p('La app arma sus frases uniendo clips cortos. Por ejemplo, la pregunta «¿Cuántas naranjas hay?» se forma con tres grabaciones: «¿Cuántas» + «naranjas» + «hay?». Por eso muchos textos son fragmentos y algunos terminan sin punto: la columna «Indicación» dice cómo entonarlos para que encajen.'),
  p('Cada clip tiene una clave (ID) única. El archivo se llama exactamente igual que la clave, con la extensión .mp3, respetando las carpetas. Ejemplo: la clave tpl/cuantas_f se guarda como audio/tpl/cuantas_f.mp3. Marca la columna «Listo» al grabar cada uno. En Word, el panel de navegación (Vista → Panel de navegación) lleva directo a cada sección.'),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run('Voz', { size: 26, bold: true })] }),
  bullet('Una sola voz para todo el proyecto, cálida y clara, en español de México neutro. Habla a niñas y niños de 5 a 8 años: despacio, sin infantilizar ni exagerar.'),
  bullet('Mismo tono, misma distancia al micrófono y mismo volumen en todas las sesiones. Graba primero los números (sección 1) en una sola sesión.'),
  bullet('Números, objetos y palabras sueltas: tono neutro y parejo, sin subir ni bajar al final, porque se encadenan con otros clips.'),
  bullet('Las versiones «_f» y «_m» son la misma frase en femenino y en masculino («¿Cuántas» y «¿Cuántos»). Grábalas igual, una tras otra.'),
  bullet('Los signos (+, −, ×, =) se leen «más», «menos», «por» e «igual a». Los números escritos con cifras se leen completos («47» = «cuarenta y siete»).'),
  bullet('Las felicitaciones y los mensajes de pantalla van con alegría, sin gritos. Nunca suenan a regaño.'),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run('Técnica', { size: 26, bold: true })] }),
  bullet('Toma: WAV mono, 48 kHz, 24 bits, en un cuarto sin eco. Deja medio segundo de silencio antes y después de cada clip y recórtalo en la edición.'),
  bullet('Entrega: MP3 mono a 64 kbps (o OGG), con el nombre de la clave. Volumen igualado en todos los clips (sugerido −16 LUFS, picos hasta −1 dBTP).'),
  bullet('Sin música, sin efectos y sin respiraciones marcadas. El silencio entre clips lo pone la app (word/pausa no se graba).'),
  bullet('La persona que graba debe firmar la cesión de derechos de su voz (lo pide la lista de publicación).'),
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run('Resumen', { size: 26, bold: true })] }),
  new Table({ width: { size: 6000, type: WidthType.DXA }, columnWidths: [4800, 1200], rows: sections.map(s => new TableRow({ children: [
    cell(run(s.name), 4800), cell(run(String(s.clips.length), { bold: true }), 1200, { align: AlignmentType.RIGHT })] }))
    .concat([new TableRow({ children: [cell(run('Total de clips de voz', { bold: true }), 4800, { fill: SOFT }), cell(run(String(total), { bold: true }), 1200, { fill: SOFT, align: AlignmentType.RIGHT })] })]) }),
  p('', { after: 120 }),
  new Paragraph({ children: [new PageBreak()] })
];

const SECTION_NOTES = {
  '1': 'Números de 0 a 1000 por composición: 0–29 tienen palabra propia; luego decenas, «y», «ciento», centenas y «mil». Las formas «un/una», «veintiún/veintiuna» y las centenas en femenino se usan antes de un sustantivo.',
  '6': 'Fragmentos de las consignas de los 12 tipos de ejercicio.',
  '7': 'Fragmentos de las historias de la etapa «aplicar» (ejercicios 9 y 10).',
  '8': 'Pistas automáticas después del primer error. Tono amable y tranquilo.',
  '9': 'Soluciones guiadas después del segundo error. Paso a paso, despacio.',
  '10': 'Resultado que sigue a la felicitación («¡Muy bien! Son trece») y las fichas especiales (mayor/menor, ¿alcanza?).',
  '11': 'Por cada módulo: título, explicación y los 3 pasos del ejemplo guiado. Frases completas.',
  '12': 'Nombres de los temas y mensajes de pantalla para el niño.',
  '13': 'Nombre y mensaje de cada paleta de valores, y cómo conseguirla.'
};
const body = [];
for (const s of sections) {
  body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: body.length > 0, children: [run(s.name + ' (' + s.clips.length + ')', { size: 30, bold: true })] }));
  const note = SECTION_NOTES[s.name.split('.')[0]];
  if (note) body.push(p(run(note, { color: GRAY, size: 20 })));
  body.push(table(s.clips));
}
body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [run('Anexo · Efectos de sonido (no son voz)', { size: 30, bold: true })] }));
for (const [k, v] of Object.entries(data.effects)) body.push(bullet([run(k + '.mp3  ', { mono: true, size: 18 }), run(v)]));
body.push(p(run('Los efectos se consiguen de una biblioteca con licencia libre o se producen aparte; deben ser cortos (menos de 1 s) y suaves.', { color: GRAY, size: 20 }), { before: 120 }));

const doc = new Document({
  creator: 'MatePaletas', title: 'Guion de grabación de voz · MatePaletas 1.0',
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 30, bold: true, color: '2B3A55' }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 26, bold: true, color: '2B3A55' }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } }
    ]
  },
  numbering: { config: [{ reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } },
    headers: { default: new Header({ children: [p(run('MatePaletas · Guion de grabación 1.0', { size: 16, color: GRAY }), { align: AlignmentType.RIGHT, after: 0 })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run('Página ', { size: 16, color: GRAY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: GRAY }), run(' de ', { size: 16, color: GRAY }), new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: GRAY })] })] }) },
    children: [...intro, ...body]
  }]
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync(out, b); console.log(out, b.length, 'bytes'); });
