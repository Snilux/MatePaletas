# MatePaletas — Guía UX/UI y especificación del MVP

> **Versión:** 1.4  
> **Actualización:** 23 de noviembre de 2026  
> **Estado:** especificación lista para prototipo, diseño y producción de contenido  
> **Nombre provisional:** MatePaletas

---

## 0. Cambios

### 0.1 Versión 1.4 (esta versión)

| # | Cambio | Motivo |
|---|---|---|
| 1 | **4 módulos por área** (antes 5), con 10 ejercicios cada uno | Recortar el alcance; los problemas cotidianos se integran en cada módulo (etapa `apply`) |
| 2 | **Primera entrega:** preescolar 3.º, 1.º y 2.º, con **48 módulos y 480 ejercicios** | Decisión de producto |
| 3 | 3.º y 4.º quedan como **planificación preliminar** | Se detallarán después del lanzamiento |
| 4 | **La explicación es por módulo**: los ejercicios solo llevan datos, y consigna, pista, solución y felicitación salen de plantillas | Evitar texto y audio por ejercicio |
| 5 | **Reutilización de recursos** (11.4) y **audio por composición** (11.5): unos 450 clips en lugar de unos 700 | Reducir el costo de ilustración y grabación |
| 6 | La regla de la paleta Responsabilidad pasa a «los **4** módulos de un área» | Ajuste al nuevo número de módulos |

### 0.2 Versión 1.3

| # | Cambio | Motivo |
|---|---|---|
| 1 | **Organización por grados** del Plan de estudios SEP 2022: de preescolar 3.º a 4.º de primaria (5–10 años) | Solicitud del proyecto |
| 2 | **Entregas por etapas**: la versión 1.0 incluye preescolar 3.º, 1.º y 2.º; 3.º y 4.º llegan como actualizaciones de contenido | Lanzar antes sin rehacer la app |
| 3 | **Temas reubicados según la SEP**: las fracciones pasan a 3.º, la multiplicación empieza en 1.º y la división por reparto en 2.º | La v1.2 tenía fracciones y división fuera de grado |
| 4 | **Nueva área «Números»** en todos los grados | La SEP la trata como contenido propio (conteo, valor posicional, comparación) |
| 5 | **Elección de grado** en el primer inicio, cambiable en cualquier momento | La app necesita saber qué temas mostrar sin pedir la edad |
| 6 | **Teclado numérico** para respuestas de varias cifras en 3.º y 4.º | Con 3 opciones, las respuestas grandes se adivinan; la SEP pide algoritmos |
| 7 | **Nueva dirección de arte** inspirada en la referencia de juego ilustrado (escenarios, contorno grueso, fichas de respuesta con relieve) | Solicitud del proyecto; ver Anexo A |
| 8 | **Escenarios por área**: un lugar ilustrado y estático para cada tema | Da identidad al «mundo» sin sobreestimular |
| 9 | Ajuste de las reglas de paletas para que funcionen en todos los grados | Solidaridad dependía de División, que no existe en preescolar ni en 1.º |
| 10 | **Anexo A**: análisis de las referencias visuales, con errores y mejoras | Guía para el equipo de diseño |

### 0.3 Versión 1.2

Narración de consignas; pausa con dos salidas; adaptación al terminar el módulo; pista automática y sutil; reglas de «Continuar»; reglas de las paletas; pantalla de Información con control para adultos; contraste corregido; esquema SQLite con versionado; JSON de ejercicio y visuales paramétricos; marco legal; Etapa 0 técnica; prueba automática de contenido.

---

## 1. Idea del proyecto

MatePaletas es una aplicación móvil educativa para aprender y regularizarse en matemáticas, para niñas y niños de **preescolar 3.º a 4.º de primaria (5 a 10 años)**, alineada con el **Plan de estudios SEP 2022** (campo formativo *Saberes y Pensamiento Científico*).

La experiencia se siente como un pequeño mundo ilustrado y amable. El niño entra, continúa o elige una actividad, escucha y observa una explicación sencilla, resuelve ejercicios y colecciona paletas que representan valores.

La prioridad es que el niño **comprenda y practique**, no que pase mucho tiempo frente a la pantalla. La interfaz debe ser clara, predecible y alegre, y los más pequeños deben poder usarla **sin saber leer con fluidez**.

### 1.1 Lo que se conserva del documento original

- Matemáticas organizadas por niveles, de lo más sencillo a lo más difícil.
- Explicación antes de cada módulo.
- Módulos de 10 ejercicios.
- Aumento gradual y justo de la dificultad.
- Progreso, logros y paletas, sin sobreestimulación.
- Aritmética: suma, resta, multiplicación, división y fracciones.
- Geometría como ampliación posterior.
- Funcionamiento offline y preferencia por Python y SQLite.

### 1.2 Grados y entregas

| Entrega | Grados | Fase SEP | Módulos | Ejercicios |
|---|---|---|---:|---:|
| **1.0 (MVP)** | Preescolar 3.º, 1.º y 2.º de primaria | Fases 2 y 3 | 48 | 480 |
| 1.1 | 3.º de primaria | Fase 4 | 20 | 200 |
| 1.2 | 4.º de primaria | Fase 4 | 20 | 200 |
| Futuro | Figuras, medición y datos (todos los grados) | Fases 2–4 | Por definir | — |

Cada entrega nueva **solo agrega archivos de contenido y recursos**; no cambia la arquitectura, las pantallas ni la base de datos (ver 9.4 y 11.1).

### 1.3 Alcance

La app es **exclusivamente para el aprendizaje de los niños**. La supervisión corresponde a las familias, fuera de la aplicación.

**Sí incluye:**

- Aplicación Android adaptable a teléfonos y tabletas.
- Aviso inicial para las familias y elección de grado.
- Uso completamente offline.
- Módulos con explicación, ejemplo guiado y 10 ejercicios, organizados por grado y área.
- Narración de consignas, pistas y mensajes.
- Progreso guardado solo en el dispositivo.
- Pistas automáticas, solución guiada y retroalimentación amable.
- 6 paletas coleccionables como logros y recordatorios de valores.

**No incluye:**

- Cuentas, inicio de sesión ni rol de padre, madre o tutor.
- Panel web, panel de administración ni reportes remotos.
- Registro de usuarios ni perfiles con datos personales.
- Varios perfiles de niño en un mismo dispositivo (ver 1.5).
- Servidor, API, nube o sincronización.
- Chat, comunidad, rankings, anuncios, compras o monedas virtuales.
- Analítica, seguimiento ni reporte de fallos externo.
- Funciones que requieran internet.

### 1.4 Varios dispositivos

Cada dispositivo tiene su propio progreso, porque no hay servidor ni sincronización. Es una limitación intencional. La transferencia manual queda para una versión futura.

### 1.5 Varios niños en un mismo dispositivo

El MVP guarda **un solo progreso por dispositivo**, y el aviso familiar lo explica. En el futuro se podrán añadir perfiles con avatar, **sin nombre real ni datos personales**; el modelo de datos ya lo permite (9.5).

---

## 2. Principios de experiencia infantil

### 2.1 Reglas UX obligatorias

1. **Una tarea por pantalla.**
2. **Un camino evidente.** El botón principal es fácil de reconocer y siempre está en la misma posición.
3. **Pocas opciones.** Sin menús profundos.
4. **Aprendizaje visual.** Objetos y cantidades antes que símbolos, sobre todo en preescolar, 1.º y 2.º.
5. **Se puede escuchar.** Toda consigna, pista y mensaje importante tiene audio.
6. **Sin presión.** Sin cronómetro, vidas, puntuación negativa ni pérdida de premios.
7. **Sin competencia.** Sin comparaciones ni tablas de posiciones.
8. **Sin obligación de continuar.** Se puede salir en cualquier momento.
9. **Equivocarse está bien.** El error activa ayuda, nunca castigo.
10. **Consistencia** en botones, colores, tamaños y acciones.
11. **Autonomía:** dibujos, iconos y audio permiten entender qué hacer.
12. **Respeto por la edad.** En 3.º y 4.º el tono es menos infantil: menos diminutivos, más símbolos y la mascota en un papel secundario.

### 2.2 Bloques cortos y pausa

Cada módulo tiene 10 ejercicios en **dos partes de 5**. Al terminar la parte 1 aparece la pausa:

> **¡Buen trabajo!**  
> Ya terminaste esta parte. Puedes descansar, estirarte, tomar agua o jugar fuera de la pantalla. Tu avance quedó guardado.

| Botón | Peso visual | Acción |
|---|---|---|
| **Terminar por ahora** | Principal | Regresa al Inicio; el avance queda guardado |
| Seguir con la parte 2 | Secundario | Continúa con el ejercicio 6 |

- No hay cuenta regresiva ni notificaciones.
- La app nunca se cierra sola.
- Al terminar la parte 2 se muestra el **Resumen**.

### 2.3 Estímulos que se deben evitar

| Evitar | Usar en su lugar |
|---|---|
| Destellos, confeti constante y partículas | Una animación breve al acertar o completar |
| Música de fondo continua | Sin música; efectos opcionales; narración a demanda |
| Escenarios con elementos que se mueven | Escenarios estáticos y de bajo contraste |
| Cronómetros, vidas o corazones | Tiempo libre y ayuda progresiva |
| Monedas, contadores de puntos y tiendas | Paletas previsibles por aprender |
| Personajes enjaulados, rescates o amenazas | Personajes que ayudan, comparten y celebran |
| Candados en el progreso | Todo abierto; solo una sugerencia de qué sigue |
| Sonido de error, cruz roja o vibración | Opción atenuada y una pista amable |
| Mensajes como «¡No pares!» | «Buen trabajo. Puedes descansar» |

