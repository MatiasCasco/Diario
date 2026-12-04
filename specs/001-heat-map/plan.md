# Plan técnico — Mapa de calor de estudio

Plan de implementación de `specs/001-heat-map/spec.md`. No contiene código ejecutable: define archivos, contratos, algoritmo, pintado, decisiones y pruebas.

## 0. Cumplimiento de la constitución

- **Simplicidad:** HTML, CSS y JS puros; sin dependencias, bundler ni `type="module"`; funciona con `file://`.
- **La spec manda:** solo se implementa RF-1…RF-8. Cualquier duda nueva se para y se pregunta.
- **Lógica separada:** los cálculos viven en `heatmap.js`, sin DOM ni `localStorage`, y reciben `hoy` como parámetro.
- **Tests como puerta:** `node --test`, sin paquetes; no se avanza con tests en rojo.
- **Datos sagrados:** fechas locales, compatibilidad con claves antiguas, respaldo y conservación de registros inválidos.
- **Idioma:** interfaz y documentación en español; identificadores y variables en español para no mezclar con el código existente. Es una excepción consciente a la regla de idioma de la constitución, aprobada por el usuario (ver D-12).

## 1. Archivos

| Archivo | Acción | Responsabilidad | RF |
|---|---|---|---|
| `heatmap.js` | Crear | Núcleo puro: fechas, ventana, normalización, agregación, niveles, etiquetas, detalle y validación de respaldos. Sin DOM ni `localStorage`. Exporta `window.MapaCalor` en navegador y `module.exports` en Node. | RF-1…RF-8 |
| `heatmap.test.js` | Crear | Pruebas de `node --test` sobre el núcleo puro. | NFR-6 |
| `index.html` | Modificar | Sección del mapa, leyenda, contenedor de detalle, sección de respaldo, aviso de datos y carga de `heatmap.js` antes de `app.js`. | RF-1, RF-4, RF-5, RF-7, RF-8 |
| `styles.css` | Modificar | Cuadrícula 12×7, niveles, anillo de hoy, foco, leyenda, globo/tarjeta, responsive y respaldo. | RF-1, RF-3, RF-4, RF-5, NFR-1, NFR-5 |
| `app.js` | Modificar | Lectura/escritura segura, respaldo, exportación/importación, render del mapa, eventos, foco y detalle. | RF-1…RF-8 |
| `MEMORY.md` | Modificar | Estado y decisiones al terminar. | — |
| `specs/001-heat-map/plan.md` | Crear | Este documento. | — |

No se crean `package.json`, servidor, módulos ES ni dependencias.

## 2. Arquitectura y flujo

- `heatmap.js`: cálculos puros y deterministas. No lee reloj, DOM ni almacenamiento.
- `app.js`: orquesta. Obtiene `hoy = fechaLocalISO(new Date())`, lee el diario, llama a `MapaCalor.construirMapa(visibles, hoy)` y pinta. Solo escribe en guardados, importaciones y normalización.
- `index.html`: contenedores semánticos, sin lógica.
- `styles.css`: presentación y estados.

```
localStorage → leerDiario() → { estado, todas, visibles, crudo }
                                   ├─ visibles → construirMapa(visibles, hoy) → modelo → pintar
                                   └─ todas/crudo → exportar / respaldar
submit/import → validar → guardar todas → leerDiario() → renderizarTodo()
```

## 3. Funciones puras

### 3.1 Fechas y ventana (reciben `hoy` cuando aplica)

| Función | Salida | RF |
|---|---|---|
| `fechaLocalISO(fecha)` | `"AAAA-MM-DD"` con componentes locales; nunca `toISOString()`. | RF-1 |
| `parsearFechaISO(iso)` | `Date` local a mediodía o `null`; nunca `new Date("AAAA-MM-DD")`. | RF-1 |
| `esFechaISOValida(valor)` | `true` si existe en el calendario local y tiene el formato exacto. | RF-2 |
| `sumarDias(iso, n)` | Fecha local desplazada `n` días. | RF-1 |
| `inicioDeSemana(iso)` | Domingo de esa semana. | RF-1 |
| `indiceDiaSemana(iso)` | `0` domingo … `6` sábado. | RF-1 |
| `obtenerVentana(hoy)` | `{ inicio, fin }`: domingo de hace 11 semanas y sábado de la semana actual. | RF-1 |
| `listarFechasVentana(hoy)` | 84 fechas ISO, de `inicio` a `fin`. | RF-1 |
| `obtenerEtiquetasMes(hoy)` | `[{ columna, etiqueta }]` según la regla de RF-1. | RF-1 |
| `obtenerDiaCorto(index)` | `"dom"`, `"lun"`, … `"sáb"`. | RF-1 |
| `obtenerMesCorto(iso)` | `"ene"`, `"feb"`, … `"dic"`. | RF-1 |
| `formatearFechaLarga(iso)` | `"3 de diciembre de 2026"`. | RF-5 |

