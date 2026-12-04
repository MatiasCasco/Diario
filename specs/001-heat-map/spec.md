# Especificación — Mapa de calor de estudio

## 1. Contexto y objetivo

El Diario de Estudio ya permite registrar sesiones y muestra la racha actual, la mejor racha, el total semanal y los días estudiados del mes. Falta una vista que permita reconocer de un vistazo la constancia de las últimas semanas.

El objetivo es añadir un mapa de calor de solo lectura con los días estudiados de la semana actual y las 11 semanas anteriores. La intensidad del color de cada día representa los minutos totales estudiados ese día: a más minutos, más intenso. La vista debe ayudar a detectar patrones, pausas y días activos, y motivar a mantener la constancia.

El mapa cubre 12 semanas calendario, de domingo a sábado. Los días posteriores a hoy son futuros: se ven igual que un día sin sesión, pero se identifican como futuros al consultarlos. La consulta de cada día muestra la fecha completa y, cuando corresponda, el total en horas y minutos y los temas registrados; los días futuros solo indican su condición. El mapa incluye etiquetas de meses y de días de la semana, y marca el día de hoy con un anillo.

El mapa convive con las métricas actuales; no las reemplaza ni cambia sus reglas. Es de solo lectura: no crea, edita, borra, migra ni reescribe sesiones.

## 2. Usuarios

- **Usuario que registra sesiones:** quiere ver su historial reciente y comparar su constancia.
- **Usuario que vuelve tras una pausa:** quiere identificar cuándo estudió por última vez y qué días retomó.
- **Usuario nuevo:** todavía no tiene sesiones; necesita un estado vacío comprensible.
- **Usuario en móvil o con teclado/lector de pantalla:** necesita consultar la información sin depender del ratón ni solo del color.
- **Estudiante o desarrollador que trabaja con varias pestañas o hasta tarde:** necesita que el mapa se actualice sin recargar y que nunca pierda sesiones.

## 3. Historias de usuario

- **HU-1:** Como usuario, quiero ver las últimas 12 semanas en un mapa de calor para reconocer mi constancia de un vistazo.
- **HU-2:** Como usuario, quiero distinguir los días con sesión de los días sin sesión para saber cuándo estudié.
- **HU-3:** Como usuario, quiero que los días con más minutos se vean más intensos para comparar mi esfuerzo.
- **HU-4:** Como usuario, quiero consultar la fecha, el tiempo total y los temas de un día para entender una celda concreta.
- **HU-5:** Como usuario en móvil, quiero consultar un día tocándolo para no depender del hover.
- **HU-6:** Como usuario que usa teclado o lector de pantalla, quiero acceder a la misma información sin depender solo del color.
- **HU-7:** Como usuario, quiero ubicar los meses, los días de la semana y el día de hoy dentro del mapa para orientarme en el período.
- **HU-8:** Como usuario que estudia o trabaja con varias pestañas, quiero que el mapa refleje los cambios y que mis sesiones permanezcan aunque la página siga abierta o pase la medianoche.

## 4. Requisitos funcionales

### RF-1 — Ventana de 12 semanas

El mapa debe mostrar la semana actual y las 11 semanas calendario anteriores, de domingo a sábado: 12 columnas y 7 filas, 84 celdas en total. La primera celda es el domingo que abre la ventana, en la esquina superior izquierda, y la última es el sábado de la semana actual, en la inferior derecha; las filas van de domingo arriba a sábado abajo. Los días posteriores a hoy son futuros.

**Criterios de aceptación**

