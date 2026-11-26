# MatePaletas — Plan de implementación de la entrega 1.0

> **Versión:** 1.0 · 24 de noviembre de 2026
> **Alcance:** 3.º de preescolar, 1.º y 2.º de primaria: 48 módulos, 480 ejercicios, Android teléfono y tableta.
> **Punto de partida:** la base técnica está hecha (app navegable, 4 módulos de muestra, 55 pruebas, Docker y Claude Code).

## 1. Dónde estamos (25-nov-2026)

| Hecho | Falta |
|---|---|
| App navegable completa: primer uso, inicio, temas, módulos, explicación, ejemplo, ejercicio con pista y solución, pausa, resumen, repaso, paletas, información y reinicio | Instalar el APK en un Android real y medir arranque, tamaño y audio: el manifiesto sin `INTERNET`/`AD_ID` ya se validó estáticamente, falta el dispositivo · M1 |
| Motor de contenido: manifiesto, plantillas de los 12 tipos, validación y audio por composición con concordancia de género | Programar 9 dibujos y 8 tipos de ejercicio nuevos · M3 y M5 |
| 4 módulos de muestra; narración (explicación y ejemplo) de los 48 escrita en `narration.json` | 44 módulos (ejercicios) y revisión docente · M2, M4, M6 |
| Ilustración base en la app y en Figma (Paletín, 5 amigos, 30 objetos, 6 escenarios, paletas, dinero, bloques) | Revisión de estilo por una persona ilustradora · M7 |
| Diseño en Figma v2: 9 dibujos de ejercicio × 3 estados, 33 pantallas de teléfono y tableta con prototipo, recursos de tienda | — |
| Guion de grabación completo (622 clips, Word) y voz sintética con Piper (`docker compose run --rm audio`) | Escuchar y decidir voz sintética o humana · M8 |
| Docker, Claude Code (CLAUDE.md, 4 skills, 2 agentes, hook), GitHub Actions; 61 pruebas en verde | Pruebas con niños y publicación · M9–M10 |

**Para empezar a programar:** sigue `docs/EMPEZAR.md` (instalación, apertura con Claude Code y primeras tareas en orden).

## 2. Equipo y roles

| Rol | Quién | Qué hace |
|---|---|---|
| Desarrollo | 1 persona + Claude Code | Código, pruebas, compilación, guion técnico de módulos |
| Docente asesor | 1 docente de preescolar/primaria baja | Valida cada módulo contra los PDA de la SEP |
| Ilustración | 1 ilustrador(a) | Paletín, escenarios, objetos, amigos, paletas (Figma) |
| Voz | 1 locutor(a) + edición | Graba los clips del guion |
| Responsable del proyecto | Dueño(a) del producto | Prioriza, aprueba estilo, firma aviso de privacidad y cuenta de Google Play |

## 3. Hitos

Las duraciones son estimaciones para el equipo de arriba trabajando en paralelo. Las semanas cuentan desde el inicio.

| Hito | Semanas | Entregable | Criterio de salida | Depende de |
|---|---|---|---|---|
| **M0. Base técnica** ✅ | — | App navegable, 4 módulos, 55 pruebas, Docker, Claude Code | Hecho | — |
| **M1. Validación en Android** ⚠ parcial | 1 | APK de prueba instalado en gama baja y tableta | Sin permiso `INTERNET` ni `AD_ID` ✅ (verificado en manifiesto) · abre en < 4 s, < 100 MB por ABI, audio sin huecos: **sin dispositivo real para medirlos**, ver `docs/M1_RESULTADOS.md` | M0 |
| **M2. Ola A de contenido** | 1–4 | 16 módulos con los dibujos actuales | `test_content.py` en verde y revisión docente aprobada | M0 |
| **M3. Motor visual B1** | 2–4 | `place_value`, `number_line`, `rows_columns` + tipos `place_value_read`, `sequence` | Pruebas y revisión visual en teléfono y tableta | M1 |
| **M4. Ola B1 de contenido** | 4–7 | 18 módulos | Igual que M2 | M3 |
| **M5. Motor visual B2** | 5–6 | `compare`, `plain`, `column`, `number_grid`, `coins`, `ordinal_row` + tipos restantes | Igual que M3 | M3 |
| **M6. Ola B2 de contenido** | 6–8 | 10 módulos | Igual que M2 | M5 |
| **M7. Ilustración final** ✅ base lista | 1–8 | Paletín (poses), 6 escenarios, ~28 objetos, 5 amigos, 6 paletas, icono | Estilo aprobado y archivos con los nombres de `src/assets` | Dirección de arte (Fase 2) |
| **M8. Audio** | 5–9 | Clips del guion completo, normalizados (voz sintética lista para probar desde ya; humana opcional) | `MP_REQUIRE_AUDIO=1 pytest` en verde | Guion congelado de cada ola |
| **M9. Pruebas con niños** | 9–10 | 6–10 niños de 5–8 años, con permiso de sus familias | Hallazgos críticos corregidos | M2–M8 |
| **M10. Publicación 1.0** | 10–11 | AAB firmado, política de privacidad en URL, ficha, *Data safety*, Familias | Checklist de §7 completo | M9 |