### 3.2 Sesiones y agregación

| Función | Salida | RF |
|---|---|---|
| `normalizarSesion(registro)` | Objeto con las claves guardadas `date/topic/minutes`; convierte `fecha/tema/minutos` a esas claves sin duplicarlas, conserva otras claves y deja intactos los valores no objeto. | RF-2, RF-7 |
| `normalizarMinutos(valor)` | Entero positivo seguro o `null`; acepta solo números enteros o cadenas de dígitos tras recortar espacios. | RF-2 |
| `esSesionValida(sesion)` | `true` si fecha real, tema no vacío y minutos válidos; rechaza `null`, arrays y no objetos. | RF-2 |
| `minutosSesion(sesion)` | Minutos numéricos de una sesión válida. | RF-2 |
| `ordenarSesionesRecientesPrimero(sesiones)` | Orden estable por fecha descendente; conserva el orden de almacenamiento en empates. | RF-5 |
| `normalizarTema(tema)` | Recorta extremos y colapsa espacios internos; conserva tildes; no texto → cadena vacía. | RF-5 |
| `deduplicarTemas(sesiones)` | Temas únicos, sin distinguir mayúsculas, conservando la primera variante. | RF-5 |
| `resumirDia(sesiones, fecha, hoy)` | `{ esFuturo, minutosTotales, temas, nivel }`; futuro = `minutosTotales: null` y sin temas. | RF-2, RF-5 |
| `construirMapa(sesiones, hoy)` | Modelo completo: ventana, filas, celdas, etiquetas y nombres accesibles. | RF-1…RF-6 |

### 3.3 Niveles y detalle

| Función | Salida | RF |
|---|---|---|
| `nivelPorMinutos(minutos)` | `0` si 0; `1` 1–29; `2` 30–59; `3` 60–119; `4` 120+. | RF-3 |
| `formatearTotalDia(total)` | `"Sin sesión"`, `"45 min"`, `"1 h"` o `"1 h 30 min"`. | RF-5 |
| `describirDia(celda)` | Nombre accesible con fecha, «hoy», total/temas, «sin sesión» o «día futuro». | RF-1, RF-5, NFR-2 |

### 3.4 Almacenamiento y respaldo (puros sobre cadenas/arrays)

| Función | Salida | RF |
|---|---|---|
| `parsearDiarioGuardado(crudo)` | `{ estado, todas, visibles, crudo }`; `estado`: `vacio`, `legible`, `no-legible`. | RF-7 |
| `siguienteClaveRespaldo(clavesExistentes)` | Primera clave libre: `…-respaldo`, `…-respaldo-1`, `…`. | RF-7 |
| `construirExportacion(diario, hoy)` | `{ texto, tipoMime, nombreArchivo }`; datos no legibles → `.txt` con el contenido original. | RF-8 |
| `serializarRespaldo(registros)` | JSON con todas las sesiones, incluidas inválidas. | RF-8 |
| `parsearTextoRespaldo(texto)` | `{ valido, registros, cantidadVisibles, cantidadInvalidas }` o `{ valido: false, error }`. | RF-8 |
| `contarSesionesVisibles(registros)` | Número de registros que se mostrarán. | RF-8 |

`leerDiario`, `asegurarRespaldo`, `guardarSesiones`, `descargarArchivo` y `confirm` son impuras y viven en `app.js`. `leerDiario` añade el estado `no-disponible` cuando `localStorage` no se puede leer; `parsearDiarioGuardado` solo distingue `vacio`, `legible` y `no-legible`.