- El sistema debe mostrar 12 columnas semanales y 7 filas diarias, de la semana más antigua a la más reciente (de izquierda a derecha) y de domingo a sábado (de arriba a abajo).
- El sistema debe usar la fecha local del usuario para determinar el día actual y los límites de la ventana.
- La ventana debe comenzar el domingo de la semana actual menos 11 semanas y terminar el sábado de la semana actual.
- El sistema debe comenzar la semana en domingo y terminarla en sábado.
- La semana actual debe incluirse completa; los días posteriores a hoy son futuros y se muestran con el mismo estilo que un día sin sesión.
- Las celdas futuras no deben tener total de minutos ni temas; al consultarlas deben identificarse como «Día futuro».
- El sistema debe incluir 84 celdas de día, incluidas las futuras.
- El sistema debe mostrar etiquetas de meses y de días de la semana en español, asociadas a las columnas y filas del mapa.
- Las etiquetas de mes deben usar tres letras en minúscula (por ejemplo, «ene», «feb», «dic») y colocarse sobre la primera columna que contenga el día 1 de ese mes. El mes inicial de la ventana se etiqueta sobre la primera columna solo si esa columna no contiene el día 1 de otro mes; si lo contiene, se etiqueta ese otro mes y se omite la etiqueta del mes inicial. No se muestra el año en la cuadrícula; la fecha completa con año aparece en la consulta.
- Las etiquetas de días deben usar tres letras en minúscula y mostrarse para los siete días, de domingo a sábado.
- Las etiquetas deben tener al menos 12 px y permanecer legibles a 375 px de ancho.
- El sistema debe marcar visualmente la celda de hoy con un anillo interior, separado del borde de la celda por 2 px de relleno: una banda de papel de 2 px y un anillo de tinta de 2 px hacia dentro, visible sobre los cinco estados visuales.
- El anillo de hoy no debe confundirse con el foco: el foco conserva el estilo de foco existente y se dibuja por fuera de la celda.
- El nombre accesible de la celda de hoy debe incluir «hoy».
- Las 12 columnas deben caber completas a 375 px de ancho, sin desplazamiento horizontal de la página ni del mapa.

### RF-2 — Minutos totales por día

Cada celda debe representar un único día local y el total de minutos estudiados ese día. Un día estudiado es una fecha local con un total de minutos mayor que 0.

**Criterios de aceptación**

- Cuando existan varias sesiones en una misma fecha local, el sistema debe sumar sus minutos en una sola celda.
- Para los días no futuros sin sesiones, el total debe ser 0 minutos.
- Para los días futuros no se calcula total; se muestran como celdas vacías y su consulta indica «Día futuro».
- El sistema debe considerar válida una sesión con fecha local real en formato `AAAA-MM-DD`, tema de texto no vacío después de quitar espacios y minutos enteros positivos.
- Solo se aceptan números enteros positivos o cadenas que, tras recortar espacios en los extremos, estén formadas solo por dígitos y representen un entero positivo; los booleanos, arrays, objetos, decimales, valores no finitos, cero, negativos, nulos o no numéricos se ignoran para el mapa.
- Los registros antiguos con otra forma de claves se normalizan en memoria y cuentan si sus datos son válidos. La normalización no debe eliminar registros inválidos: se conservan en el almacenamiento aunque no se muestren en el mapa ni en la lista.
- El sistema debe ignorar para el mapa las sesiones con fecha futura, fuera de la ventana o con datos inválidos, sin romper el resto del mapa.
- Ignorar una sesión para el mapa no significa borrarla: las sesiones inválidas o de 0 minutos se conservan y no se modifican.
- La fecha de la ventana inicial se incluye; una sesión del día anterior queda excluida. La fecha de hoy se incluye; las posteriores son futuras.
- El sistema debe considerar que una sesión pertenece al día local de su fecha, sin importar la hora a la que se haya registrado.

### RF-3 — Intensidad por umbrales fijos

La intensidad visual de cada día debe depender solo de sus minutos totales, con cortes fijos e independientes del resto del período.

**Criterios de aceptación**

- El sistema debe mostrar los días con 0 minutos sin intensidad de color.
- Cuando el total diario esté entre 1 y 29 minutos inclusive, el sistema debe aplicar el nivel 1.
- Cuando el total diario esté entre 30 y 59 minutos inclusive, el sistema debe aplicar el nivel 2.
- Cuando el total diario esté entre 60 y 119 minutos inclusive, el sistema debe aplicar el nivel 3.
- Cuando el total diario sea de 120 minutos o más, el sistema debe aplicar el nivel 4.
- El sistema no debe calcular los niveles a partir del máximo del período ni de una meta configurable.
- Los cuatro niveles y el estado sin sesión deben distinguirse por luminosidad, no solo por tono, y seguir siendo distinguibles en escala de grises.
- El sistema debe usar cuatro niveles de intensidad claramente distinguibles entre sí y del estado sin sesión.

### RF-4 — Leyenda de intensidades

El mapa debe incluir una leyenda que explique qué significa cada intensidad.