---

## 3. Identidad visual

### 3.1 Dirección de arte

**Concepto:** *el mundo de MatePaletas*, un pueblo ilustrado en 2D con lugares cotidianos de México, donde cada área matemática es un lugar distinto.

**Estilo**, inspirado en la referencia de juego ilustrado (Anexo A), sin copiarla:

| Rasgo | Guía |
|---|---|
| Técnica | Ilustración vectorial 2D estilo caricatura, plana, con **un tono de sombra** y **un brillo** por forma |
| Contorno | Grueso y uniforme (3–4 dp a tamaño de pantalla), color `outline` `#2B3A55`, nunca negro puro |
| Formas | Redondeadas y orgánicas; sin esquinas filosas |
| Personajes | Proporción tierna (cabeza grande, cuerpo pequeño), ojos expresivos, pocas piezas |
| Escenarios | Capas planas de cielo, fondo, suelo y primer plano; colores suaves y menor saturación que los personajes y las fichas |
| Objetos contables | Mismo contorno y sombreado que los personajes; siluetas claras y fáciles de distinguir entre sí |
| Textura | Ninguna o muy sutil; nada de degradados complejos |

**Personajes:**

- **Mascota:** «Paletín», una paleta azul (`brand-blue`) con cara amable y cinco poses: saludo, pensando, ánimo, alegría y señalando.
- **Amigos secundarios**, uno por área: un personaje animal original que vive en ese lugar y aparece en explicaciones y problemas de aplicación. Máximo dos personajes por pantalla.
- Los personajes **nunca** están en peligro, atrapados o tristes por un error del niño.

**Escenarios por área** (estáticos, uno por área y compartidos entre grados):

| Área | Lugar | Por qué |
|---|---|---|
| Números | Parque con caminos numerados | Contar, ordenar y avanzar |
| Sumas | Mercado o tianguis de frutas | Juntar y agregar mercancía |
| Restas | Paletería del pueblo | Se venden o se comen paletas: quitar |
| Sumas y restas (3.º–4.º) | Mercado con la paletería al lado | Une ambos lugares |
| Multiplicación | Huerto con plantas en filas | Grupos iguales y arreglos |
| División | Día de campo | Repartir en partes iguales |
| Fracciones | Panadería y pastelería | Pasteles, conchas y tortillas en partes |
| Inicio | Plaza del pueblo con la mascota | Punto de partida |

### 3.2 Paleta principal — azul alegre

| Token | HEX | Uso |
|---|---|---|
| `brand-blue` | `#2F80ED` | Botón principal, selección activa, mascota |
| `brand-blue-dark` | `#1E5FB8` | Botón presionado, foco, detalles de alto contraste |
| `brand-blue-soft` | `#E4F0FF` | Fondos suaves y tarjetas seleccionadas |
| `sky-top` | `#BFE3FF` | Cielo de los escenarios (parte alta) |
| `sky-bottom` | `#EAF6FF` | Cielo de los escenarios (parte baja) |
| `background` | `#F5F9FF` | Fondo de pantallas sin escenario |
| `surface` | `#FFFFFF` | Tarjeta del ejercicio, tarjetas y botones secundarios |
| `text-primary` | `#20344D` | Texto e iconos informativos |
| `text-secondary` | `#5D7087` | Ayudas (≈ 4.8:1 sobre `background`) |
| `outline` | `#2B3A55` | Contorno de ilustraciones |
| `border` | `#D9E5F2` | Bordes y separadores |
| `answer-tile` | `#FFD166` | Ficha de respuesta |
| `answer-tile-edge` | `#E5A93B` | Relieve inferior de la ficha |
| `disabled` | `#C9D3DE` | Opción atenuada después de un error |

**Reglas de contraste:**

- **Botón principal:** texto blanco bold de 20 dp o más sobre `#2F80ED` (≈ 3.6:1, válido como texto grande). Textos menores sobre azul usan `brand-blue-dark`.
- **Ficha de respuesta:** texto `text-primary` sobre `#FFD166` (≈ 8.8:1).
- **Foco:** contorno doble, interior blanco de 2 dp y exterior `brand-blue-dark` de 3 dp.
- **Escenarios:** detrás de la tarjeta del ejercicio, el escenario no compite. Se aclara con un velo blanco del 40–60 %, o la tarjeta blanca cubre la zona de lectura.
- Los acentos de área son **decorativos**. La información siempre va en `text-primary`.

### 3.3 Colores de apoyo

Amarillo sol `#FFD166`, coral `#FF8E7A`, lavanda `#BBA7F2`, turquesa `#65CDBB`, naranja suave `#FFB36B`, verde suave `#78C9A8`. No se combinan todos en una misma pantalla.

### 3.4 Color por área

| `area_id` | Nombre visible | Fondo de tarjeta | Acento decorativo | Icono |
|---|---|---|---|---|
| `numbers` | Números | `#E9F7EF` | `#3FAF7A` | Números 1 2 3 sobre un camino |
| `addition` | Sumas | `#E4F0FF` | `#2F80ED` | Dos grupos que se juntan |
| `subtraction` | Restas | `#FFE8E2` | `#E98270` | Objetos que se van |
| `add_sub` | Sumas y restas (3.º–4.º) | `#EEF1FF` | `#5B7BE0` | + y − juntos |
| `multiplication` | Multiplicación | `#EEE8FF` | `#8C70D6` | Filas de grupos iguales |
| `division` | División | `#DFF6F3` | `#35AFA3` | Reparto entre personajes |
| `fractions` | Fracciones | `#FFF3D5` | `#D99B25` | Pastel en partes iguales |
| `geometry` (futura) | Figuras y medida | `#FFEAD4` | `#E99A48` | Figuras grandes |

Cada área se reconoce por **icono, nombre, color y escenario**, nunca solo por color.

### 3.5 Paletas de valores

| `popsicle_id` | Paleta | Color | Símbolo | Mensaje |
|---|---|---|---|---|
| `kindness` | Amabilidad | Coral `#FF8E7A` | Corazón | «Podemos tratar a los demás con cariño» |
| `respect` | Respeto | Amarillo `#FFD166` | Manos | «Escuchamos y esperamos nuestro turno» |
| `honesty` | Honestidad | Azul cielo `#59B9F2` | Estrella | «Decimos la verdad» |
| `responsibility` | Responsabilidad | Naranja `#FFB36B` | Mochila | «Cuidamos nuestras cosas» |
| `patience` | Paciencia | Lavanda `#BBA7F2` | Caracol | «Podemos ir paso a paso» |
| `solidarity` | Solidaridad | Turquesa `#65CDBB` | Regalo | «Podemos ayudar y compartir» |

Ninguna paleta de valores usa `brand-blue`, para no confundirla con la mascota.

### 3.6 Tipografía

Medidas en **dp** (píxeles lógicos de Flet/Flutter).

- **Familia:** Nunito (licencia OFL), incluida en el paquete. Se puede probar Baloo 2 (OFL) para títulos si se busca un tono más de juego.
- **Operación o consigna principal** dentro de la tarjeta: 40–48 dp, bold, por ejemplo «5 + 1 =».
- Consignas en texto: 24–28 dp, semibold.
- Números en las fichas de respuesta: 36–44 dp, extrabold.
- Títulos de pantalla: 28–32 dp.
- Texto normal: 18–20 dp; nada importante por debajo de 16 dp.

Si un texto no cabe, se simplifica antes de reducir la fuente.

### 3.7 Componentes

| Componente | Guía |
|---|---|
| **Tarjeta del ejercicio** | Blanca, esquinas de 24 dp, sombra suave, centrada arriba; contiene la consigna u operación y el botón 🔊 |
| **Barra de avance** | 5 segmentos debajo de la tarjeta, llenos en `brand-blue`, sin candados ni porcentajes; texto «Parte 1 · 2 de 5» |
| **Ficha de respuesta** | `answer-tile` con relieve inferior `answer-tile-edge` de 6 dp, esquinas de 18 dp, mínimo 72 × 72 dp; al presionarla baja 4 dp |
| Ficha atenuada | `disabled`, sin relieve e inactiva |
| Ficha correcta | Escala breve, icono ✓ dentro de la ficha y contorno `brand-blue-dark` |
| **Teclado numérico** (3.º–4.º) | Teclas de 64 dp en cuadrícula 3 × 4 (0–9, borrar, listo); visor grande sobre el teclado |
| Botón principal | `brand-blue`, texto blanco bold ≥ 20 dp, alto 56–64 dp |
| Botón secundario | Blanco, borde de 2 dp, texto `text-primary` |
| Botón 🔊 | Circular de 56 dp |
| Botón Volver | Circular de 56 dp arriba a la izquierda, flecha y etiqueta «Volver» |
| Chip de grado | Arriba en el Inicio, por ejemplo «2.º primaria ▾»; abre el selector de grado |
| Tarjeta de área | Ilustración del lugar, icono, nombre y color |
| Tarjeta de módulo | Número, nombre, icono y texto de estado; ⭐ si es el recomendado |