`parsearTextoRespaldo` acepta el archivo si es un array y al menos un elemento es un objeto con alguna clave esperada (`date`/`fecha`, `topic`/`tema`, `minutes`/`minutos`). Un array vacío es válido y restaura un historial vacío; un array no vacío sin ningún registro reconocible se rechaza. Los registros inválidos se conservan en `registros` y solo se descuentan de `cantidadVisibles`.

## 4. Algoritmo en pseudocódigo

Los nombres de funciones son los identificadores reales (español), igual que las variables locales. Todo `heatmap.js` se envuelve en una IIFE para no colisionar con funciones homónimas de `app.js`; solo se expone `MapaCalor`.

Las claves guardadas siguen siendo `date`, `topic` y `minutes` (formato de `localStorage` que no se cambia); el código las lee con esos nombres.

### 4.1 Ventana

```
FUNCIÓN obtenerVentana(hoy):
  domingo = inicioDeSemana(hoy)
  inicio = sumarDias(domingo, -77)
  fin = sumarDias(domingo, 6)
  DEVOLVER { inicio, fin }

FUNCIÓN listarFechasVentana(hoy):
  inicio = obtenerVentana(hoy).inicio
  DEVOLVER 84 fechas: sumarDias(inicio, i) para i = 0..83
```

### 4.2 Modelo del mapa

```
FUNCIÓN construirMapa(sesiones, hoy):
  { inicio, fin } = obtenerVentana(hoy)
  fechas = listarFechasVentana(hoy)

  validas = []
  PARA CADA registro EN sesiones:
    sesion = normalizarSesion(registro)
    SI esSesionValida(sesion) Y sesion.date >= inicio Y sesion.date <= fin:
      validas.push(sesion)

  celdas = []
  PARA i EN 0..83:
    fecha = fechas[i]
    resumen = resumirDia(validas, fecha, hoy)
    celda = {
      fecha: fecha,
      diaSemana: indiceDiaSemana(fecha),
      semana: floor(i / 7),
      esHoy: fecha == hoy,
      esFuturo: resumen.esFuturo,
      minutosTotales: resumen.minutosTotales,
      nivel: resumen.nivel,
      temas: resumen.temas
    }
    celda.nombreAccesible = describirDia(celda)
    celdas.push(celda)

  filas = 7 filas (domingo…sábado), cada una con sus 12 celdas
  DEVOLVER { hoy, inicio, fin, filas, celdas, etiquetasMes: obtenerEtiquetasMes(hoy), etiquetasDia }
```

```
FUNCIÓN resumirDia(sesiones, fecha, hoy):
  SI fecha > hoy:
    DEVOLVER { esFuturo: true, minutosTotales: null, temas: [], nivel: 0 }

  total = 0
  delDia = []
  PARA CADA sesion EN sesiones:
    SI sesion.date == fecha:
      total += minutosSesion(sesion)
      delDia.push(sesion)

  ordenadas = ordenarSesionesRecientesPrimero(delDia)
  temas = deduplicarTemas(ordenadas)
  DEVOLVER { esFuturo: false, minutosTotales: total, temas, nivel: nivelPorMinutos(total) }
```

```
FUNCIÓN deduplicarTemas(sesiones):
  vistos = conjunto vacío
  temas = []
  PARA CADA sesion EN sesiones:
    tema = normalizarTema(sesion.topic)
    clave = tema.toLowerCase()
    SI tema != "" Y clave NO está en vistos:
      vistos.add(clave)
      temas.push(tema)
  DEVOLVER temas
```

### 4.3 Etiquetas de mes

```
FUNCIÓN obtenerEtiquetasMes(hoy):
  fechas = listarFechasVentana(hoy)
  etiquetas = []

  PARA columna EN 0..11:
    dias = fechas[columna*7 .. columna*7+6]
    primero = primer día de dias cuyo díaDelMes == 1
    SI primero:
      etiquetas.push({ columna: columna, etiqueta: obtenerMesCorto(primero) })

  mesInicial = obtenerMesCorto(fechas[0])
  primeraColumna = fechas[0..6]
  hayOtroInicio = algún día de primeraColumna con díaDelMes == 1
                  y obtenerMesCorto(día) != mesInicial

  SI NO hayOtroInicio Y NO hay etiqueta en columna 0:
    etiquetas.push({ columna: 0, etiqueta: mesInicial })

  ordenar etiquetas por columna
  DEVOLVER etiquetas
```