**Criterios de aceptación**

- El sistema debe mostrar una leyenda visible con los cinco estados visuales: sin sesión, 1–29 min, 30–59 min, 60–119 min y 120 min o más.
- Las celdas futuras comparten el estado visual «sin sesión»; la leyenda no las trata como un sexto color.
- La leyenda debe indicar que una intensidad mayor corresponde a más minutos estudiados.
- Cada muestra de la leyenda debe llevar su etiqueta de texto; la leyenda no debe depender solo del color.
- La leyenda debe estar en español y ser comprensible sin interactuar con las celdas.
- El sistema debe mantener la leyenda visible también cuando el mapa esté vacío.

### RF-5 — Consulta de un día

El usuario debe poder consultar la fecha y el contenido de cualquier día del mapa; los días futuros solo muestran su condición.

**Criterios de aceptación**

- La consulta debe mostrar la fecha completa en español, con día, mes y año (por ejemplo, «3 de diciembre de 2026»).
- El total debe mostrarse en horas y minutos: «45 min», «1 h» o «1 h 30 min». Para un día sin sesiones se muestra «Sin sesión».
- Cuando un día tenga varias sesiones válidas, la consulta debe mostrar los temas de todas, en el orden del historial, del más reciente al más antiguo; dentro de la misma fecha, del registro más reciente al más antiguo.
- Los temas deben compararse sin distinguir mayúsculas y minúsculas y con los espacios normalizados (extremos recortados y espacios internos repetidos reducidos a uno); se muestra la primera variante encontrada, con los extremos recortados, y no se repite un mismo tema. Las tildes se conservan: «Álgebra» y «algebra» son temas distintos.
- Cada tema debe mostrarse completo, en una línea propia, con saltos de línea si es largo, y siempre como texto, nunca como marcado interpretado. No se muestran los minutos individuales de cada tema.
- Si el día es posterior a hoy, la consulta debe mostrar la fecha y «Día futuro», sin minutos ni temas.
- Con puntero (notebook o escritorio), el detalle debe mostrarse en un globo junto a la celda, con ancho máximo de 320 px; debe voltear hacia arriba, abajo, izquierda o derecha para no salirse de la ventana y permitir scroll interno si el contenido no cabe.
- En pantallas táctiles, el detalle debe mostrarse en una tarjeta inferior de ancho completo hasta un máximo de 480 px, centrada, con botón «Cerrar» y cierre al tocar fuera.
- Al seleccionar otro día, la consulta anterior debe reemplazarse.
- Con puntero, el detalle se mantiene mientras el puntero esté sobre la celda o sobre el globo, o mientras la celda conserve el foco; se cierra al salir de todos. El globo debe permitir el desplazamiento interno sin cerrarse. Con teclado, el detalle sigue al foco y se cierra al salir del mapa o con Escape. En táctil, se cierra al tocar otro día, tocar fuera o pulsar «Cerrar».
- El mapa debe poder recorrerse con un patrón estándar de cuadrícula accesible: una sola parada de tabulación, que es la celda de hoy; las flechas mueven una celda y no envuelven; Inicio y Fin llevan al primer y último día de la misma fila (la columna más antigua y la actual); Escape cierra el detalle. Las celdas futuras también forman parte del recorrido y anuncian «día futuro».
- El foco debe ser visible y distinto del anillo de hoy.
- El nombre accesible de un día con sesiones debe incluir fecha, «hoy» si corresponde, total y temas; el de un día sin sesiones, fecha, «hoy» si corresponde y «sin sesión»; el de un día futuro, fecha y «día futuro».
- La información no debe depender solo del color: el detalle y el nombre accesible ofrecen el total y los temas en texto, y los niveles se diferencian por luminosidad.

### RF-6 — Actualización al cambiar los datos

El mapa debe reflejar las sesiones válidas que estén dentro de la ventana y no sean posteriores a hoy. La lista de sesiones puede mostrar sesiones futuras; el mapa no.

**Criterios de aceptación**