```text
Semana     1   2   3   4   5   6   7   8   9   10  11
M1 Android ■
M2 Ola A   ■   ■   ■   ■
M3 B1 código   ■   ■   ■
M4 Ola B1              ■   ■   ■   ■
M5 B2 código               ■   ■
M6 Ola B2                      ■   ■   ■
M7 Ilustr. ■   ■   ■   ■   ■   ■   ■   ■
M8 Audio                   ■   ■   ■   ■   ■
M9 Niños                                   ■   ■
M10 Public.                                    ■   ■
```

**Ruta crítica:** M1 → M3 → M4 → M8 → M9 → M10. La Ola A no espera a ningún código nuevo, por eso empieza ya.

## 4. Orden del motor visual (por módulos que desbloquea)

| Prioridad | Layout | Módulos | Notas de diseño |
|---|---|---|---|
| 1 | `place_value` (bloques de decenas y centenas) | 8 | Barras de 10 y placas de 100 dibujadas con contenedores; la pista agrupa |
| 2 | `number_line` | 5 | Saltos con arcos; la pista marca el punto de partida |
| 3 | `rows_columns` (arreglos) | 5 | Reutiliza objetos; la pista numera filas |
| 4 | `compare` | 4 | Dos grupos lado a lado; respuesta con 2 fichas o <, >, = |
| 5 | `plain` | 2 | Solo la operación en grande (cálculo mental) |
| 6 | `column` | 1 | Algoritmo vertical con la columna a revisar resaltada |
| 7 | `number_grid` | 1 | Tabla del 1 al 100 con una fila visible y huecos |
| 8 | `coins` | 1 | Monedas de $1, $2 y $5 (ilustración propia, sin copiar el diseño de Banxico) |
| 9 | `ordinal_row` | 1 | Fila de personajes con 1.º a 5.º |

Tipos nuevos: `missing_number`, `how_many_groups` (Ola A); `place_value_read`, `sequence` (B1);
`compare`, `difference`, `coins_enough`, `ordinal_position` (B2).

## 5. Flujo de producción de un módulo

```text
Guion (Claude Code /nuevo-modulo) → revisor-pedagogico → revisión docente humana
   → ajustes → congelar guion → audio (guion_audio.csv) → ilustración si faltan objetos → prueba en teléfono → Listo
```

Estados de cada módulo en la base «Módulos 1.0»: Pendiente → Guion → Revisión docente → Aprobado → Audio → Listo.
Un módulo solo se marca **Listo** con audio real, ilustración final y prueba en teléfono.

## 6. Cómo se trabaja con Claude Code y Docker

1. Abrir el proyecto en VS Code → **Reopen in Container** (`.devcontainer/`), o en terminal `docker compose run --rm test`.
2. En el contenedor: `claude`. Claude Code lee `CLAUDE.md` (reglas, comandos, arquitectura, diferencias de Flet 1.x).
3. Una tarea = una rama corta. Para contenido: `/nuevo-modulo g1_addition_01`. Para dibujos: `/nuevo-visual number_line`.
4. Antes de cada commit: `/verificar`. Antes de cada entrega: agente `revisor-privacidad` y `/compilar-apk`.
5. Al editar contenido, el hook valida el JSON y devuelve los errores a Claude sin que nadie lo pida.
6. GitHub Actions (`.github/workflows/pruebas.yml`) corre las pruebas en cada push y pull request.

**Definición de terminado (código):** pruebas en verde, revisión visual en 390×844 y 1024×768 si hubo UI, sin red
ni datos del niño, migración si cambió la base, nota en este plan si cambió una decisión.

## 7. Checklist de publicación (M10)

- [ ] Aviso a las familias con responsable y medio de contacto reales (hoy son marcadores)
- [ ] Política de privacidad pública en URL, coherente con el aviso y la ficha
- [ ] Formulario *Data safety*: no se recopilan ni comparten datos
- [ ] Programa Familias: público «5 y menos» y «6–8»; sin anuncios
- [ ] `AndroidManifest.xml` final sin `INTERNET` ni `AD_ID`, `allowBackup=false`
- [ ] Registro de licencias: Nunito (OFL), ilustraciones y voz con cesión de derechos
- [ ] Textos: «basado en el Plan de estudios SEP 2022», sin logotipos oficiales
- [ ] Llave de firma guardada fuera del repositorio (`.gitignore` ya excluye `*.jks` y `key.properties`)
- [ ] Revisión de un especialista legal (LFPDPPP 2025, LGDNNA)

