# Tareas — Mapa de calor de estudio

Desglose de `spec.md` y `plan.md` en tareas de 20–30 minutos como máximo, en orden de dependencia.

**Reglas de uso**

- Cada tarea termina con `node --test` en verde si toca lógica pura; no se pasa a la siguiente con tests en rojo.
- Cada tarea depende de las anteriores salvo que se indique lo contrario.
- Las tareas de interfaz se verifican en Edge (Windows) según `AGENTS.md`.
- Las prioridades de la spec (5.1 respaldo, 5.2 inválidas, 5.3 futuros, 5.4 exportación/importación) quedan cubiertas en las fases 4, 5 y 9; se indica al final la correspondencia.

## Fase 0 — Preparación

- [x] **T-01 · Esqueleto de `heatmap.js` y `heatmap.test.js`** (≈20 min) — RF: NFR-6, NFR-7
  - IIFE con exportación mínima: `window.MapaCalor` en navegador y `module.exports` en Node.
  - Un test trivial que compruebe que `MapaCalor` existe.
  - Hecho cuando: `node --test` ejecuta al menos 1 test y pasa, y `heatmap.js` no contiene `document`, `window.localStorage` ni `new Date()`.

## Fase 1 — Núcleo puro: fechas y ventana

- [x] **T-02 · `fechaLocalISO` y `parsearFechaISO`** (≈25 min) — RF: RF-1, RF-2
  - Componentes locales; `parsearFechaISO` devuelve `Date` a mediodía o `null`.
  - Hecho cuando: los tests pasan para un día normal, 29 de febrero bisiesto/no bisiesto y cambio de mes/año, y no se usa `toISOString()` ni `new Date("AAAA-MM-DD")`.

- [x] **T-03 · `esFechaISOValida` y `sumarDias`** (≈20 min) — RF: RF-1, RF-2
  - Formato exacto `AAAA-MM-DD`, fecha real y desplazamiento de días.
  - Hecho cuando: los tests rechazan `2026-02-30`, `2026-13-01`, `2026-1-1` y con hora, y `sumarDias` cruza mes y año correctamente.

- [x] **T-04 · `inicioDeSemana` e `indiceDiaSemana`** (≈20 min) — RF: RF-1
  - Domingo = 0 … sábado = 6.
  - Hecho cuando: para una semana completa los tests devuelven 0…6 y `inicioDeSemana` del domingo es él mismo.

- [x] **T-05 · `obtenerVentana` y `listarFechasVentana`** (≈25 min) — RF: RF-1
  - Ventana de 12 semanas: domingo de hace 11 semanas a sábado actual; 84 fechas ordenadas.
  - Hecho cuando: con `hoy = "2026-12-03"` los tests devuelven `2026-09-13`–`2026-12-05`, 84 fechas y la primera es domingo.

- [x] **T-06 · `obtenerDiaCorto` y `obtenerMesCorto`** (≈20 min) — RF: RF-1
  - `dom`…`sáb` y `ene`…`dic`, tres letras en minúscula.
  - Hecho cuando: los tests cubren los 7 días y los 12 meses y todas las etiquetas tienen 3 caracteres.

- [x] **T-07 · `obtenerEtiquetasMes`** (≈30 min) — RF: RF-1
  - Etiqueta sobre la primera columna con día 1; el mes inicial solo si su columna no tiene otro día 1; sin duplicados.
  - Hecho cuando: con `hoy = "2026-12-03"` los tests devuelven `sep@0`, `oct@2`, `nov@7`, `dic@11`, y pasan los casos de día 1 en columna 0 y cruce de año.

## Fase 2 — Núcleo puro: sesiones y temas

- [x] **T-08 · `normalizarMinutos`** (≈25 min) — RF: RF-2
  - Entero positivo o `null`; acepta cadenas de solo dígitos tras recortar.
  - Hecho cuando: los tests aceptan `45` y `" 45 "` y rechazan `0`, `-5`, `1.5`, `NaN`, `Infinity`, `true`, `[]`, `{}`, `null` y `"abc"`.

- [x] **T-09 · `normalizarSesion`** (≈30 min) — RF: RF-2, RF-7
  - Convierte `fecha/tema/minutos` a `date/topic/minutes` sin duplicar claves; conserva otras claves; no muta la entrada.
  - Hecho cuando: los tests cubren registro nuevo, antiguo, mixto (prevalece el actual) y valores no objeto intactos.

- [x] **T-10 · `normalizarTema`** (≈20 min) — RF: RF-5
  - Recorta extremos, colapsa espacios internos y conserva tildes; no texto → cadena vacía.
  - Hecho cuando: `"  Álgebra   lineal "` → `"Álgebra lineal"` y los tests cubren `null`, números y espacios solos.

