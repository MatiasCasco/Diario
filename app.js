// Aplicación del Diario de Estudio.
// Orquesta el núcleo puro (heatmap.js) con el DOM y localStorage.
const CLAVE = "diario-estudio-sesiones";
const BASE_RESPALDO = "diario-estudio-sesiones-respaldo";

const formulario = document.getElementById("formulario");
const campoFecha = document.getElementById("fecha");
const campoTema = document.getElementById("tema");
const campoMinutos = document.getElementById("minutos");
const elementoRacha = document.getElementById("racha");
const textoRacha = document.getElementById("racha-texto");
const elementoMejorRacha = document.getElementById("mejor-racha");
const textoMejorRacha = document.getElementById("mejor-racha-texto");
const elementoTotalSemanal = document.getElementById("total-semanal");
const elementoDiasMes = document.getElementById("dias-mes");
const elementoMesActual = document.getElementById("mes-actual");
const listaSesiones = document.getElementById("lista-sesiones");
const mensajeVacio = document.getElementById("mensaje-vacio");
const mensajeFormulario = document.getElementById("mensaje-formulario");
const avisoDatos = document.getElementById("aviso-datos");
const cuadricula = document.getElementById("mapa-cuadricula");
const contenedorMeses = document.getElementById("mapa-meses");
const contenedorDias = document.getElementById("mapa-dias");
const detalleDia = document.getElementById("detalle-dia");
const detalleFecha = document.getElementById("detalle-fecha");
const detalleTotal = document.getElementById("detalle-total");
const detalleTemas = document.getElementById("detalle-temas");
const botonCerrarDetalle = document.getElementById("detalle-cerrar");
const botonExportar = document.getElementById("boton-exportar");
const botonImportar = document.getElementById("boton-importar");
const botonDescargarOriginal = document.getElementById("boton-descargar-original");
const botonDescargarRespaldo = document.getElementById("boton-descargar-respaldo");
const archivoImportar = document.getElementById("archivo-importar");
const mensajeRespaldo = document.getElementById("mensaje-respaldo");

const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];

let modeloActual = null;
let fechaDetalle = null;
let temporizadorOcultar = null;

function hoyLocal() {
  return MapaCalor.fechaLocalISO(new Date());
}

function guardarSesiones(sesiones) {
  localStorage.setItem(CLAVE, JSON.stringify(sesiones));
}

function clavesDeAlmacenamiento() {
  const claves = [];
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      claves.push(localStorage.key(i));
    }
  } catch {
    return [];
  }
  return claves;
}

function ultimaClaveRespaldo() {
  const claves = clavesDeAlmacenamiento().filter(
    (clave) => clave === BASE_RESPALDO || clave.startsWith(`${BASE_RESPALDO}-`)
  );
  if (!claves.length) {
    return null;
  }
  claves.sort((a, b) => {
    const numeroA = Number(a.slice(BASE_RESPALDO.length + 1)) || 0;
    const numeroB = Number(b.slice(BASE_RESPALDO.length + 1)) || 0;
    return numeroA - numeroB;
  });
  return claves[claves.length - 1];
}

function asegurarRespaldo(crudo) {
  const clave = MapaCalor.siguienteClaveRespaldo(clavesDeAlmacenamiento());
  localStorage.setItem(clave, crudo);
  return clave;
}

function leerDiario() {
  let crudo;
  try {
    crudo = localStorage.getItem(CLAVE);
  } catch {
    return {
      estado: "no-disponible",
      todas: [],
      visibles: [],
      crudo: null,
      aviso: "No se puede acceder al almacenamiento del navegador. No se podrán guardar sesiones."
    };
  }

  const diario = MapaCalor.parsearDiarioGuardado(crudo);
  diario.aviso = "";

  if (diario.estado === "legible" && diario.todas.length > 0) {
    let originales = null;
    try {
      originales = JSON.parse(crudo);
    } catch {
      originales = null;
    }
    if (originales && JSON.stringify(originales) !== JSON.stringify(diario.todas)) {
      try {
        guardarSesiones(diario.todas);
      } catch {
        diario.aviso = "No se pudieron volver a guardar los registros normalizados; se muestran en memoria.";
      }
    }
  }

  return diario;
}