- Cuando se registre una sesión válida con fecha hasta hoy y dentro de la ventana, el sistema debe actualizar el mapa sin recargar la página.
- Si la sesión registrada es futura o queda fuera de la ventana, el mapa no debe cambiar; la sesión se conserva y aparece en el historial de la aplicación.
- Cuando cambie el día local, el sistema debe recalcular la ventana, el día de hoy y los totales.
- El mapa debe actualizarse al pasar la medianoche local con la página abierta, al volver a la pestaña después de estar oculta y al recibir un cambio desde otra pestaña.
- Si hay una consulta abierta cuando cambian los datos o el día, debe actualizarse si el día consultado sigue dentro de la ventana (incluida su condición de futuro); si sale de la ventana, debe cerrarse.
- En cualquier actualización, si la celda enfocada sigue existiendo, debe conservar el foco; si desaparece, el foco pasa al día de hoy.
- El mapa debe mostrar la misma fuente de sesiones que el resto de la aplicación, aplicando sus propias reglas de ventana, fecha y validez.
- El sistema no debe requerir una acción adicional del usuario para ver los cambios.

### RF-7 — Estado vacío o datos no disponibles

El mapa debe seguir siendo comprensible cuando no hay información utilizable.

**Criterios de aceptación**

- Si no hay sesiones, el sistema debe mostrar el mapa con todos los días no futuros sin intensidad y la leyenda visible.
- Si la información de sesiones no se puede leer o tiene una forma inesperada, el sistema debe mostrar el mapa vacío sin mensaje de error y mantener disponible el resto de la aplicación; el guardado se rige por la regla de respaldo.
- Si solo hay sesiones inválidas o de 0 minutos, el mapa debe mostrar esos días como «sin sesión» y conservar las sesiones, aunque no se muestren en la lista.
- Las métricas y la lista existentes siguen calculándose y mostrándose solo con sesiones válidas; las inválidas o de 0 minutos se conservan en el almacenamiento pero no las alteran.
- El mapa no debe impedir registrar nuevas sesiones cuando los datos son legibles.
- Si los datos no son legibles o tienen una forma inesperada, el sistema no debe sobrescribir ni borrar el contenido original. Antes de sustituirlo debe conservar el contenido original íntegro en un respaldo local recuperable; si no puede garantizarlo, debe bloquear el guardado y avisar. El respaldo no debe sobrescribirse en guardados posteriores.
- Si el guardado falla por falta de espacio o por un error del almacenamiento, la sesión no se da por guardada, el formulario conserva lo escrito y se avisa.
- El mapa no debe crear, editar, borrar, migrar ni reescribir sesiones. Esta restricción se refiere al mapa: la normalización de registros antiguos que ya realiza la aplicación al cargar puede ejecutarse antes de que el mapa lea los datos, pero el mapa no la origina ni la repite, y la normalización no debe eliminar registros inválidos.

### RF-8 — Respaldo e importación del historial

La aplicación debe permitir guardar una copia de todas las sesiones y restaurar un respaldo anterior sin poner en riesgo el historial actual.

**Criterios de aceptación**

- El sistema debe exportar todas las sesiones almacenadas, incluidas las inválidas o de 0 minutos, a un archivo JSON con la forma actual `{ date, topic, minutes }`.
- El sistema debe permitir descargar el contenido original y el respaldo local cuando los datos guardados no sean legibles.
- El sistema debe validar el archivo antes de modificar el historial: debe ser JSON válido y un array de registros con fecha, tema y minutos, en el formato actual o en el antiguo.
- Si el archivo no es válido, el sistema debe rechazarlo y conservar intacto el historial actual.
- Antes de reemplazar el historial, el sistema debe pedir confirmación e indicar cuántos registros se importarán y cuántos no serán visibles.
- La importación solo debe reemplazar el historial tras la confirmación; si se cancela o falla el guardado, el historial actual no debe cambiar.
- Si el historial actual no es legible, la importación debe conservar su contenido original en el respaldo local antes de sustituirlo.
- El sistema debe informar del resultado de exportar o importar y de cualquier bloqueo por falta de respaldo.

## 5. Prioridad de implementación

Orden acordado para llevar estos requisitos al código. La numeración conserva el acuerdo original; el punto 3 (validación estricta de minutos) ya está cubierto por RF-2.

### 5.1 — Respaldo de datos no legibles (prioridad 1)

Es lo más importante. Si `localStorage` contiene información corrupta, la aplicación no debe reemplazarla automáticamente por `[]`.

- Conservar los datos originales.
- Bloquear el guardado si no se pueden recuperar.
- Permitir recuperar o exportar la información.