- [x] **T-11 · `esSesionValida` y `minutosSesion`** (≈25 min) — RF: RF-2
  - Válida si fecha real, tema no vacío y minutos válidos; rechaza `null`, arrays y no objetos.
  - Hecho cuando: los tests distinguen válidas de inválidas y `minutosSesion` solo devuelve número en válidas.

- [x] **T-12 · `ordenarSesionesRecientesPrimero`** (≈20 min) — RF: RF-5
  - Fecha descendente y orden estable en empates.
  - Hecho cuando: los tests comprueban el orden de fechas y que dos sesiones del mismo día conservan su orden de entrada.

- [x] **T-13 · `deduplicarTemas`** (≈25 min) — RF: RF-5
  - Sin distinguir mayúsculas, con espacios normalizados; conserva la primera variante; tildes distintas son temas distintos.
  - Hecho cuando: los tests agrupan «Álgebra»/«álgebra» y separan «Álgebra»/«algebra».

## Fase 3 — Núcleo puro: modelo del mapa

- [x] **T-14 · `nivelPorMinutos`** (≈20 min) — RF: RF-3
  - 0 → 0; 1–29 → 1; 30–59 → 2; 60–119 → 3; 120+ → 4.
  - Hecho cuando: los tests cubren exactamente 0, 1, 29, 30, 59, 60, 119, 120 y 121.

- [x] **T-15 · `formatearTotalDia` y `formatearFechaLarga`** (≈25 min) — RF: RF-5
  - «Sin sesión», «45 min», «1 h», «1 h 30 min»; fecha «3 de diciembre de 2026».
  - Hecho cuando: los tests cubren 0, 45, 60, 90 y una fecha con mes y año.

- [x] **T-16 · `resumirDia`** (≈25 min) — RF: RF-2, RF-5
  - Suma minutos del día; futuro con `minutosTotales: null` y sin temas; sin sesiones → 0.
  - Hecho cuando: los tests suman varias sesiones, devuelven 0 sin sesiones y `null` para un día futuro.

- [x] **T-17 · `describirDia`** (≈25 min) — RF: RF-1, RF-5, NFR-2
  - Nombre accesible con fecha, «hoy», total y temas, «sin sesión» o «día futuro».
  - Hecho cuando: los tests cubren día con sesiones, día sin sesión, hoy y futuro, y el texto no depende del color.

- [x] **T-18 · `construirMapa`** (≈30 min) — RF: RF-1…RF-6
  - Modelo con ventana, 7 filas × 12 celdas, etiquetas y nombres accesibles; ignora inválidas, futuras y fuera de ventana.
  - Hecho cuando: con `hoy = "2026-12-03"` los tests devuelven 84 celdas, 7 filas de 12, la celda de hoy marcada, los futuros con `null`, y dos llamadas con el mismo `hoy` dan el mismo resultado.

## Fase 4 — Núcleo puro: almacenamiento y respaldo

- [x] **T-19 · `parsearDiarioGuardado`** (≈30 min) — RF: RF-7
  - Estados `vacio`, `legible`, `no-legible`; separa `todas` y `visibles`; conserva `crudo`.
  - Hecho cuando: los tests cubren `null`, `""`, `[]`, JSON inválido, objeto suelto y mezcla de válidas e inválidas, y `todas` conserva las inválidas.

- [x] **T-20 · `siguienteClaveRespaldo`** (≈20 min) — RF: RF-7
  - Primera clave libre: `…-respaldo`, `…-respaldo-1`, `…-respaldo-2`.
  - Hecho cuando: los tests devuelven la base sin respaldos, la siguiente libre con huecos y no repiten claves.

- [x] **T-21 · `serializarRespaldo` y `contarSesionesVisibles`** (≈20 min) — RF: RF-8
  - JSON con todas las sesiones, incluidas inválidas; recuento de visibles.
  - Hecho cuando: los tests hacen ida y vuelta con `parsearTextoRespaldo` y el recuento coincide con las válidas.

- [x] **T-22 · `parsearTextoRespaldo`** (≈30 min) — RF: RF-8
  - Acepta array con al menos un registro reconocible; array vacío válido; rechaza JSON inválido y arrays sin registros; devuelve recuentos.
  - Hecho cuando: los tests cubren formato actual, antiguo, mixto, inválido, vacío y un archivo con inválidos, y `cantidadVisibles + cantidadInvalidas = registros.length`.

