# AGENTS.md — Diario de Estudio

Web estática para registrar sesiones de estudio y motivarse viendo la racha de días seguidos.

Proyecto didáctico: el código debe poder entenderlo alguien que empieza a programar.

## Stack y estructura

- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build.
- `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos).
- Debe funcionar abriendo `index.html` con doble clic (`file://`):
  - Nada de módulos ES (`type="module"`).
  - Nada de `fetch` a archivos locales.
  - Nada que requiera servidor.

## Convenciones

- Textos de la interfaz en español.
- Código simple, nombres descriptivos y comentarios solo donde aporten.
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil.

## Datos

- `localStorage`, clave `diario-estudio-sesiones`: array de `{ date: "AAAA-MM-DD", topic, minutes }`.
- Si cambias la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario perderá sus sesiones.
- Sesiones antiguas con `{ fecha, tema, minutos }` se normalizan al cargar y se re-guardan con las claves actuales.

## Comandos 
- Tests: `node --test` 
 
## Reglas 
- Lee `docs/constitution.md` y la spec activa (`specs/NNN-*/`) antes de tocar código.

## Límites

- ✅ **Siempre:** actualizar `MEMORY.md` al terminar cada tarea.

## Fechas y racha (fácil equivocarse)

- Trabaja siempre con la fecha local del usuario.
- Nunca uses `toISOString()` ni `new Date("AAAA-MM-DD")`: se interpretan en UTC y desplazan el día.
- Racha = días consecutivos con al menos 1 sesión que terminan hoy.
- Si hoy no hay sesión pero ayer sí, la racha sigue viva y se cuenta desde ayer.
- Varias sesiones el mismo día cuentan como un solo día.
- Las fechas futuras no suman.
- Mejor racha = mayor tramo de días consecutivos con sesión en todo el historial; se recalcula desde `localStorage`, no se guarda, y en empates se muestra el tramo que termina más tarde.
- La semana local va de domingo a sábado. Total semanal = suma de `minutes` desde el domingo hasta hoy; se recalcula, no se guarda, ignora fechas futuras y se actualiza al cambiar el día.
- Días estudiados del mes = fechas distintas del mes local actual con al menos una sesión, desde el día 1 hasta hoy; varias sesiones el mismo día cuentan una vez, las fechas futuras no cuentan, se recalcula, no se guarda y se actualiza al cambiar el día.

## Forma de trabajar

- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.

### Reglas obligatorias

- ✅ **Siempre:**
  - Respetar las reglas de fechas y racha.
  - Mantener los textos en español.

- ⚠️ **Pregunta antes de:**
  - Crear archivos nuevos.
  - Cambiar el formato de los datos guardados.

- 🚫 **Nunca:**
  - Añadir dependencias, frameworks o un paso de build.

## Memoria

- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones tomadas.
- Al terminar una tarea, actualízalo:
  - Estado actual.
  - Decisiones importantes (con su porqué).
  - Errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales).

## Verificación

- No hay tests automáticos. Después de cada cambio, verifica con el MCP de Chrome 
DevTools: abre `index.html`, prueba la funcionalidad, revisa la consola y comprueba la 
vista móvil.
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave `diario-estudio-sesiones`.

## Navegador (WSL2 → Windows)

- Usa siempre Microsoft Edge de Windows invocándolo desde WSL con `powershell.exe`.
- No instales navegadores en WSL y no uses `gio open`.
- Distro WSL: `Ubuntu`.
- Ruta UNC: `\\wsl.localhost\Ubuntu\home\matias\diario-de-estudio\index.html`.

### Comando para abrir el proyecto en Microsoft Edge

```bash
powershell.exe -NoProfile -Command "Start-Process -FilePath 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' -ArgumentList '\\\\wsl.localhost\\Ubuntu\\home\\matias\\diario-de-estudio\\index.html'"
```

- Si hace falta servidor, levántalo en WSL (`python3 -m http.server PUERTO`) y accede desde Edge a `http://localhost:PUERTO`.