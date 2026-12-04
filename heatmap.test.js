// Pruebas del núcleo puro del mapa de calor.
// Se ejecutan con `node --test` desde la raíz del proyecto.
const test = require("node:test");
const assert = require("node:assert/strict");

const MapaCalor = require("./heatmap.js");

const {
  fechaLocalISO,
  parsearFechaISO,
  esFechaISOValida,
  sumarDias,
  inicioDeSemana,
  indiceDiaSemana,
  obtenerVentana,
  listarFechasVentana,
  obtenerDiaCorto,
  obtenerMesCorto,
  obtenerEtiquetasMes,
  formatearFechaLarga,
  normalizarMinutos,
  normalizarSesion,
  esSesionValida,
  minutosSesion,
  ordenarSesionesRecientesPrimero,
  normalizarTema,
  deduplicarTemas,
  resumirDia,
  nivelPorMinutos,
  formatearTotalDia,
  describirDia,
  construirMapa,
  parsearDiarioGuardado,
  siguienteClaveRespaldo,
  construirExportacion,
  serializarRespaldo,
  parsearTextoRespaldo,
  contarSesionesVisibles
} = MapaCalor;

const HOY = "2026-12-03";

function sesion(date, topic, minutes) {
  return { date, topic, minutes };
}

test("MapaCalor se exporta en Node", () => {
  assert.equal(typeof MapaCalor, "object");
  assert.notEqual(MapaCalor, null);
});

test("fechaLocalISO usa componentes locales", () => {
  assert.equal(fechaLocalISO(new Date(2026, 11, 3, 23, 30)), "2026-12-03");
  assert.equal(fechaLocalISO(new Date(2026, 0, 1, 0, 15)), "2026-01-01");
});

test("parsearFechaISO construye a mediodía y rechaza fechas imposibles", () => {
  const fecha = parsearFechaISO("2026-12-03");
  assert.equal(fecha.getFullYear(), 2026);
  assert.equal(fecha.getMonth(), 11);
  assert.equal(fecha.getDate(), 3);
  assert.equal(fecha.getHours(), 12);
  assert.equal(parsearFechaISO("2026-02-30"), null);
  assert.equal(parsearFechaISO("2026-13-01"), null);
  assert.equal(parsearFechaISO("2026-1-1"), null);
  assert.equal(parsearFechaISO("2026-12-03T10:00"), null);
});

test("esFechaISOValida distingue bisiestos y formatos", () => {
  assert.equal(esFechaISOValida("2024-02-29"), true);
  assert.equal(esFechaISOValida("2026-02-29"), false);
  assert.equal(esFechaISOValida("2026-12-03"), true);
  assert.equal(esFechaISOValida("03-12-2026"), false);
  assert.equal(esFechaISOValida(null), false);
});

test("sumarDias cruza meses y años", () => {
  assert.equal(sumarDias("2026-12-31", 1), "2027-01-01");
  assert.equal(sumarDias("2026-03-01", -1), "2026-02-28");
  assert.equal(sumarDias("2026-12-03", 0), "2026-12-03");
});

test("inicioDeSemana empieza en domingo", () => {
  assert.equal(inicioDeSemana("2026-12-03"), "2026-11-29");
  assert.equal(inicioDeSemana("2026-11-29"), "2026-11-29");
  assert.equal(inicioDeSemana("2026-12-05"), "2026-11-29");
});

test("indiceDiaSemana va de domingo a sábado", () => {
  assert.equal(indiceDiaSemana("2026-11-29"), 0);
  assert.equal(indiceDiaSemana("2026-12-03"), 4);
  assert.equal(indiceDiaSemana("2026-12-05"), 6);
});

test("obtenerVentana y listarFechasVentana cubren 12 semanas", () => {
  assert.deepEqual(obtenerVentana(HOY), { inicio: "2026-09-13", fin: "2026-12-05" });
  const fechas = listarFechasVentana(HOY);
  assert.equal(fechas.length, 84);
  assert.equal(fechas[0], "2026-09-13");
  assert.equal(fechas[83], "2026-12-05");
});

