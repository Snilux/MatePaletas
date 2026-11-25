import json, os, zipfile
os.makedirs('dist', exist_ok=True)
order = ['00_helpers.js', '05_art.js', '10_partA.js', '15_visuals.js', '20_screens.js', '30_tablet.js', '40_store.js']
code = '\n'.join(open('src/' + f, encoding='utf-8').read() for f in order)
main = '''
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
'''
open('dist/code.js', 'w', encoding='utf-8').write(code + '\n' + main)
json.dump({"name": "MatePaletas · Generador de diseño v2", "id": "matepaletas-design-generator", "api": "1.0.0", "main": "code.js",
           "editorType": ["figma"], "documentAccess": "dynamic-page", "networkAccess": {"allowedDomains": ["none"]}},
          open('dist/manifest.json', 'w'), ensure_ascii=False, indent=2)
print('dist/code.js', len(open('dist/code.js', encoding='utf-8').read().encode()), 'bytes')