Cada etiqueta ocupa desde su columna hasta la anterior a la siguiente etiqueta (la última, hasta la columna 11).

### 4.4 Detalle de un día

```
FUNCIÓN describirDia(celda):
  SI celda.esFuturo:
    DEVOLVER formatearFechaLarga(celda.fecha) + ", día futuro"

  partes = [formatearFechaLarga(celda.fecha)]
  SI celda.esHoy: partes.push("hoy")
  SI celda.minutosTotales == 0:
    partes.push("sin sesión")
  SINO:
    partes.push(formatearTotalDia(celda.minutosTotales))
    SI celda.temas no está vacío:
      partes.push("temas: " + celda.temas.join(", "))
  DEVOLVER partes.join(", ")
```

### 4.5 Actualización (RF-6)

```
FUNCIÓN renderizarTodo():
  hoy = fechaLocalISO(new Date())
  diario = leerDiario()
  pintar métricas y lista con diario.visibles
  modelo = construirMapa(diario.visibles, hoy)
  pintar mapa con modelo
  SI había foco en una celda:
    conservar su fecha si sigue existiendo; si no, enfocar hoy
  SI el foco estaba en el formulario u otro control, no se toca
  SI había detalle abierto:
    actualizarlo si su fecha sigue en la ventana; si no, cerrarlo
  mostrar aviso de datos según diario.estado
```

Disparadores: guardado correcto, `visibilitychange` visible, `focus` de ventana, evento `storage` de la clave y temporizador de medianoche.

### 4.6 Guardado, respaldo e importación

```
FUNCIÓN guardarSesion(nueva):
  diario = leerDiario()
  SI diario.estado == "no-disponible":
    avisar y no guardar

  SI diario.estado == "no-legible":
    respaldo = asegurarRespaldo(diario.crudo)
    SI respaldo falla:
      avisar y no guardar
    nuevas = [nueva]
  SINO:
    nuevas = diario.todas + [nueva]

  SI guardarSesiones(nuevas) falla:
    avisar; el formulario conserva lo escrito
  SINO:
    renderizarTodo()

Si la normalización de registros antiguos no se puede re-guardar al cargar, se sigue mostrando con los datos en memoria y se avisa; no se pierde nada.
```

```
FUNCIÓN importarRespaldo(texto):
  resultado = parsearTextoRespaldo(texto)
  SI NO resultado.valido:
    avisar; no cambiar nada

  diario = leerDiario()
  SI diario.estado == "no-disponible":
    avisar; no cambiar nada

  confirmar con "resultado.registros.length registros, resultado.cantidadVisibles visibles; se reemplazará el historial"
  SI se cancela: no cambiar nada

  SI diario.estado == "no-legible":
    SI asegurarRespaldo(diario.crudo) falla: avisar y no importar

  SI guardarSesiones(resultado.registros) falla:
    avisar; el historial actual no cambia
  SINO:
    renderizarTodo(); avisar resultado
```

## 5. Pintado en la interfaz

### 5.1 Estructura

```
sección .tarjeta.mapa-calor (aria-labelledby)
├─ h2 «Constancia»
├─ div .mapa-desplazable
│  ├─ div .mapa-meses (aria-hidden)       ← etiquetas de mes
│  └─ div .mapa-cuerpo
│     ├─ div .mapa-dias (aria-hidden)     ← dom…sáb
│     └─ div .mapa-cuadricula (role=grid, aria-label)
│        └─ 7 × div .mapa-fila (role=row)
│           └─ 12 × div .mapa-celda (role=gridcell, tabindex)
├─ p .mapa-ayuda «Más intensidad = más minutos estudiados.»
└─ ul .mapa-leyenda (5 estados con texto)
```

El detalle (`#detalle-dia`) se añade a `body` para que ningún contenedor lo recorte. La sección de respaldo va después del mapa: título, texto breve, botones «Exportar historial» e «Importar respaldo», input de archivo oculto y mensaje de estado. El aviso de datos (`#aviso-datos`, `role="alert"`) va antes del resumen.