- [x] **T-23 · `construirExportacion`** (≈25 min) — RF: RF-8
  - JSON con todas las sesiones; datos no legibles → `.txt` con el contenido original; nombre de archivo con fecha.
  - Hecho cuando: los tests comprueban `tipoMime` y extensión en ambos casos y que el `.txt` conserva el texto original.

## Fase 5 — `app.js`: datos seguros

- [x] **T-24 · `leerDiario` y `guardarSesiones`** (≈30 min) — RF: RF-7
  - `leerDiario` añade `no-disponible` si `localStorage` falla; `guardarSesiones` guarda siempre `todas`.
  - Hecho cuando: los tests manuales en consola muestran `no-disponible` al bloquear el almacenamiento y nunca se re-guarda solo `visibles`.

- [x] **T-25 · `asegurarRespaldo` y `descargarArchivo`** (≈25 min) — RF: RF-7, RF-8
  - Copia el contenido original en la primera clave libre; descarga con `Blob` y `URL.createObjectURL`.
  - Hecho cuando: dos respaldos seguidos crean claves distintas y el archivo descargado conserva el contenido.

- [x] **T-26 · `guardarSesion` con bloqueo y respaldo** (≈30 min) — RF: RF-7
  - Si no se puede leer → avisa y no guarda; si no es legible → respalda o bloquea; si falla el guardado → avisa y conserva el formulario.
  - Hecho cuando: con datos corruptos se crea respaldo antes de guardar, y sin respaldo posible no se escribe nada.

- [x] **T-27 · Normalización al cargar sin perder inválidas** (≈25 min) — RF: RF-2, RF-7
  - Normaliza registros antiguos en memoria y re-guarda `todas`; si falla el re-guardado, sigue mostrando y avisa.
  - Hecho cuando: tras cargar con un registro antiguo válido y uno inválido, ambos siguen en `localStorage` y solo el válido se muestra.

- [x] **T-28 · `renderizarTodo` base (métricas y lista)** (≈30 min) — RF: RF-7
  - Métricas y lista existentes se calculan solo con `visibles`; aún sin mapa.
  - Hecho cuando: la aplicación actual funciona igual con datos válidos y las inválidas no alteran racha, semana ni mes.

## Fase 6 — Interfaz: estructura y estilos

- [x] **T-29 · Estructura en `index.html`** (≈30 min) — RF: RF-1, RF-4, RF-5, RF-7, RF-8
  - Sección `.tarjeta.mapa-calor`, leyenda, `#detalle-dia`, `#aviso-datos`, sección de respaldo y `heatmap.js` antes de `app.js`.
  - Hecho cuando: la página carga sin errores y todos los contenedores y botones existen en el DOM.

- [x] **T-30 · CSS de cuadrícula y responsive** (≈30 min) — RF: RF-1, NFR-1
  - 7 filas × 12 columnas, celdas cuadradas, etiquetas alineadas y `.mapa-desplazable`.
  - Hecho cuando: a 375 px se ven las 12 columnas sin scroll horizontal de página ni mapa y a 1280 px se ve centrado.

- [x] **T-31 · CSS de niveles, anillo y foco** (≈30 min) — RF: RF-3, NFR-5
  - `nivel-0…4`, anillo interior de hoy, foco exterior y `prefers-reduced-motion`.
  - Hecho cuando: los cinco estados se distinguen en gris, el anillo se ve sobre los cinco y el foco no se confunde con él.

- [x] **T-32 · Render de la cuadrícula** (≈30 min) — RF: RF-1, RF-3
  - Genera filas y celdas desde el modelo con `data-fecha`, `nivel-N`, anillo de hoy y `tabindex` (hoy = 0).
  - Hecho cuando: el DOM tiene 7 filas × 12 celdas, cada una con su fecha y nivel, y solo hoy tiene `tabindex="0"`.

- [x] **T-33 · Render de etiquetas de mes y día** (≈25 min) — RF: RF-1
  - Etiquetas `aria-hidden` alineadas con las columnas y los siete días.
  - Hecho cuando: con `hoy = "2026-12-03"` se leen `sep`, `oct`, `nov`, `dic` sobre las columnas 0, 2, 7 y 11 y `dom`…`sáb` en las filas.

- [x] **T-34 · Leyenda y texto de ayuda** (≈20 min) — RF: RF-4
  - Cinco estados con muestra y texto, más «Más intensidad = más minutos estudiados.».
  - Hecho cuando: la leyenda se ve con el mapa vacío y cada muestra tiene su etiqueta de texto.

## Fase 7 — Detalle y accesibilidad