## 8. Riesgos

| Riesgo | Señal | Respuesta |
|---|---|---|
| Huecos audibles al encadenar clips | M1 | Pregrabar frases completas para las consignas más usadas; mantener la composición para números |
| Arranque lento en gama baja | M1 > 4 s | Splash nativo, carga diferida del contenido por grado |
| La revisión docente atrasa las olas | Más de 1 semana por ola | Revisar en lotes de 4 módulos; empezar la siguiente ola en paralelo |
| La ilustración no llega a tiempo | M7 en semana 6 sin escenarios | Publicar con ilustración provisional pulida solo en objetos; escenarios después |
| Cambios de API de Flet | Actualización mayor | Fijar `flet==1.1.3`; actualizar solo entre entregas y con todas las pruebas |
| APK grande | > 100 MB por ABI | WebP para escenarios, revisar fuentes y excluir lo que no se usa |

## 8b. Decisiones pendientes (se revisan al terminar de programar)

El usuario pidió revisarlas al final. Claude Code las recuerda al cerrar M6 (ver `CLAUDE.md`):

1. Responsable y medio de contacto del aviso a las familias.
2. Equipo: docente asesor, ilustración y voz.
3. Fecha de inicio del plan.

## 9. Después de 1.0

- **1.1:** 3.º de primaria (20 módulos, escenario de panadería, teclado numérico).
- **1.2:** 4.º de primaria (20 módulos).
- Mismo flujo: el motor ya soporta `g3` y `g4`; se agregan layouts solo si un tema lo exige.
- Audio de 3.º y 4.º: se graba en un segundo guion **después** de definir sus 40 módulos (decisión del 25-nov-2026). Incluirá números de 4 y 5 cifras, fracciones, decimales, división con residuo, frases del teclado y la narración de los módulos. Lo grabado para 1.0 se reutiliza.

## 10. Módulos de la entrega 1.0

Ola A: dibujos actuales · B1: requiere M3 · B2: requiere M5. «Nuevo» = el layout o tipo aún no existe.