Los objetivos táctiles miden al menos 48 × 48 dp, con 12 dp de separación entre fichas.

### 3.8 Ilustraciones

- Mismo contorno, sombreado, perspectiva y proporción en todo el set.
- Objetos contables separados, con espacio para contarlos y **ordenados en estructuras** (filas de 5, marco de diez) en lugar de dispersos (Anexo A).
- **Mismo tamaño** de objeto dentro de un ejercicio: el tamaño no debe sugerir cantidad.
- Contextos de México: tortillas, conchas, paletas, elotes, frutas del mercado, canicas, monedas y billetes de peso.
- Sin fotografías. Todo es original o tiene licencia comercial documentada.
- **Originalidad:** la referencia del Anexo A es solo inspiración de estilo. No se copian personajes, escenas, composiciones ni elementos reconocibles de ningún producto existente.

### 3.9 Movimiento, sonido y narración

| Tipo | Valor por defecto | Comportamiento |
|---|---|---|
| Narración | A demanda (🔊) | La familia puede activar «Leer en voz alta automáticamente», recomendado para preescolar y 1.º |
| Efectos | Apagados | Se activan en Información |
| Música | No existe | — |

- Nada suena al abrir la app.
- La voz es humana o generada con una herramienta con licencia **durante el desarrollo**; no hay síntesis de voz en tiempo de ejecución.
- Al acertar: escala breve y ✓. Al desbloquear una paleta: aparece una vez y queda estática.
- Los escenarios no tienen animación.
- Si el sistema pide reducir movimiento, no hay animaciones.

---

## 4. Estructura UX y menús

### 4.1 Flujo de primer inicio

1. **Carga** con Paletín.
2. **Bienvenida.**
3. **Aviso para las familias** (4.2) → «He leído y entiendo». Es una confirmación de lectura, no un consentimiento.
4. **¿En qué grado está?** Cinco tarjetas grandes: Preescolar 3.º, 1.º, 2.º, 3.º y 4.º de primaria. Los grados sin contenido instalado aparecen con la etiqueta «Próximamente» y no se pueden elegir.
5. **Inicio infantil.**

El grado elegido se guarda solo en el dispositivo y **no es un dato personal**: no se pide nombre, edad ni escuela. Se cambia desde el chip de grado del Inicio o desde Información.

### 4.2 Texto del aviso familiar

> ## Información para las familias
>
> MatePaletas es una aplicación para aprender matemáticas, pensada para niñas y niños de 3.º de preescolar a 2.º de primaria, con temas basados en el Plan de estudios de la SEP.
>
> **Funciona sin internet.** Las explicaciones, ilustraciones, voces y ejercicios vienen incluidos en la aplicación.
>
> **No recopilamos ni enviamos datos.** La aplicación no pide nombre, correo, edad, escuela, ubicación, fotografías, cámara, micrófono ni contactos. No tiene anuncios, compras, chat ni seguimiento.
>
> Para que el niño pueda continuar donde se quedó, MatePaletas guarda **solo en este dispositivo** el grado elegido, su avance, las paletas obtenidas y los ajustes de sonido. Nadie más recibe esa información, tampoco nosotros.
>
> **Un avance por dispositivo.** Si varios niños usan el mismo teléfono o tableta, comparten el mismo avance. Si se instala en otro dispositivo, empieza desde cero.
>
> Si desinstala la aplicación o borra sus datos, el avance se pierde. También puede reiniciarlo desde el botón de información (i).
>
> Le recomendamos acompañar el uso y ayudar al niño a hacer pausas. MatePaletas es un apoyo educativo y no sustituye el juego, la convivencia ni el acompañamiento docente o familiar.
>
> **Responsable:** [Nombre del desarrollador o empresa] · **Contacto:** [correo] · **Última actualización:** [fecha]

El rango de grados del aviso se actualiza con cada entrega y se vuelve a mostrar una vez (`notice_version`). El texto se puede desplazar. No hay enlaces externos en la app; el mismo texto se publica como política de privacidad en la URL que exige la tienda (12.5).

### 4.3 Inicio infantil

1. **Chip de grado** arriba: «2.º primaria ▾».
2. **Continuar:** el botón principal y más grande. Debajo muestra qué abre, con icono del área y nombre del módulo.
3. **Aprender:** abre las áreas del grado elegido.
4. **Mis paletas.**
5. **(i) Información**, en la esquina superior derecha.

El fondo del Inicio es la plaza del pueblo, con Paletín saludando.

### 4.4 Mapa de navegación

```text
Carga
└── [Primer inicio] Bienvenida → Aviso → ¿En qué grado está?
    └── Inicio infantil (escenario: plaza)
        ├── Chip de grado → Selector de grado
        ├── Continuar ─────────────────────┐
        ├── Aprender                       │
        │   └── Áreas del grado            │
        │       └── Módulos del área (4)   │
        │           └──────────────────────┤
        │                                  ▼
        │            Explicación (solo si el módulo empieza en el ejercicio 1)
        │            └── Ejemplo guiado
        │                └── Parte 1: ejercicios 1–5
        │                    └── Pausa ── Terminar por ahora → Inicio
        │                        └── Seguir con la parte 2
        │                            └── Parte 2: ejercicios 6–10
        │                                └── Resumen (+ paleta) → Inicio
        ├── Mis paletas → Detalle
        └── (i) Información
            ├── Aviso para las familias
            ├── Grado
            ├── Efectos de sonido / Leer en voz alta automáticamente
            └── Reiniciar progreso (control para adultos)
```

### 4.5 Descripción de pantallas

| Pantalla | Contenido | Acción principal |
|---|---|---|
| Carga | Mascota y nombre | (automática) |
| Bienvenida | Logo, mascota y plaza | Comenzar |
| Aviso familiar | Texto 4.2 | He leído y entiendo |
| Selector de grado | 5 tarjetas, con «Próximamente» si aplica | Elegir grado |
| Inicio | Chip de grado, Continuar, Aprender, Mis paletas, (i) | Continuar |
| Áreas | 3–5 tarjetas con la ilustración de su lugar | Elegir área |
| Módulos | 4 tarjetas en orden, con estado y ⭐ | Empezar o repasar |
| Explicación | Escenario del área, ilustración, frase y 🔊 | Ver ejemplo |
| Ejemplo guiado | Pasos resueltos | ¡A intentarlo! |
| Ejercicio | Escenario, tarjeta, visual, fichas o teclado; pista y solución integradas | Responder → Siguiente |
| Pausa | Mensaje y avance guardado | Terminar por ahora |
| Resumen | Qué se practicó y paleta nueva si aplica | Volver al inicio |
| Mis paletas | 6 paletas | Ver paleta |
| Información | Aviso, grado, sonido y reinicio | Volver |

### 4.6 Composición del ejercicio

**Teléfono vertical (preescolar a 2.º):**

```text
┌────────────────────────────────┐
│ (←)                    Parte 1 │
│ ╭────────────────────────────╮ │
│ │      5 + 1 =          (🔊) │ │ ← tarjeta blanca
│ ╰────────────────────────────╯ │
│   ▬▬ ▬▬ ▭▭ ▭▭ ▭▭  2 de 5        │ ← barra segmentada
│  ┄┄┄┄┄ escenario: mercado ┄┄┄┄ │
│     🍊🍊🍊🍊🍊   +   🍊          │ ← objetos ordenados
│  [Paletín]    ═══ suelo ═══    │
│ ┌─────┐ ┌─────┐ ┌─────┐        │
│ │  5  │ │  6  │ │  7  │        │ ← fichas amarillas con relieve
│ └▀▀▀▀▀┘ └▀▀▀▀▀┘ └▀▀▀▀▀┘        │
└────────────────────────────────┘
```

**Tableta horizontal:** el escenario ocupa toda la pantalla. La tarjeta del ejercicio va centrada arriba, los objetos y la mascota sobre el suelo, y las fichas en una fila inferior centrada, con ancho máximo de 720 dp. Es la composición más parecida a la referencia (Anexo A).

**3.º y 4.º con teclado:** la tarjeta muestra la operación (en columnas si es un algoritmo). Debajo va un visor y el teclado numérico. El escenario queda reducido a una franja superior.

### 4.7 Información y control para adultos

- Interruptores: **Efectos de sonido** y **Leer en voz alta automáticamente**.
- **Grado:** abre el selector.
- **Reiniciar progreso:** borra avance, resultados y paletas; conserva ajustes, grado y aviso leído. Protección:
  1. Se muestra un número escrito con letra entre 20 y 99, por ejemplo «cuarenta y siete».
  2. La persona adulta lo escribe con cifras.
  3. Confirmación «Se borrará todo el avance de este dispositivo. No se puede deshacer», con «Cancelar» como botón principal y «Borrar avance» como secundario.

Para 3.º y 4.º este control es fácil de resolver para el niño. Se acepta porque reiniciar no causa daño grave y los datos no salen del dispositivo. Si en las pruebas resulta insuficiente, se usará una operación de mayor dificultad.

### 4.8 Comportamiento responsive

- **Teléfono vertical:** una columna; escenario como franja de fondo detrás de la zona de objetos.
- **Tableta horizontal:** escenario completo y contenido centrado (máximo 720 dp).
- **Tableta vertical:** como el teléfono, con tarjetas en 2 columnas en Áreas, Módulos y Paletas.
- Las acciones principales quedan en la mitad inferior.