test("obtenerDiaCorto y obtenerMesCorto usan tres letras", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(obtenerDiaCorto), [
    "dom", "lun", "mar", "mié", "jue", "vie", "sáb"
  ]);
  assert.equal(obtenerMesCorto("2026-01-15"), "ene");
  assert.equal(obtenerMesCorto("2026-12-15"), "dic");
});

test("obtenerEtiquetasMes coloca los meses sobre su primera columna", () => {
  assert.deepEqual(obtenerEtiquetasMes(HOY), [
    { columna: 0, etiqueta: "sep" },
    { columna: 2, etiqueta: "oct" },
    { columna: 7, etiqueta: "nov" },
    { columna: 11, etiqueta: "dic" }
  ]);
});

test("obtenerEtiquetasMes omite el mes inicial si su columna abre otro mes", () => {
  const etiquetas = obtenerEtiquetasMes("2026-06-14");
  assert.deepEqual(etiquetas[0], { columna: 0, etiqueta: "abr" });
  assert.equal(etiquetas.some((etiqueta) => etiqueta.etiqueta === "mar"), false);
});

test("obtenerEtiquetasMes cruza el año sin duplicar", () => {
  const etiquetas = obtenerEtiquetasMes("2027-01-15");
  const meses = etiquetas.map((etiqueta) => etiqueta.etiqueta);
  assert.deepEqual(meses, ["oct", "nov", "dic", "ene"]);
  assert.equal(new Set(meses).size, meses.length);
  assert.deepEqual(etiquetas.map((e) => e.columna), [...etiquetas.map((e) => e.columna)].sort((a, b) => a - b));
});

test("formatearFechaLarga escribe día, mes y año", () => {
  assert.equal(formatearFechaLarga("2026-12-03"), "3 de diciembre de 2026");
  assert.equal(formatearFechaLarga("2026-01-01"), "1 de enero de 2026");
});

test("normalizarMinutos acepta enteros y cadenas de dígitos", () => {
  assert.equal(normalizarMinutos(45), 45);
  assert.equal(normalizarMinutos(" 45 "), 45);
  assert.equal(normalizarMinutos("045"), 45);
  assert.equal(normalizarMinutos(0), null);
  assert.equal(normalizarMinutos(-5), null);
  assert.equal(normalizarMinutos(1.5), null);
  assert.equal(normalizarMinutos("1.5"), null);
  assert.equal(normalizarMinutos(NaN), null);
  assert.equal(normalizarMinutos(Infinity), null);
  assert.equal(normalizarMinutos(true), null);
  assert.equal(normalizarMinutos([]), null);
  assert.equal(normalizarMinutos({}), null);
  assert.equal(normalizarMinutos(null), null);
  assert.equal(normalizarMinutos("abc"), null);
});

test("normalizarSesion convierte claves antiguas sin mutar ni duplicar", () => {
  const original = { fecha: "2026-12-03", tema: "Álgebra", minutos: "45" };
  const copia = JSON.parse(JSON.stringify(original));
  assert.deepEqual(normalizarSesion(original), {
    date: "2026-12-03",
    topic: "Álgebra",
    minutes: "45"
  });
  assert.deepEqual(original, copia);

  assert.deepEqual(normalizarSesion({
    date: "2026-12-01",
    fecha: "2020-01-01",
    topic: "Actual",
    tema: "Antiguo",
    minutes: 30,
    minutos: 99,
    extra: true
  }), { date: "2026-12-01", topic: "Actual", minutes: 30, extra: true });

  assert.equal(normalizarSesion(null), null);
  assert.equal(normalizarSesion("texto"), "texto");
  assert.deepEqual(normalizarSesion([1, 2]), [1, 2]);
});