### 5.2 Cuadrícula y responsive (RF-1, NFR-1)

- `.mapa-cuerpo` en dos columnas: etiquetas de día y cuadrícula.
- `.mapa-fila` con 12 columnas `minmax(0, 1fr)`; celdas con `aspect-ratio: 1`.
- Etiquetas de mes alineadas con las columnas mediante el mismo ancho de etiqueta y el mismo hueco.
- A 375 px caben las 12 columnas; sin scroll horizontal de página ni mapa.
- Con zoom, `.mapa-desplazable` permite desplazamiento horizontal interno; la página nunca desborda.
- Etiquetas de 12 px como mínimo.

### 5.3 Estados visuales (RF-3, NFR-5)

- Clases `nivel-0` … `nivel-4`; `nivel-0` sin relleno.
- Cuatro tonos de lima con luminosidad decreciente; el nivel 1 es el más claro que aún cumple 3:1 contra el fondo de la tarjeta. Verificar contraste antes de cerrar.
- Anillo de hoy interior: `inset 0 0 0 2px papel` + `inset 0 0 0 4px tinta`; visible sobre los cinco estados.
- Foco: `outline` exterior de 2 px, separado del anillo.
- Futuro: mismo aspecto que `nivel-0`; el nombre accesible lo distingue.
- Sin animación de entrada; transiciones ≤120 ms y respeto a `prefers-reduced-motion`.

### 5.4 Leyenda (RF-4)

- Cinco elementos con muestra y texto: «Sin sesión», «1–29 min», «30–59 min», «60–119 min», «120 min o más».
- Texto «Más intensidad = más minutos estudiados.»
- Visible también con el mapa vacío; no depende solo del color.

### 5.5 Detalle (RF-5)

- Un único elemento `role="dialog"`, `aria-modal="false"`, etiquetado por la fecha.
- Puntero: globo de máximo 320 px junto a la celda; se coloca arriba/abajo/izquierda/derecha según espacio y se limita a la ventana; scroll interno si no cabe.
- Con puntero, el globo se mantiene mientras el puntero esté sobre la celda o sobre el globo; se usa `relatedTarget` o un cierre breve para cruzar el hueco y se cierra al salir de ambos.
- Táctil (`hover: none` o `pointer: coarse`): tarjeta inferior fija, máximo 480 px, centrada, con botón «Cerrar» y cierre al tocar fuera.
- Teclado: el detalle sigue al foco, se cierra al salir del mapa o con Escape, y Escape devuelve el foco a la celda.
- Temas en líneas propias, como texto, sin minutos individuales por tema; nunca se interpreta marcado.
- Al cambiar de día se reemplaza el contenido.

### 5.6 Teclado y accesibilidad (RF-1, RF-5, NFR-2)

- Una sola parada de tabulación: la celda de hoy (`tabindex="0"`); el resto `-1`.
- Las celdas futuras también participan del recorrido y anuncian «día futuro».
- Flechas: izquierda/derecha cambian de semana; arriba/abajo cambian de día; sin envolver.
- Inicio/Fin: primera/última columna de la fila actual.
- Escape: cierra el detalle.
- `aria-label` por celda con fecha, «hoy» si corresponde, total y temas, «sin sesión» o «día futuro».
- `aria-rowindex`/`aria-colindex` para orientar al lector de pantalla.
- Etiquetas de mes y día `aria-hidden` (la fecha completa ya está en cada celda).

### 5.7 Respaldo (RF-7, RF-8)

- «Exportar historial» descarga JSON con `todas` (incluidas inválidas).
- Si el diario no es legible: «Descargar datos originales» (`.txt`) y, si existe, «Descargar respaldo local».
- «Importar respaldo» abre el selector, valida con `parsearTextoRespaldo` y confirma con recuentos antes de reemplazar.
- Cancelar, archivo inválido o fallo de guardado no cambian el historial.
- Mensajes en `role="status"` para el resultado y `role="alert"` para errores.

## 6. Decisiones técnicas