---

## 5. Diseño pedagógico

### 5.1 Principios

- Alineado con los **contenidos y procesos de desarrollo de aprendizaje (PDA)** del campo *Saberes y Pensamiento Científico*: Programa sintético de la Fase 2 (preescolar), Fase 3 (1.º y 2.º) y Fase 4 (3.º y 4.º).
- Secuencia **concreto → pictórico → simbólico** dentro de cada área.
- La app **complementa** el trabajo por proyectos de la escuela; no lo sustituye ni pretende cubrir todos los PDA.
- **Nada se bloquea:** el niño puede abrir cualquier grado o módulo.

### 5.2 Estructura de un módulo

Explicación → Ejemplo guiado → 10 ejercicios:

| Ejercicios | `stage` | Parte |
|---|---|---|
| 1–2 | `warmup`: calentamiento | 1 |
| 3–5 | `guided`: con apoyo visual | 1 |
| 6–8 | `practice`: con menos apoyo | 2 |
| 9–10 | `apply`: situación cotidiana | 2 |

### 5.3 Ciclo de un ejercicio con pista automática

```text
Consigna (+ 🔊) y visual
   ├─ Acierta al primer intento ─► ✓ «¡Eso es!» + explicación breve → Siguiente    [first_try]
   └─ 1.er error ─► PISTA SUTIL
                    • Fichas: la elegida se atenúa y queda inactiva.
                    • Teclado: el visor se vacía suavemente; no se marca en rojo.
                    • Paletín pasa a la pose «pensando».
                    • El visual se resalta (números sobre los objetos, decenas
                      agrupadas o la columna que hay que revisar).
                    • Frase breve con audio.
                    ├─ Acierta ─► ✓ «¡Lo lograste!» → Siguiente                     [after_hint]
                    └─ 2.º error ─► SOLUCIÓN GUIADA paso a paso
                                    • Se muestra la resolución y la respuesta correcta.
                                    • El niño toca la ficha correcta o la escribe para seguir.  [guided]
```

**Reglas:**

- La pista aparece sola y es sutil: sin ventanas emergentes, sonidos de error ni rojo.
- El orden de las fichas se mezcla en cada intento.
- **Fichas:** 3 opciones, o 2 en preguntas de sí/no o comparación.
- **Teclado numérico:** para respuestas de 3 cifras o más y para algoritmos (3.º y 4.º).
- Los distractores son **errores típicos**, no números al azar. Por ejemplo, en 23 + 19: 42 (correcta), 32 (no llevó) y 41 (contó mal).
- Siempre hay un botón «Siguiente»; el niño controla el ritmo.
- El avance se guarda al terminar cada ejercicio.

### 5.4 Contenidos por grado

> **Nota de validación:** esta asignación se basa en los Programas sintéticos SEP de las Fases 2, 3 y 4. Antes de producir el contenido, un docente debe validarla contra los PDA de cada grado (Etapa 5).

#### Preescolar 3.º (`p3`) — Fase 2 · entrega 1.0

La SEP no fija un rango numérico para preescolar; la app trabaja **hasta 10** y no usa signos (+, −) como requisito.

| Área | Módulos |
|---|---|
| **Números** | 01 Contamos hasta 10 · 02 ¿Dónde hay más? ¿Dónde hay menos? · 03 ¿Quién va primero? (ordinales del 1.º al 5.º) · 04 Monedas: ¿me alcanza? ($1, $2 y $5) |
| **Sumas** (juntar, agregar) | 01 Juntamos y agregamos hasta 5 · 02 Juntamos hasta 10 · 03 ¿Cuántos faltan para que sean iguales? · 04 Problemas de juntar |
| **Restas** (quitar, separar) | 01 Quitamos hasta 5 · 02 Quitamos hasta 10 · 03 Separamos y repartimos (`sharing`) · 04 Problemas de quitar |

#### 1.º de primaria (`g1`) — Fase 3 · entrega 1.0

| Área | Módulos |
|---|---|
| **Números** (hasta 100) | 01 Contamos hasta 20 · 02 Grupos de 10 (decenas) · 03 Números hasta 100 y sus patrones · 04 Antes, después y en medio |
| **Sumas** | 01 El signo + (hasta 10) · 02 Sumamos hasta 20 (formar 10) · 03 El número que falta · 04 Sumamos decenas (20 + 30) |
| **Restas** | 01 El signo − (hasta 10) · 02 Restamos hasta 20 · 03 ¿Cuántos más hay? (comparar) · 04 ¿Cuánto falta? (completar) |
| **Multiplicación** (idea inicial, hasta 10) | 01 Grupos iguales para compartir (`sharing`) · 02 Sumamos lo mismo varias veces · 03 Filas y columnas · 04 El signo × |

#### 2.º de primaria (`g2`) — Fase 3 · entrega 1.0

| Área | Módulos |
|---|---|
| **Números** (hasta 1000) | 01 Unidades, decenas y centenas · 02 Números hasta 1000 · 03 Mayor, menor o igual (<, >, =) · 04 Contamos de 10 en 10 y de 100 en 100 |
| **Sumas** | 01 Sumamos en la recta numérica · 02 Sumas de dos cifras · 03 Sumas con reagrupación (algoritmo) · 04 Cálculo mental |
| **Restas** | 01 Restamos en la recta numérica · 02 Restas de dos cifras · 03 Restas con decenas y unidades · 04 Cálculo mental y comparación |
| **Multiplicación** (números menores que 10) | 01 Del 2 y del 5 · 02 Del 10 y del 3 · 03 Dobles y cálculo mental · 04 Problemas de multiplicación |
| **División** (reparto; divisor < 10) | 01 Repartimos entre 2 (`sharing`) · 02 Repartimos entre 3, 4 y 5 (`sharing`) · 03 Repartimos cantidades de dos cifras · 04 ¿Cuántos grupos salen? |

Los problemas cotidianos no tienen módulo propio: forman parte de cada módulo en la etapa `apply` (ejercicios 9 y 10).

#### 3.º y 4.º de primaria — Fase 4 · entregas 1.1 y 1.2 (planificación preliminar)

Se detallarán después de lanzar la 1.0, con la misma regla de **4 módulos por área**. Temas previstos según la SEP:

| Grado | Áreas y temas |
|---|---|
| **3.º** (`g3`) | **Números:** hasta 4 cifras, valor posicional, ordinales, décimos y centésimos en el metro · **Sumas y restas:** algoritmos de 3 cifras, cálculo mental y estimación · **Multiplicación:** tablas, ×10, ×20, ×30 y productos parciales · **División:** reparto y agrupamiento con ÷, relación con la multiplicación · **Fracciones:** medios, cuartos, octavos y dieciseisavos; comparar, sumar y restar con dibujos |
| **4.º** (`g4`) | **Números y decimales:** hasta 5 cifras, décimos y centésimos · **Sumas y restas:** 4 cifras y decimales · **Multiplicación:** dobles y triples, algoritmo de 3 × 2 cifras · **División:** cociente y residuo, algoritmo · **Fracciones:** tercios, quintos, sextos, novenos y décimos; equivalencias |

**Futuro (todos los grados):** área **Figuras y medida** (cuerpos y figuras, longitud, masa, capacidad, tiempo, perímetro y área) y **Datos** (tablas y pictogramas). La SEP los incluye en todas las fases; quedan fuera del MVP para controlar el alcance.

### 5.5 Ruta recomendada por grado

Cada grado tiene su `recommended_path` en el manifiesto. La ruta intercala áreas en ciclos: módulo 1 de cada área, luego el módulo 2 de cada área, y así hasta el 4. Por ejemplo, 1.º: `numbers_01 → addition_01 → subtraction_01 → multiplication_01 → numbers_02 → …`.

### 5.6 Adaptación de dificultad (sin IA)

Al terminar un módulo se cuentan los aciertos al primer intento:

| Resultado | Qué propone «Continuar» |
|---|---|
| 7 o más de 10 | El siguiente módulo de la ruta del grado |
| Menos de 7, primera vez | Repasar el módulo, empezando por los ejercicios que necesitaron ayuda |
| Menos de 7, después de un repaso | El siguiente módulo de la ruta |

Nunca se bloquea nada y no se repite el mismo ejercicio dos veces seguidas.

### 5.7 Estados de aprendizaje

Se calculan, no se guardan:

| Estado | Condición |
|---|---|
| Por descubrir | Sin registro |
| Explorando | Empezado, no terminado |
| Practicando | Terminado, mejor resultado < 7 |
| Con más autonomía | Terminado, mejor resultado ≥ 7 |

Son orientativos; no son calificación ni diagnóstico.

### 5.8 Reglas de «Continuar»

Siempre dentro del **grado elegido**:

1. Si hay un módulo en curso del grado, abre el último usado donde se quedó.
2. Si hay un repaso pendiente, abre el repaso.
3. Si no, abre el primer módulo no terminado de la ruta del grado.
4. Si el grado está completo, ofrece «¡Terminaste 2.º! ¿Pasamos a 3.º o repasamos?». El grado nunca cambia solo.

---

## 6. Paletas de valores y logros

### 6.1 Propósito