test("esSesionValida y minutosSesion aplican las reglas", () => {
  assert.equal(esSesionValida(sesion("2026-12-03", "Álgebra", 30)), true);
  assert.equal(esSesionValida(sesion("2026-12-03", "Álgebra", "30")), true);
  assert.equal(esSesionValida(sesion("2026-02-30", "Álgebra", 30)), false);
  assert.equal(esSesionValida(sesion("2026-12-03", "   ", 30)), false);
  assert.equal(esSesionValida(sesion("2026-12-03", "Álgebra", 0)), false);
  assert.equal(esSesionValida(sesion("2026-12-03", "Álgebra", 1.5)), false);
  assert.equal(esSesionValida(null), false);
  assert.equal(esSesionValida([1]), false);
  assert.equal(minutosSesion(sesion("2026-12-03", "Álgebra", "45")), 45);
  assert.equal(minutosSesion({ date: "2026-12-03", topic: "Álgebra", minutes: 0 }), 0);
});

test("ordenarSesionesRecientesPrimero es descendente y estable", () => {
  const ordenadas = ordenarSesionesRecientesPrimero([
    sesion("2026-12-01", "vieja", 10),
    sesion("2026-12-03", "primera", 10),
    sesion("2026-12-03", "segunda", 10),
    sesion("2026-12-02", "media", 10)
  ]);
  assert.deepEqual(ordenadas.map((s) => s.topic), ["primera", "segunda", "media", "vieja"]);
});

test("normalizarTema recorta y colapsa espacios", () => {
  assert.equal(normalizarTema("  Álgebra   lineal "), "Álgebra lineal");
  assert.equal(normalizarTema(""), "");
  assert.equal(normalizarTema("   "), "");
  assert.equal(normalizarTema(null), "");
  assert.equal(normalizarTema(42), "");
});

test("deduplicarTemas ignora mayúsculas pero conserva tildes", () => {
  const temas = deduplicarTemas([
    { topic: "Álgebra" },
    { topic: "álgebra" },
    { topic: "  Álgebra   lineal " },
    { topic: "algebra" },
    { topic: "" },
    { topic: null }
  ]);
  assert.deepEqual(temas, ["Álgebra", "Álgebra lineal", "algebra"]);
});

test("nivelPorMinutos respeta los umbrales fijos", () => {
  assert.equal(nivelPorMinutos(0), 0);
  assert.equal(nivelPorMinutos(1), 1);
  assert.equal(nivelPorMinutos(29), 1);
  assert.equal(nivelPorMinutos(30), 2);
  assert.equal(nivelPorMinutos(59), 2);
  assert.equal(nivelPorMinutos(60), 3);
  assert.equal(nivelPorMinutos(119), 3);
  assert.equal(nivelPorMinutos(120), 4);
  assert.equal(nivelPorMinutos(121), 4);
  assert.equal(nivelPorMinutos(500), 4);
});

test("formatearTotalDia usa horas y minutos", () => {
  assert.equal(formatearTotalDia(0), "Sin sesión");
  assert.equal(formatearTotalDia(45), "45 min");
  assert.equal(formatearTotalDia(60), "1 h");
  assert.equal(formatearTotalDia(90), "1 h 30 min");
});

test("resumirDia suma, marca futuros y días sin sesión", () => {
  const sesiones = [
    sesion("2026-12-03", "A", 30),
    sesion("2026-12-03", "B", 45),
    sesion("2026-12-03", "A", 15)
  ];
  const resumen = resumirDia(sesiones, "2026-12-03", HOY);
  assert.equal(resumen.minutosTotales, 90);
  assert.equal(resumen.nivel, 3);
  assert.deepEqual(resumen.temas, ["A", "B"]);

  assert.deepEqual(resumirDia(sesiones, "2026-12-04", HOY), {
    esFuturo: true,
    minutosTotales: null,
    temas: [],
    nivel: 0
  });

  const vacio = resumirDia(sesiones, "2026-12-02", HOY);
  assert.equal(vacio.minutosTotales, 0);
  assert.equal(vacio.nivel, 0);
  assert.deepEqual(vacio.temas, []);
});