| Decisión | Por qué | Alternativa descartada |
|---|---|---|
| **D-1** `heatmap.js` separado y puro | Permite `node --test` sin DOM y cumple la constitución. | Lógica dentro de `app.js`: obliga a simular DOM y mezcla responsabilidades. |
| **D-2** Exportación UMD mínima (`window.MapaCalor` + `module.exports`) | Un solo archivo funciona con `file://` y en Node. | Módulos ES: fallan con `file://`; duplicar lógica: se desincroniza. |
| **D-3** Filas = días, columnas = semanas | Coincide con RF-1 y con Inicio/Fin «primera/última de la misma fila». | Auto-flow por columnas: confunde la semántica de fila y el teclado. |
| **D-4** `tabindex` móvil (roving) | Una sola parada de tabulación, como exige RF-5. | `tabindex="0"` en las 84 celdas: 84 paradas y mala experiencia. |
| **D-5** Futuro con `minutosTotales: null` | «No se calcula total» (RF-2) y no se confunde con 0 real. | Usar 0: mezcla futuro con «sin sesión». |
| **D-6** Fechas con constructores locales y mediodía | Evita el desplazamiento UTC y los bordes de cambio de hora. | `new Date("AAAA-MM-DD")` o `toISOString()`: desplazan el día. |
| **D-7** Respaldo en claves numeradas | Un contenido corrupto nuevo no pisa el respaldo anterior. | Una sola clave: el segundo guardado destruye el primer respaldo. |
| **D-8** Exportar datos no legibles como `.txt` | Conserva los bytes originales sin reinterpretarlos. | Envolver en JSON: altera el original y puede fallar al parsear. |
| **D-9** Importar reemplaza, no fusiona | «Restaurar un respaldo» (RF-8) y confirmación explícita. | Fusionar: ambigüedad de duplicados y conflictos. |
| **D-10** DOM accesible, no canvas | Cada celda tiene foco, nombre accesible y eventos. | Canvas: no expone celdas ni teclado sin trabajo extra. |
| **D-11** Detalle en `body` con `position: fixed` | Evita recortes por `overflow` y permite voltear/clamp. | Detalle dentro de la tarjeta: se recorta y complica el scroll. |
| **D-12** Identificadores y variables en español | Coherencia con el código existente y el enfoque didáctico; evita mezclar idiomas. | Inglés: cumple literalmente la constitución, pero deja dos estilos en el mismo proyecto y confunde a quien empieza. |
| **D-13** `window.confirm` para importar | Simple, sin dependencias, suficiente para confirmar. | Diálogo propio: más código y estados que mantener. |
| **D-14** Actualización por eventos + temporizador | Cubre medianoche, pestaña oculta y otras pestañas. | Solo `setInterval`: gasta y falla tras suspensión. |
| **D-15** Deduplicar temas con `toLowerCase` y espacios normalizados | Conserva tildes y cumple RF-5. | `localeCompare` sensible a mayúsculas: no agrupa «Álgebra»/«álgebra». |
| **D-16** IIFE en `heatmap.js` | Evita colisiones globales con funciones homónimas de `app.js` y expone solo `MapaCalor`. | Declaraciones globales: `normalizarSesion`, `guardarSesiones`, etc. se pisarían entre archivos. |

## 7. Estrategia de pruebas con `node --test`

- Archivo `heatmap.test.js`; se ejecuta con `node --test` desde la raíz.
- Sin dependencias: `node:test` y `node:assert/strict`.
- `heatmap.js` exporta con `module.exports` cuando existe `module`; en navegador usa `window.MapaCalor`.
- Fecha fija de referencia: `hoy = "2026-12-03"` (jueves). Ventana esperada: `2026-09-13` (domingo) a `2026-12-05` (sábado), 84 días. Etiquetas: `sep@0`, `oct@2`, `nov@7`, `dic@11`.