**Motivo:** evitar perder meses de progreso.

**Requisitos relacionados:** RF-7 y NFR-4.

### 5.2 — Sesiones inválidas en la lista (prioridad 2)

Mantener las sesiones originales, pero excluir las inválidas de la visualización.

- No eliminarlas automáticamente.
- No sobrescribir el almacenamiento con una lista filtrada.
- Separar datos originales de datos visibles.

**Motivo:** preservar el historial.

**Requisitos relacionados:** RF-2 y RF-7.

### 5.3 — Futuros en el historial (prioridad 4)

Permitir registrar sesiones futuras, pero no contabilizarlas todavía en el mapa de progreso.

**Motivo:** mantener flexibilidad sin alterar las estadísticas actuales.

**Requisitos relacionados:** RF-6.

### 5.4 — Exportación e importación del historial JSON (decisión adicional)

- Exportar todas las sesiones a un archivo JSON.
- Importar un respaldo anterior.
- Validar el archivo antes de restaurarlo.
- No reemplazar el historial actual hasta confirmar que la importación es válida.

**Requisitos relacionados:** RF-8.

## 6. Requisitos no funcionales

- **NFR-1 — Móvil:** a 375 px de ancho, las 12 columnas, las etiquetas, el anillo de hoy y la leyenda deben ser visibles y utilizables sin desplazamiento horizontal de la página ni del mapa. Con zoom o texto ampliado, se permite desplazamiento horizontal dentro del mapa, nunca en la página, sin ocultar información esencial.
- **NFR-2 — Accesibilidad:** cada día debe tener un nombre accesible con su fecha y, cuando corresponda, sus minutos y temas; el día de hoy debe anunciarse como tal; las celdas futuras deben anunciarse como futuras; la información no debe depender solo del color; el mapa debe recorrerse con teclado mediante el patrón de cuadrícula y el foco debe ser visible.
- **NFR-3 — Idioma:** la interfaz, la leyenda, la consulta de días y la documentación deben estar en español; el código nuevo debe respetar la política de idioma de la constitución.
- **NFR-4 — Integridad:** el mapa no realiza escrituras: no crea, edita, borra, migra ni reescribe sesiones, y mostrar el mapa no escribe en el almacenamiento. Los registros antiguos se normalizan en memoria para mostrarlos y no se vuelven a guardar desde el mapa; la normalización existente de la aplicación al cargar puede re-guardarlos antes de que el mapa los lea, pero el mapa no la origina ni la repite, y la normalización no debe eliminar registros inválidos. Las sesiones inválidas o de 0 minutos se ignoran para el mapa pero se conservan. Si el almacenamiento no se puede leer o el contenido no tiene la forma esperada, se conserva el contenido original; antes de sustituirlo debe existir un respaldo local recuperable y, si no puede garantizarse, no se guarda y se avisa. Si no se pueden volver a guardar los registros normalizados, el mapa y las métricas deben seguir mostrándose; los datos originales se conservan y se avisa.
- **NFR-5 — Consistencia visual:** el mapa debe respetar el lenguaje visual existente de papel, tinta y lima. El anillo de hoy debe ser interior, separado del borde de la celda por 2 px de relleno: una banda de papel de 2 px y un anillo de tinta de 2 px hacia dentro, visible sobre los cinco estados y distinto del foco. Los niveles deben diferenciarse por luminosidad y seguir siendo distinguibles en escala de grises. Las etiquetas deben tener al menos 12 px y un contraste mínimo de 4.5:1; el nivel 1 debe tener al menos 3:1 contra el fondo; el conjunto del anillo de hoy debe incluir un componente con al menos 3:1 contra el relleno en cada uno de los cinco estados. No debe haber animaciones de entrada; las transiciones de estado deben ser instantáneas o de 120 ms como máximo y respetar la preferencia de movimiento reducido.
- **NFR-6 — Pruebas:** las pruebas automatizadas de la lógica deben cubrir la ventana y sus límites, la suma por día, los umbrales 0/1/29/30/59/60/119/120+, el día de hoy y los futuros, la deduplicación de temas sin distinguir mayúsculas, los datos inválidos y los registros antiguos. No deben requerir dependencias externas y deben estar en verde antes de considerar terminada la funcionalidad.
- **NFR-7 — Determinismo:** los cálculos de fechas, ventana, totales y niveles deben ser funciones puras que reciban la fecha local actual y los datos necesarios como parámetros. No deben leer el reloj, la interfaz ni el almacenamiento; la interfaz solo muestra el resultado.