test("resumirDia suma minutos guardados como cadena", () => {
  const resumen = resumirDia(
    [sesion("2026-12-03", "A", "30"), sesion("2026-12-03", "B", "45")],
    "2026-12-03",
    HOY
  );
  assert.equal(resumen.minutosTotales, 75);
  assert.equal(resumen.nivel, 3);
});

test("describirDia construye el nombre accesible", () => {
  const hoy = {
    fecha: "2026-12-03",
    esHoy: true,
    esFuturo: false,
    minutosTotales: 90,
    temas: ["Hoy A", "Hoy B"]
  };
  const texto = describirDia(hoy);
  assert.match(texto, /3 de diciembre de 2026/);
  assert.match(texto, /hoy/);
  assert.match(texto, /1 h 30 min/);
  assert.match(texto, /temas: Hoy A, Hoy B/);

  assert.match(describirDia({
    fecha: "2026-12-02", esHoy: false, esFuturo: false, minutosTotales: 0, temas: []
  }), /sin sesión/);

  assert.equal(describirDia({
    fecha: "2026-12-05", esHoy: false, esFuturo: true, minutosTotales: null, temas: []
  }), "5 de diciembre de 2026, día futuro");
});

test("construirMapa arma 7 filas de 12 y aplica ventana, hoy y futuros", () => {
  const sesiones = [
    sesion("2026-09-13", "Inicio", 30),
    sesion("2026-09-12", "Fuera", 30),
    sesion("2026-12-03", "Hoy A", 40),
    sesion("2026-12-03", "Hoy B", 50),
    sesion("2026-12-05", "Futuro", 30),
    sesion("2026-13-01", "Inválida", 30),
    sesion("2026-12-01", "", 30)
  ];
  const modelo = construirMapa(sesiones, HOY);

  assert.equal(modelo.hoy, HOY);
  assert.equal(modelo.inicio, "2026-09-13");
  assert.equal(modelo.fin, "2026-12-05");
  assert.equal(modelo.celdas.length, 84);
  assert.equal(modelo.filas.length, 7);
  for (const fila of modelo.filas) {
    assert.equal(fila.length, 12);
  }
  assert.equal(modelo.filas[0][0].fecha, "2026-09-13");
  assert.equal(modelo.filas[6][11].fecha, "2026-12-05");

  const inicio = modelo.celdas.find((celda) => celda.fecha === "2026-09-13");
  assert.equal(inicio.minutosTotales, 30);
  assert.equal(modelo.celdas.some((celda) => celda.fecha === "2026-09-12"), false);

  const hoyCelda = modelo.celdas.find((celda) => celda.fecha === HOY);
  assert.equal(hoyCelda.esHoy, true);
  assert.equal(hoyCelda.minutosTotales, 90);
  assert.equal(hoyCelda.nivel, 3);

  const futuro = modelo.celdas.find((celda) => celda.fecha === "2026-12-05");
  assert.equal(futuro.esFuturo, true);
  assert.equal(futuro.minutosTotales, null);
  assert.equal(futuro.temas.length, 0);

  assert.deepEqual(construirMapa(sesiones, HOY), modelo);
});

test("parsearDiarioGuardado distingue vacío, legible y no legible", () => {
  assert.equal(parsearDiarioGuardado(null).estado, "vacio");
  assert.equal(parsearDiarioGuardado("").estado, "vacio");

  const vacio = parsearDiarioGuardado("[]");
  assert.equal(vacio.estado, "legible");
  assert.deepEqual(vacio.todas, []);
  assert.deepEqual(vacio.visibles, []);

  assert.equal(parsearDiarioGuardado("{no").estado, "no-legible");
  assert.equal(parsearDiarioGuardado("{}").estado, "no-legible");
  assert.equal(parsearDiarioGuardado('"texto"').estado, "no-legible");

  const mixto = parsearDiarioGuardado(JSON.stringify([
    { date: "2026-12-03", topic: "A", minutes: 30 },
    { fecha: "2026-12-02", tema: "B", minutos: "45" },
    { date: "2026-02-30", topic: "C", minutes: 10 },
    null,
    { date: "2026-12-01", topic: "D", minutes: 0 }
  ]));
  assert.equal(mixto.estado, "legible");
  assert.equal(mixto.todas.length, 5);
  assert.equal(mixto.visibles.length, 2);
  assert.equal(mixto.visibles[1].date, "2026-12-02");
});

