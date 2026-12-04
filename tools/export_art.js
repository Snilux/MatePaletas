// Exporta la ilustración (fuente única: design/figma-plugin/src/05_art.js) a src/assets.
// Uso: node tools/export_art.js   (requiere Node 18+; no usa dependencias)
const fs = require('fs'), path = require('path');
const ART = require('../design/figma-plugin/src/05_art.js');
const out = path.join(__dirname, '..', 'src', 'assets');
const w = (rel, svg) => { const p = path.join(out, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, svg); n++; };
let n = 0;
for (const p of ART.POSES) w('mascot/' + p + '.svg', ART.paletin(p));
for (const id in ART.FRIENDS) for (const p in ART.FRIEND_POSES) w('characters/' + id + '_' + p + '.svg', ART.friend(id, p));
for (const id of Object.keys(ART.OBJECTS).concat(ART.EXTRA)) w('objects/' + id + '.svg', ART.object(id));
for (const id in ART.VALUES) { w('popsicles/' + id + '.svg', ART.popsicle(id, true)); w('popsicles/' + id + '_pending.svg', ART.popsicle(id, false)); }
for (const id in ART.SCENES) { w('scenes/' + id + '.svg', ART.scene(id, 390, 360)); w('scenes/' + id + '_tablet.svg', ART.scene(id, 1194, 834)); }
for (const id in ART.MONEY) w('money/' + id + '.svg', ART.MONEY[id][1]());
for (const id in ART.BLOCKS) w('blocks/' + id + '.svg', ART.BLOCKS[id][1]());
w('icon.svg', ART.appIcon(1024));
// Nombres para content_loader.OBJECTS (singular, plural)

console.log(n + ' archivos en src/assets. icon.png: exportar «icon» desde Figma (Tienda) o rasterizar icon.svg a 1024 px.');