| Bloque | Casos | RF |
|---|---|---|
| Ventana | inicio/fin, 84 celdas, orden domingo→sábado, hoy y futuros, borde inicial y final | RF-1 |
| Etiquetas | ventana normal, inicio de mes en columna 0, mes inicial omitido, cruce de año | RF-1 |
| Minutos | suma por día, 0 sin sesiones, futuro `null`, fecha/hora local | RF-2 |
| Validez | fechas imposibles, temas vacíos, minutos booleanos/arrays/objetos/decimales/0/negativos, cadenas de dígitos | RF-2 |
| Compatibilidad | claves antiguas, claves mixtas, registros inválidos conservados, no mutación de entrada | RF-2, RF-7 |
| Niveles | 0, 1, 29, 30, 59, 60, 119, 120, 121 | RF-3 |
| Detalle | formatos de total, fecha larga, orden de temas, deduplicación, tildes, futuro, nombre accesible | RF-5 |
| Determinismo | mismo `hoy` → mismo modelo; otro `hoy` → otra ventana | RF-6, NFR-7 |
| Almacenamiento | `null`, `""`, `[]`, JSON inválido, objeto, mixto; `siguienteClaveRespaldo` | RF-7 |
| Respaldo | exportar válido/no legible, serializar, parsear válido/antiguo/mixto/inválido/vacío, recuentos | RF-8 |

Comprobaciones manuales en navegador (no unitarias): 375 px sin desbordamiento, contraste y escala de grises, anillo/foco, globo y tarjeta táctil, teclado, consola sin errores, guardado con datos corruptos, bloqueo sin respaldo, importación real y cancelación.

**Puerta:** primero tests en rojo, luego lógica hasta verde; después interfaz. No se considera terminado si `node --test` falla.

## 8. Trazabilidad RF → plan

| RF | Lógica | Interfaz | Pruebas |
|---|---|---|---|
| RF-1 | `obtenerVentana`, `listarFechasVentana`, `obtenerEtiquetasMes`, `construirMapa` | cuadrícula, etiquetas, anillo de hoy, 375 px | ventana, etiquetas, hoy/futuro, manual 375 |
| RF-2 | `normalizarSesion`, `normalizarMinutos`, `esSesionValida`, `resumirDia` | celdas y totales | suma, validez, compatibilidad, bordes |
| RF-3 | `nivelPorMinutos` | clases `nivel-0…4` | umbrales 0/1/29/30/59/60/119/120+ |
| RF-4 | — | leyenda de cinco estados | manual visual y contraste |
| RF-5 | `formatearTotalDia`, `formatearFechaLarga`, `deduplicarTemas`, `describirDia` | globo, tarjeta, teclado, ARIA | formatos, orden, dedup, futuro, nombres |
| RF-6 | `construirMapa(sesiones, hoy)` | `renderizarTodo`, eventos, foco, detalle | determinismo, manual de actualización |
| RF-7 | `parsearDiarioGuardado`, `siguienteClaveRespaldo` | aviso, bloqueo, exportar original | estados, respaldo, inválidos |
| RF-8 | `parsearTextoRespaldo`, `serializarRespaldo`, `construirExportacion` | botones, input, confirmación | válido/inválido/mixto, recuentos, round-trip |

## 9. Riesgos y cuidados

- No usar `toISOString()` ni `new Date("AAAA-MM-DD")`; probar 29 de febrero y cambios de mes/año.
- No re-guardar `visibles`: siempre `todas`, para no borrar inválidas.
- No sobrescribir respaldos: usar la primera clave libre.
- No perder el foco ni el detalle al re-renderizar; recordar `data-fecha` y la fecha consultada.
- No añadir escrituras desde el mapa: solo `app.js` escribe y solo tras acciones explícitas o normalización.
- Verificar contraste real de los cinco estados y del anillo; el nivel 1 puede requerir un tono más oscuro del previsto.
- Probar el detalle en los bordes de la ventana y con temas largos.
- Probar importación con archivo real, cancelación, JSON inválido y datos corruptos previos.

## 10. Orden de implementación

1. `heatmap.js` + `heatmap.test.js`: fechas, ventana, normalización, agregación, niveles, etiquetas, detalle y validación de respaldo. `node --test` en verde.
2. `app.js`: lectura segura, respaldo y conservación de inválidos (RF-7).
3. `index.html` + `styles.css` + render: mapa, leyenda, anillo, responsive (RF-1…RF-5).
4. Actualizaciones, foco y detalle (RF-6, RF-5).
5. Exportación e importación (RF-8).
6. Verificación en navegador a 375 px y escritorio, consola limpia y `MEMORY.md`.