- [x] **T-35 · Detalle con puntero (globo)** (≈30 min) — RF: RF-5
  - Globo de máximo 320 px, volteo y ajuste a la ventana, scroll interno, cierre al salir de celda y globo.
  - Hecho cuando: al pasar por celdas de los cuatro bordes el globo no se sale y se mantiene al entrar en él.

- [x] **T-36 · Detalle táctil (tarjeta inferior)** (≈30 min) — RF: RF-5
  - Tarjeta inferior de máximo 480 px, botón «Cerrar» y cierre al tocar fuera.
  - Hecho cuando: en emulación táctil se abre al tocar, se cierra con «Cerrar» y al tocar fuera, y cambia al tocar otro día.

- [x] **T-37 · Teclado y foco** (≈30 min) — RF: RF-5, NFR-2
  - Flechas sin envolver, Inicio/Fin por fila, Escape cierra y devuelve el foco, una sola parada de tabulación.
  - Hecho cuando: se recorre todo el mapa solo con teclado, el foco es visible y Escape cierra el detalle.

- [x] **T-38 · ARIA del mapa y las celdas** (≈25 min) — RF: RF-1, RF-5, NFR-2
  - `role="grid"`, `row`, `gridcell`, `aria-rowindex`/`aria-colindex`, `aria-label` desde `describirDia` y `role="dialog"` en el detalle.
  - Hecho cuando: el lector de pantalla anuncia fecha, hoy, total/temas o «día futuro» y la cuadrícula se recorre por filas y columnas.

## Fase 8 — Actualización automática

- [x] **T-39 · Disparadores de actualización** (≈30 min) — RF: RF-6
  - Guardado, `visibilitychange`, `focus`, `storage` y temporizador de medianoche.
  - Hecho cuando: registrar una sesión actualiza el mapa sin recargar, y cambiar el reloj o la pestaña también lo actualiza.

- [x] **T-40 · Conservar foco y detalle al re-renderizar** (≈30 min) — RF: RF-6
  - Mantiene la celda enfocada si existe; si no, enfoca hoy; actualiza o cierra el detalle según la ventana.
  - Hecho cuando: tras registrar una sesión la celda enfocada sigue enfocada y el detalle abierto se actualiza o se cierra al salir de la ventana.

## Fase 9 — Respaldo e importación en la interfaz

- [x] **T-41 · Exportar historial** (≈30 min) — RF: RF-7, RF-8
  - Descarga JSON con `todas`; con datos no legibles ofrece `.txt` original y respaldo local si existe.
  - Hecho cuando: el archivo descargado contiene todas las sesiones, incluidas inválidas, y el caso corrupto descarga el original.

- [x] **T-42 · Importar respaldo** (≈30 min) — RF: RF-8
  - Valida, confirma con recuentos, reemplaza solo tras confirmar y conserva el original si no es legible.
  - Hecho cuando: archivo válido pide confirmación y reemplaza; archivo inválido o cancelación dejan el historial intacto.

- [x] **T-43 · Aviso de datos y bloqueo en la interfaz** (≈25 min) — RF: RF-7
  - `#aviso-datos` con `role="alert"` y mensajes `role="status"` para resultados.
  - Hecho cuando: con datos corruptos se ve el aviso, el guardado queda bloqueado si no hay respaldo y el mensaje desaparece al restaurar.

## Fase 10 — Verificación y cierre

- [x] **T-44 · `node --test` completo** (≈20 min) — RF: NFR-6
  - Toda la lógica cubierta por la tabla de pruebas del plan.
  - Hecho cuando: `node --test` termina con 0 fallos y cubre ventana, suma, umbrales, hoy/futuros, temas, inválidos y registros antiguos.

- [x] **T-45 · Verificación manual en Edge** (≈30 min) — RF: todos
  - 375 px y escritorio, consola limpia, contraste y grises, teclado, táctil, guardado corrupto e importación real.
  - Hecho cuando: no hay errores en consola y se cumplen los criterios de finalización de la spec.

- [x] **T-46 · Actualizar `MEMORY.md`** (≈10 min) — RF: —
  - Estado final, decisiones y errores a evitar.
  - Hecho cuando: `MEMORY.md` refleja el mapa implementado y no supera ~50 líneas.

## Correspondencia con las prioridades de la spec

| Prioridad (spec §5) | Tareas |
|---|---|
| 5.1 Respaldo de datos no legibles | T-19, T-20, T-24, T-25, T-26, T-43 |
| 5.2 Sesiones inválidas en la lista | T-09, T-19, T-27, T-28 |
| 5.3 Futuros en el historial | T-16, T-18, T-39, T-40 |
| 5.4 Exportación e importación JSON | T-21, T-22, T-23, T-41, T-42 |