Las paletas son recompensas tranquilas y permanentes. No son monedas, no se intercambian, no se pierden y no son aleatorias.

### 6.2 Reglas de desbloqueo (válidas en cualquier grado)

| Paleta | Se obtiene al… |
|---|---|
| Amabilidad | Terminar el primer módulo |
| Solidaridad | Terminar un módulo de **reparto o grupos para compartir** (marcado `sharing`) |
| Respeto | Terminar módulos en **3 áreas distintas** |
| Paciencia | **Repasar** un módulo ya terminado |
| Honestidad | Terminar **10 módulos** en total |
| Responsabilidad | Terminar los **4 módulos de un área** |

- Las reglas se evalúan al terminar un módulo, en `logic/rewards.py`.
- Cada paleta se obtiene una sola vez.
- Las 6 se pueden conseguir dentro de cualquier grado, incluido preescolar.
- Si hay varias a la vez, se muestran una por una en el Resumen.
- No se premia velocidad, rachas ni tiempo de uso.
- La paleta representa una idea para practicar; **no** se dice que el niño «es» honesto o paciente.
- **A futuro:** más paletas por grado, agregadas como contenido.

### 6.3 Pantalla «Mis paletas»

- Cuadrícula de 6.
- Las obtenidas aparecen a color, con su símbolo; las pendientes, como silueta suave.
- Al tocar una obtenida se muestran nombre, mensaje y 🔊. Al tocar una pendiente aparece una pista amable de cómo conseguirla.
- Sin contadores, puntos ni tienda.

### 6.4 Mensajes de ánimo

«Lo intentaste paso a paso» · «Cada intento nos enseña algo» · «Puedes descansar. Tu avance está guardado» · «Hoy practicaste un poquito» · «Mirar con calma también es aprender».

---

## 7. Funcionamiento offline y lógica de datos

### 7.1 Regla principal

Todo funciona localmente. El contenido, las imágenes, el audio y las fuentes vienen en el paquete.

### 7.2 Qué se guarda

- El grado elegido.
- Estado y avance de cada módulo.
- El último resultado de cada ejercicio, para ordenar repasos.
- Las paletas obtenidas.
- Versión del aviso leída, ajustes de sonido y versión del contenido.

**No se guarda:** nombre, edad, correo, teléfono, fecha de nacimiento, escuela, ubicación, fotos, voz ni contactos.

### 7.3 Qué no sucede

Sin envío de datos, sincronización, analítica, publicidad, SDK de seguimiento ni reporte de fallos externo. Sin permisos de cámara, micrófono, ubicación, contactos ni almacenamiento externo. Ninguna pantalla consulta internet.

### 7.4 Secuencia de funcionamiento

```mermaid
flowchart TD
    A[Abrir MatePaletas] --> A1[Carga + migraciones SQLite]
    A1 --> B{¿Leyó el aviso vigente?}
    B -- No --> C[Bienvenida + aviso] --> D[Guardar notice_version]
    D --> G0{¿Hay grado elegido?}
    B -- Sí --> G0
    G0 -- No --> G1[Selector de grado] --> F
    G0 -- Sí --> F[Inicio del grado]
    F --> G[Continuar o elegir módulo]
    G --> H{¿Empieza en el ejercicio 1?}
    H -- Sí --> H1[Explicación + ejemplo] --> I
    H -- No --> I[Ejercicio]
    I --> J{¿Correcto?}
    J -- 1.er error --> K[Pista sutil] --> J
    J -- 2.º error --> L[Solución guiada] --> M
    J -- Sí --> M[Guardar en una transacción]
    M --> N{¿Ejercicio 5?}
    N -- Sí --> O[Pausa] -- Terminar por ahora --> F
    O -- Seguir --> I
    N -- No --> P{¿Ejercicio 10?}
    P -- No --> I
    P -- Sí --> Q[Cerrar recorrido, repaso y paletas] --> R[Resumen] --> F
```

### 7.5 Cierre inesperado y errores

- Se guarda al terminar cada ejercicio; un ejercicio interrumpido se repite.
- Las paletas no se pierden.
- No se muestran errores técnicos: Paletín dice «Algo no salió bien. Volvamos al inicio».
- Un módulo con contenido ilegible se omite y la app sigue funcionando.

### 7.6 Almacenamiento local y respaldo

- SQLite en el directorio privado de la app; nada en carpetas públicas ni en caché.
- Respaldo automático de Android desactivado (`allowBackup="false"` y `dataExtractionRules`), a validar en la Etapa 0 con `flet build`.

---

## 8. Stack tecnológico mínimo

| Capa | Tecnología | Uso |
|---|---|---|
| App móvil | **Flet (Python)** | Interfaz y lógica en un solo proyecto |
| Persistencia | **SQLite (`sqlite3`)** | Progreso, resultados, paletas y ajustes |
| Contenido | **JSON incluido** | Grados, áreas, módulos y ejercicios |
| Audio | Control de audio de Flet (paquete de extensión `flet-audio` en versiones recientes) | Narración y efectos |
| Pruebas | **pytest** | Lógica, persistencia y contenido |
| Recursos | SVG/PNG/WebP, audio comprimido y fuentes locales | Todo offline |

### 8.1 Riesgos a validar en la Etapa 0

| Riesgo | Prueba | Plan si falla |
|---|---|---|
| Permiso de internet (`flet build` lo añade por defecto) | Compilar con `--android-permissions android.permission.INTERNET=False` | Conservarlo, garantizar cero conexiones y declararlo en la tienda |
| Respaldo automático | Configurar `allowBackup` y `dataExtractionRules` | Plantilla de Android personalizada |
| Audio | Reproducir clips locales sin retraso | Cambiar el formato (MP3 u OGG mono, 64 kbps) |
| Arranque | Medirlo en un teléfono de gama baja | Pantalla de carga |
| **Rendimiento de escenarios** | Escenario de capas + fichas en un teléfono de gama baja | Escenario en una sola imagen WebP optimizada |
| Tamaño | Medir el AAB/APK con el contenido de 1.0 | `--split-per-abi`, WebP y audio mono |

### 8.2 Dependencias

`flet` (y su extensión de audio si aplica), `pytest` en desarrollo y la biblioteca estándar (`sqlite3`, `json`, `datetime`, `random`, `pathlib`). Sin backend, bases remotas, Docker, JWT ni analítica.

---

## 9. Modelo de datos local

### 9.1 Tablas

| Tabla | Propósito |
|---|---|
| `app_settings` | Ajustes, grado y versiones |
| `module_progress` | Estado y resultados agregados por módulo |
| `exercise_results` | Último resultado de cada ejercicio (acotado) |
| `earned_popsicles` | Paletas obtenidas |

### 9.2 Esquema SQL (versión de esquema 1)

```sql
CREATE TABLE IF NOT EXISTS app_settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
-- Claves: notice_version, current_grade ('p3'|'g1'|'g2'|'g3'|'g4'),
--         sound_effects ('0'/'1'), auto_narration ('0'/'1'), last_module_id

CREATE TABLE IF NOT EXISTS module_progress (
    module_id           TEXT PRIMARY KEY,          -- p. ej. 'g2_division_01'
    status              TEXT NOT NULL DEFAULT 'in_progress'
                        CHECK (status IN ('in_progress', 'completed')),
    next_exercise_index INTEGER NOT NULL DEFAULT 0
                        CHECK (next_exercise_index BETWEEN 0 AND 10),
    run_first_try       INTEGER NOT NULL DEFAULT 0
                        CHECK (run_first_try BETWEEN 0 AND 10),
    times_completed     INTEGER NOT NULL DEFAULT 0,
    best_first_try      INTEGER CHECK (best_first_try BETWEEN 0 AND 10),
    review_pending      INTEGER NOT NULL DEFAULT 0 CHECK (review_pending IN (0, 1)),
    content_version     INTEGER NOT NULL,
    updated_at          TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exercise_results (
    module_id   TEXT NOT NULL,
    exercise_id TEXT NOT NULL,
    last_result TEXT NOT NULL
                CHECK (last_result IN ('first_try', 'after_hint', 'guided')),
    updated_at  TEXT NOT NULL,
    PRIMARY KEY (module_id, exercise_id)
);

CREATE TABLE IF NOT EXISTS earned_popsicles (
    popsicle_id TEXT PRIMARY KEY,
    earned_at   TEXT NOT NULL
);
```

**Notas:**

- El grado y el área se obtienen del `module_id`, que es único entre grados. No hacen falta columnas extra.
- Un módulo sin fila está «por descubrir». `next_exercise_index` empieza en 0.
- Al repetir un módulo terminado, `status`, `next_exercise_index` y `run_first_try` se reinician; se conservan `times_completed`, `best_first_try` y las paletas.
- `exercise_results` guarda solo el último resultado por ejercicio (*UPSERT*). Con 88 módulos (las tres entregas) son como máximo 880 filas.
- Las marcas de tiempo nunca se usan para premiar ni bloquear.

### 9.3 Al terminar un ejercicio (una transacción)

1. *UPSERT* en `exercise_results`.
2. Se suma 1 a `next_exercise_index`, y a `run_first_try` si el resultado es `first_try`.
3. Se actualiza `last_module_id`.
4. Si `next_exercise_index = 10`: se marca terminado, se suma 1 a `times_completed`, se actualiza `best_first_try`, se calcula `review_pending` y se insertan las paletas con `INSERT OR IGNORE`.