| Módulo | Título | Grado | Área | Dibujo | Tipo | Ola |
|---|---|---|---|---|---|---|
| `p3_numbers_01` | Contamos hasta 10 | 3.º preescolar | Números | `ten_frame` | `count_objects` | Hecho |
| `p3_numbers_02` | ¿Dónde hay más? ¿Dónde hay menos? | 3.º preescolar | Números | `compare` (nuevo) | `compare` (nuevo) | B2 |
| `p3_numbers_03` | ¿Quién va primero? | 3.º preescolar | Números | `ordinal_row` (nuevo) | `ordinal_position` (nuevo) | B2 |
| `p3_numbers_04` | Monedas: ¿me alcanza? | 3.º preescolar | Números | `coins` (nuevo) | `coins_enough` (nuevo) | B2 |
| `p3_addition_01` | Juntamos y agregamos hasta 5 | 3.º preescolar | Sumas | `groups` | `operation_result` | A |
| `p3_addition_02` | Juntamos hasta 10 | 3.º preescolar | Sumas | `groups` | `operation_result` | A |
| `p3_addition_03` | ¿Cuántos faltan para que sean iguales? | 3.º preescolar | Sumas | `compare` (nuevo) | `difference` (nuevo) | B2 |
| `p3_addition_04` | Problemas de juntar | 3.º preescolar | Sumas | `groups` | `operation_result` | A |
| `p3_subtraction_01` | Quitamos hasta 5 | 3.º preescolar | Restas | `remove` | `take_away` | Hecho |
| `p3_subtraction_02` | Quitamos hasta 10 | 3.º preescolar | Restas | `remove` | `take_away` | A |
| `p3_subtraction_03` | Separamos y repartimos | 3.º preescolar | Restas | `share_between` | `share_equally` | A |
| `p3_subtraction_04` | Problemas de quitar | 3.º preescolar | Restas | `remove` | `take_away` | A |
| `g1_numbers_01` | Contamos hasta 20 | 1.º primaria | Números | `ten_frame` | `count_objects` | A |
| `g1_numbers_02` | Grupos de 10 | 1.º primaria | Números | `place_value` (nuevo) | `place_value_read` (nuevo) | B1 |
| `g1_numbers_03` | Números hasta 100 | 1.º primaria | Números | `number_grid` (nuevo) | `sequence` (nuevo) | B2 |
| `g1_numbers_04` | Antes, después y en medio | 1.º primaria | Números | `number_line` (nuevo) | `sequence` (nuevo) | B1 |
| `g1_addition_01` | El signo + | 1.º primaria | Sumas | `groups` | `operation_result` | A |
| `g1_addition_02` | Sumamos hasta 20 | 1.º primaria | Sumas | `ten_frame` | `operation_result` | Hecho |
| `g1_addition_03` | El número que falta | 1.º primaria | Sumas | `groups` | `missing_number` (nuevo) | A |
| `g1_addition_04` | Sumamos decenas | 1.º primaria | Sumas | `place_value` (nuevo) | `operation_result` | B1 |
| `g1_subtraction_01` | El signo − | 1.º primaria | Restas | `remove` | `operation_result` | A |
| `g1_subtraction_02` | Restamos hasta 20 | 1.º primaria | Restas | `ten_frame` | `operation_result` | A |
| `g1_subtraction_03` | ¿Cuántos más hay? | 1.º primaria | Restas | `compare` (nuevo) | `difference` (nuevo) | B2 |
| `g1_subtraction_04` | ¿Cuánto falta? | 1.º primaria | Restas | `number_line` (nuevo) | `missing_number` (nuevo) | B1 |
| `g1_multiplication_01` | Grupos iguales para compartir | 1.º primaria | Multiplicación | `share_between` | `share_equally` | A |
| `g1_multiplication_02` | Sumamos lo mismo varias veces | 1.º primaria | Multiplicación | `groups` | `operation_result` | A |
| `g1_multiplication_03` | Filas y columnas | 1.º primaria | Multiplicación | `rows_columns` (nuevo) | `count_objects` | B1 |
| `g1_multiplication_04` | El signo × | 1.º primaria | Multiplicación | `rows_columns` (nuevo) | `operation_result` | B1 |
| `g2_numbers_01` | Unidades, decenas y centenas | 2.º primaria | Números | `place_value` (nuevo) | `place_value_read` (nuevo) | B1 |
| `g2_numbers_02` | Números hasta 1000 | 2.º primaria | Números | `place_value` (nuevo) | `place_value_read` (nuevo) | B1 |
| `g2_numbers_03` | Mayor, menor o igual | 2.º primaria | Números | `compare` (nuevo) | `compare` (nuevo) | B2 |
| `g2_numbers_04` | De 10 en 10 y de 100 en 100 | 2.º primaria | Números | `number_line` (nuevo) | `sequence` (nuevo) | B1 |
| `g2_addition_01` | Sumamos en la recta numérica | 2.º primaria | Sumas | `number_line` (nuevo) | `operation_result` | B1 |
| `g2_addition_02` | Sumas de dos cifras | 2.º primaria | Sumas | `place_value` (nuevo) | `operation_result` | B1 |
| `g2_addition_03` | Sumas con reagrupación | 2.º primaria | Sumas | `column` (nuevo) | `operation_result` | B2 |
| `g2_addition_04` | Cálculo mental de sumas | 2.º primaria | Sumas | `plain` (nuevo) | `operation_result` | B2 |
| `g2_subtraction_01` | Restamos en la recta numérica | 2.º primaria | Restas | `number_line` (nuevo) | `operation_result` | B1 |
| `g2_subtraction_02` | Restas de dos cifras | 2.º primaria | Restas | `place_value` (nuevo) | `operation_result` | B1 |
| `g2_subtraction_03` | Restas con decenas y unidades | 2.º primaria | Restas | `place_value` (nuevo) | `operation_result` | B1 |
| `g2_subtraction_04` | Cálculo mental de restas | 2.º primaria | Restas | `plain` (nuevo) | `operation_result` | B2 |
| `g2_multiplication_01` | Del 2 y del 5 | 2.º primaria | Multiplicación | `rows_columns` (nuevo) | `operation_result` | B1 |
| `g2_multiplication_02` | Del 10 y del 3 | 2.º primaria | Multiplicación | `rows_columns` (nuevo) | `operation_result` | B1 |
| `g2_multiplication_03` | Dobles y cálculo mental | 2.º primaria | Multiplicación | `groups` | `operation_result` | A |
| `g2_multiplication_04` | Problemas de multiplicación | 2.º primaria | Multiplicación | `rows_columns` (nuevo) | `operation_result` | B1 |
| `g2_division_01` | Repartimos entre 2 | 2.º primaria | División | `share_between` | `share_equally` | Hecho |
| `g2_division_02` | Repartimos entre 3, 4 y 5 | 2.º primaria | División | `share_between` | `share_equally` | A |
| `g2_division_03` | Repartimos cantidades de dos cifras | 2.º primaria | División | `place_value` (nuevo) | `share_equally` | B1 |
| `g2_division_04` | ¿Cuántos grupos salen? | 2.º primaria | División | `groups` | `how_many_groups` (nuevo) | A |