## 7. Casos límite

- **Medianoche con la página abierta:** el mapa se recalcula sin recargar; el anillo de hoy pasa al nuevo día y la ventana se desplaza. Si la consulta abierta corresponde a un día que sale de la ventana, se cierra; si la celda enfocada sigue existiendo, conserva el foco; si desaparece, el foco pasa al día de hoy.
- **Cambio de hora estacional, de zona horaria o del reloj:** se usa la fecha local del momento de la actualización; el cambio de hora no desplaza las fechas guardadas. La ventana y el día de hoy se recalculan al volver a la pestaña, al pasar la medianoche o al recibir un cambio.
- **Cambio de mes o de año:** las etiquetas siguen el orden cronológico y se colocan sobre la primera columna con el día 1 de cada mes; el año se muestra en la consulta, no en la cuadrícula. Si la ventana cruza un año, los meses mantienen el orden y no se duplican.
- **Inicio de mes en la primera columna:** si la primera columna contiene el día 1 del mes siguiente, se etiqueta ese mes y se omite la etiqueta del mes inicial, sin duplicar etiquetas.
- **Fecha imposible o mal formada:** una fecha que no existe en el calendario local (incluido el 29 de febrero en un año no bisiesto), que no tiene el formato esperado o que incluye hora se ignora para el mapa; la sesión se conserva y el resto del mapa sigue funcionando.
- **Minutos no convencionales:** se aceptan enteros positivos; una cadena que, tras recortar espacios, esté formada solo por dígitos y represente un entero positivo se normaliza y se acepta. Decimales, valores no finitos, cero, negativos, nulos, booleanos, arrays, objetos o no numéricos se ignoran para el mapa y se conservan. Un día con solo esos valores se muestra como «sin sesión».
- **Temas problemáticos:** un tema ausente, vacío, solo con espacios o que no sea texto invalida la sesión para el mapa, pero no la borra. Un tema largo se muestra completo, con salto de línea y scroll interno si hace falta, y siempre como texto, nunca como marcado interpretado. Los temas repetidos se comparan sin distinguir mayúsculas y con los espacios normalizados; se conserva la primera variante y no se repiten. Las tildes se conservan: «Álgebra» y «algebra» son temas distintos; «Álgebra» y «álgebra» son el mismo.
- **Registros antiguos o mezclados:** los registros con la forma anterior de claves se normalizan en memoria y cuentan si son válidos. Si un registro trae datos en ambos formatos, se cuenta una sola vez y prevalece el formato actual. La normalización no elimina los inválidos; el mapa no reescribe ni migra esos registros.
- **Almacenamiento no disponible, datos corruptos o con forma inesperada:** el mapa se muestra vacío sin mensaje de error y el resto de la aplicación sigue visible; el guardado sigue la regla de respaldo. No se borra ni se sobrescribe el contenido original; antes de sustituirlo se conserva un respaldo local recuperable y, si no puede garantizarse, se bloquea el guardado y se avisa.
- **Guardado fallido:** si el almacenamiento rechaza la escritura por falta de espacio o por un error, la sesión no se da por guardada, el formulario conserva lo escrito y se avisa; el mapa no cambia.
- **Importación inválida o cancelada:** si el archivo no es JSON válido, no es un array de registros o el usuario cancela la confirmación, el historial actual no cambia.
- **Importación con registros inválidos:** se conservan en el almacenamiento y solo se muestran los válidos; la confirmación indica cuántos registros no se verán.
- **Importación sobre datos no legibles:** se guarda una copia del contenido original en el respaldo local antes de sustituirlo; si no se puede garantizar, no se importa.
- **Cambios desde otra pestaña:** el mapa se actualiza al recibir el cambio, sin recargar. Si la consulta abierta ya no es válida, se actualiza si el día sigue en la ventana; si sale, se cierra; si la celda enfocada sigue existiendo, conserva el foco.
- **Día con solo sesiones inválidas o de 0 minutos:** se muestra como «sin sesión», sin temas; las sesiones permanecen guardadas.
- **Celda futura:** se ve igual que un día sin sesión, se puede enfocar y su consulta muestra «Día futuro», sin minutos ni temas. No suma en ningún total ni cuenta como día estudiado.
- **Consulta en los bordes:** el globo de detalle se reposiciona para no salirse de la ventana; en móvil se usa la tarjeta inferior. Los temas largos se envuelven y el contenido puede desplazarse sin desbordar la página.
- **Re-render tras registrar una sesión:** si la celda enfocada sigue existiendo, conserva el foco; si desaparece, el foco pasa al día de hoy. Si el foco está en el formulario, el mapa no se lo quita.
- **375 px y zoom:** a 375 px caben las 12 columnas y las etiquetas de tres letras. Con zoom o texto ampliado, el mapa puede desplazarse horizontalmente dentro de su contenedor, pero la página no genera desplazamiento horizontal y no se oculta información esencial.
- **Totales grandes o muchas sesiones:** el nivel máximo se mantiene para 120 minutos o más, sin límite superior; el total se muestra en horas y minutos. La agregación es por día y el mapa debe seguir siendo utilizable con muchos registros.
- **Límites de la ventana:** una sesión en el domingo inicial se incluye; una del día anterior se excluye; la de hoy se incluye; las posteriores a hoy son futuras y no se consultan como estudio.
- **Día de hoy sin sesiones:** se muestra con el anillo de hoy y «Sin sesión», sin temas.