### 9.4 Versionado

- **Esquema:** `PRAGMA user_version` y scripts numerados en `storage/migrations.py`.
- **Contenido:** cada módulo tiene `version`. Si un módulo en curso cambia de versión, vuelve al ejercicio 1; se conservan los recorridos terminados y las paletas.
- **Grados nuevos** (entregas 1.1 y 1.2): solo agregan carpetas de contenido y entradas en el manifiesto. No requieren migración.

### 9.5 Preparado para el futuro

Para agregar perfiles por avatar basta una tabla `profiles` y una columna `profile_id` mediante una migración. No se implementa ahora.

---

## 10. Estructura de carpetas

```text
matepaletas/
├── README.md
├── pyproject.toml
├── src/matepaletas/
│   ├── main.py · app.py · routes.py · theme.py
│   ├── screens/
│   │   ├── splash.py · welcome.py · family_notice.py · grade_select.py
│   │   ├── home.py · areas.py · modules.py · lesson.py
│   │   ├── exercise.py · pause.py · summary.py · popsicles.py · info.py
│   ├── components/
│   │   ├── primary_button.py · secondary_button.py · listen_button.py
│   │   ├── exercise_card.py · answer_tile.py · number_pad.py
│   │   ├── progress_bar.py · area_card.py · module_card.py · grade_chip.py
│   │   ├── scene.py              # Escenario del área
│   │   ├── visual_renderer.py    # Visuales paramétricos
│   │   ├── mascot.py · adult_gate.py · popsicle_card.py
│   ├── logic/                    # Sin dependencias de Flet
│   │   ├── content_loader.py · answer_checker.py · progression.py
│   │   ├── rewards.py · session.py
│   ├── storage/
│   │   ├── database.py · migrations.py · repository.py
│   ├── audio/player.py
│   ├── content/
│   │   ├── manifest.json         # Grados, áreas, módulos, rutas y versión
│   │   ├── templates.json      # Plantillas de consigna, pista, solución, historias y felicitación
│   │   ├── p3/  numbers/ addition/ subtraction/
│   │   ├── g1/  numbers/ addition/ subtraction/ multiplication/
│   │   ├── g2/  numbers/ addition/ subtraction/ multiplication/ division/
│   │   ├── g3/  (entrega 1.1)
│   │   └── g4/  (entrega 1.2)
│   └── assets/
│       ├── scenes/               # Un escenario por área + plaza
│       ├── characters/           # Paletín y los amigos de cada área
│       ├── objects/              # Biblioteca de objetos contables
│       ├── illustrations/        # Solo excepciones justificadas (11.4)
│       ├── popsicles/ · icons/ · fonts/
│       └── audio/
│           ├── modules/          # Explicación y ejemplo de cada módulo
│           ├── numbers/          # Clips para componer números
│           ├── words/            # Operadores y nombres de objetos
│           └── templates/        # Consignas, pistas, historias y felicitaciones
└── tests/
    ├── test_content.py · test_answer_checker.py · test_progression.py
    ├── test_rewards.py · test_migrations.py · test_repository.py
```

---

## 11. Formato del contenido

### 11.1 `manifest.json`

```json
{
  "content_version": 1,
  "grades": [
    {
      "id": "g2",
      "title": "2.º de primaria",
      "sep_phase": 3,
      "available": true,
      "areas": [
        { "id": "division", "title": "División", "scene": "picnic",
          "modules": ["g2_division_01", "g2_division_02", "g2_division_03", "g2_division_04"] }
      ],
      "recommended_path": ["g2_numbers_01", "g2_addition_01", "g2_subtraction_01", "g2_multiplication_01", "g2_division_01"]
    },
    { "id": "g3", "title": "3.º de primaria", "sep_phase": 4, "available": false, "areas": [], "recommended_path": [] }
  ]
}
```

Fragmento ilustrativo. El manifiesto real lista los cinco grados, sus áreas y las rutas completas. Un grado con `"available": false` aparece como «Próximamente».

### 11.2 Módulo y ejercicio

**Regla:** la **explicación y el ejemplo guiado son por módulo**. Son lo único que lleva texto y audio propios. Los **ejercicios no tienen explicación propia**: solo datos (números, objeto, diseño). Su consigna, pista, solución y felicitación se arman con **plantillas reutilizables** según el tipo de ejercicio (11.5).

```json
{
  "id": "g1_addition_02",
  "grade": "g1",
  "area": "addition",
  "order": 2,
  "title": "Sumamos hasta 20",
  "sep_reference": "Fase 3 · Suma y resta · 1.º",
  "tags": [],
  "version": 1,
  "explanation": {
    "text": "Primero completamos 10 y luego sumamos lo que sobra.",
    "audio": "modules/g1_addition_02_explanation",
    "visual": { "layout": "ten_frame", "object": "orange", "groups": [8, 5], "operator": "+" },
    "mascot_pose": "pointing"
  },
  "guided_example": {
    "visual": { "layout": "ten_frame", "object": "orange", "groups": [7, 6], "operator": "+" },
    "steps": [
      { "text": "Hay 7. Faltan 3 para llegar a 10.", "audio": "modules/g1_addition_02_ex_1", "highlight": "fill_ten" },
      { "text": "10 y 3 más son 13.", "audio": "modules/g1_addition_02_ex_2", "highlight": "count_on" }
    ]
  },
  "exercises": [
    {
      "id": "g1_addition_02_e04",
      "type": "operation_result",
      "stage": "guided",
      "input": "tiles",
      "operation": [8, "+", 5],
      "visual": { "layout": "ten_frame", "object": "orange" },
      "options": [12, 13, 14],
      "answer": 13,
      "hint": "fill_ten"
    },
    {
      "id": "g1_addition_02_e09",
      "type": "operation_result",
      "stage": "apply",
      "input": "tiles",
      "operation": [9, "+", 4],
      "story": "market_buy_more",
      "visual": { "layout": "ten_frame", "object": "mango" },
      "options": [12, 13, 15],
      "answer": 13,
      "hint": "fill_ten"
    }
  ]
}
```

**Campos del ejercicio:**

| Campo | Uso |
|---|---|
| `type` | Determina la plantilla de consigna, pista, solución y el tipo de visual |
| `operation` / `quantities` | Datos numéricos; el texto («8 + 5 =») y su audio («ocho más cinco») se generan solos |
| `visual` | Diseño y objeto de la biblioteca; las cantidades salen de `operation` |
| `story` | Opcional, solo en la etapa `apply`: plantilla de situación cotidiana con huecos («Hay {a} mangos. Llegan {b} más…») |
| `hint` | Clave de la pista sutil (`count_all`, `fill_ten`, `remove`, `share_one_by_one`, `tens_ones`…). Si se omite, se usa la del `type` |
| `options` / `answer` | Fichas y respuesta; con `keypad` no hay `options` |

- La **solución guiada** no se escribe por ejercicio: el renderizador la anima paso a paso con la misma lógica de la pista y los datos del ejercicio.
- La **felicitación** se elige de un conjunto común de frases («¡Eso es!», «¡Muy bien!», «¡Lo lograste!»), seguida del resultado narrado («son trece»).
- `tags`: `sharing` marca los módulos de la paleta Solidaridad.
- `sep_reference`: referencia editorial; no se muestra al niño.

### 11.3 Tipos de ejercicio

| `type` | Descripción | Grados | Entrada |
|---|---|---|---|
| `count_objects` | Contar el total | P3–1.º | Fichas |
| `operation_result` | Resolver una operación con apoyo visual (`8 + 5 =`) | 1.º–4.º | Fichas o teclado |
| `choose_number` | Elegir el número que representa una cantidad | P3–2.º | Fichas |
| `missing_number` | Número que falta (`8 + ? = 13`) | 1.º–4.º | Fichas o teclado |
| `compare_quantities` | Más, menos o igual (también <, >, =) | P3–4.º | Fichas |
| `ordinal_position` | ¿Quién va en tal lugar? | P3, 3.º–4.º | Fichas |
| `coins` | ¿Me alcanza? / ¿Cuánto es? | P3–2.º | Fichas |
| `number_line` | Saltos en la recta numérica | 1.º–4.º | Fichas |
| `place_value` | Unidades, decenas, centenas y millares | 1.º–4.º | Fichas o teclado |
| `equal_groups` | Grupos iguales y arreglos | 1.º–3.º | Fichas |
| `share_equally` | ¿Cuántos le tocan a cada uno? | P3, 2.º–4.º | Fichas |
| `column_operation` | Algoritmo en columnas; se elige o escribe el resultado final | 2.º–4.º | Fichas en 2.º; teclado en 3.º–4.º |
| `visual_fraction` | Elegir la figura o fracción | 3.º–4.º | Fichas |
| `compare_fractions` | Comparar fracciones con dibujos | 3.º–4.º | Fichas |
| `decimal_read` | Leer, escribir y ordenar decimales | 4.º | Fichas o teclado |

Todos se responden **tocando**: fichas o teclas. No se arrastra ni se escribe a mano.

### 11.4 Reutilización de recursos

El principio es **dibujar y grabar una vez, combinar muchas veces**. Nada se crea para un solo ejercicio.

