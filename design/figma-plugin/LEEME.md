# MatePaletas · Generador de diseño v2 (plugin de Figma)

Genera el archivo de diseño completo en las 3 páginas que permite el plan Starter:

| Página | Contenido |
|---|---|
| **Sistema de diseño** | Portada, fundamentos (color, tipografía, reglas), componentes, **ilustración final** (Paletín en 5 poses, 5 amigos de área × 3 poses, 30 objetos + plato y amigo, 6 paletas obtenida/pendiente, monedas y billetes, bloques de valor posicional, 6 escenarios en teléfono y tableta), **Dibujos de ejercicio** (9 diseños × Normal/Pista/Solución × teléfono/tableta = 54 variantes) y **Tienda** (icono 512, icono adaptable, icono 1024 de la app, gráfico destacado 1024 × 500, 4 capturas de teléfono y 2 de tableta) |
| **Pantallas · Teléfono** | 33 pantallas en 5 secciones, con nota de diseño y **prototipo navegable** (empieza en «01 · Carga») |
| **Pantallas · Tableta** | Las mismas 33 pantallas en horizontal (1194 × 834), también con prototipo |

## Ejecutarlo

1. Figma de escritorio → menú **Plugins → Development → Import plugin from manifest…** → elige `dist/manifest.json`
   (si ya importaste la v1, este manifiesto la reemplaza: tiene el mismo id).
2. Abre tu archivo de MatePaletas y ejecuta **Plugins → Development → MatePaletas · Generador de diseño v2**.
3. Tarda unos minutos; abajo aparece el avance. Al terminar, muestra un resumen.

> ⚠️ **Regenera las 3 páginas desde cero.** Si hiciste cambios a mano en el archivo, duplícalo antes
> (clic derecho en el archivo → Duplicate) o ejecútalo en una copia.

Requisitos: fuente **Nunito** instalada en tu equipo (si no está, usa Inter). No necesita internet.

## Exportar a la app

- Cada capa de ilustración se llama como su archivo: `mascot/greeting`, `objects/concha`, `scenes/market_tablet`…
  y ya tiene configurada la exportación en SVG. La app ya incluye estos mismos dibujos (`node tools/export_art.js`).
- Los recursos de la tienda tienen exportación PNG configurada (el icono «icon» en 2x = 1024 px).

## Para desarrollo

- `src/05_art.js` es la **fuente única de la ilustración** (también genera los SVG de la app).
- `python build.py` arma `dist/code.js`. `node test/run.js` ejecuta el plugin completo contra un simulador de la
  API de Figma que valida auto layout, fuentes, variantes, propiedades, vectores y enlaces del prototipo.
