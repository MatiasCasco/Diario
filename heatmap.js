// Núcleo puro del mapa de calor (specs/001-heat-map).
// No usa DOM, localStorage ni el reloj: recibe los datos y "hoy" como parámetros.
(function (raiz) {
  "use strict";

  const MESES = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  const MESES_CORTOS = [
    "ene", "feb", "mar", "abr", "may", "jun",
    "jul", "ago", "sep", "oct", "nov", "dic"
  ];
  const DIAS_CORTOS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
  const CLAVE_RESPALDO = "diario-estudio-sesiones-respaldo";

  function fechaLocalISO(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${anio}-${mes}-${dia}`;
  }

  function parsearFechaISO(iso) {
    if (typeof iso !== "string") {
      return null;
    }
    const partes = FORMATO_FECHA.exec(iso);
    if (!partes) {
      return null;
    }
    const anio = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);
    const fecha = new Date(anio, mes - 1, dia, 12, 0, 0, 0);
    if (
      fecha.getFullYear() !== anio ||
      fecha.getMonth() !== mes - 1 ||
      fecha.getDate() !== dia
    ) {
      return null;
    }
    return fecha;
  }

  function esFechaISOValida(valor) {
    return parsearFechaISO(valor) !== null;
  }

  function sumarDias(iso, dias) {
    const fecha = parsearFechaISO(iso);
    if (!fecha) {
      return null;
    }
    fecha.setDate(fecha.getDate() + dias);
    return fechaLocalISO(fecha);
  }

  function inicioDeSemana(iso) {
    const fecha = parsearFechaISO(iso);
    if (!fecha) {
      return null;
    }
    fecha.setDate(fecha.getDate() - fecha.getDay());
    return fechaLocalISO(fecha);
  }

  function indiceDiaSemana(iso) {
    const fecha = parsearFechaISO(iso);
    return fecha ? fecha.getDay() : -1;
  }

  function obtenerVentana(hoy) {
    const domingo = inicioDeSemana(hoy);
    if (!domingo) {
      return null;
    }
    return {
      inicio: sumarDias(domingo, -77),
      fin: sumarDias(domingo, 6)
    };
  }

  function listarFechasVentana(hoy) {
    const ventana = obtenerVentana(hoy);
    if (!ventana) {
      return [];
    }
    const fechas = [];
    for (let i = 0; i < 84; i += 1) {
      fechas.push(sumarDias(ventana.inicio, i));
    }
    return fechas;
  }

  function obtenerDiaCorto(indice) {
    return DIAS_CORTOS[indice] || "";
  }

  function obtenerMesCorto(iso) {
    const fecha = parsearFechaISO(iso);
    return fecha ? MESES_CORTOS[fecha.getMonth()] : "";
  }

  function formatearFechaLarga(iso) {
    const fecha = parsearFechaISO(iso);
    if (!fecha) {
      return "";
    }
    return `${fecha.getDate()} de ${MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`;
  }

  function obtenerEtiquetasMes(hoy) {
    const fechas = listarFechasVentana(hoy);
    if (!fechas.length) {
      return [];
    }

    const etiquetas = [];
    for (let columna = 0; columna < 12; columna += 1) {
      for (let dia = 0; dia < 7; dia += 1) {
        const fecha = fechas[columna * 7 + dia];
        if (Number(fecha.slice(8, 10)) === 1) {
          etiquetas.push({ columna, etiqueta: obtenerMesCorto(fecha) });
          break;
        }
      }
    }

    const mesInicial = obtenerMesCorto(fechas[0]);
    const primeraColumna = fechas.slice(0, 7);
    const hayOtroInicio = primeraColumna.some(
      (fecha) =>
        Number(fecha.slice(8, 10)) === 1 &&
        obtenerMesCorto(fecha) !== mesInicial
    );

    if (!hayOtroInicio && !etiquetas.some((etiqueta) => etiqueta.columna === 0)) {
      etiquetas.push({ columna: 0, etiqueta: mesInicial });
    }

    etiquetas.sort((a, b) => a.columna - b.columna);
    return etiquetas;
  }

  function normalizarMinutos(valor) {
    if (typeof valor === "number") {
      return Number.isSafeInteger(valor) && valor > 0 ? valor : null;
    }
    if (typeof valor === "string") {
      const limpio = valor.trim();
      if (!/^\d+$/.test(limpio)) {
        return null;
      }
      const numero = Number(limpio);
      return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
    }
    return null;
  }

  function normalizarSesion(registro) {
    if (!registro || typeof registro !== "object" || Array.isArray(registro)) {
      return registro;
    }

    const sesion = { ...registro };

    if ("fecha" in sesion) {
      if (!("date" in sesion) || sesion.date === undefined) {
        sesion.date = sesion.fecha;
      }
      delete sesion.fecha;
    }
    if ("tema" in sesion) {
      if (!("topic" in sesion) || sesion.topic === undefined) {
        sesion.topic = sesion.tema;
      }
      delete sesion.tema;
    }
    if ("minutos" in sesion) {
      if (!("minutes" in sesion) || sesion.minutes === undefined) {
        sesion.minutes = sesion.minutos;
      }
      delete sesion.minutos;
    }

    return sesion;
  }

  function normalizarTema(tema) {
    if (typeof tema !== "string") {
      return "";
    }
    return tema.trim().replace(/\s+/g, " ");
  }

  function esSesionValida(sesion) {
    return (
      Boolean(sesion) &&
      typeof sesion === "object" &&
      !Array.isArray(sesion) &&
      typeof sesion.date === "string" &&
      esFechaISOValida(sesion.date) &&
      typeof sesion.topic === "string" &&
      normalizarTema(sesion.topic) !== "" &&
      normalizarMinutos(sesion.minutes) !== null
    );
  }

  function minutosSesion(sesion) {
    return normalizarMinutos(sesion && sesion.minutes) || 0;
  }

  function ordenarSesionesRecientesPrimero(sesiones) {
    return [...sesiones].sort((a, b) =>
      String(b && b.date).localeCompare(String(a && a.date))
    );
  }

  function deduplicarTemas(sesiones) {
    const vistos = new Set();
    const temas = [];

    for (const sesion of sesiones) {
      const tema = normalizarTema(sesion && sesion.topic);
      const clave = tema.toLowerCase();
      if (tema !== "" && !vistos.has(clave)) {
        vistos.add(clave);
        temas.push(tema);
      }
    }

    return temas;
  }

  function nivelPorMinutos(minutos) {
    if (!minutos || minutos <= 0) {
      return 0;
    }
    if (minutos < 30) {
      return 1;
    }
    if (minutos < 60) {
      return 2;
    }
    if (minutos < 120) {
      return 3;
    }
    return 4;
  }

  function formatearTotalDia(total) {
    if (!total || total <= 0) {
      return "Sin sesión";
    }
    if (total < 60) {
      return `${total} min`;
    }
    const horas = Math.floor(total / 60);
    const minutos = total % 60;
    return minutos === 0 ? `${horas} h` : `${horas} h ${minutos} min`;
  }

  function resumirDia(sesiones, fecha, hoy) {
    if (fecha > hoy) {
      return { esFuturo: true, minutosTotales: null, temas: [], nivel: 0 };
    }

    let total = 0;
    const delDia = [];

    for (const sesion of sesiones) {
      if (sesion && sesion.date === fecha) {
        total += minutosSesion(sesion);
        delDia.push(sesion);
      }
    }

    const temas = deduplicarTemas(ordenarSesionesRecientesPrimero(delDia));
    return {
      esFuturo: false,
      minutosTotales: total,
      temas,
      nivel: nivelPorMinutos(total)
    };
  }

  function describirDia(celda) {
    const fecha = formatearFechaLarga(celda.fecha);

    if (celda.esFuturo) {
      return `${fecha}, día futuro`;
    }

    const partes = [fecha];
    if (celda.esHoy) {
      partes.push("hoy");
    }

    if (!celda.minutosTotales) {
      partes.push("sin sesión");
    } else {
      partes.push(formatearTotalDia(celda.minutosTotales));
      if (celda.temas && celda.temas.length) {
        partes.push(`temas: ${celda.temas.join(", ")}`);
      }
    }

    return partes.join(", ");
  }

  function construirMapa(sesiones, hoy) {
    const ventana = obtenerVentana(hoy);
    const fechas = listarFechasVentana(hoy);
    const validas = [];

    for (const registro of sesiones || []) {
      const sesion = normalizarSesion(registro);
      if (
        esSesionValida(sesion) &&
        sesion.date >= ventana.inicio &&
        sesion.date <= ventana.fin
      ) {
        validas.push(sesion);
      }
    }

    const celdas = fechas.map((fecha, indice) => {
      const resumen = resumirDia(validas, fecha, hoy);
      const celda = {
        fecha,
        diaSemana: indiceDiaSemana(fecha),
        semana: Math.floor(indice / 7),
        esHoy: fecha === hoy,
        esFuturo: resumen.esFuturo,
        minutosTotales: resumen.minutosTotales,
        nivel: resumen.nivel,
        temas: resumen.temas
      };
      celda.nombreAccesible = describirDia(celda);
      return celda;
    });

    const filas = [];
    for (let dia = 0; dia < 7; dia += 1) {
      filas.push(celdas.filter((celda) => celda.diaSemana === dia));
    }

    return {
      hoy,
      inicio: ventana.inicio,
      fin: ventana.fin,
      filas,
      celdas,
      etiquetasMes: obtenerEtiquetasMes(hoy),
      etiquetasDia: [0, 1, 2, 3, 4, 5, 6].map(obtenerDiaCorto)
    };
  }

  function parsearDiarioGuardado(crudo) {
    if (crudo === null || crudo === undefined || crudo === "") {
      return { estado: "vacio", todas: [], visibles: [], crudo: crudo == null ? "" : crudo };
    }

    let datos;
    try {
      datos = JSON.parse(crudo);
    } catch {
      return { estado: "no-legible", todas: [], visibles: [], crudo };
    }

    if (!Array.isArray(datos)) {
      return { estado: "no-legible", todas: [], visibles: [], crudo };
    }

    const todas = datos.map(normalizarSesion);
    const visibles = todas.filter(esSesionValida);
    return { estado: "legible", todas, visibles, crudo };
  }

  function siguienteClaveRespaldo(clavesExistentes) {
    const claves = new Set(Array.isArray(clavesExistentes) ? clavesExistentes : []);
    if (!claves.has(CLAVE_RESPALDO)) {
      return CLAVE_RESPALDO;
    }
    let indice = 1;
    while (claves.has(`${CLAVE_RESPALDO}-${indice}`)) {
      indice += 1;
    }
    return `${CLAVE_RESPALDO}-${indice}`;
  }

  function serializarRespaldo(registros) {
    return JSON.stringify(registros);
  }

  function contarSesionesVisibles(registros) {
    return registros
      .map(normalizarSesion)
      .filter(esSesionValida).length;
  }

  function parsearTextoRespaldo(texto) {
    if (typeof texto !== "string") {
      return { valido: false, error: "El archivo está vacío o no es texto." };
    }

    let datos;
    try {
      datos = JSON.parse(texto);
    } catch {
      return { valido: false, error: "El archivo no contiene JSON válido." };
    }

    if (!Array.isArray(datos)) {
      return { valido: false, error: "El respaldo debe ser una lista de sesiones." };
    }

    if (datos.length > 0) {
      const reconocible = datos.some(
        (registro) =>
          registro &&
          typeof registro === "object" &&
          !Array.isArray(registro) &&
          ("date" in registro ||
            "fecha" in registro ||
            "topic" in registro ||
            "tema" in registro ||
            "minutes" in registro ||
            "minutos" in registro)
      );
      if (!reconocible) {
        return { valido: false, error: "El archivo no parece un respaldo de sesiones." };
      }
    }

    const registros = datos.map(normalizarSesion);
    const cantidadVisibles = contarSesionesVisibles(registros);
    return {
      valido: true,
      registros,
      cantidadVisibles,
      cantidadInvalidas: registros.length - cantidadVisibles
    };
  }

  function construirExportacion(diario, hoy) {
    if (diario.estado === "no-legible") {
      return {
        texto: String(diario.crudo == null ? "" : diario.crudo),
        tipoMime: "text/plain;charset=utf-8",
        nombreArchivo: `diario-estudio-datos-${hoy}.txt`
      };
    }

    return {
      texto: serializarRespaldo(diario.todas),
      tipoMime: "application/json;charset=utf-8",
      nombreArchivo: `diario-estudio-${hoy}.json`
    };
  }

  const MapaCalor = {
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
    serializarRespaldo,
    contarSesionesVisibles,
    parsearTextoRespaldo,
    construirExportacion
  };

  // Navegador: window.MapaCalor. Node (node --test): module.exports.
  if (typeof module !== "undefined" && module.exports) {
    module.exports = MapaCalor;
  } else {
    raiz.MapaCalor = MapaCalor;
  }
})(globalThis);