test("siguienteClaveRespaldo usa la primera clave libre", () => {
  assert.equal(siguienteClaveRespaldo([]), "diario-estudio-sesiones-respaldo");
  assert.equal(
    siguienteClaveRespaldo(["diario-estudio-sesiones-respaldo"]),
    "diario-estudio-sesiones-respaldo-1"
  );
  assert.equal(
    siguienteClaveRespaldo([
      "diario-estudio-sesiones-respaldo",
      "diario-estudio-sesiones-respaldo-1"
    ]),
    "diario-estudio-sesiones-respaldo-2"
  );
  assert.equal(
    siguienteClaveRespaldo(["diario-estudio-sesiones-respaldo-1"]),
    "diario-estudio-sesiones-respaldo"
  );
});

test("serializarRespaldo y contarSesionesVisibles conservan todo", () => {
  const registros = [
    { date: "2026-12-03", topic: "A", minutes: 30 },
    { date: "2026-02-30", topic: "B", minutes: 10 },
    null
  ];
  assert.deepEqual(JSON.parse(serializarRespaldo(registros)), registros);
  assert.equal(contarSesionesVisibles(registros), 1);
});

test("parsearTextoRespaldo valida y cuenta registros", () => {
  assert.equal(parsearTextoRespaldo("no json").valido, false);
  assert.equal(parsearTextoRespaldo("{}").valido, false);
  assert.equal(parsearTextoRespaldo("[1, 2]").valido, false);
  assert.equal(parsearTextoRespaldo(null).valido, false);

  const vacio = parsearTextoRespaldo("[]");
  assert.equal(vacio.valido, true);
  assert.deepEqual(vacio.registros, []);
  assert.equal(vacio.cantidadVisibles, 0);

  const resultado = parsearTextoRespaldo(JSON.stringify([
    { date: "2026-12-03", topic: "A", minutes: 30 },
    { fecha: "2026-12-02", tema: "B", minutos: 45 },
    { date: "2026-12-01", topic: "", minutes: 10 },
    null
  ]));
  assert.equal(resultado.valido, true);
  assert.equal(resultado.registros.length, 4);
  assert.equal(resultado.cantidadVisibles, 2);
  assert.equal(resultado.cantidadInvalidas, 2);
  assert.equal(resultado.cantidadVisibles + resultado.cantidadInvalidas, resultado.registros.length);
  assert.equal(resultado.registros[1].date, "2026-12-02");
});

test("construirExportacion usa JSON o texto original", () => {
  const legible = {
    estado: "legible",
    todas: [{ date: "2026-12-03", topic: "A", minutes: 30 }],
    visibles: [{ date: "2026-12-03", topic: "A", minutes: 30 }],
    crudo: "[]"
  };
  const exportacion = construirExportacion(legible, HOY);
  assert.match(exportacion.tipoMime, /json/);
  assert.match(exportacion.nombreArchivo, /\.json$/);
  assert.deepEqual(JSON.parse(exportacion.texto), legible.todas);

  const roto = { estado: "no-legible", todas: [], visibles: [], crudo: "{no" };
  const original = construirExportacion(roto, HOY);
  assert.match(original.tipoMime, /text\/plain/);
  assert.match(original.nombreArchivo, /\.txt$/);
  assert.equal(original.texto, "{no");
});