| Recurso | Cantidad en la 1.0 | Cómo se reutiliza |
|---|---:|---|
| **Escenarios** | 6 (plaza, parque, mercado, paletería, huerto, día de campo) | Uno por área, compartido por todos los grados y módulos del área |
| **Paletín** | 5 poses | En todas las pantallas |
| **Amigos de área** | 5 personajes × 3 poses | En explicaciones y en la etapa `apply` de su área |
| **Objetos contables** | ~30 | En todos los diseños y grados; un mismo objeto se usa en muchos módulos |
| **Diseños visuales** (`layout`) | ~10 | `two_groups`, `ten_frame`, `remove`, `rows_columns`, `share_between`, `number_line`, `place_value_blocks`, `coins`, `column`, `compare` |
| **Monedas y billetes** | 6 piezas | Diseño `coins` en cualquier grado |
| **Componentes UI** | 1 juego | Tarjeta, fichas, teclado y barra, iguales en toda la app |

- **Explicaciones:** se arman con el mismo renderizador (`visual` + pose de Paletín) que los ejercicios. Una ilustración única solo se encarga si el concepto no se puede mostrar con los diseños existentes, y debe justificarse en la revisión.
- **Grados nuevos (3.º y 4.º):** reutilizan todo lo anterior y agregan solo lo que falta (escenario de panadería, diseños `fraction_shape` y `fraction_bar`).

### 11.5 Audio por composición

| Bloque | Clips | Se graba |
|---|---:|---|
| **Explicación y ejemplo guiado de cada módulo** | ~4 por módulo → ~190 | Una vez por módulo |
| **Números** | ~50 | Una vez: 0–29, decenas (treinta…noventa), «y», cien, ciento, centenas (doscientos…novecientos) y mil. Con ellos se dice cualquier número hasta 1000 |
| **Operadores y palabras** | ~20 | «más», «menos», «por», «entre», «igual a», «es mayor que», «le tocan», «quedan»… |
| **Plantillas de consigna, pista y solución** | ~60 | Una por tipo de ejercicio y clave de pista |
| **Plantillas de historias** (`story`) | ~30 | Frases con huecos para números y objetos |
| **Nombres de objetos** (singular y plural) | ~60 | Uno por objeto contable |
| **Felicitaciones, pausa, resumen y paletas** | ~40 | Una vez |
| **Total aproximado** | **~450** | |

- `audio/player.py` reproduce **secuencias** de clips: «ocho» + «más» + «cinco». Las pausas entre clips se ajustan para que suene natural.
- Se graba con la misma voz, el mismo tono y el mismo volumen para que los clips encajen.
- En 3.º y 4.º se mantiene la narración y se apoya más en el texto.

### 11.6 Reglas del contenido

- Español de México, frases cortas: máximo 10 palabras por consigna en P3–2.º.
- Identificadores únicos en inglés con prefijo de grado: `g2_division_01`, `g2_division_01_e07`.
- Cada **módulo** tiene explicación y ejemplo guiado con texto y audio propios.
- Cada **ejercicio** solo tiene datos; si necesita una frase que no existe en las plantillas, se agrega **como plantilla nueva**, nunca como texto suelto.
- Revisión de un docente **antes** de producir ilustraciones y audio.
- Distractores basados en errores típicos.

---

## 12. Requisitos no funcionales, privacidad y legal

### 12.1 Rendimiento

- El Inicio se muestra sin red; todo se carga localmente.
- Escenarios en WebP optimizado (un archivo por escenario y tamaño de pantalla), iconos en SVG.
- Guardado inmediato en cada ejercicio.
- Se mide el tamaño en cada entrega. Objetivo orientativo de la 1.0: menos de 100 MB por ABI, a confirmar en la Etapa 0.
- Contenido de grados futuros: se agrega en actualizaciones de la app. No hay descargas dentro de la app.

### 12.2 Accesibilidad

- Contraste según 3.2; nunca color como única señal.
- Narración disponible; botones grandes; sin límite de tiempo; solo toques.
- Descripciones semánticas según lo que permita Flet.
- Se respeta la preferencia de reducir movimiento.

### 12.3 Compatibilidad

- Android en teléfonos y tabletas; vertical en teléfono y horizontal en tableta.
- Versión mínima según Flet y el *target API* de la tienda.
- Pruebas en un teléfono de gama baja, en tableta, en modo avión, tras cerrar y reabrir, y tras reiniciar.

### 12.4 Privacidad técnica

- Sin SDK de analítica, publicidad, reporte de fallos externo ni seguimiento; sin `AD_ID`.
- Sin permisos innecesarios; se revisa el `AndroidManifest.xml` final.
- Ningún código abre conexiones de red.
- Base de datos privada y excluida del respaldo.
- Sin logs con datos infantiles.

### 12.5 Marco legal (México) y tienda

> Orientativo; no sustituye la revisión de un especialista antes de publicar.

| Norma o requisito | Aplicación |
|---|---|
| **LFPDPPP** (nueva ley, DOF 20-03-2025; autoridad: Secretaría Anticorrupción y Buen Gobierno) | No se recaban datos personales y nada sale del dispositivo. Se publica igualmente un aviso de privacidad con responsable, contacto, la declaración de que no se recaban ni transfieren datos y la fecha |
| **Ley General de los Derechos de Niñas, Niños y Adolescentes** | Interés superior de la niñez e intimidad: sin datos, sin publicidad y sin contacto con terceros |
| **Google Play – Familias** | Público objetivo en la 1.0: «5 y menos» y «6–8»; se agrega «9–12» al publicar 3.º y 4.º. Política de privacidad en URL, formulario *Seguridad de los datos* con «no se recopilan datos», sin anuncios ni identificadores |
| Uso de «SEP» | Se puede decir que el contenido está **basado en** el Plan de estudios 2022. No se usan logotipos oficiales ni se afirma que la app esté **avalada** por la SEP sin autorización |
| Distribución fuera de México (futuro) | Revisar COPPA y GDPR |

**Entregables legales:** aviso dentro de la app, política de privacidad pública, ficha de tienda coherente con ambos y registro de licencias de fuentes, ilustraciones y audio.

---

## 13. Pruebas y criterios de aceptación

### 13.1 Experiencia

- Un niño de preescolar identifica cómo empezar y cómo escuchar la consigna.
- La pista aparece sola, se entiende y no asusta; la solución guiada evita la frustración.
- El escenario no distrae de la tarea (se observa en las pruebas con niños).
- Un niño de 4.º no percibe la app como «de bebés» (pregunta directa en las pruebas).
- El teclado numérico se usa sin explicación.
- La pausa permite terminar o seguir.

### 13.2 Contenido (`test_content.py`)

- Cada grado disponible tiene sus áreas con 4 módulos cada una, y todos están en su ruta una sola vez.
- Cada módulo tiene 10 ejercicios con etapas en el orden 2-3-3-2.
- Los IDs son únicos y siguen el formato `grado_area_NN` y `…_eNN`.
- La respuesta está entre las opciones, sin repetidas, con el número de opciones correcto.
- `keypad` sin opciones; `tiles` con opciones.
- Todos los archivos de imagen, escenario y audio referenciados existen.
- Cada `type`, clave de `hint` y `story` usado tiene su plantilla en `templates.json` y sus clips de audio.
- Cada módulo tiene explicación y ejemplo guiado con su audio.
- Todo número usado en un ejercicio se puede narrar con los clips de `numbers/`.
- Las consignas generadas respetan el límite de palabras del grado.
- Al menos un módulo `sharing` por grado (para la paleta Solidaridad).

### 13.3 Lógica

- Resultados `first_try`, `after_hint` y `guided`.
- Reglas de «Continuar» por grado, del repaso sin ciclos y de las 6 paletas.
- Cambiar de grado conserva el progreso de todos los grados.
- Migraciones y cambio de `content_version`.

### 13.4 Offline, persistencia y privacidad

- Uso completo en modo avión; sin solicitudes de red.
- Retomar en el ejercicio correcto tras cerrar la app.
- El reinicio borra el avance y conserva ajustes y grado.
- Manifiesto sin permisos innecesarios; base privada y excluida del respaldo.

### 13.5 Pruebas con niños y familias

Sesiones observadas, con autorización de las familias, en al menos un grupo por grado: preescolar, 1.º–2.º y, en las entregas siguientes, 3.º–4.º. Sin grabar ni fotografiar a los niños.

---

## 14. Plan de desarrollo

| Etapa | Entregable | Criterio de salida |
|---|---|---|
| **0. Prototipo técnico** | App Flet mínima con SQLite, audio, un escenario y fichas | Riesgos de 8.1 resueltos |
| **1. Dirección de arte** | Paletín, 1 escenario, 10 objetos, fichas y tarjeta del ejercicio | Estilo aprobado en teléfono y tableta |
| **2. Prototipo visual** | Carga, aviso, selector de grado, Inicio, Información | Navegación clara |
| **3. Primer módulo completo** | `g1_addition_02` con pista, solución, audio y visuales | Un niño lo completa sin internet |
| **4. Progreso y reglas** | SQLite, Continuar, pausa, repaso, resumen y paletas | Pruebas de lógica en verde |
| **5. Contenido 1.0** | Guion de los 48 módulos (P3, 1.º y 2.º) → validación docente → biblioteca de objetos y 6 escenarios → audio por composición | `test_content.py` en verde y revisión aprobada |
| **6. Ajustes UX** | Pruebas con niños | Hallazgos críticos corregidos |
| **7. Publicación 1.0** | Política, ficha, *Data safety*, AAB firmado | Checklist completo |
| 8. Entrega 1.1 | Detalle y contenido de 3.º (20 módulos) + escenario de panadería | Mismas pruebas de contenido |
| 9. Entrega 1.2 | Detalle y contenido de 4.º (20 módulos) | Mismas pruebas de contenido |

