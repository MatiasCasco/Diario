# MEMORY.md — Diario de Estudio

## Estado actual

- Mapa de calor terminado e integrado (specs/001-heat-map, tareas T-01…T-46 completadas):
  - 12 semanas de domingo a sábado, 7 × 12, ventana completa aunque hoy caiga a mitad.
  - Umbrales fijos 0 / 1–29 / 30–59 / 60–119 / 120+; anillo interior de hoy.
  - Etiquetas de mes y día, leyenda, texto de ayuda y detalle por día.
  - Detalle en globo con ratón y tarjeta inferior con botón «Cerrar» en táctil.
  - Teclado: flechas, Inicio/Fin, Escape; una sola parada de tabulación.
  - Actualización al guardar, al volver a la pestaña, al enfocar, al cambiar `localStorage` y a medianoche.
- Respaldo (RF-8) implementado: exportar JSON con todas las sesiones, importar con confirmación y reemplazo, y descarga del original/respaldo local si los datos no son legibles.
- Datos en `localStorage` con claves `date/topic/minutes`; los registros antiguos `fecha/tema/minutos` se normalizan al cargar sin perder los inválidos.
- `heatmap.js` es núcleo puro (sin DOM ni reloj) y expone `window.MapaCalor`/`module.exports`; `app.js` orquesta DOM, almacenamiento y eventos.
- `node --test` en verde con 30 tests; verificado en Edge a 375 px y 1280 px, consola limpia, táctil, teclado, datos corruptos e importación.

## Aprendizajes y errores a evitar

- No guardar la mejor racha ni los totales: se recalculan desde las sesiones visibles.
- No usar `toISOString()` ni `new Date("AAAA-MM-DD")`; desplazan la fecha a UTC.
- Los minutos guardados pueden ser número o cadena (`"45"`): sumar siempre con `MapaCalor.minutosSesion`/`normalizarMinutos`, nunca concatenar.
- Al re-renderizar no re-guardar solo las sesiones visibles: `todas` conserva las inválidas.
- En los niveles 3 y 4 el anillo de hoy invierte el orden (tinta fuera, papel dentro) para mantener el contraste contra el relleno.
- Skills de terceros y personalizadas en `.agents/skills/<nombre>/SKILL.md`; OpenCode las detecta, pero el frontmatter YAML debe ser válido.
- OpenCode no lee configuración desde `.agents/`; las configs van en `opencode.json(c)` de la raíz o `.opencode/`.
- Los comandos de `.opencode/commands/` se nombran por el archivo: un espacio final (`sdd-spec.md `) impide que coincida `/sdd-spec` o `@.opencode/commands/sdd-spec.md`.

## Decisiones (y por qué)

- Sin backend ni dependencias: se abre con doble clic (`file://`).
- Identificadores y variables nuevos en español (D-12), salvo las claves guardadas en inglés.
- Umbrales fijos y ventana fija de 12 semanas: lectura estable y comparable.
- Futuros con aspecto de «sin sesión» pero consultables como «Día futuro».
- Importar reemplaza, no fusiona, tras confirmación explícita; los datos corruptos se respaldan antes de escribir.
- El respaldo local usa claves numeradas (`…-respaldo`, `…-respaldo-1`…) para no pisar copias anteriores.

## Próximos pasos

- Mantener `node --test` en verde y actualizar esta memoria al cambiar el mapa o los datos.