## 8. Fuera de alcance

- Editar o borrar sesiones desde el mapa.
- Configurar los umbrales de intensidad o una meta diaria.
- Exportar, compartir o sincronizar el mapa (el respaldo del historial sí está incluido en RF-8).
- Cambiar el rango de semanas, elegir otro período o mostrar una vista anual.
- Añadir nuevas métricas o estadísticas distintas del mapa.
- Mostrar los minutos individuales de cada sesión o de cada tema dentro del detalle; solo se muestra el total del día y la lista de temas.

## 9. Criterios de finalización

- El mapa muestra 12 columnas semanales, con la semana actual completa y los días futuros consultables como tales, y las 12 columnas caben a 375 px sin desplazamiento horizontal de la página ni del mapa.
- El mapa muestra etiquetas de meses y de días de la semana en español, y marca el día de hoy con el anillo definido.
- La suma de minutos por día y los cuatro niveles de intensidad cumplen sus criterios, incluidos los límites y la distinción en escala de grises.
- La leyenda muestra los cinco estados visuales y sigue visible con el mapa vacío.
- La consulta por día muestra fecha completa y, cuando corresponda, total en horas y minutos y temas sin repeticiones sensibles a mayúsculas, con globo en puntero y tarjeta inferior en táctil.
- El mapa se puede recorrer con teclado, la consulta se cierra con Escape, el foco es visible y no se confunde con el anillo de hoy.
- El mapa se actualiza al registrar una sesión aplicable, al pasar la medianoche, al volver a la pestaña y al recibir cambios de otra pestaña.
- El estado vacío y el caso de datos no legibles muestran un mapa vacío sin errores y sin pérdida de datos; el respaldo de datos no legibles se conserva.
- Las sesiones futuras, fuera de ventana, inválidas o de 0 minutos no alteran el mapa; las futuras y las de fuera de ventana siguen en la lista, y las inválidas o de 0 minutos se conservan aunque no se muestren.
- Las métricas y la lista existentes siguen mostrando solo sesiones válidas; las inválidas o de 0 minutos se conservan sin alterarlas.
- Las funcionalidades existentes siguen funcionando y no se altera ninguna sesión.
- La exportación descarga un JSON con todas las sesiones; la importación valida el archivo y confirma antes de reemplazar el historial.
- Las pruebas automatizadas de la lógica pasan y cubren los casos límite indicados.
- La verificación funcional en navegador no muestra errores en consola.
- Todos los textos visibles están en español.

## 10. Dudas abiertas

Ninguna pendiente. Las decisiones de esta versión están reflejadas en los requisitos, en las prioridades de implementación (sección 5) y en los casos límite. La especificación no se considera cerrada hasta que esas prioridades estén implementadas y verificadas contra los criterios de finalización; si aparece una nueva duda, se marcará como [NECESITA ACLARACIÓN] antes de implementar.