function guardarSesion(nueva) {
  const diario = leerDiario();

  if (diario.estado === "no-disponible") {
    return { ok: false, mensaje: "No se puede acceder al almacenamiento del navegador." };
  }

  let nuevas;
  if (diario.estado === "no-legible") {
    try {
      asegurarRespaldo(diario.crudo);
    } catch {
      return { ok: false, mensaje: "No se pudo conservar una copia de los datos actuales; no se guardó nada." };
    }
    nuevas = [nueva];
  } else {
    nuevas = [...diario.todas, nueva];
  }

  try {
    guardarSesiones(nuevas);
  } catch {
    return { ok: false, mensaje: "No se pudo guardar la sesión. Revisa el espacio del navegador." };
  }

  return { ok: true, mensaje: "" };
}

function descargarArchivo(texto, tipoMime, nombreArchivo) {
  const blob = new Blob([texto], { type: tipoMime });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function calcularRacha(sesiones, hoy) {
  const dias = new Set(sesiones.map((sesion) => sesion.date));
  let fecha = hoy;

  if (!dias.has(fecha)) {
    fecha = MapaCalor.sumarDias(fecha, -1);
  }

  let racha = 0;
  while (dias.has(fecha)) {
    racha += 1;
    fecha = MapaCalor.sumarDias(fecha, -1);
  }

  return racha;
}

function calcularMejorRacha(sesiones, hoy) {
  const fechas = [
    ...new Set(
      sesiones
        .map((sesion) => sesion.date)
        .filter((fecha) => fecha <= hoy)
    )
  ].sort();

  let mejor = 0;
  let finMejor = "";
  let tramo = 0;
  let anterior = "";

  for (const fecha of fechas) {
    if (anterior && fecha === MapaCalor.sumarDias(anterior, 1)) {
      tramo += 1;
    } else {
      tramo = 1;
    }

    if (tramo > mejor || (tramo === mejor && fecha > finMejor)) {
      mejor = tramo;
      finMejor = fecha;
    }

    anterior = fecha;
  }

  return { dias: mejor, fin: finMejor };
}

function calcularMinutosSemana(sesiones, hoy) {
  const inicio = MapaCalor.inicioDeSemana(hoy);
  let total = 0;

  for (const sesion of sesiones) {
    if (sesion.date >= inicio && sesion.date <= hoy) {
      total += MapaCalor.minutosSesion(sesion);
    }
  }

  return total;
}

function contarDiasEstudiadosMes(sesiones, hoy) {
  const mes = hoy.slice(0, 7);
  const dias = new Set();

  for (const sesion of sesiones) {
    if (sesion.date.startsWith(mes) && sesion.date <= hoy) {
      dias.add(sesion.date);
    }
  }

  return dias.size;
}

function formatearMinutos(total) {
  if (total < 60) {
    return `${total} min`;
  }

  const horas = Math.floor(total / 60);
  const minutos = total % 60;

  if (minutos === 0) {
    return `${horas} h`;
  }

  return `${horas} h ${minutos} min`;
}

function crearElementoSesion(sesion) {
  const item = document.createElement("li");
  item.className = "sesion";

  const texto = document.createElement("div");

  const fecha = document.createElement("time");
  fecha.className = "sesion-fecha";
  fecha.dateTime = sesion.date;
  fecha.textContent = MapaCalor.formatearFechaLarga(sesion.date);

  const tema = document.createElement("p");
  tema.className = "sesion-tema";
  tema.textContent = sesion.topic;

  texto.append(fecha, tema);

  const minutos = document.createElement("span");
  minutos.className = "sesion-minutos";
  minutos.textContent = `${MapaCalor.minutosSesion(sesion)} min`;

  item.append(texto, minutos);
  return item;
}

function pintarResumen(visibles, hoy) {
  const racha = calcularRacha(visibles, hoy);
  elementoRacha.textContent = String(racha);
  textoRacha.textContent = racha === 1 ? "día seguido" : "días seguidos";

  const mejor = calcularMejorRacha(visibles, hoy);
  elementoMejorRacha.textContent = String(mejor.dias);
  if (mejor.dias === 0) {
    textoMejorRacha.textContent = "días";
  } else {
    const etiqueta = mejor.dias === 1 ? "día" : "días";
    textoMejorRacha.textContent = `${etiqueta} (terminó el ${MapaCalor.formatearFechaLarga(mejor.fin)})`;
  }

  elementoTotalSemanal.textContent = formatearMinutos(calcularMinutosSemana(visibles, hoy));
  elementoMesActual.textContent = MESES[Number(hoy.slice(5, 7)) - 1];
  elementoDiasMes.textContent = String(contarDiasEstudiadosMes(visibles, hoy));
}

function pintarLista(visibles) {
  listaSesiones.replaceChildren();
  mensajeVacio.hidden = visibles.length > 0;

  for (const sesion of MapaCalor.ordenarSesionesRecientesPrimero(visibles)) {
    listaSesiones.append(crearElementoSesion(sesion));
  }
}

function crearCelda(celda, indiceFila) {
  const elemento = document.createElement("div");
  elemento.className = `mapa-celda nivel-${celda.nivel}${celda.esHoy ? " es-hoy" : ""}`;
  elemento.setAttribute("role", "gridcell");
  elemento.setAttribute("aria-label", celda.nombreAccesible);
  elemento.setAttribute("aria-rowindex", String(indiceFila + 1));
  elemento.setAttribute("aria-colindex", String(celda.semana + 1));
  elemento.dataset.fecha = celda.fecha;
  elemento.tabIndex = celda.esHoy ? 0 : -1;
  return elemento;
}

function pintarMapa(modelo) {
  modeloActual = modelo;
  cuadricula.replaceChildren();
  cuadricula.setAttribute("aria-rowcount", "7");
  cuadricula.setAttribute("aria-colcount", "12");

  modelo.filas.forEach((fila, indiceFila) => {
    const filaEl = document.createElement("div");
    filaEl.className = "mapa-fila";
    filaEl.setAttribute("role", "row");

    for (const celda of fila) {
      filaEl.append(crearCelda(celda, indiceFila));
    }

    cuadricula.append(filaEl);
  });

  pintarEtiquetas(modelo);
}

function pintarEtiquetas(modelo) {
  contenedorMeses.replaceChildren();
  modelo.etiquetasMes.forEach((etiqueta, indice) => {
    const elemento = document.createElement("span");
    elemento.textContent = etiqueta.etiqueta;
    const inicio = etiqueta.columna + 1;
    const fin = indice + 1 < modelo.etiquetasMes.length
      ? modelo.etiquetasMes[indice + 1].columna + 1
      : 13;
    elemento.style.gridColumn = `${inicio} / ${fin}`;
    contenedorMeses.append(elemento);
  });

  contenedorDias.replaceChildren();
  for (const dia of modelo.etiquetasDia) {
    const elemento = document.createElement("span");
    elemento.textContent = dia;
    contenedorDias.append(elemento);
  }
}

function actualizarAviso(diario) {
  let texto = "";

  if (diario.estado === "no-disponible") {
    texto = diario.aviso;
  } else if (diario.estado === "no-legible") {
    texto = "Los datos guardados no se pueden leer. Se muestra el historial vacío; antes de guardar se conservará una copia.";
  } else if (diario.aviso) {
    texto = diario.aviso;
  }

  avisoDatos.textContent = texto;
  avisoDatos.hidden = texto === "";

  const noLegible = diario.estado === "no-legible";
  botonDescargarOriginal.hidden = !noLegible;
  botonDescargarRespaldo.hidden = !(noLegible && ultimaClaveRespaldo());
}

function renderizarTodo() {
  const activo = document.activeElement;
  const fechaEnfocada = activo && activo.classList && activo.classList.contains("mapa-celda")
    ? activo.dataset.fecha
    : null;

  const hoy = hoyLocal();
  const diario = leerDiario();

  pintarResumen(diario.visibles, hoy);
  pintarLista(diario.visibles);

  const modelo = MapaCalor.construirMapa(diario.visibles, hoy);
  pintarMapa(modelo);

  if (fechaEnfocada) {
    const existe = modelo.celdas.some((celda) => celda.fecha === fechaEnfocada);
    enfocarCelda(existe ? fechaEnfocada : hoy);
  }

  if (fechaDetalle) {
    const celda = modelo.celdas.find((c) => c.fecha === fechaDetalle);
    if (celda) {
      mostrarDetallePorFecha(fechaDetalle);
    } else {
      cerrarDetalle();
    }
  }

  actualizarAviso(diario);
}

let suprimirAperturaPorFoco = false;

function crearContenidoDetalle(celda) {
  detalleFecha.textContent = MapaCalor.formatearFechaLarga(celda.fecha);
  detalleTemas.replaceChildren();

  if (celda.esFuturo) {
    detalleTotal.textContent = "Día futuro";
    return;
  }

  detalleTotal.textContent = MapaCalor.formatearTotalDia(celda.minutosTotales);
  for (const tema of celda.temas) {
    const item = document.createElement("li");
    item.textContent = tema;
    detalleTemas.append(item);
  }
}

function posicionarGlobo(celdaEl) {
  detalleDia.style.visibility = "hidden";
  detalleDia.style.left = "0px";
  detalleDia.style.top = "0px";

  const celda = celdaEl.getBoundingClientRect();
  const globo = detalleDia.getBoundingClientRect();
  const margen = 8;

  let top = celda.top - globo.height - margen;
  if (top < margen) {
    top = celda.bottom + margen;
  }
  if (top + globo.height > window.innerHeight - margen) {
    top = Math.max(margen, window.innerHeight - globo.height - margen);
  }

  let left = celda.left + celda.width / 2 - globo.width / 2;
  left = Math.max(margen, Math.min(left, window.innerWidth - globo.width - margen));

  detalleDia.style.top = `${Math.round(top)}px`;
  detalleDia.style.left = `${Math.round(left)}px`;
  detalleDia.style.visibility = "";
}

function mostrarDetalle(celdaEl) {
  if (!modeloActual || !celdaEl) {
    return;
  }

  const celda = modeloActual.celdas.find((c) => c.fecha === celdaEl.dataset.fecha);
  if (!celda) {
    return;
  }

  fechaDetalle = celda.fecha;
  crearContenidoDetalle(celda);

  const tactil = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  detalleDia.classList.toggle("tactil", tactil);
  detalleDia.hidden = false;

  if (tactil) {
    detalleDia.style.left = "";
    detalleDia.style.top = "";
    detalleDia.style.visibility = "";
  } else {
    posicionarGlobo(celdaEl);
  }
}

function mostrarDetallePorFecha(fecha) {
  const celdaEl = cuadricula.querySelector(`.mapa-celda[data-fecha="${fecha}"]`);
  if (celdaEl) {
    mostrarDetalle(celdaEl);
  }
}

function cerrarDetalle() {
  fechaDetalle = null;
  detalleDia.hidden = true;
  detalleDia.classList.remove("tactil");
}

function programarOcultar() {
  clearTimeout(temporizadorOcultar);
  temporizadorOcultar = setTimeout(cerrarDetalle, 150);
}

function cancelarOcultar() {
  clearTimeout(temporizadorOcultar);
}

function enfocarCelda(fecha) {
  const celdaEl = cuadricula.querySelector(`.mapa-celda[data-fecha="${fecha}"]`);
  if (!celdaEl) {
    return;
  }
  for (const otra of cuadricula.querySelectorAll(".mapa-celda")) {
    otra.tabIndex = -1;
  }
  celdaEl.tabIndex = 0;
  celdaEl.focus();
}

function enfocarCeldaSinDetalle(fecha) {
  suprimirAperturaPorFoco = true;
  enfocarCelda(fecha);
  setTimeout(() => {
    suprimirAperturaPorFoco = false;
  }, 0);
}

function mostrarMensajeRespaldo(texto, esError) {
  mensajeRespaldo.textContent = texto;
  mensajeRespaldo.classList.toggle("error", Boolean(esError));
}

function exportarHistorial() {
  const diario = leerDiario();

  if (diario.estado === "no-disponible") {
    mostrarMensajeRespaldo(diario.aviso, true);
    return;
  }

  const exportacion = MapaCalor.construirExportacion(diario, hoyLocal());
  descargarArchivo(exportacion.texto, exportacion.tipoMime, exportacion.nombreArchivo);
  mostrarMensajeRespaldo(
    diario.estado === "no-legible"
      ? "Se descargaron los datos originales sin modificarlos."
      : "Historial exportado."
  );
}

function descargarOriginal() {
  const diario = leerDiario();
  if (diario.estado !== "no-legible") {
    return;
  }
  descargarArchivo(
    diario.crudo,
    "text/plain;charset=utf-8",
    `diario-estudio-datos-${hoyLocal()}.txt`
  );
  mostrarMensajeRespaldo("Se descargaron los datos originales.");
}

function descargarRespaldoLocal() {
  const clave = ultimaClaveRespaldo();
  if (!clave) {
    return;
  }

  let contenido = "";
  try {
    contenido = localStorage.getItem(clave) || "";
  } catch {
    mostrarMensajeRespaldo("No se pudo leer el respaldo local.", true);
    return;
  }

  descargarArchivo(
    contenido,
    "text/plain;charset=utf-8",
    `diario-estudio-respaldo-${hoyLocal()}.txt`
  );
  mostrarMensajeRespaldo("Se descargó el respaldo local.");
}

function importarRespaldo(texto) {
  const resultado = MapaCalor.parsearTextoRespaldo(texto);
  if (!resultado.valido) {
    mostrarMensajeRespaldo(resultado.error, true);
    return;
  }

  const diario = leerDiario();
  if (diario.estado === "no-disponible") {
    mostrarMensajeRespaldo(diario.aviso, true);
    return;
  }

  const confirmacion = `${resultado.registros.length} registros, ${resultado.cantidadVisibles} visibles; se reemplazará el historial. ¿Continuar?`;
  if (!window.confirm(confirmacion)) {
    mostrarMensajeRespaldo("Importación cancelada.");
    return;
  }

  if (diario.estado === "no-legible") {
    try {
      asegurarRespaldo(diario.crudo);
    } catch {
      mostrarMensajeRespaldo("No se pudo conservar el historial actual; no se importó nada.", true);
      return;
    }
  }

  try {
    guardarSesiones(resultado.registros);
  } catch {
    mostrarMensajeRespaldo("No se pudo guardar la importación; el historial actual no cambió.", true);
    return;
  }

  renderizarTodo();
  mostrarMensajeRespaldo(
    `Respaldo importado: ${resultado.cantidadVisibles} sesiones visibles y ${resultado.cantidadInvalidas} no visibles.`
  );
}

function milisegundosHastaMedianoche() {
  const ahora = new Date();
  const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
  return manana.getTime() - ahora.getTime();
}

function programarActualizacionMedianoche() {
  setTimeout(() => {
    renderizarTodo();
    programarActualizacionMedianoche();
  }, milisegundosHastaMedianoche());
}

cuadricula.addEventListener("pointerover", (evento) => {
  if (evento.pointerType !== "mouse") {
    return;
  }
  const celdaEl = evento.target.closest(".mapa-celda");
  if (!celdaEl) {
    return;
  }
  cancelarOcultar();
  mostrarDetalle(celdaEl);
});

cuadricula.addEventListener("pointerout", (evento) => {
  if (evento.pointerType !== "mouse") {
    return;
  }
  const celdaEl = evento.target.closest(".mapa-celda");
  if (!celdaEl) {
    return;
  }
  const destino = evento.relatedTarget;
  if (destino && (destino.closest(".mapa-celda") || destino.closest("#detalle-dia"))) {
    return;
  }
  programarOcultar();
});

cuadricula.addEventListener("focusin", (evento) => {
  if (suprimirAperturaPorFoco) {
    return;
  }
  const celdaEl = evento.target.closest(".mapa-celda");
  if (celdaEl) {
    mostrarDetalle(celdaEl);
  }
});

cuadricula.addEventListener("focusout", (evento) => {
  const destino = evento.relatedTarget;
  if (destino && (destino.closest("#mapa-cuadricula") || destino.closest("#detalle-dia"))) {
    return;
  }
  if (!detalleDia.classList.contains("tactil")) {
    cerrarDetalle();
  }
});

cuadricula.addEventListener("click", (evento) => {
  const celdaEl = evento.target.closest(".mapa-celda");
  if (!celdaEl) {
    return;
  }
  if (!window.matchMedia("(hover: none), (pointer: coarse)").matches) {
    return;
  }
  mostrarDetalle(celdaEl);
});

cuadricula.addEventListener("keydown", (evento) => {
  if (!modeloActual) {
    return;
  }

  const celdaEl = evento.target.closest(".mapa-celda");
  if (!celdaEl) {
    return;
  }

  const indice = modeloActual.celdas.findIndex((celda) => celda.fecha === celdaEl.dataset.fecha);
  if (indice < 0) {
    return;
  }

  const celda = modeloActual.celdas[indice];
  let destino = null;

  switch (evento.key) {
    case "ArrowLeft":
      destino = indice - 7;
      break;
    case "ArrowRight":
      destino = indice + 7;
      break;
    case "ArrowUp":
      destino = celda.diaSemana > 0 ? indice - 1 : null;
      break;
    case "ArrowDown":
      destino = celda.diaSemana < 6 ? indice + 1 : null;
      break;
    case "Home":
      destino = celda.diaSemana;
      break;
    case "End":
      destino = 77 + celda.diaSemana;
      break;
    default:
      return;
  }

  evento.preventDefault();

  if (destino === null || destino < 0 || destino >= modeloActual.celdas.length) {
    return;
  }

  enfocarCelda(modeloActual.celdas[destino].fecha);
});

detalleDia.addEventListener("pointerenter", cancelarOcultar);
detalleDia.addEventListener("pointerleave", (evento) => {
  if (evento.pointerType !== "mouse") {
    return;
  }
  programarOcultar();
});

botonCerrarDetalle.addEventListener("click", cerrarDetalle);

document.addEventListener("pointerdown", (evento) => {
  if (detalleDia.hidden || !detalleDia.classList.contains("tactil")) {
    return;
  }
  if (detalleDia.contains(evento.target) || evento.target.closest(".mapa-celda")) {
    return;
  }
  cerrarDetalle();
});

document.addEventListener("keydown", (evento) => {
  if (evento.key !== "Escape" || detalleDia.hidden) {
    return;
  }
  const dentroDelDetalle = detalleDia.contains(document.activeElement);
  const fecha = fechaDetalle;
  cerrarDetalle();
  if (dentroDelDetalle && fecha) {
    enfocarCeldaSinDetalle(fecha);
  }
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const tema = campoTema.value.trim();
  const minutos = Number(campoMinutos.value);

  if (!campoFecha.value || !tema || !Number.isInteger(minutos) || minutos <= 0) {
    return;
  }

  const resultado = guardarSesion({
    date: campoFecha.value,
    topic: tema,
    minutes: minutos
  });

  if (!resultado.ok) {
    mensajeFormulario.textContent = resultado.mensaje;
    mensajeFormulario.hidden = false;
    return;
  }

  mensajeFormulario.hidden = true;
  formulario.reset();
  campoFecha.value = hoyLocal();
  campoTema.focus();
  renderizarTodo();
});

botonExportar.addEventListener("click", exportarHistorial);
botonImportar.addEventListener("click", () => archivoImportar.click());
botonDescargarOriginal.addEventListener("click", descargarOriginal);
botonDescargarRespaldo.addEventListener("click", descargarRespaldoLocal);

archivoImportar.addEventListener("change", async () => {
  const archivo = archivoImportar.files && archivoImportar.files[0];
  if (!archivo) {
    return;
  }

  try {
    const texto = await archivo.text();
    importarRespaldo(texto);
  } catch {
    mostrarMensajeRespaldo("No se pudo leer el archivo.", true);
  } finally {
    archivoImportar.value = "";
  }
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    renderizarTodo();
  }
});

window.addEventListener("focus", renderizarTodo);

window.addEventListener("storage", (evento) => {
  if (evento.key === CLAVE) {
    renderizarTodo();
  }
});

campoFecha.value = hoyLocal();
renderizarTodo();
programarActualizacionMedianoche();