**Nota de costo:** el contenido es lo más caro. La entrega 1.0 suma 480 ejercicios, pero solo **48 explicaciones** con audio propio. Todo lo demás se arma con recursos compartidos: unos 450 clips de audio, 6 escenarios, unos 30 objetos y unos 10 diseños visuales (11.4 y 11.5). **Escribir un ejercicio nuevo es llenar datos, no dibujar ni grabar.**

### 14.1 Qué no desarrollar antes de tiempo

Backend, sincronización, cuentas, perfiles, figuras y medida, datos, IA, síntesis de voz en ejecución, chat, rankings, monedas, tienda, videos, 3D, animaciones complejas, analítica, publicidad y notificaciones.

---

## 15. Decisiones cerradas

1. **Grados:** preescolar 3.º a 4.º de primaria, alineados con el Plan SEP 2022.
2. **Entregas:** 1.0 = P3, 1.º y 2.º; 1.1 = 3.º; 1.2 = 4.º.
3. **Áreas:** Números, Sumas y Restas (separadas hasta 2.º; juntas en 3.º y 4.º), Multiplicación (desde 1.º), División (desde 2.º) y Fracciones (desde 3.º).
4. **Módulos:** 4 por área, 10 ejercicios cada uno; explicación por módulo y ejercicios armados con plantillas.
5. **Grado:** se elige al inicio, se cambia libremente y no bloquea nada.
6. **Estilo:** ilustración 2D de caricatura con contorno grueso, escenarios estáticos por área y fichas de respuesta amarillas con relieve.
7. **Pista:** automática y sutil al primer error; solución guiada al segundo.
8. **Entrada:** fichas hasta 2.º; fichas y teclado numérico en 3.º y 4.º.
9. **Narración:** botón 🔊 en todo; lectura automática opcional.
10. **Adaptación:** 7 de 10 al primer intento; un repaso como máximo.
11. **Paletas:** 6, alcanzables en cualquier grado.
12. **Persistencia:** SQLite local, 4 tablas, contenido en JSON por grado.
13. **Fuera del MVP:** backend, panel, sincronización, perfiles, figuras y medida, datos e IA.

---

## 16. Referencias

- [SEP — Programa sintético Fase 2 (preescolar)](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/3.pdf)
- [SEP — Programa sintético Fase 3 (1.º y 2.º)](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Programa_Sintetico_Fase_3.pdf)
- [SEP — Programa sintético Fase 4 (3.º y 4.º)](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/5.pdf)
- [SEP — Desarrollo de habilidades. Matemáticas Fase 3](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/06/Desarrollo-de-habilidades-matematicas_Primaria_Fase-3.pdf)
- [Flet — Documentación](https://flet.dev/docs/) · [Empaquetar para Android](https://flet.dev/docs/publish/android)
- [Python — `sqlite3`](https://docs.python.org/3/library/sqlite3.html) · [pytest](https://docs.pytest.org/)
- [Google Play — Políticas de Familias](https://support.google.com/googleplay/android-developer/answer/9893335) · [Público objetivo](https://support.google.com/googleplay/android-developer/answer/9867159)
- [LFPDPPP (DOF 20-03-2025)](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

---

## Anexo A. Análisis de las referencias visuales

### A.1 Referencia de estilo: juego «5 + 1 =» (inspiración principal)

**Qué se toma como inspiración:**

| Elemento | Por qué funciona | Cómo se adapta a MatePaletas |
|---|---|---|
| Ilustración 2D con contorno grueso y sombreado plano | Se lee bien en pantallas pequeñas y es cálida | Contorno `#2B3A55`, un tono de sombra (3.1) |
| Escenario de fondo en capas | Crea un «mundo» y da identidad | Un escenario estático por área con lugares de México (3.1) |
| Operación grande en tarjeta blanca centrada | Jerarquía clara: lo primero que se ve es la pregunta | Tarjeta del ejercicio de 40–48 dp con 🔊 (3.7) |
| Fichas de respuesta grandes, cálidas y con relieve | Parecen botones físicos; fáciles de tocar | Fichas amarillas con relieve inferior y 3 opciones (3.7) |
| Respuestas en la parte inferior | Al alcance del pulgar | Se mantiene |
| Barra de avance segmentada | Muestra el progreso sin números complejos | 5 segmentos, sin candado |
| Personajes con mucha expresión | Generan empatía | Paletín y amigos por área, con expresiones tranquilas |

**Errores o riesgos que no se deben repetir:**

| En la referencia | Problema | Decisión en MatePaletas |
|---|---|---|
| Contador de **monedas (969)** | Economía virtual que empuja a jugar por acumular, no por aprender | Sin monedas ni puntos; solo 6 paletas (6.1) |
| Personaje **enjaulado** que se libera acertando | Genera ansiedad: el error «deja atrapado» a alguien | Los personajes ayudan y comparten; nunca están en peligro |
| **Candado** al final de la barra | Sugiere contenido bloqueado y presión por desbloquear | Nada se bloquea |
| **4 opciones** solo numéricas | Más carga para los pequeños y más fácil adivinar al azar | 3 fichas con distractores de error típico; teclado en 3.º–4.º |
| Solo **símbolos** (5 + 1) sin cantidades visibles | Para preescolar y 1.º falta el apoyo concreto | Objetos ordenados bajo la tarjeta hasta 2.º |
| Escenario **muy cargado** (hongos, caldero, plantas, troncos) detrás de la tarea | Compite con la pregunta y distrae | Escenarios con menos elementos y velo claro en la zona de lectura |
| Paleta muy verde y naranja sin color de marca | Sin identidad propia | Cielo azul y `brand-blue` como identidad; amarillo para las fichas |
| Botón de **pausa** como único control | No queda claro cómo salir para un niño pequeño | «Volver» con icono y texto, más la pausa sugerida a los 5 ejercicios |
| Contador con texto pequeño | Ilegible para lectores iniciales | Nada importante por debajo de 16 dp |
| Solo horizontal | En teléfono suele usarse en vertical | Vertical en teléfono y horizontal en tableta (4.6) |

### A.2 Referencia de ejercicio: hoja de restas con helados

**Lo útil:** un mismo objeto en toda la actividad, la estructura «grupo − grupo = resultado» y cantidades pequeñas adecuadas para 1.º.

**Errores y mejoras:**

| En la hoja | Problema | Mejora en la app |
|---|---|---|
| Título «Counting Game» en una actividad de **resta** | El título no describe la tarea; además está en inglés | Título del módulo en español y fiel a la tarea («Quitamos hasta 10») |
| La resta se muestra como **dos grupos separados** (8 helados − 7 helados) | Mezcla los significados de «quitar» y «comparar»; un niño pequeño no ve de dónde salen los 7 que se quitan | En «quitar», un solo grupo con los objetos que se van (tachados con suavidad o saliendo del plato). La forma de comparar se usa solo en módulos de comparar |
| **Tamaños distintos** entre filas (helados enormes en la fila de 2 − 2) | El tamaño puede sugerir cantidad o importancia | Mismo tamaño de objeto en todo el ejercicio |
| Objetos **dispersos** sin estructura (3 arriba y 4 abajo, desalineados) | Cuesta contar y se pierden objetos | Filas de 5 o marco de diez (`ten_frame`) |
| Respuesta **escrita a mano** | En la app no se escribe; además no hay retroalimentación | Fichas para tocar con pista automática |
| Todo en **rojo** (marcos, bandas y helados) | El rojo suele asociarse con error; sin jerarquía visual | Rojo/coral solo como acento de Restas; marcos neutros |
| 5 ejercicios en una página | Varias tareas a la vez | Una tarea por pantalla |
| Caso 2 − 2 = 0 sin preparación | El cero como resultado es un concepto nuevo | Introducir el cero de forma explícita en un ejercicio guiado («no queda ninguno») |

---

## 17. Resumen final

MatePaletas es una app de matemáticas offline para niñas y niños de **preescolar 3.º a 4.º de primaria**, alineada con el **Plan de estudios SEP 2022** y organizada por grado, área y módulo. La primera entrega cubre **preescolar 3.º, 1.º y 2.º (48 módulos, 480 ejercicios)**; 3.º y 4.º llegan como actualizaciones de contenido sin cambiar la arquitectura.

Su estilo es un **mundo ilustrado 2D** con contorno grueso, escenarios cotidianos de México, la mascota Paletín y fichas de respuesta grandes con relieve. Se inspira en los juegos educativos modernos, pero sin monedas, candados, jaulas ni presión. Cada consigna se puede escuchar; al equivocarse, el niño recibe una **pista automática y sutil** y, si la necesita, una **solución guiada**.

El progreso se guarda solo en el dispositivo. No hay cuentas, anuncios ni recolección de datos.

**Principio rector:** que aprender sea claro, agradable y breve; no que el niño pase más tiempo frente a la pantalla.
