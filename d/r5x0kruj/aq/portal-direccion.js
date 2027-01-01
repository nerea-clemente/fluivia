/* AQ Portal · Dirección: panel de gestión del centro.
   Lee y escribe en el modelo compartido (AQD). Los datos propios de dirección se añaden
   en tiempo de ejecución en AQD.d.dir y AQD.d.reglasCentro (inicialización idempotente). */
(function () {
  var P = window.AQP, D = window.AQD; if (!P || !D) return;
  var esc = D.esc, I = P.I;

  /* ================= Datos propios de dirección ================= */
  // Cifras agregadas del curso (todo ficticio). Las fichas detalladas salen de AQD.
  var MESES_CURSO = ['sep', 'oct', 'nov', 'dic', 'ene', 'feb', 'mar', 'abr', 'may', 'jun'];
  var NUEVAS_ACTUAL = [24, 11, 5, 2, 5, 3, 1];         // marzo suma después las matrículas del CRM
  var NUEVAS_ANTERIOR = [21, 10, 6, 1, 3, 4, 3, 2, 1, 0];
  var RENOVADAS_CURSO = 71;                               // alumnos que renovaron de 2025–2026
  var ACTIVOS_ANTERIOR = 109;                             // alumnos activos en marzo de 2026
  var BASE_LEADS = { solicitudes: 81, contactadas: 74, pruebas: 46, propuestas: 41, matriculas: 37 };
  var BASE_ORIGEN = { 'Web · preinscripción': 28, 'Web · prueba de nivel': 19, 'Teléfono': 14, 'Recomendación': 12, 'Presencial': 8 };
  var BAJAS = [
    { nombre: 'Nerea Climent Vives', grupo: 'eso-key', fecha: '2026-10-14', motivo: 'Incompatibilidad con el horario de entrenamientos' },
    { nombre: 'Tomás Aliaga Peña', grupo: 'ad-b1', fecha: '2026-11-03', motivo: 'Cambio de turno en el trabajo' },
    { nombre: 'Berta Usó Miralles', grupo: 'pri-fl', fecha: '2026-11-21', motivo: 'Cambio de residencia' },
    { nombre: 'Samuel Roca Boix', grupo: 'eso-pet-b', fecha: '2026-12-09', motivo: 'Demasiadas actividades extraescolares' },
    { nombre: 'Rosa Chover Pitarch', grupo: 'ad-b2', fecha: '2027-01-12', motivo: 'Motivos personales' },
    { nombre: 'Óscar Benet Lliso', grupo: 'eso-pet-b', fecha: '2027-01-20', motivo: 'Cambio de residencia' },
    { nombre: 'Clara Ibars Sorlí', grupo: 'ad-b1', fecha: '2027-02-02', motivo: 'Cambio de turno en el trabajo' },
    { nombre: 'Víctor Alepuz Tárrega', grupo: 'inf-a', fecha: '2027-02-17', motivo: 'Adaptación: volverá en septiembre' }
  ];
  var ASIS_BASE = { 'inf-a': 95, 'inf-b': 94, 'pri-st': 93, 'pri-mo': 95, 'pri-fl': 92, 'eso-key': 90, 'eso-pet': 91, 'eso-pet-b': 88, 'b2a': 94, 'b2b': 92, 'c1a': 93, 'ad-b1': 85, 'ad-b2': 87, 'ad-c1': 90 };
  var MEDIA = { 'pri-st': 8.4, 'pri-mo': 8.6, 'pri-fl': 7.9, 'eso-key': 7.4, 'eso-pet': 7.2, 'eso-pet-b': 6.9, 'b2a': 7.9, 'b2b': 7.3, 'c1a': 7.8, 'ad-b1': 7.5, 'ad-b2': 7.7, 'ad-c1': 8.1 };
  var MEDIA_ANT = { 'pri-st': 8.1, 'pri-mo': 8.3, 'pri-fl': 7.6, 'eso-key': 7.5, 'eso-pet': 6.8, 'eso-pet-b': 6.7, 'b2a': 7.4, 'b2b': 7.2, 'c1a': 7.6, 'ad-b1': 7.3, 'ad-b2': 7.6, 'ad-c1': 7.9 };
  // Preparación Cambridge agregada de otros grupos (puntuación orientativa media de práctica)
  var PREP_GRUPOS = { 'eso-key': { media: 131, sim: 1 }, 'eso-pet': { media: 151, sim: 2 }, 'eso-pet-b': { media: 146, sim: 2 }, 'b2b': { media: 164, sim: 2 }, 'c1a': { media: 185, sim: 2 }, 'ad-b2': { media: 167, sim: 1 }, 'ad-c1': { media: 183, sim: 2 } };
  var USO_LEARN = { 'inf-a': [0, 0, 'En clase con AQ Play'], 'inf-b': [0, 0, 'En clase con AQ Play'], 'pri-st': [67, 14], 'pri-mo': [80, 18], 'pri-fl': [75, 21], 'eso-key': [78, 26], 'eso-pet': [90, 34], 'eso-pet-b': [71, 24], 'b2a': [89, 41], 'b2b': [75, 33], 'c1a': [86, 38], 'ad-b1': [50, 19], 'ad-b2': [63, 27], 'ad-c1': [78, 46] };
  var SESIONES_SEM = [212, 236, 228, 251, 198, 264, 281, 296];
  var SEMANAS = ['11 ene', '18 ene', '25 ene', '1 feb', '8 feb', '15 feb', '22 feb', '1 mar'];

  var ETAPAS = ['Infantil', 'Primaria', 'ESO', 'ESO y Bachillerato', 'Bachillerato', 'Adultos'];
  var FLUJOS = { captacion: 'Captación', alta: 'Altas', asistencia: 'Asistencia', aprendizaje: 'AQ Learn', informes: 'Informes', renovaciones: 'Renovaciones', examenes: 'Exámenes', inglaterra: 'Inglaterra', facturacion: 'Facturación', comunicaciones: 'Comunicaciones' };
  var FLUJO_IC = { captacion: 'inbox', alta: 'user-plus', asistencia: 'user-check', aprendizaje: 'book-open', informes: 'file-text', renovaciones: 'refresh-cw', examenes: 'award', inglaterra: 'plane', facturacion: 'wallet', comunicaciones: 'send' };

  function init() {
    var d = D.d;
    if (!d.reglasCentro) D.guardar(function (d) {
      d.reglasCentro = {
        ausencias: { activo: true, canal: 'Portal y correo', cuando: 'Al registrar la asistencia' },
        recibos: { activo: true, dias: 3, repetir: 7, canal: 'Portal y correo' },
        renovacion: { activo: true, cada: 7, maximo: 3 },
        leads: { activo: true, aviso: 'Recepción (María José López)', plazo: 24 },
        informeSemanal: { activo: true, dia: 'lunes' },
        examenes: { limite: '2027-03-26', avisoDocs: true }
      };
    }, 'dir-init');
    if (!d.dir || d.dir.v !== 1) D.guardar(function (d) {
      var fams = d.familias.filter(function (f) { return f.id !== 'fam-martinez'; });
      var recibos = [];
      fams.forEach(function (f, k) {
        var h = d.alumnos.filter(function (a) { return a.id === f.hijos[0]; })[0];
        var nom = h ? h.corto : '';
        var est = k % 11 === 3 ? 'pendiente' : k % 23 === 5 ? 'devuelto' : 'pagado';
        recibos.push({ id: 'rg-m-' + k, familia: f.id, concepto: 'Mensualidad de marzo · ' + nom, fecha: '2027-03-01', vence: '2027-03-05', estado: est, metodo: k % 6 === 2 ? 'Transferencia' : 'Domiciliación' });
        recibos.push({ id: 'rg-f-' + k, familia: f.id, concepto: 'Mensualidad de febrero · ' + nom, fecha: '2027-02-01', vence: '2027-02-05', estado: k === 14 ? 'pendiente' : 'pagado', metodo: k % 6 === 2 ? 'Transferencia' : 'Domiciliación' });
      });
      var ins = [];
      d.alumnos.forEach(function (a, k) {
        if (a.id === 'lucia' || a.id === 'pablo') return;
        var g = d.grupos.filter(function (x) { return x.id === a.grupo; })[0];
        if (!g || !g.examen || a.grupo === 'pri-mo' && k % 3 === 0) return;
        var fecha = { 'B2 First for Schools': '2027-06-12', 'A1 Movers': '2027-06-05', 'B1 Preliminary for Schools': '2027-06-05', 'C1 Advanced': '2027-06-19', 'A2 Key for Schools': '2027-06-05', 'A2 Flyers': '2027-06-05', 'Pre A1 Starters': '2027-06-05' }[g.examen] || '2027-06-12';
        var docOk = k % 4 !== 1, pagoOk = k % 5 !== 2;
        ins.push({ id: 'ins-g-' + k, alumno: a.id, examen: g.examen, fecha: fecha, centro: 'AQ Centro de Inglés', estado: docOk && pagoOk ? 'confirmada' : 'pendiente', documentacion: docOk ? 'Completa' : 'Falta autorización firmada', pago: pagoOk ? 'pagado' : 'pendiente' });
      });
      d.dir = { v: 1, recibos: recibos, inscripciones: ins, altas: [], informesGenerados: [] };
    }, 'dir-init');
  }

  /* ================= Cálculos ================= */
  var hoy = function () { return D.hoy(); };
  function nom(id) { var a = D.alumno(id); return a ? a.nombre : id; }
  function nomCorto(id) { var a = D.alumno(id); return a ? a.nombre.split(' ').slice(0, 2).join(' ') : id; }
  function gNom(id) { var g = D.grupo(id); return g ? g.nombre : 'Sin grupo'; }
  function pNom(id) { var p = D.profesor(id); return p ? p.nombre : ''; }
  function altasEn(gid) { return D.d.dir.altas.filter(function (x) { return x.grupo === gid; }).length; }
  function ocupados(g) { return g.alumnos + altasEn(g.id); }
  function pct(a, b) { return b ? Math.round(a / b * 100) : 0; }
  function fmt(n) { return String(n).replace('.', ','); }
  function horasGrupo(g) { return g.horario.reduce(function (s, h) { return s + (min(h.fin) - min(h.ini)) / 60; }, 0); }
  function min(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }

  function asistenciaTri(aid) { var a = D.alumno(aid), g = a && D.grupo(a.grupo); return g && g.horario && window.AQAF ? AQAF.asistencia(aid).pct : null; }
  function asistenciaGrupo(gid) {
    var al = D.alumnosDe(gid).map(function (a) { return asistenciaTri(a.id); }).filter(function (x) { return x != null; });
    if (al.length) return Math.round(al.reduce(function (s, x) { return s + x; }, 0) / al.length);
    var base = ASIS_BASE[gid] || 90, pres = 0, tot = 0;
    Object.keys(D.d.asistencia).forEach(function (k) {
      if (k.split('|')[0] !== gid) return; var r = D.d.asistencia[k];
      Object.keys(r).forEach(function (al) { tot++; if (r[al] === 'presente' || r[al] === 'retraso') pres++; });
    });
    if (!tot) return base;
    return Math.round((base * 20 + pres / tot * 100 * Math.min(tot, 20)) / (20 + Math.min(tot, 20)));
  }
  function asistenciaAlumno(aid) {
    var a = D.alumno(aid); if (!a) return null; var tri = asistenciaTri(aid); if (tri != null) return tri; var tot = 0, pres = 0;
    Object.keys(D.d.asistencia).forEach(function (k) { var r = D.d.asistencia[k]; if (r[aid]) { tot++; if (r[aid] === 'presente' || r[aid] === 'retraso') pres++; } });
    var base = asistenciaGrupo(a.grupo) + ((aid.length * 7) % 5) - 2;
    if (tot) base = Math.round((base * 8 + pres / tot * 100 * tot) / (8 + tot));
    return Math.min(100, base);
  }
  function indicadores() {
    var d = D.d, G = d.grupos;
    var activos = G.reduce(function (s, g) { return s + ocupados(g); }, 0);
    var capacidad = G.reduce(function (s, g) { return s + g.capacidad; }, 0);
    var leadsMatric = d.leads.filter(function (l) { return l.estado === 'matriculado'; }).length;
    var nuevas = NUEVAS_ACTUAL.slice(); nuevas[6] += leadsMatric;
    var totNuevas = nuevas.reduce(function (s, x) { return s + x; }, 0);
    var antHastaMar = NUEVAS_ANTERIOR.slice(0, 7).reduce(function (s, x) { return s + x; }, 0);
    var L = d.leads;
    var enEtapa = function (lista) { return L.filter(function (l) { return lista.indexOf(l.estado) > -1; }).length; };
    var embudo = {
      solicitudes: BASE_LEADS.solicitudes + L.length,
      contactadas: BASE_LEADS.contactadas + enEtapa(['contactado', 'prueba', 'propuesta', 'matriculado']),
      pruebas: BASE_LEADS.pruebas + L.filter(function (l) { return l.nivelPrueba || ['prueba', 'propuesta', 'matriculado'].indexOf(l.estado) > -1; }).length,
      propuestas: BASE_LEADS.propuestas + enEtapa(['propuesta', 'matriculado']),
      matriculas: BASE_LEADS.matriculas + leadsMatric
    };
    var R = d.renovaciones, rc = { confirmada: 0, pendiente: 0, info: 0, baja: 0 };
    R.forEach(function (r) { rc[r.estado] = (rc[r.estado] || 0) + 1; });
    var rec = todosRecibos().filter(function (r) { return r.fecha.slice(0, 7) === '2027-03'; }); // los mismos que el panel de marzo de Facturación
    var recOk = rec.filter(function (r) { return r.estado === 'pagado'; }).length;
    var asis = Math.round(G.reduce(function (s, g) { return s + asistenciaGrupo(g.id) * g.alumnos; }, 0) / G.reduce(function (s, g) { return s + g.alumnos; }, 0));
    var conNota = G.filter(function (g) { return MEDIA[g.id]; });
    var media = conNota.reduce(function (s, g) { return s + MEDIA[g.id] * g.alumnos; }, 0) / conNota.reduce(function (s, g) { return s + g.alumnos; }, 0);
    return {
      activos: activos, capacidad: capacidad, ocupacion: pct(activos, capacidad), grupos: G.length,
      nuevas: nuevas, totNuevas: totNuevas, antHastaMar: antHastaMar, embudo: embudo,
      conversion: pct(embudo.matriculas, embudo.solicitudes), nuevosLeads: L.filter(function (l) { return l.estado === 'nuevo'; }).length,
      ren: rc, renTotal: R.length, recibos: rec.length, recibosOk: recOk, recibosPend: rec.filter(function (r) { return r.estado !== 'pagado'; }).length,
      asistencia: asis, media: Math.round(media * 10) / 10, bajas: BAJAS.length
    };
  }
  function todosRecibos() { return D.d.recibos.map(function (r) { return Object.assign({ metodo: 'Domiciliación', vence: r.vence || r.fecha }, r); }).concat(D.d.dir.recibos); }
  function todasInscripciones() { return D.d.inscripciones.concat(D.d.dir.inscripciones); }
  function familiaDe(aid) { var a = D.alumno(aid); return a ? D.familia(a.familia) : null; }
  function famNombre(f) { return f ? f.tutor : ''; }
  function hijosTxt(f) { return f.hijos.map(function (h) { var a = D.alumno(h); return a ? a.corto : h; }).join(' y '); }

  /* ================= Componentes propios ================= */
  function tag(t, e) { return P.tag(t, e); }
  var EST_REN = { confirmada: ['Confirmada', 'ok'], pendiente: ['Pendiente de respuesta', 'aviso'], info: ['Pide información', 'info'], baja: ['No continuará', 'error'] };
  var EST_LEAD = { nuevo: ['Nueva', 'info'], contactado: ['Contactada', 'neutro'], prueba: ['Prueba de nivel', 'aviso'], propuesta: ['Propuesta enviada', 'aviso'], matriculado: ['Matriculada', 'ok'], descartado: ['Descartada', 'neutro'] };
  var ETAPAS_LEAD = ['nuevo', 'contactado', 'prueba', 'propuesta', 'matriculado'];
  var EST_REC = { pagado: ['Pagado', 'ok'], pendiente: ['Pendiente', 'aviso'], devuelto: ['Devuelto', 'error'] };

  function sel(id, opciones, valor, etiqueta) {
    return '<label class="di-filtro"><span class="sr-only">' + esc(etiqueta) + '</span><select class="pin" id="' + id + '" aria-label="' + esc(etiqueta) + '">' +
      opciones.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(valor) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>';
  }
  function buscador(id, valor, ph) { return '<label class="di-buscar">' + I('search', 15) + '<input type="search" class="pin" id="' + id + '" value="' + esc(valor || '') + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '"></label>'; }
  function tabla(cab, filas, o) {
    o = o || {};
    return '<div class="pp-tabla-env"><table class="pp-tabla di-tabla ' + (o.clase || '') + '"><thead><tr>' + cab.map(function (c) {
      var t = Array.isArray(c) ? c[0] : c, cl = Array.isArray(c) ? c[1] : ''; return '<th' + (cl ? ' class="' + cl + '"' : '') + ' scope="col">' + t + '</th>';
    }).join('') + '</tr></thead><tbody>' + (filas.length ? filas.join('') : '<tr><td colspan="' + cab.length + '">' + P.vacio(o.vacio || 'No hay resultados con estos filtros', o.vacioTxt || 'Prueba a cambiar o quitar algún filtro.', 'search') + '</td></tr>') + '</tbody></table></div>';
  }
  // Barras horizontales: [{et, v, max, txt, sub, clase, href}]
  function hbarras(items, o) {
    o = o || {};
    return '<ul class="di-hb' + (o.compacta ? ' compacta' : '') + '">' + items.map(function (x) {
      var w = Math.max(0, Math.min(100, x.v / (x.max || 100) * 100));
      return '<li' + (x.clase ? ' class="' + x.clase + '"' : '') + ' title="' + esc(x.et + ': ' + (x.txt || x.v)) + '"><span class="et">' + (x.href ? '<a href="' + x.href + '">' + esc(x.et) + '</a>' : esc(x.et)) + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>' +
        '<span class="pista"><i style="width:' + w + '%"></i>' + (x.marca != null ? '<b class="marca" style="left:' + x.marca + '%"></b>' : '') + '</span><span class="val cifra">' + (x.txt || x.v) + '</span></li>';
    }).join('') + '</ul>';
  }
  // Barra segmentada de estados: [{t, n, e}]
  function segmentos(items, total) {
    return '<div class="di-seg" role="img" aria-label="' + esc(items.map(function (x) { return x.t + ': ' + x.n; }).join(', ')) + '">' + items.filter(function (x) { return x.n; }).map(function (x) {
      return '<i class="s-' + x.e + '" style="flex:' + x.n + '" title="' + esc(x.t + ': ' + x.n + ' (' + pct(x.n, total) + ' %)') + '"></i>';
    }).join('') + '</div>';
  }
  function flujo(pasos, activo) {
    return '<ol class="di-flujo">' + pasos.map(function (p, i) {
      var c = activo == null ? '' : i < activo ? 'hecho' : i === activo ? 'actual' : '';
      return '<li class="' + c + '"><span class="n">' + (c === 'hecho' ? I('check', 13) : i + 1) + '</span><span class="t">' + p[0] + (p[1] ? '<small>' + p[1] + '</small>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  // Línea pequeña con el ancho real del panel (el texto no se encoge): datos [n], etiquetas [t]
  function lineaMini(datos, etq, o) {
    o = o || {}; var W = o.w || 360, H = o.h || 130, iz = 30, ab = 20, ar = 8, de = 10, min = o.min, max = o.max, n = datos.length;
    var px = function (i) { return iz + (W - iz - de) * (n === 1 ? .5 : i / (n - 1)); }, py = function (v) { return ar + (H - ar - ab) * (1 - (v - min) / (max - min)); };
    var s = '<svg class="pg di-mini-linea" viewBox="0 0 ' + W + ' ' + H + '" style="max-width:' + W + 'px" role="img" aria-label="' + esc(o.etiqueta || '') + '">';
    (o.marcas || [min, max]).forEach(function (v) { s += '<line class="eje" x1="' + iz + '" x2="' + (W - de) + '" y1="' + py(v) + '" y2="' + py(v) + '"/><text x="' + (iz - 6) + '" y="' + (py(v) + 4) + '" text-anchor="end">' + v + '</text>'; });
    if (o.ref != null) s += '<line x1="' + iz + '" x2="' + (W - de) + '" y1="' + py(o.ref) + '" y2="' + py(o.ref) + '" stroke="#8A5A00" stroke-width="1"/><text x="' + (W - de) + '" y="' + (py(o.ref) - 5) + '" text-anchor="end" style="fill:#8A5A00">' + esc(o.refTexto || '') + '</text>';
    etq.forEach(function (e, i) { if (e) s += '<text x="' + px(i) + '" y="' + (H - 4) + '" text-anchor="' + (i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle') + '">' + esc(e) + '</text>'; });
    s += '<polyline fill="none" stroke="#233D60" stroke-width="2" stroke-linejoin="round" points="' + datos.map(function (v, i) { return px(i) + ',' + py(v); }).join(' ') + '"/>';
    datos.forEach(function (v, i) { var ult = i === n - 1; s += '<circle cx="' + px(i) + '" cy="' + py(v) + '" r="' + (ult ? 4.5 : 3.5) + '" fill="' + (ult ? '#233D60' : '#fff') + '" stroke="#233D60" stroke-width="2"><title>' + esc((etq[i] || '') + ': ' + v) + '</title></circle>'; if (ult) s += '<text x="' + (px(i) - 8) + '" y="' + (py(v) - 9) + '" text-anchor="end" style="fill:#202020;font-weight:600">' + v + '</text>'; });
    return s + '</svg>';
  }
  function notaSim(t) { return '<p class="di-notasim">' + P.sim('Simulado') + '<span>' + t + '</span></p>'; }
  function raizVista(el, html) { el.innerHTML = '<div class="di">' + html + '</div>'; if (window.AQI && AQI.pinta) AQI.pinta(el); return el.firstChild; }
  function cifra(n, t) { return '<span class="di-cifra"><b class="cifra">' + n + '</b>' + t + '</span>'; }

  var F = {}; // filtros por vista (se conservan al repintar)
  function repinta() { P.render(); }
  function vista(ruta, fn) { P.vista('direccion', ruta, function (el, ctx) { init(); fn(el, ctx); }); }

  /* ================= Resumen ================= */
  function lineaRegistro(r) {
    var hoyR = r.t.indexOf(hoy()) === 0;
    return '<li><span class="di-reg-ic f-' + esc(r.flujo) + '">' + I(FLUJO_IC[r.flujo] || 'circle-dot', 15) + '</span><div><p>' + esc(r.texto) + '</p><small>' + esc(FLUJOS[r.flujo] || r.flujo) + ' · ' + (hoyR ? 'hoy, ' + r.t.split('T')[1] : esc(D.fecha(r.t, 'corta')) + ', ' + r.t.split('T')[1]) + '</small></div>' + (r.simulado ? '<span class="der">' + P.sim('Simulado') + '</span>' : '') + '</li>';
  }

  vista('inicio', function (el) {
    var k = indicadores(), d = D.d, G = d.grupos;
    var nuevosLeads = d.leads.filter(function (l) { return l.estado === 'nuevo'; });
    var confHoy = d.renovaciones.filter(confirmadaHoy);
    var kpis = P.kpis([
      { t: 'Alumnos activos', v: k.activos, var: '+' + (k.activos - ACTIVOS_ANTERIOR) + ' que en marzo de 2026', tend: 'sube' },
      { t: 'Ocupación', v: k.ocupacion + ' %', var: k.activos + ' de ' + k.capacidad + ' plazas · ' + k.grupos + ' grupos' },
      { t: 'Nuevas matrículas', v: k.totNuevas, var: '+' + (k.totNuevas - k.antHastaMar) + ' que el curso pasado', tend: 'sube' },
      { t: 'Reservas 2027–2028', v: k.ren.confirmada + '<small class="di-de"> / ' + k.renTotal + '</small>', var: pct(k.ren.confirmada, k.renTotal) + ' % confirmadas' },
      { t: 'Asistencia media', v: k.asistencia + ' %', var: 'Curso 2026–2027' },
      { t: 'Recibos de marzo al día', v: pct(k.recibosOk, k.recibos) + ' %', var: k.recibosPend + ' recibos sin cobrar', tend: k.recibosPend ? 'baja' : 'sube' }
    ]);
    var sec = '<div class="di-kpis2">' +
      cifra(k.embudo.solicitudes, 'solicitudes de información') + cifra(k.embudo.pruebas, 'pruebas de nivel realizadas') + cifra(k.conversion + ' %', 'conversión solicitud → matrícula') +
      cifra(k.bajas, 'bajas en el curso') + cifra(fmt(k.media), 'nota media (sobre 10)') + cifra(k.nuevosLeads, 'solicitudes sin atender') + '</div>';

    // Para hoy
    var pend = d.renovaciones.filter(function (r) { return r.estado === 'pendiente'; }).length;
    var insDoc = todasInscripciones().filter(function (x) { return x.documentacion !== 'Completa'; }).length;
    var devueltos = todosRecibos().filter(function (r) { return r.estado === 'devuelto'; }).length;
    var pendWr = d.writings.filter(function (w) { return w.estado === 'pendiente'; }).length;
    var tareas = [
      nuevosLeads.length ? ['inbox', nuevosLeads.length + (nuevosLeads.length === 1 ? ' solicitud nueva' : ' solicitudes nuevas') + ' en el CRM', nuevosLeads.map(function (l) { return l.nombre; }).slice(0, 3).join(', '), '#/captacion', 'info'] : null,
      confHoy.length ? ['circle-check', confHoy.length + (confHoy.length === 1 ? ' reserva confirmada hoy' : ' reservas confirmadas hoy'), confHoy.map(function (r) { return nomCorto(r.alumno); }).join(', '), '#/renovaciones', 'ok'] : null,
      pend ? ['refresh-cw', pend + ' familias sin responder a la reserva', 'Campaña 2027–2028', '#/renovaciones', 'aviso'] : null,
      insDoc ? ['award', insDoc + ' inscripciones de Cambridge con documentación pendiente', 'El plazo termina el ' + D.fecha(d.reglasCentro.examenes.limite), '#/cambridge', 'aviso'] : null,
      devueltos ? ['wallet', devueltos + (devueltos === 1 ? ' recibo devuelto' : ' recibos devueltos'), 'Mensualidad de marzo', '#/facturacion', 'error'] : null,
      pendWr ? ['pen-line', pendWr + ' writings por corregir en B2 First A', 'Simona Jurcikova', '#/profesorado', 'neutro'] : null
    ].filter(Boolean);
    var hoyHtml = '<ul class="pp-lista di-tareas">' + tareas.map(function (t) {
      return '<li><span class="di-tarea-ic e-' + t[4] + '">' + I(t[0], 16) + '</span><div><a href="' + t[3] + '" class="neg">' + esc(t[1]) + '</a><div class="meta">' + esc(t[2]) + '</div></div><span class="der">' + I('chevron-right', 16) + '</span></li>';
    }).join('') + '</ul>';

    // Evolución de matrículas (acumulado)
    var acA = [], acB = [], s1 = 0, s2 = 0;
    MESES_CURSO.forEach(function (m, i) { s2 += NUEVAS_ANTERIOR[i]; acB.push(s2); if (i < k.nuevas.length) { s1 += k.nuevas[i]; acA.push(s1); } else acA.push(null); });
    var evo = P.lineas([{ nombre: 'Curso 2025–2026', color: '#A8A29B', datos: acB }, { nombre: 'Curso 2026–2027', color: '#233D60', datos: acA }], MESES_CURSO, { min: 0, max: 60, alto: 190, etiqueta: 'Nuevas matrículas acumuladas por mes' }) +
      '<div class="fila-e mt-8">' + P.leyenda([['Curso 2026–2027', '#233D60'], ['Curso 2025–2026', '#A8A29B']]) + '<span class="peq gris">Matrículas nuevas acumuladas, sin contar renovaciones (' + RENOVADAS_CURSO + ')</span></div>';

    // Ocupación por grupo
    var ocup = G.slice().sort(function (a, b) { return ocupados(b) / b.capacidad - ocupados(a) / a.capacidad; }).map(function (g) {
      var o = ocupados(g), p = pct(o, g.capacidad);
      return { et: g.nombre, sub: g.nivel + ' · ' + g.aula, v: p, txt: o + '/' + g.capacidad, clase: p >= 100 ? 'lleno' : p < 75 ? 'bajo' : '' };
    });
    var ocupHtml = hbarras(ocup, { compacta: true }) + '<div class="di-leyenda-txt">' + I('info', 13) + '<span>Lleno: 100 % · Con margen: menos del 75 % · ' + (k.capacidad - k.activos) + ' plazas libres en total</span></div>';

    // Renovaciones
    var rItems = [{ t: 'Confirmadas', n: k.ren.confirmada, e: 'ok' }, { t: 'Pendientes de respuesta', n: k.ren.pendiente, e: 'aviso' }, { t: 'Piden información', n: k.ren.info, e: 'info' }, { t: 'No continuarán', n: k.ren.baja, e: 'error' }];
    var renHtml = '<div class="di-ren-cab"><b class="cifra">' + pct(k.ren.confirmada, k.renTotal) + ' %</b><span>de reservas confirmadas para 2027–2028 (' + k.ren.confirmada + ' de ' + k.renTotal + ' alumnos en campaña)</span></div>' + segmentos(rItems, k.renTotal) +
      '<ul class="di-seg-ley">' + rItems.map(function (x) { return '<li>' + tag(x.t, x.e) + '<b class="cifra">' + x.n + '</b></li>'; }).join('') + '</ul>' +
      (confHoy.length ? P.msg('<b>Reserva nueva hoy:</b> ' + confHoy.map(function (r) { return esc(nomCorto(r.alumno)) + ' (' + esc(r.grupoRecomendado) + ')'; }).join(', ') + '. Confirmada por la familia desde AQ Portal.', 'ok') : '');

    // Captación por origen
    var orig = Object.assign({}, BASE_ORIGEN); d.leads.forEach(function (l) { var o = l.origen || 'Otros'; orig[o] = (orig[o] || 0) + 1; });
    var maxO = Math.max.apply(null, Object.keys(orig).map(function (o) { return orig[o]; }));
    var origHtml = hbarras(Object.keys(orig).sort(function (a, b) { return orig[b] - orig[a]; }).map(function (o) { return { et: o, v: orig[o], max: maxO, txt: orig[o] + ' · ' + pct(orig[o], k.embudo.solicitudes) + ' %' }; }));
    var E = k.embudo, embHtml = '<ol class="di-embudo">' + [['Solicitudes', E.solicitudes], ['Contactadas', E.contactadas], ['Prueba de nivel', E.pruebas], ['Propuesta de grupo', E.propuestas], ['Matrícula', E.matriculas]].map(function (x, i) {
      return '<li><span class="et">' + x[0] + '</span><span class="pista"><i style="width:' + pct(x[1], E.solicitudes) + '%"></i></span><b class="cifra">' + x[1] + '</b><small class="cifra">' + (i ? pct(x[1], E.solicitudes) + ' %' : '') + '</small></li>';
    }).join('') + '</ol>';

    // Resultados académicos por etapa (nota media sobre 10)
    var porEtapa = [['Primaria', ['pri-st', 'pri-mo', 'pri-fl']], ['ESO', ['eso-key', 'eso-pet', 'eso-pet-b']], ['B2', ['b2a', 'b2b']], ['C1', ['c1a']], ['Adultos', ['ad-b1', 'ad-b2', 'ad-c1']]].map(function (x) {
      var m = function (T) { var s = 0, n = 0; x[1].forEach(function (id) { var g = D.grupo(id); s += T[id] * g.alumnos; n += g.alumnos; }); return Math.round(s / n * 10) / 10; };
      return { et: x[0], v: m(MEDIA), v2: m(MEDIA_ANT) };
    });
    var resHtml = P.barras(porEtapa, { max: 10, alto: 150, colores: ['#233D60', '#C9C3BA'], etiqueta: 'Nota media por etapa, segundo y primer trimestre' }) +
      '<div class="fila-e mt-8">' + P.leyenda([['2.º trimestre', '#233D60'], ['1.er trimestre', '#C9C3BA']]) + '<span class="peq gris">Infantil: evaluación cualitativa</span></div>';

    // Registro y conexiones
    F.reg = F.reg || 'todos';
    var regLista = d.registro.filter(function (r) { return F.reg === 'todos' || r.flujo === F.reg; }).slice(0, 12);
    var flujosHay = ['todos'].concat(Object.keys(FLUJOS).filter(function (f) { return d.registro.some(function (r) { return r.flujo === f; }); }));
    var regHtml = '<div class="pp-filtros"><div class="pp-seg" role="group" aria-label="Filtrar el registro">' + flujosHay.slice(0, 7).map(function (f) { return '<button type="button" data-reg="' + f + '" aria-pressed="' + (F.reg === f) + '">' + (f === 'todos' ? 'Todo' : FLUJOS[f]) + '</button>'; }).join('') + '</div></div>' +
      (regLista.length ? '<ul class="pp-lista di-registro" aria-live="polite">' + regLista.map(lineaRegistro).join('') + '</ul>' : P.vacio('Sin actividad en este flujo', '', 'history'));
    var ultimo = function (flujos) { for (var i = 0; i < d.registro.length; i++) if (flujos.indexOf(d.registro[i].flujo) > -1) return d.registro[i]; return null; };
    var conex = [['AQ Website', 'Nuevos alumnos (CRM)', ['captacion', 'alta'], '#/captacion'], ['Profesorado', 'Familias', ['asistencia', 'informes', 'comunicaciones'], '#/comunicaciones'], ['Familias', 'Reserva de plaza', ['renovaciones'], '#/renovaciones'], ['Alumnos', 'AQ Learn', ['aprendizaje', 'examenes'], '#/learn']];
    var conHtml = '<ul class="di-conex">' + conex.map(function (c) {
      var u = ultimo(c[2]), nHoy = d.registro.filter(function (r) { return c[2].indexOf(r.flujo) > -1 && r.t.indexOf(hoy()) === 0; }).length;
      return '<li><a href="' + c[3] + '"><span class="ruta"><b>' + c[0] + '</b>' + I('arrow-right', 14) + '<b>' + c[1] + '</b></span><span class="n cifra">' + (nHoy ? nHoy + ' hoy' : 'Sin eventos hoy') + '</span><small>' + (u ? esc(u.texto) : 'Todavía sin actividad') + '</small></a></li>';
    }).join('') + '</ul>';

    var root = raizVista(el,
      P.cab('Resumen del centro', D.fecha(hoy(), 'larga') + ' de 2027 · Curso ' + d.curso, '<a class="pb pb-sec" href="#/informes">' + I('file-text', 16) + 'Informes</a><a class="pb pb-pri" href="#/captacion">' + I('inbox', 16) + 'Nuevos alumnos (CRM)' + (k.nuevosLeads ? ' <span class="di-num">' + k.nuevosLeads + '</span>' : '') + '</a>') +
      kpis + sec +
      '<div class="pp-rejilla mt-24">' +
        '<div class="c-8">' + P.panel('Evolución de matrículas', evo, { sub: 'Nuevas matrículas acumuladas por mes, comparadas con el curso anterior', accion: '<a href="#/matriculas">Ver matrículas</a>' }) + '</div>' +
        '<div class="c-4">' + P.panel('Para hoy', tareas.length ? hoyHtml : P.vacio('Todo al día', 'No hay gestiones pendientes.', 'circle-check'), { sinPadding: true, sub: tareas.length + ' asuntos que requieren atención' }) + '</div>' +
        '<div class="c-6 pp-pila">' + P.panel('Ocupación por grupo', ocupHtml, { sub: 'Alumnos matriculados sobre plazas del grupo', accion: '<a href="#/grupos">Grupos</a>' }) +
          P.panel('Captación por origen', origHtml, { sub: 'Solicitudes de información del curso 2026–2027', accion: '<a href="#/captacion">CRM</a>' }) + '</div>' +
        '<div class="c-6 pp-pila">' + P.panel('Renovaciones 2027–2028', renHtml, { accion: '<a href="#/renovaciones">Gestionar</a>' }) +
          P.panel('De la solicitud a la matrícula', embHtml, { sub: 'De la solicitud a la matrícula · conversión ' + k.conversion + ' %' }) +
          P.panel('Resultados académicos', resHtml, { sub: 'Nota media por etapa (sobre 10)', accion: '<a href="#/informes">Informes</a>' }) + '</div>' +
        '<div class="c-7">' + P.panel('Actividad reciente', regHtml, { sinPadding: true, sub: 'Lo que ocurre en AQ Website, AQ Portal y AQ Learn, en un solo registro' }) + '</div>' +
        '<div class="c-5">' + P.panel('Cómo se conectan', conHtml, { sinPadding: true, sub: 'Último evento de cada flujo' }) + '</div>' +
      '</div>');
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-reg]'); if (b) { F.reg = b.getAttribute('data-reg'); repinta(); } });
  });

  /* ================= Alumnos ================= */
  function fichaAlumno(aid) {
    var a = D.alumno(aid); if (!a) return; var g = D.grupo(a.grupo), f = D.familia(a.familia), r = D.renovacion(aid);
    var acts = D.actividadesDeAlumno(aid), hechas = acts.filter(function (x) { return D.entregaDe(x.id, aid); }).length;
    var pc = D.d.prepCambridge.filter(function (p) { return p.alumno === aid; })[0];
    var notas = (D.d.notas[aid] || []);
    var media = notas.length ? Math.round(notas.reduce(function (s, n) { return s + n.nota; }, 0) / notas.length * 10) / 10 : MEDIA[a.grupo];
    var filas = [
      ['Grupo', esc(g.nombre) + ' · ' + esc(g.nivel)], ['Horario', esc(D.horarioTexto(g)) + ' · ' + esc(g.aula)], ['Profesora', esc(pNom(g.profesor))],
      ['Familia', f ? esc(f.tutor) + (f.telefono ? ' · ' + esc(f.telefono) : '') : 'Sin datos'], ['En AQ desde', String(a.desde)],
      ['Asistencia', asistenciaAlumno(aid) + ' %'], ['Nota media', media ? fmt(media) + (notas.length ? '' : ' (media del grupo)') : 'Evaluación cualitativa'],
      ['AQ Learn', hechas + ' de ' + acts.length + ' actividades entregadas'],
      ['Reserva 2027–2028', r ? tag(EST_REN[r.estado][0], EST_REN[r.estado][1]) + ' <span class="peq gris">' + esc(r.grupoRecomendado) + '</span>' : 'Fuera de la campaña actual']
    ];
    if (pc) filas.push(['Cambridge (práctica)', Math.round(media5(partesActuales(aid, pc))) + ' · puntuación orientativa, no oficial']);
    P.dialogo(esc(a.nombre), '<div class="fila">' + P.avatar(a, 'av-gr') + '<div><b>' + esc(a.nombre) + '</b><div class="peq gris">' + esc(g.etapa) + (a.edad ? ' · ' + a.edad + ' años' : '') + '</div></div></div>' +
      '<dl class="di-dl">' + filas.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>',
      [{ t: 'Cerrar', clase: 'pb-sec' }, { t: I('send', 15) + 'Escribir a la familia', clase: 'pb-osc', accion: function () { F.com = { dest: 'fam:' + a.familia }; P.ir('comunicaciones'); } }]);
  }

  vista('alumnos', function (el) {
    var d = D.d, f = F.al = F.al || { q: '', etapa: '', grupo: '', ren: '' };
    var b = sessionStorage.getItem('aqp-busca'); if (b != null) { f.q = b; sessionStorage.removeItem('aqp-busca'); }
    var lista = d.alumnos.filter(function (a) {
      var g = D.grupo(a.grupo), r = D.renovacion(a.id);
      if (f.q && (a.nombre + ' ' + g.nombre).toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
      if (f.etapa && g.etapa !== f.etapa) return false; if (f.grupo && a.grupo !== f.grupo) return false;
      if (f.ren && (!r || r.estado !== f.ren)) return false; return true;
    });
    var filas = lista.map(function (a) {
      var g = D.grupo(a.grupo), r = D.renovacion(a.id), asis = asistenciaAlumno(a.id);
      return '<tr><td><button type="button" class="di-enlace nombre" data-al="' + a.id + '">' + P.avatar(a, 'av-peq') + esc(a.nombre) + '</button></td><td>' + esc(g.nombre) + '</td><td>' + esc(g.nivel) + '</td><td>' + esc(pNom(g.profesor)) + '</td>' +
        '<td>' + esc((D.familia(a.familia) || {}).tutor || '') + '</td><td class="num">' + a.desde + '</td><td class="num">' + (asis < 85 ? tag(asis + ' %', 'aviso') : asis + ' %') + '</td>' +
        '<td>' + (r ? tag(EST_REN[r.estado][0], EST_REN[r.estado][1]) : '') + '</td></tr>';
    });
    var k = indicadores();
    var root = raizVista(el, P.cab('Alumnos', k.activos + ' alumnos activos en ' + k.grupos + ' grupos', '<button type="button" class="pb pb-sec" data-exp>' + I('file-text', 16) + 'Exportar lista</button><a class="pb pb-pri" href="#/captacion">' + I('user-plus', 16) + 'Nueva matrícula</a>') +
      P.kpis(ETAPAS.filter(function (e) { return d.grupos.some(function (g) { return g.etapa === e; }); }).map(function (e) {
        var gs = d.grupos.filter(function (g) { return g.etapa === e; }); return { t: e, v: gs.reduce(function (s, g) { return s + ocupados(g); }, 0), var: gs.length + (gs.length === 1 ? ' grupo' : ' grupos') };
      })) +
      '<div class="mt-24">' + P.panel('Fichas de alumnos', '<div class="pp-filtros">' + buscador('f-q', f.q, 'Buscar por nombre o grupo') +
        sel('f-etapa', [['', 'Todas las etapas']].concat(ETAPAS), f.etapa, 'Etapa') +
        sel('f-grupo', [['', 'Todos los grupos']].concat(d.grupos.map(function (g) { return [g.id, g.nombre]; })), f.grupo, 'Grupo') +
        sel('f-ren', [['', 'Reserva: todas'], ['confirmada', 'Confirmada'], ['pendiente', 'Pendiente'], ['info', 'Pide información'], ['baja', 'No continuará']], f.ren, 'Reserva 2027–2028') +
        '<span class="di-total">' + lista.length + ' de ' + d.alumnos.length + ' fichas</span></div>' +
        tabla(['Alumno', 'Grupo', 'Nivel', 'Profesora', 'Familia', ['En AQ desde', 'num'], ['Asistencia', 'num'], 'Reserva 2027–2028'], filas), { sinPadding: true, sub: 'La demo incluye ' + d.alumnos.length + ' fichas de ejemplo; el resto de alumnos se cuenta en las cifras de grupo. Todos los nombres son ficticios.' }) + '</div>');
    bindFiltros(root, f, { 'f-q': 'q', 'f-etapa': 'etapa', 'f-grupo': 'grupo', 'f-ren': 'ren' });
    root.addEventListener('click', function (e) {
      var x = e.target.closest('[data-al]'); if (x) fichaAlumno(x.getAttribute('data-al'));
      if (e.target.closest('[data-exp]')) D.simulado('Lista de ' + lista.length + ' alumnos exportada a hoja de cálculo');
    });
  });
  function bindFiltros(root, f, mapa) {
    Object.keys(mapa).forEach(function (id) {
      var c = root.querySelector('#' + id); if (!c) return;
      var ev = c.tagName === 'INPUT' ? 'input' : 'change';
      c.addEventListener(ev, function () {
        f[mapa[id]] = c.value;
        if (ev === 'input') { clearTimeout(bindFiltros.t); bindFiltros.t = setTimeout(function () { repinta(); var n = document.getElementById(id); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); }
        else { repinta(); var n = document.getElementById(id); if (n) n.focus(); }
      });
    });
  }

  /* ================= Familias ================= */
  vista('familias', function (el) {
    var d = D.d, f = F.fam = F.fam || { q: '', rec: '', ren: '' };
    var rec = todosRecibos();
    var datos = d.familias.map(function (fa, k) {
      var rs = rec.filter(function (r) { return r.familia === fa.id; });
      var pend = rs.filter(function (r) { return r.estado !== 'pagado'; });
      var ren = fa.hijos.map(function (h) { return D.renovacion(h); }).filter(Boolean);
      var coms = d.comunicaciones.filter(function (c) { return c.para === fa.id; });
      return { f: fa, pend: pend, dev: pend.some(function (r) { return r.estado === 'devuelto'; }), ren: ren, coms: coms, noLeidas: coms.filter(function (c) { return !c.leida; }).length, acceso: fa.id === 'fam-martinez' || k % 7 !== 4 };
    }).filter(function (x) {
      if (f.q && (x.f.tutor + ' ' + hijosTxt(x.f)).toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
      if (f.rec === 'pend' && !x.pend.length) return false; if (f.rec === 'ok' && x.pend.length) return false;
      if (f.ren && !x.ren.some(function (r) { return r.estado === f.ren; })) return false; return true;
    });
    var filas = datos.map(function (x) {
      var ultima = x.coms[0];
      return '<tr><td><span class="nombre">' + esc(x.f.tutor) + '</span>' + (x.f.correo ? '<div class="peq gris">' + esc(x.f.correo) + '</div>' : '') + '</td><td>' + esc(hijosTxt(x.f)) + '</td>' +
        '<td>' + (x.acceso ? tag('Activo', 'ok') : tag('Invitación enviada', 'aviso')) + '</td>' +
        '<td>' + (x.pend.length ? tag(x.pend.length + (x.dev ? ' devuelto' : ' pendiente') + (x.pend.length > 1 ? 's' : ''), x.dev ? 'error' : 'aviso') : tag('Al día', 'ok')) + '</td>' +
        '<td>' + x.ren.map(function (r) { return tag((x.f.hijos.length > 1 ? D.alumno(r.alumno).corto + ': ' : '') + EST_REN[r.estado][0], EST_REN[r.estado][1]); }).join(' ') + '</td>' +
        '<td>' + (ultima ? esc(ultima.asunto) + '<div class="peq gris">' + esc(D.relativa(ultima.fecha)) + (x.noLeidas ? ' · ' + x.noLeidas + ' sin leer' : ' · leída') + '</div>' : '<span class="gris">Solo avisos generales</span>') + '</td>' +
        '<td><button type="button" class="pb pb-sec pb-peq" data-esc="' + x.f.id + '">' + I('send', 14) + 'Escribir</button></td></tr>';
    });
    var conPend = d.familias.filter(function (fa) { return rec.some(function (r) { return r.familia === fa.id && r.estado !== 'pagado'; }); }).length;
    var root = raizVista(el, P.cab('Familias', d.familias.length + ' familias con ficha en la demo · ' + d.alumnos.length + ' alumnos', '') +
      P.kpis([{ t: 'Familias con acceso a AQ Portal', v: pct(d.familias.length - Math.floor(d.familias.length / 7), d.familias.length) + ' %' }, { t: 'Con recibos pendientes', v: conPend }, { t: 'Comunicaciones sin leer', v: d.comunicaciones.filter(function (c) { return !c.leida && c.para !== 'todas'; }).length }, { t: 'Con hermanos en AQ', v: d.familias.filter(function (fa) { return fa.hijos.length > 1; }).length }]) +
      '<div class="mt-24">' + P.panel('Directorio de familias', '<div class="pp-filtros">' + buscador('f-q', f.q, 'Buscar familia o alumno') +
        sel('f-rec', [['', 'Recibos: todos'], ['pend', 'Con pendientes'], ['ok', 'Al día']], f.rec, 'Recibos') +
        sel('f-ren', [['', 'Reserva: todas'], ['confirmada', 'Confirmada'], ['pendiente', 'Pendiente'], ['info', 'Pide información'], ['baja', 'No continuará']], f.ren, 'Reserva') +
        '<span class="di-total">' + datos.length + ' familias</span></div>' +
        tabla(['Familia', 'Alumnos', 'AQ Portal', 'Recibos', 'Reserva 2027–2028', 'Última comunicación', ''], filas), { sinPadding: true, sub: 'Cada familia solo ve la información de sus hijos. Datos de contacto ficticios.' }) + '</div>');
    bindFiltros(root, f, { 'f-q': 'q', 'f-rec': 'rec', 'f-ren': 'ren' });
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-esc]'); if (b) { F.com = { dest: 'fam:' + b.getAttribute('data-esc') }; P.ir('comunicaciones'); } });
  });

  /* ================= Profesorado ================= */
  vista('profesorado', function (el) {
    var d = D.d;
    var filas = d.profesores.map(function (p) {
      var gs = D.gruposDe(p.id), horas = gs.reduce(function (s, g) { return s + horasGrupo(g); }, 0);
      var al = gs.reduce(function (s, g) { return s + ocupados(g); }, 0);
      var acts = d.actividades.concat(d.actividadesPropias).filter(function (a) { return a.autor === p.id && a.estado === 'publicada'; }).length;
      var wr = d.writings.filter(function (w) { var a = D.actividad(w.actividad); return w.estado === 'pendiente' && a && a.autor === p.id; }).length;
      var inf = d.informes.filter(function (i) { return i.autor === p.id && i.estado === 'borrador'; }).length;
      return '<tr><td><span class="nombre">' + P.avatar(p, 'av-peq') + esc(p.nombre) + '</span></td><td>' + esc(p.cargo) + '</td>' +
        '<td>' + (gs.length ? gs.map(function (g) { return '<span class="di-chip">' + esc(g.nombre) + '</span>'; }).join(' ') : '<span class="gris">Sin grupos</span>') + '</td>' +
        '<td class="num">' + (horas ? fmt(horas) + ' h' : '') + '</td><td class="num">' + (al || '') + '</td><td class="num">' + (gs.length ? acts : '') + '</td>' +
        '<td>' + (wr ? tag(wr + ' writings', 'aviso') : gs.length ? tag('Al día', 'ok') : '') + (inf ? ' ' + tag(inf + ' informe en borrador', 'neutro') : '') + '</td></tr>';
    });
    var carga = d.profesores.filter(function (p) { return D.gruposDe(p.id).length; }).map(function (p) { var h = D.gruposDe(p.id).reduce(function (s, g) { return s + horasGrupo(g); }, 0); return { et: p.nombre, v: h, max: 14, txt: fmt(h) + ' h' }; });
    raizVista(el, P.cab('Profesorado', d.profesores.length + ' personas en el equipo · ' + d.profesores.filter(function (p) { return D.gruposDe(p.id).length; }).length + ' con grupos este curso') +
      '<div class="pp-rejilla"><div class="c-12">' + P.panel('Equipo', tabla(['Persona', 'Cargo', 'Grupos', ['Horas/sem.', 'num'], ['Alumnos', 'num'], ['En AQ Learn', 'num'], 'Pendiente'], filas), { sinPadding: true, sub: 'Actividades publicadas en AQ Learn y correcciones pendientes, en tiempo real' }) + '</div>' +
      '<div class="c-6">' + P.panel('Horas lectivas por semana', hbarras(carga), { sub: 'Según el horario de grupos' }) + '</div><div class="c-6">' +
      P.panel('Avisos internos', '<ul class="pp-lista">' + d.avisosInternos.map(function (a) { return '<li><div><p>' + esc(a.texto) + '</p><div class="meta">' + esc(pNom(a.de)) + ' · ' + esc(D.relativa(a.fecha)) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true }) + '</div></div>');
  });

  /* ================= Grupos ================= */
  vista('grupos', function (el) {
    var d = D.d, f = F.gr = F.gr || { etapa: '', prof: '' };
    var lista = d.grupos.filter(function (g) { return (!f.etapa || g.etapa === f.etapa) && (!f.prof || g.profesor === f.prof); });
    var filas = lista.map(function (g) {
      var o = ocupados(g), p = pct(o, g.capacidad), libres = g.capacidad - o;
      return '<tr><td><span class="neg">' + esc(g.nombre) + '</span><div class="peq gris">' + esc(g.edad) + '</div></td><td>' + esc(g.etapa) + '</td><td>' + esc(g.nivel) + '</td><td>' + esc(pNom(g.profesor)) + '</td>' +
        '<td>' + esc(D.horarioTexto(g)) + '<div class="peq gris">' + esc(g.aula) + '</div></td>' +
        '<td class="di-col-ocup"><div class="fila"><span class="di-mini">' + P.barra(p, p >= 100 ? 'rojo' : '') + '</span><span class="cifra">' + o + '/' + g.capacidad + '</span></div></td>' +
        '<td>' + (libres <= 0 ? tag('Completo', 'neutro') : tag(libres + (libres === 1 ? ' plaza' : ' plazas'), 'ok')) + '</td>' +
        '<td class="num">' + asistenciaGrupo(g.id) + ' %</td><td class="num">' + (MEDIA[g.id] ? fmt(MEDIA[g.id]) : '<span class="gris peq">Cualitativa</span>') + '</td><td>' + (g.examen ? esc(g.examen) : '<span class="gris">Sin examen</span>') + '</td></tr>';
    });
    var k = indicadores();
    var root = raizVista(el, P.cab('Grupos', k.grupos + ' grupos · ' + k.activos + ' alumnos · ocupación ' + k.ocupacion + ' %', '<button type="button" class="pb pb-pri" data-nuevo>' + I('plus', 16) + 'Nuevo grupo</button>') +
      P.panel('', '<div class="pp-filtros">' + sel('f-etapa', [['', 'Todas las etapas']].concat(ETAPAS), f.etapa, 'Etapa') +
        sel('f-prof', [['', 'Todo el profesorado']].concat(d.profesores.filter(function (p) { return D.gruposDe(p.id).length; }).map(function (p) { return [p.id, p.nombre]; })), f.prof, 'Profesora') +
        '<span class="di-total">' + lista.length + ' grupos · ' + lista.reduce(function (s, g) { return s + g.capacidad - ocupados(g); }, 0) + ' plazas libres</span></div>' +
        tabla(['Grupo', 'Etapa', 'Nivel', 'Profesora', 'Horario y aula', 'Ocupación', 'Plazas', ['Asistencia', 'num'], ['Nota media', 'num'], 'Examen de referencia'], filas), { sinPadding: true }));
    bindFiltros(root, f, { 'f-etapa': 'etapa', 'f-prof': 'prof' });
    root.addEventListener('click', function (e) { if (e.target.closest('[data-nuevo]')) P.dialogo('Nuevo grupo', P.msg('La creación de grupos forma parte de la versión final: nivel, aula, horario, profesora y capacidad, con aviso si el aula o la profesora ya tienen clase a esa hora.', 'info'), [{ t: 'Entendido', clase: 'pb-sec' }]); });
  });

  /* ================= Horarios y aulas ================= */
  var DIAS_SEM = [[1, 'Lunes'], [2, 'Martes'], [3, 'Miércoles'], [4, 'Jueves'], [5, 'Viernes']];
  var COL_ETAPA = { 'Infantil': 'di-e-inf', 'Primaria': 'di-e-pri', 'ESO': 'di-e-eso', 'ESO y Bachillerato': 'di-e-bach', 'Bachillerato': 'di-e-bach', 'Adultos': 'di-e-ad' };
  vista('horarios', function (el) {
    var d = D.d, aulas = [], INI = 17 * 60, FIN = 21 * 60 + 30, PX = 1.25;
    d.grupos.forEach(function (g) { if (aulas.indexOf(g.aula) === -1) aulas.push(g.aula); }); aulas.sort();
    F.hor = F.hor || { aula: 'todas', dia: 2 };
    var f = F.hor, conflictos = [];
    d.grupos.forEach(function (g, i) { g.horario.forEach(function (h) { d.grupos.slice(i + 1).forEach(function (g2) { g2.horario.forEach(function (h2) {
      if (h.dia === h2.dia && min(h.ini) < min(h2.fin) && min(h2.ini) < min(h.fin) && (g.aula === g2.aula || g.profesor === g2.profesor)) conflictos.push(g.nombre + ' y ' + g2.nombre + ' (' + D.DIAS[h.dia] + ')');
    }); }); }); });
    var horas = ''; for (var t = INI; t <= FIN; t += 30) horas += '<span style="top:' + (t - INI) * PX + 'px">' + Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2) + '</span>';
    var bloque = function (g, h, conDia) {
      return '<a href="#/grupos" class="di-bloque ' + COL_ETAPA[g.etapa] + '" style="top:' + (min(h.ini) - INI) * PX + 'px;height:' + ((min(h.fin) - min(h.ini)) * PX - 3) + 'px" title="' + esc(g.nombre + ' · ' + h.ini + '–' + h.fin + ' · ' + pNom(g.profesor)) + '"><b>' + esc(g.nombre) + '</b><small>' + h.ini + '–' + h.fin + '</small><small>' + esc(conDia ? g.aula : pNom(g.profesor).split(' ')[0]) + ' · ' + ocupados(g) + '/' + g.capacidad + '</small></a>';
    };
    var cols, cab;
    if (f.aula === 'todas') {
      cab = aulas; cols = aulas.map(function (a) { var out = ''; d.grupos.forEach(function (g) { if (g.aula !== a) return; g.horario.forEach(function (h) { if (h.dia === +f.dia) out += bloque(g, h); }); }); return out; });
    } else {
      cab = DIAS_SEM.map(function (x) { return x[1]; }); cols = DIAS_SEM.map(function (x) { var out = ''; d.grupos.forEach(function (g) { if (g.aula !== f.aula) return; g.horario.forEach(function (h) { if (h.dia === x[0]) out += bloque(g, h, true); }); }); return out; });
    }
    var rejilla = '<div class="di-horario" style="--alto:' + (FIN - INI) * PX + 'px;--cols:' + cab.length + '"><div class="di-h-cab"><span></span>' + cab.map(function (c) { return '<b>' + esc(c) + '</b>'; }).join('') + '</div>' +
      '<div class="di-h-cuerpo"><div class="di-h-horas">' + horas + '</div>' + cols.map(function (c) { return '<div class="di-h-col">' + c + '</div>'; }).join('') + '</div></div>';
    var uso = aulas.map(function (a) { var h = 0; d.grupos.forEach(function (g) { if (g.aula === a) h += horasGrupo(g); }); return { et: a, v: h, max: 22.5, txt: fmt(h) + ' h de 22,5' }; });
    var controles = '<div class="pp-filtros"><div class="pp-seg" role="group" aria-label="Vista">' + '<button type="button" data-aula="todas" aria-pressed="' + (f.aula === 'todas') + '">Todas las aulas</button>' + aulas.map(function (a) { return '<button type="button" data-aula="' + a + '" aria-pressed="' + (f.aula === a) + '">' + a + '</button>'; }).join('') + '</div>' +
      (f.aula === 'todas' ? '<div class="pp-seg" role="group" aria-label="Día">' + DIAS_SEM.map(function (x) { return '<button type="button" data-dia="' + x[0] + '" aria-pressed="' + (+f.dia === x[0]) + '">' + x[1].slice(0, 3) + (x[0] === 2 ? ' · hoy' : '') + '</button>'; }).join('') + '</div>' : '') + '</div>';
    var ley = '<div class="di-h-ley">' + [['Infantil', 'di-e-inf'], ['Primaria', 'di-e-pri'], ['ESO', 'di-e-eso'], ['Bachillerato', 'di-e-bach'], ['Adultos', 'di-e-ad']].map(function (x) { return '<span><i class="' + x[1] + '"></i>' + x[0] + '</span>'; }).join('') + '</div>';
    var root = raizVista(el, P.cab('Horarios y aulas', aulas.length + ' aulas · de lunes a viernes, de 17:00 a 21:30') +
      '<div class="pp-rejilla"><div class="c-8">' + P.panel(f.aula === 'todas' ? 'Ocupación de aulas · ' + DIAS_SEM[f.dia - 1][1] : 'Semana del ' + f.aula, controles + '<div class="cuerpo di-h-env">' + rejilla + ley + '</div>', { sinPadding: true }) + '</div>' +
      '<div class="c-4 pp-pila">' + P.panel('Comprobación de horarios', conflictos.length ? P.msg('Hay solapamientos: ' + esc(conflictos.join(', ')), 'error') : P.msg('Sin solapamientos de aula ni de profesorado.', 'ok')) +
      P.panel('Horas de uso por aula', hbarras(uso), { sub: 'Sobre 22,5 h disponibles por semana' }) +
      P.panel('Hoy en el centro', '<ul class="pp-lista">' + D.sesionesHoy().map(function (s) { return '<li><span class="cifra neg">' + s.ini + '</span><div><p>' + esc(s.grupo.nombre) + '</p><div class="meta">' + esc(s.grupo.aula) + ' · ' + esc(pNom(s.grupo.profesor)) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true, sub: D.fecha(hoy(), 'larga') }) + '</div></div>');
    root.addEventListener('click', function (e) {
      var a = e.target.closest('[data-aula]'), dd = e.target.closest('[data-dia]');
      if (a) { f.aula = a.getAttribute('data-aula'); repinta(); } if (dd) { f.dia = +dd.getAttribute('data-dia'); repinta(); }
    });
  });

  /* ================= Matrículas ================= */
  var MATR_RECIENTES = [
    { nombre: 'Nico Sala Puig', grupo: 'inf-b', fecha: '2027-03-03', origen: 'Recomendación' },
    { nombre: 'Aina Puchol Ferrer', grupo: 'pri-st', fecha: '2027-02-22', origen: 'Web · preinscripción' },
    { nombre: 'Javier Monzó Ribes', grupo: 'ad-b1', fecha: '2027-02-15', origen: 'Web · prueba de nivel' },
    { nombre: 'Lucas Giménez Artal', grupo: 'eso-key', fecha: '2027-02-03', origen: 'Teléfono' },
    { nombre: 'Marina Esteve Llorens', grupo: 'ad-c1', fecha: '2027-01-25', origen: 'Web · prueba de nivel' },
    { nombre: 'Elsa Burriel Camps', grupo: 'pri-fl', fecha: '2027-01-18', origen: 'Recomendación' },
    { nombre: 'Nil Orenga Vidal', grupo: 'inf-a', fecha: '2027-01-11', origen: 'Presencial' }
  ];
  vista('matriculas', function (el) {
    var d = D.d, k = indicadores();
    var altas = d.dir.altas.slice().reverse().map(function (x) { return { nombre: x.nombre, grupo: x.grupo, fecha: x.fecha, origen: x.origen, demo: true }; });
    var lista = altas.concat(MATR_RECIENTES);
    var filas = lista.map(function (m) {
      var g = D.grupo(m.grupo);
      return '<tr' + (m.demo ? ' class="di-nuevo"' : '') + '><td><span class="neg">' + esc(m.nombre) + '</span>' + (m.demo ? ' ' + tag('Alta de hoy', 'ok') : '') + '</td><td>' + esc(g.nombre) + '</td><td>' + esc(g.nivel) + '</td><td>' + esc(D.fecha(m.fecha, 'corta')) + '</td><td>' + esc(m.origen) + '</td>' +
        '<td>' + (m.demo ? tag('Accesos enviados', 'ok') + ' ' + P.sim('Simulado') : tag('Completa', 'ok')) + '</td></tr>';
    });
    var barras = P.barras(MESES_CURSO.slice(0, 7).map(function (m, i) { return { et: m, v: k.nuevas[i], v2: NUEVAS_ANTERIOR[i] }; }), { alto: 160, colores: ['#233D60', '#C9C3BA'], etiqueta: 'Nuevas matrículas por mes' }) + '<div class="mt-8">' + P.leyenda([['2026–2027', '#233D60'], ['2025–2026', '#C9C3BA']]) + '</div>';
    var bajas = tabla(['Alumno', 'Grupo', 'Fecha', 'Motivo'], BAJAS.slice().reverse().map(function (b) { return '<tr><td>' + esc(b.nombre) + '</td><td>' + esc(gNom(b.grupo)) + '</td><td>' + esc(D.fecha(b.fecha, 'corta')) + '</td><td>' + esc(b.motivo) + '</td></tr>'; }));
    raizVista(el, P.cab('Matrículas', 'Curso ' + d.curso + ' · las matrículas nuevas llegan desde la web y el CRM', '<a class="pb pb-pri" href="#/captacion">' + I('inbox', 16) + 'Ir al CRM</a>') +
      P.kpis([{ t: 'Matrículas del curso', v: RENOVADAS_CURSO + k.totNuevas }, { t: 'Renovaciones de 2025–2026', v: RENOVADAS_CURSO }, { t: 'Nuevas', v: k.totNuevas, var: '+' + (k.totNuevas - k.antHastaMar) + ' que el curso pasado', tend: 'sube' }, { t: 'Bajas', v: BAJAS.length, var: fmt(Math.round(BAJAS.length / (RENOVADAS_CURSO + k.totNuevas) * 1000) / 10) + ' % de las matrículas' }, { t: 'Alumnos activos', v: k.activos }]) +
      '<div class="pp-rejilla mt-24"><div class="c-12">' + P.panel('Últimas matrículas', tabla(['Alumno', 'Grupo', 'Nivel', 'Fecha', 'Origen', 'Alta en AQ Portal y AQ Learn'], filas), { sinPadding: true, sub: 'Las altas confirmadas desde el CRM aparecen aquí con sus accesos' }) + '</div>' +
      '<div class="c-5">' + P.panel('Nuevas matrículas por mes', barras) + '</div><div class="c-7">' + P.panel('Bajas del curso', bajas, { sinPadding: true, sub: 'Motivo registrado por recepción' }) + '</div></div>');
  });

  /* ================= Nuevos alumnos (CRM) ================= */
  P.contador('direccion', 'captacion', function () { return D.d.leads.filter(function (l) { return l.estado === 'nuevo'; }).length; });
  var PASOS_CRM = [['Solicitud web', 'AQ Website'], ['CRM', 'Entrada automática'], ['Aviso a recepción', 'Simulado'], ['Contacto', 'Recepción'], ['Prueba de nivel', 'Online o en el centro'], ['Propuesta de grupo', 'Nivel, horario y plazas'], ['Matrícula', 'Alta en Portal y Learn']];
  function esWeb(l) { return /^Web/.test(l.origen || ''); }
  function leadOrden(a, b) { var n = (b.estado === 'nuevo') - (a.estado === 'nuevo'); if (n) return n; return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; }
  function gruposPara(l) {
    var t = ((l.interes || '') + ' ' + (l.nivelPrueba || '') + ' ' + (l.para || '')).toLowerCase();
    var edad = (t.match(/(\d+) años/) || [])[1];
    return D.d.grupos.filter(function (g) { return ocupados(g) < g.capacidad; }).map(function (g) {
      var s = 0; if (t.indexOf(g.nivel.toLowerCase()) > -1) s += 3; if (t.indexOf(g.etapa.toLowerCase()) > -1) s += 2;
      if (/adult|él mismo|ella misma/.test(t) && g.etapa === 'Adultos') s += 2; if (/intensivo/.test(t) && g.id === 'ad-c1') s += 4;
      if (edad) { var r = (g.edad.match(/(\d+)–(\d+)/) || []); if (r.length && +edad >= +r[1] && +edad <= +r[2]) s += 4; }
      return { g: g, s: s };
    }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.g; });
  }
  function tarjetaLead(l) {
    var nuevoHoy = l.estado === 'nuevo' && l.fecha.indexOf(hoy()) === 0;
    return '<button type="button" class="di-lead' + (nuevoHoy ? ' nuevo' : '') + '" data-lead="' + esc(l.id) + '"><span class="fila-e"><b>' + esc(l.nombre) + '</b>' + (nuevoHoy ? '<span class="di-nuevo-tag">Nueva</span>' : '') + '</span>' +
      '<span class="peq">' + esc(l.interes) + '</span><span class="peq gris">' + esc(l.para) + '</span>' +
      '<span class="di-lead-pie">' + I(esWeb(l) ? 'external-link' : l.origen === 'Teléfono' ? 'message-circle' : 'users', 13) + esc(l.origen) + '<span>' + esc(D.relativa(l.fecha)) + '</span></span></button>';
  }
  vista('captacion', function (el) {
    var d = D.d, f = F.crm = F.crm || { vista: 'tablero', q: '', origen: '', estado: '' };
    var leads = d.leads.slice().sort(leadOrden), k = indicadores();
    var nuevos = leads.filter(function (l) { return l.estado === 'nuevo'; });
    var banner = nuevos.length ? '<section class="di-entrantes" aria-live="polite"><header><span class="di-pulso" aria-hidden="true"></span><h2>' + nuevos.length + (nuevos.length === 1 ? ' solicitud nueva sin atender' : ' solicitudes nuevas sin atender') + '</h2><span class="peq gris">Recepción recibe un aviso por cada entrada. ' + P.sim('Aviso simulado') + '</span></header><ul>' + nuevos.map(function (l) {
      return '<li><div><b>' + esc(l.nombre) + '</b> <span class="gris">· ' + esc(l.interes) + ' · ' + esc(l.para) + '</span><div class="peq gris">' + esc(l.origen) + ' · ' + esc(D.relativa(l.fecha)) + (l.nivelPrueba ? ' · prueba online: ' + esc(l.nivelPrueba) : '') + '</div></div><button type="button" class="pb pb-pri pb-peq" data-lead="' + esc(l.id) + '">Atender</button></li>';
    }).join('') + '</ul></section>' : '';
    var filtrados = leads.filter(function (l) {
      if (f.q && (l.nombre + ' ' + l.interes).toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
      if (f.origen && l.origen !== f.origen) return false; if (f.estado && l.estado !== f.estado) return false; return true;
    });
    var cuerpo;
    if (f.vista === 'tablero') {
      cuerpo = '<div class="di-tablero">' + ETAPAS_LEAD.map(function (e) {
        var col = filtrados.filter(function (l) { return l.estado === e; });
        return '<section class="di-col" aria-label="' + EST_LEAD[e][0] + '"><header><span>' + tag(EST_LEAD[e][0], EST_LEAD[e][1]) + '</span><b class="cifra">' + col.length + '</b></header><div class="di-col-lista">' + (col.length ? col.map(tarjetaLead).join('') : '<p class="di-col-vacia">Sin solicitudes</p>') + '</div></section>';
      }).join('') + '</div>' + (filtrados.some(function (l) { return l.estado === 'descartado'; }) ? '<p class="peq gris di-desc">' + filtrados.filter(function (l) { return l.estado === 'descartado'; }).length + ' descartadas (visibles en la vista de tabla)</p>' : '');
    } else {
      cuerpo = tabla(['Solicitud', 'Interés', 'Para', 'Origen', 'Fecha', 'Estado', 'Última nota'], filtrados.map(function (l) {
        var nuevoHoy = l.estado === 'nuevo';
        return '<tr' + (nuevoHoy ? ' class="di-nuevo"' : '') + '><td><button type="button" class="di-enlace neg" data-lead="' + esc(l.id) + '">' + esc(l.nombre) + '</button><div class="peq gris">' + esc(l.contacto) + '</div></td><td>' + esc(l.interes) + '</td><td>' + esc(l.para) + '</td><td>' + esc(l.origen) + '</td><td>' + esc(D.relativa(l.fecha)) + '</td><td>' + tag(EST_LEAD[l.estado][0], EST_LEAD[l.estado][1]) + '</td><td class="peq">' + esc(ultimaNota(l)) + '</td></tr>';
      }));
    }
    var origenes = []; leads.forEach(function (l) { if (origenes.indexOf(l.origen) === -1) origenes.push(l.origen); });
    var root = raizVista(el, P.cab('Nuevos alumnos (CRM)', 'Solicitudes de información, pruebas de nivel y preinscripciones de AQ Website, teléfono y recepción', '<button type="button" class="pb pb-sec" data-nueva>' + I('plus', 16) + 'Registrar solicitud</button>') +
      P.kpis([{ t: 'Sin atender', v: k.nuevosLeads }, { t: 'En seguimiento', v: leads.filter(function (l) { return ['contactado', 'prueba', 'propuesta'].indexOf(l.estado) > -1; }).length }, { t: 'Solicitudes del curso', v: k.embudo.solicitudes }, { t: 'Pruebas de nivel', v: k.embudo.pruebas }, { t: 'Conversión a matrícula', v: k.conversion + ' %' }]) +
      '<div class="di-flujo-env mt-16"><span class="peq gris">Recorrido de una solicitud</span>' + flujo(PASOS_CRM) + '</div>' + banner +
      '<div class="mt-16">' + P.panel('', '<div class="pp-filtros"><div class="pp-seg" role="group" aria-label="Vista"><button type="button" data-v="tablero" aria-pressed="' + (f.vista === 'tablero') + '">' + I('layout-dashboard', 14) + ' Tablero</button><button type="button" data-v="tabla" aria-pressed="' + (f.vista === 'tabla') + '">' + I('list-checks', 14) + ' Tabla</button></div>' +
        buscador('f-q', f.q, 'Buscar solicitud') + sel('f-origen', [['', 'Todos los orígenes']].concat(origenes), f.origen, 'Origen') +
        (f.vista === 'tabla' ? sel('f-estado', [['', 'Todos los estados']].concat(Object.keys(EST_LEAD).map(function (e) { return [e, EST_LEAD[e][0]]; })), f.estado, 'Estado') : '') +
        '<span class="di-total">' + filtrados.length + ' solicitudes</span></div>' + cuerpo, { sinPadding: true }) + '</div>');
    bindFiltros(root, f, { 'f-q': 'q', 'f-origen': 'origen', 'f-estado': 'estado' });
    root.addEventListener('click', function (e) {
      var v = e.target.closest('[data-v]'), l = e.target.closest('[data-lead]');
      if (v) { f.vista = v.getAttribute('data-v'); repinta(); }
      if (l) fichaLead(l.getAttribute('data-lead'));
      if (e.target.closest('[data-nueva]')) nuevaSolicitud();
    });
  });
  function ultimaNota(l) { var h = l.historial || []; return h.length ? h[h.length - 1].texto : (l.notas || ''); }
  function leadPor(id) { return D.d.leads.filter(function (l) { return l.id === id; })[0]; }
  function cambiaLead(id, fn, evento, simulado) {
    D.guardar(function (d) { var l = d.leads.filter(function (x) { return x.id === id; })[0]; if (!l.historial) l.historial = []; fn(l, d); }, 'captacion');
    if (evento) D.evento('captacion', evento, !!simulado);
  }
  function fichaLead(id) {
    var l = leadPor(id); if (!l) return;
    var idx = ETAPAS_LEAD.indexOf(l.estado), sig = ETAPAS_LEAD[idx + 1];
    var hist = (l.historial || []).slice();
    var lineas = [{ fecha: l.fecha, texto: 'Solicitud recibida (' + l.origen + ')' }];
    if (esWeb(l)) lineas.push({ fecha: l.fecha, texto: 'Aviso a recepción: nueva solicitud en el CRM', sim: true });
    if (l.notas) lineas.push({ fecha: l.fecha, texto: l.notas });
    lineas = lineas.concat(hist);
    var paso = { nuevo: 2, contactado: 3, prueba: 4, propuesta: 5, matriculado: 7, descartado: null }[l.estado];
    var form = '';
    if (l.estado === 'nuevo') form = '<div class="pf"><label for="ld-nota">Nota del primer contacto</label><textarea id="ld-nota">Llamada de recepción. Quiere información sobre horarios y hacer la prueba de nivel.</textarea></div>';
    if (l.estado === 'contactado') form = '<div class="di-2col"><div class="pf"><label for="ld-nivel">Resultado de la prueba de nivel</label><select id="ld-nivel">' + ['Pre A1', 'A1', 'A2', 'B1', 'B1+', 'B2', 'C1'].map(function (n) { return '<option' + (l.nivelPrueba === n || (!l.nivelPrueba && n === 'A2') ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select><span class="ayuda">Nivel orientativo para proponer grupo</span></div><div class="pf"><label for="ld-nota">Observaciones</label><textarea id="ld-nota" style="min-height:60px">Prueba escrita y entrevista oral en el centro.</textarea></div></div>';
    if (l.estado === 'prueba' || l.estado === 'propuesta') {
      var gs = gruposPara(l); var def = l.grupoPropuesto || (gs[0] && gs[0].id);
      form = '<div class="pf"><label for="ld-grupo">' + (l.estado === 'prueba' ? 'Grupo que se propone' : 'Grupo en el que se matricula') + '</label><select id="ld-grupo">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === def ? ' selected' : '') + '>' + esc(g.nombre + ' · ' + g.nivel + ' · ' + D.horarioTexto(g) + ' · ' + (g.capacidad - ocupados(g)) + ' plazas') + '</option>'; }).join('') + '</select><span class="ayuda">Solo grupos con plazas libres, ordenados por afinidad con la solicitud</span></div>';
    }
    var acc = { nuevo: 'Registrar contacto', contactado: 'Registrar prueba de nivel', prueba: 'Enviar propuesta de grupo', propuesta: 'Confirmar matrícula' }[l.estado];
    var cuerpo = '<div class="di-lead-cab"><div><b>' + esc(l.nombre) + '</b><div class="peq gris">' + esc(l.para) + ' · ' + esc(l.contacto) + '</div></div>' + tag(EST_LEAD[l.estado][0], EST_LEAD[l.estado][1]) + '</div>' +
      '<dl class="di-dl"><dt>Interés</dt><dd>' + esc(l.interes) + '</dd><dt>Origen</dt><dd>' + esc(l.origen) + '</dd><dt>Fecha</dt><dd>' + esc(D.fecha(l.fecha)) + '</dd>' + (l.nivelPrueba ? '<dt>Prueba de nivel</dt><dd>' + esc(l.nivelPrueba) + '</dd>' : '') + (l.grupoPropuesto ? '<dt>Grupo propuesto</dt><dd>' + esc(gNom(l.grupoPropuesto)) + '</dd>' : '') + '</dl>' +
      (paso != null ? flujo(PASOS_CRM.slice(2), Math.max(0, paso - 2)) : '') +
      '<div><h3 class="di-h3">Historial y notas</h3><ul class="di-hist">' + lineas.map(function (h) { return '<li><small>' + esc(D.fecha(h.fecha, 'corta')) + '</small><span>' + esc(h.texto) + (h.sim ? ' ' + P.sim('Simulado') : '') + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="pf"><label for="ld-nota-libre">Añadir nota</label><div class="fila"><input id="ld-nota-libre" placeholder="Por ejemplo: prefiere horario de tarde" style="flex:1"><button type="button" class="pb pb-sec" id="ld-add">Añadir</button></div></div>' +
      (form ? '<div class="di-siguiente"><h3 class="di-h3">Siguiente paso: ' + esc(EST_LEAD[sig][0].toLowerCase()) + '</h3>' + form + '</div>' : '');
    var botones = [{ t: 'Cerrar', clase: 'pb-fant' }];
    if (l.estado !== 'matriculado' && l.estado !== 'descartado') botones.unshift({ t: 'Descartar', clase: 'pb-sec', accion: function (cerrar, dlg) {
      cambiaLead(id, function (x) { x.estado = 'descartado'; x.historial.push({ fecha: hoy(), texto: 'Solicitud descartada por dirección' }); }, 'Solicitud descartada: ' + l.nombre, false); setTimeout(repinta);
    } });
    if (acc) botones.push({ t: acc + ' ' + I('arrow-right', 15), clase: 'pb-pri', accion: function (cerrar, dlg) {
      var nota = (dlg.querySelector('#ld-nota') || {}).value, nivel = (dlg.querySelector('#ld-nivel') || {}).value, gid = (dlg.querySelector('#ld-grupo') || {}).value;
      if (l.estado === 'nuevo') cambiaLead(id, function (x) { x.estado = 'contactado'; x.historial.push({ fecha: hoy(), texto: nota || 'Contacto realizado' }); }, 'Recepción contacta con ' + l.nombre + ' (' + l.interes + ')', false);
      else if (l.estado === 'contactado') cambiaLead(id, function (x) { x.estado = 'prueba'; x.nivelPrueba = nivel; x.historial.push({ fecha: hoy(), texto: 'Prueba de nivel: ' + nivel + (nota ? '. ' + nota : '') }); }, 'Prueba de nivel registrada: ' + l.nombre + ' (' + nivel + ')', false);
      else if (l.estado === 'prueba') { var g = D.grupo(gid); cambiaLead(id, function (x) { x.estado = 'propuesta'; x.grupoPropuesto = gid; x.historial.push({ fecha: hoy(), texto: 'Propuesta enviada: ' + g.nombre + ' (' + D.horarioTexto(g) + ')' }); }, 'Propuesta de grupo enviada a ' + l.nombre + ': ' + g.nombre, true); D.simulado('Propuesta de grupo enviada por correo a ' + l.nombre); }
      else if (l.estado === 'propuesta') { matricular(id, gid); return; }
      setTimeout(function () { repinta(); fichaLead(id); });
    } });
    var dlg = P.dialogo('Ficha de solicitud', cuerpo, botones);
    dlg.classList.add('di-dlg-ancho');
    dlg.querySelector('#ld-add').addEventListener('click', function () {
      var i = dlg.querySelector('#ld-nota-libre'); if (!i.value.trim()) { i.focus(); return; }
      var t = i.value.trim(); cambiaLead(id, function (x) { x.historial.push({ fecha: hoy(), texto: t }); });
      dlg.close(); dlg.remove(); repinta(); fichaLead(id);
    });
  }
  function matricular(id, gid) {
    var l = leadPor(id), g = D.grupo(gid);
    var nombreAlumno = /hij[oa]/i.test(l.para) ? l.para.replace(/^Su /, '').replace(/,.*$/, '') + ' de ' + l.nombre : l.nombre;
    cambiaLead(id, function (x, d) { x.estado = 'matriculado'; x.grupoPropuesto = gid; x.historial.push({ fecha: hoy(), texto: 'Matrícula confirmada en ' + g.nombre }); d.dir.altas.push({ lead: id, nombre: nombreAlumno.charAt(0).toUpperCase() + nombreAlumno.slice(1), grupo: gid, fecha: hoy(), origen: l.origen }); }, 'Matrícula confirmada: ' + l.nombre + ' en ' + g.nombre, false);
    D.evento('alta', 'Alta de ' + l.nombre + ': cuenta única de AQ, grupo ' + g.nombre + ', acceso a AQ Portal y AQ Learn', true);
    var pasos = [
      ['Ficha de alumno creada', 'Datos de la solicitud y resultado de la prueba', false],
      ['Grupo asignado', g.nombre + ' · ' + D.horarioTexto(g) + ' · ' + g.aula, false],
      ['Cuenta única de AQ', 'Un solo acceso para AQ Portal y AQ Learn', true],
      ['Acceso a AQ Portal', 'Para ' + (/hij[oa]/i.test(l.para) ? 'la familia' : 'el alumno') + ': horario, progreso, recibos y mensajes', true],
      ['Acceso a AQ Learn', 'Actividades del grupo ' + g.nombre + ' asignadas automáticamente', true],
      ['Correo de bienvenida', 'Enviado a ' + l.contacto, true],
      ['Aviso a la profesora', pNom(g.profesor) + ' ve el alta en su grupo', true]
    ];
    var dlg = P.dialogo('Alta completada', '<p>' + esc(nombreAlumno.charAt(0).toUpperCase() + nombreAlumno.slice(1)) + ' ya forma parte de <b>' + esc(g.nombre) + '</b>. Estos son los pasos del alta:</p><ol class="di-alta">' + pasos.map(function (p, i) { return '<li style="--i:' + i + '"><span class="ok">' + I('circle-check', 18) + '</span><div><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></div>' + (p[2] ? P.sim('Simulado') : '') + '</li>'; }).join('') + '</ol>' +
      P.msg('En la versión final, la cuenta se crea con autenticación real y permisos por rol, y la familia solo ve la información de sus hijos.', 'info'), [{ t: 'Ver matrículas', clase: 'pb-sec', accion: function () { P.ir('matriculas'); } }, { t: 'Volver al CRM', clase: 'pb-pri', accion: function () { repinta(); } }]);
    D.simulado('Correo de bienvenida con el acceso a AQ Portal y AQ Learn enviado a ' + l.contacto);
    return dlg;
  }
  function nuevaSolicitud() {
    P.dialogo('Registrar solicitud', '<div class="di-2col"><div class="pf"><label for="ns-n">Nombre de contacto</label><input id="ns-n" required></div><div class="pf"><label for="ns-c">Teléfono o correo</label><input id="ns-c"></div></div>' +
      '<div class="di-2col"><div class="pf"><label for="ns-p">Para quién</label><input id="ns-p" placeholder="Su hija, 10 años"></div><div class="pf"><label for="ns-i">Interés</label><input id="ns-i" placeholder="Primaria · Flyers"></div></div>' +
      '<div class="pf"><label for="ns-o">Origen</label><select id="ns-o"><option>Teléfono</option><option>Presencial</option><option>Recomendación</option></select></div><p class="pf err di-err" id="ns-err" hidden>' + I('circle-alert', 13) + 'Escribe al menos el nombre y un contacto.</p>',
      [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Guardar en el CRM', clase: 'pb-pri', accion: function (c, dlg) {
        var v = function (i) { return dlg.querySelector('#' + i).value.trim(); };
        if (!v('ns-n') || !v('ns-c')) { dlg.querySelector('#ns-err').hidden = false; return false; }
        var l = { id: 'ld-d' + Date.now(), nombre: v('ns-n'), para: v('ns-p') || 'Sin indicar', interes: v('ns-i') || 'Información general', contacto: v('ns-c'), origen: v('ns-o'), fecha: hoy(), estado: 'nuevo', notas: '' };
        D.guardar(function (d) { d.leads.unshift(l); }, 'captacion'); D.evento('captacion', 'Solicitud registrada por recepción: ' + l.nombre + ' (' + l.interes + ')', false); setTimeout(repinta);
      } }]);
  }

  /* ================= Renovaciones ================= */
  P.contador('direccion', 'renovaciones', function () { return D.d.renovaciones.filter(function (r) { return r.estado === 'pendiente'; }).length; });
  function confirmadaHoy(r) { return r.estado === 'confirmada' && r.historial.some(function (h) { return h.fecha === hoy() && /confirm/i.test(h.texto); }); }
  var vistosConf = null;
  function recordar(aid, silencioso) {
    var a = D.alumno(aid), r = D.renovacion(aid); if (!a || !r) return;
    var n = (r.recordatorios || 0) + 1;
    D.guardar(function (d) {
      var x = d.renovaciones.filter(function (y) { return y.alumno === aid; })[0];
      x.recordatorios = n; x.historial.push({ fecha: d.hoy, texto: 'Recordatorio ' + n + '.º enviado por dirección', canal: 'portal y correo' });
      d.comunicaciones.unshift({ id: 'cm-ren-' + aid + '-' + Date.now(), fecha: d.hoy, de: 'centro', para: a.familia, alumno: aid, tipo: 'renovacion', asunto: 'Recordatorio: reserva de plaza de ' + a.corto + ' para 2027–2028', texto: 'Todavía no hemos recibido tu respuesta sobre la plaza de ' + a.corto + ' para el curso 2027–2028. Te proponemos ' + x.grupoRecomendado + ' (' + x.horarioRecomendado + '). Puedes confirmarla o pedirnos información desde Reserva de plaza, en AQ Portal.', leida: false, canal: 'portal' });
    }, 'renovaciones');
    D.evento('renovaciones', 'Recordatorio de reserva enviado a la familia de ' + a.corto + ' (' + n + '.º)', true);
    if (!silencioso) D.simulado('Recordatorio enviado a la familia de ' + a.corto + ' por AQ Portal y correo');
  }
  function fichaRenovacion(aid) {
    var a = D.alumno(aid), r = D.renovacion(aid), g = D.grupo(a.grupo), f = D.familia(a.familia);
    var cuerpo = '<div class="di-lead-cab"><div><b>' + esc(a.nombre) + '</b><div class="peq gris">' + esc(g.nombre) + ' · ' + esc(f ? f.tutor : '') + '</div></div>' + tag(EST_REN[r.estado][0], EST_REN[r.estado][1]) + '</div>' +
      flujo([['Dirección envía recordatorio'], ['Familia recibe la comunicación'], ['Familia confirma en AQ Portal'], ['Estado actualizado'], ['Nueva reserva en dirección']], r.estado === 'confirmada' ? 5 : r.recordatorios ? 2 : 0) +
      '<dl class="di-dl"><dt>Grupo recomendado</dt><dd>' + esc(r.grupoRecomendado) + '</dd><dt>Horario</dt><dd>' + esc(r.horarioRecomendado || 'Por definir') + '</dd><dt>Recordatorios</dt><dd>' + (r.recordatorios || 0) + ' de ' + D.d.reglasCentro.renovacion.maximo + ' previstos</dd></dl>' +
      '<div><h3 class="di-h3">Historial de comunicaciones</h3><ul class="di-hist">' + r.historial.slice().reverse().map(function (h) { return '<li><small>' + esc(D.fecha(h.fecha, 'corta')) + '</small><span>' + esc(h.texto) + ' <span class="gris">· ' + esc(h.canal) + '</span></span></li>'; }).join('') + '</ul></div>' +
      (r.estado !== 'confirmada' && r.estado !== 'baja' ? '<div class="pf"><label for="rn-tel">Registrar una respuesta recibida por teléfono o en recepción</label><select id="rn-tel"><option value="">Elegir</option><option value="confirmada">Confirma la plaza</option><option value="info">Pide información</option><option value="baja">No continuará</option></select></div>' : '') +
      (aid === 'lucia' && r.estado !== 'confirmada' ? '<div class="di-simbox">' + P.sim('Solo para la demo') + '<p>Si haces la presentación en una sola pestaña, simula aquí que Laura confirma la plaza desde su portal.</p><button type="button" class="pb pb-sec" id="rn-sim">' + I('play', 15) + 'Simular respuesta de la familia</button></div>' : '');
    var botones = [{ t: 'Cerrar', clase: 'pb-fant' }];
    if (r.estado !== 'confirmada' && r.estado !== 'baja') botones.push({ t: I('send', 15) + 'Enviar recordatorio', clase: 'pb-pri', accion: function (c, dlg) { guardarTel(dlg); recordar(aid); setTimeout(repinta); } });
    if (r.estado !== 'confirmada' && r.estado !== 'baja') botones.splice(1, 0, { t: 'Guardar respuesta', clase: 'pb-sec', accion: function (c, dlg) { if (!guardarTel(dlg)) { dlg.querySelector('#rn-tel').focus(); return false; } setTimeout(repinta); } });
    var dlg = P.dialogo('Reserva de plaza 2027–2028', cuerpo, botones); dlg.classList.add('di-dlg-ancho');
    function guardarTel(dlg) {
      var s = dlg.querySelector('#rn-tel'); if (!s || !s.value) return false; var v = s.value;
      var txt = { confirmada: 'Plaza confirmada por teléfono', info: 'La familia pide información (teléfono)', baja: 'La familia indica que no continuará (teléfono)' }[v];
      D.guardar(function (d) { var x = d.renovaciones.filter(function (y) { return y.alumno === aid; })[0]; x.estado = v; x.historial.push({ fecha: d.hoy, texto: txt, canal: 'teléfono' }); }, 'renovaciones');
      D.evento('renovaciones', txt + ': ' + a.corto + ' (' + r.grupoRecomendado + ')', false); return true;
    }
    var sb = dlg.querySelector('#rn-sim');
    if (sb) sb.addEventListener('click', function () {
      D.guardar(function (d) { var x = d.renovaciones.filter(function (y) { return y.alumno === aid; })[0]; x.estado = 'confirmada'; x.historial.push({ fecha: d.hoy, texto: 'Plaza confirmada desde AQ Portal (respuesta simulada)', canal: 'portal' }); }, 'renovaciones');
      D.evento('renovaciones', 'Renovación confirmada: ' + a.nombre.split(' ').slice(0, 2).join(' ') + ' (' + r.grupoRecomendado + ') desde AQ Portal', true);
      D.simulado('La familia de ' + a.corto + ' ha confirmado la plaza desde AQ Portal');
      dlg.close(); dlg.remove(); repinta();
    });
  }
  vista('renovaciones', function (el) {
    var d = D.d, f = F.ren = F.ren || { grupo: '', nivel: '', estado: '', q: '' }, k = indicadores();
    var R = d.renovaciones;
    var conf = R.filter(function (r) { return r.estado === 'confirmada'; }).map(function (r) { return r.alumno; });
    var recien = vistosConf ? conf.filter(function (x) { return vistosConf.indexOf(x) === -1; }) : [];
    vistosConf = conf;
    var hoyConf = R.filter(confirmadaHoy);
    var lista = R.filter(function (r) {
      var a = D.alumno(r.alumno), g = D.grupo(a.grupo);
      if (f.q && a.nombre.toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
      if (f.grupo && a.grupo !== f.grupo) return false; if (f.nivel && g.nivel !== f.nivel) return false; if (f.estado && r.estado !== f.estado) return false; return true;
    }).sort(function (x, y) { return confirmadaHoy(y) - confirmadaHoy(x) || ['pendiente', 'info', 'confirmada', 'baja'].indexOf(x.estado) - ['pendiente', 'info', 'confirmada', 'baja'].indexOf(y.estado); });
    var filas = lista.map(function (r) {
      var a = D.alumno(r.alumno), g = D.grupo(a.grupo), u = r.historial[r.historial.length - 1], nueva = confirmadaHoy(r);
      var puede = r.estado === 'pendiente' || r.estado === 'info';
      return '<tr class="' + (nueva ? 'di-nuevo' : '') + (recien.indexOf(r.alumno) > -1 ? ' di-flash' : '') + '"><td>' + (puede ? '<input type="checkbox" class="di-check" data-chk="' + r.alumno + '" aria-label="Seleccionar a ' + esc(a.corto) + '"' + (F.renSel && F.renSel[r.alumno] ? ' checked' : '') + '>' : '') + '</td>' +
        '<td><button type="button" class="di-enlace neg" data-ren="' + r.alumno + '">' + esc(a.nombre) + '</button><div class="peq gris">' + esc((D.familia(a.familia) || {}).tutor || '') + '</div></td><td>' + esc(g.nombre) + '</td>' +
        '<td>' + esc(r.grupoRecomendado) + '<div class="peq gris">' + esc(r.horarioRecomendado || '') + '</div></td><td>' + tag(EST_REN[r.estado][0], EST_REN[r.estado][1]) + (nueva ? ' <span class="di-nuevo-tag">Hoy</span>' : '') + '</td>' +
        '<td class="peq">' + esc(u.texto) + '<div class="gris">' + esc(D.relativa(u.fecha)) + ' · ' + esc(u.canal) + '</div></td><td class="num">' + (r.recordatorios || 0) + '</td>' +
        '<td>' + (puede ? '<button type="button" class="pb pb-sec pb-peq" data-rec="' + r.alumno + '">' + I('send', 13) + 'Recordar</button>' : '') + '</td></tr>';
    });
    var pend = R.filter(function (r) { return r.estado === 'pendiente'; });
    var sels = Object.keys(F.renSel || {}).filter(function (x) { return F.renSel[x]; });
    var info = R.filter(function (r) { return r.estado === 'info'; }), bajas = R.filter(function (r) { return r.estado === 'baja'; });
    var porGrupo = {}; R.forEach(function (r) { var gid = D.alumno(r.alumno).grupo; porGrupo[gid] = porGrupo[gid] || { t: 0, c: 0 }; porGrupo[gid].t++; if (r.estado === 'confirmada') porGrupo[gid].c++; });
    var gruposCamp = Object.keys(porGrupo);
    var avisoNuevo = hoyConf.length ? '<div class="di-reserva-nueva" role="status" aria-live="polite">' + I('circle-check', 20) + '<div><b>' + (hoyConf.length === 1 ? 'Nueva reserva confirmada hoy' : hoyConf.length + ' reservas confirmadas hoy') + '</b><p>' + hoyConf.map(function (r) { var h = r.historial.filter(function (x) { return x.fecha === hoy(); }).pop(); return esc(nomCorto(r.alumno)) + ' en ' + esc(r.grupoRecomendado) + ' (' + esc(h.canal === 'portal' ? 'desde AQ Portal' : 'por ' + h.canal) + ')'; }).join(' · ') + '</p></div></div>' : '';
    var root = raizVista(el, P.cab('Renovaciones 2027–2028', 'Reserva de plaza para el próximo curso · primera fase: ' + R.length + ' alumnos de ' + gruposCamp.length + ' grupos', '<button type="button" class="pb pb-pri" data-masivo' + (pend.length ? '' : ' disabled') + '>' + I('send', 16) + 'Recordar a todas las pendientes (' + pend.length + ')</button>') +
      avisoNuevo +
      P.kpis([{ t: 'Confirmadas', v: k.ren.confirmada, var: pct(k.ren.confirmada, R.length) + ' % de la campaña' }, { t: 'Pendientes de respuesta', v: k.ren.pendiente }, { t: 'Piden información', v: k.ren.info }, { t: 'No continuarán', v: k.ren.baja }, { t: 'Recordatorios enviados', v: R.reduce(function (s, r) { return s + (r.recordatorios || 0); }, 0), var: 'Enviar un recordatorio no cuenta como reserva' }]) +
      '<div class="di-flujo-env mt-16"><span class="peq gris">Cómo se actualiza una reserva</span>' + flujo([['Dirección envía recordatorio', 'Individual o masivo'], ['Familia recibe la comunicación', 'AQ Portal y correo (simulado)'], ['Familia confirma', 'Reserva de plaza en AQ Portal'], ['El sistema actualiza el estado', 'Sin intervención manual'], ['Dirección ve la nueva reserva', 'En esta tabla y en el resumen']]) + '</div>' +
      '<div class="pp-rejilla mt-16">' +
      '<div class="c-4">' + P.panel('Por grupo', hbarras(gruposCamp.map(function (g) { return { et: gNom(g), v: porGrupo[g].c, max: porGrupo[g].t, txt: porGrupo[g].c + '/' + porGrupo[g].t }; })), { sub: 'Confirmadas sobre alumnos en campaña' }) + '</div><div class="c-4">' +
        P.panel('Familias que piden información', info.length ? '<ul class="pp-lista">' + info.map(function (r) { var h = r.historial.filter(function (x) { return /información/.test(x.texto); }).pop() || r.historial[r.historial.length - 1]; return '<li><div><button type="button" class="di-enlace neg" data-ren="' + r.alumno + '">' + esc(nomCorto(r.alumno)) + '</button><div class="meta">' + esc(h.texto) + ' · ' + esc(D.relativa(h.fecha)) + '</div></div></li>'; }).join('') + '</ul>' : P.vacio('Ninguna por ahora', '', 'message-circle'), { sinPadding: true }) + '</div><div class="c-4">' +
        P.panel('No continuarán', bajas.length ? '<ul class="pp-lista">' + bajas.map(function (r) { var h = r.historial[r.historial.length - 1]; return '<li><div><p class="neg">' + esc(nomCorto(r.alumno)) + '</p><div class="meta">' + esc(h.texto) + '</div></div></li>'; }).join('') + '</ul>' : P.vacio('Ninguna baja', '', 'circle-check'), { sinPadding: true }) +
      '</div>' +
      '<div class="c-12">' + P.panel('', '<div class="pp-filtros">' + buscador('f-q', f.q, 'Buscar alumno') +
        sel('f-grupo', [['', 'Todos los grupos']].concat(gruposCamp.map(function (g) { return [g, gNom(g)]; })), f.grupo, 'Grupo') +
        sel('f-nivel', [['', 'Todos los niveles']].concat(['Pre A1', 'A1', 'A2', 'B1', 'B2', 'C1'].filter(function (n) { return gruposCamp.some(function (g) { return D.grupo(g).nivel === n; }); })), f.nivel, 'Nivel') +
        sel('f-estado', [['', 'Todos los estados']].concat(Object.keys(EST_REN).map(function (e) { return [e, EST_REN[e][0]]; })), f.estado, 'Estado') +
        '<span class="di-total">' + lista.length + ' alumnos</span></div>' +
        (sels.length ? '<div class="di-barra-sel" role="status"><b>' + sels.length + ' seleccionados</b><button type="button" class="pb pb-pri pb-peq" data-recsel>' + I('send', 13) + 'Enviar recordatorio</button><button type="button" class="pb pb-fant pb-peq" data-limpiar>Quitar selección</button></div>' : '') +
        tabla(['<span class="sr-only">Seleccionar</span>', 'Alumno', 'Grupo actual', 'Grupo y horario recomendado', 'Estado', 'Última comunicación', ['Record.', 'num'], ''], filas, { clase: 'di-tabla-ren' }), { sinPadding: true }) + '</div>' +
      '</div>');
    bindFiltros(root, f, { 'f-q': 'q', 'f-grupo': 'grupo', 'f-nivel': 'nivel', 'f-estado': 'estado' });
    root.addEventListener('change', function (e) { var c = e.target.closest('[data-chk]'); if (c) { F.renSel = F.renSel || {}; F.renSel[c.getAttribute('data-chk')] = c.checked; repinta(); } });
    root.addEventListener('click', function (e) {
      var x = e.target.closest('[data-ren]'), rc = e.target.closest('[data-rec]');
      if (x) fichaRenovacion(x.getAttribute('data-ren'));
      if (rc) { recordar(rc.getAttribute('data-rec')); repinta(); }
      if (e.target.closest('[data-limpiar]')) { F.renSel = {}; repinta(); }
      if (e.target.closest('[data-recsel]')) { masivo(sels); }
      if (e.target.closest('[data-masivo]')) { masivo(pend.map(function (r) { return r.alumno; })); }
    });
    function masivo(ids) {
      P.dialogo('Enviar recordatorio', '<p>Se enviará un recordatorio de reserva a <b>' + ids.length + ' familias</b> por AQ Portal y correo.</p><ul class="di-hist">' + ids.map(function (id) { return '<li><span>' + esc(nom(id)) + '</span></li>'; }).join('') + '</ul>' + P.msg('El recordatorio queda en el historial de cada alumno y llega a la familia como comunicación. No cambia el estado de la reserva: solo la familia puede confirmarla.', 'info') + notaSim('El envío por correo no está conectado en esta demo.'),
        [{ t: 'Cancelar', clase: 'pb-fant' }, { t: I('send', 15) + 'Enviar a ' + ids.length + ' familias', clase: 'pb-pri', accion: function () { ids.forEach(function (id) { recordar(id, true); }); D.simulado('Recordatorio enviado a ' + ids.length + ' familias por AQ Portal y correo'); F.renSel = {}; setTimeout(repinta); } }]);
    }
  });

  /* ================= Cambridge ================= */
  var PARTES = [['reading', 'Reading'], ['use', 'Use of English'], ['writing', 'Writing'], ['listening', 'Listening'], ['speaking', 'Speaking']];
  var CRITERIOS = [
    { ex: 'A2 Key for Schools', esc: '100–150', rango: '120–139: A2 (grado B o C) · 140–150: grado A, nivel B1', bajo: '100–119: A1' },
    { ex: 'B1 Preliminary for Schools', esc: '120–170', rango: '140–152: grado C · 153–159: grado B · 160–170: grado A, nivel B2', bajo: '120–139: A2' },
    { ex: 'B2 First for Schools', esc: '140–190', rango: '160–172: grado C · 173–179: grado B · 180–190: grado A, nivel C1', bajo: '140–159: se certifica B1' },
    { ex: 'C1 Advanced', esc: '160–210', rango: '180–192: grado C · 193–199: grado B · 200–210: grado A, nivel C2', bajo: '160–179: se certifica B2' }
  ];
  function media5(p) { return PARTES.reduce(function (s, x) { return s + p[x[0]]; }, 0) / PARTES.length; }
  function partesActuales(aid, pc) {
    var sims = D.d.simulacros.filter(function (s) { return s.alumno === aid && s.partes; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    return sims.length ? sims[sims.length - 1].partes : pc.partes;
  }
  function bandaB2(v) {
    if (v >= 180) return ['Rango de grado A', 'ok']; if (v >= 173) return ['Rango de grado B', 'ok']; if (v >= 160) return ['Rango de grado C', 'info'];
    if (v >= 140) return ['Rango B1 · reforzar', 'aviso']; return ['Por debajo de 140', 'error'];
  }
  function bandaGrupo(ex, v) {
    if (/B2/.test(ex)) return bandaB2(v);
    if (/C1/.test(ex)) return v >= 200 ? ['Rango de grado A', 'ok'] : v >= 193 ? ['Rango de grado B', 'ok'] : v >= 180 ? ['Rango de grado C', 'info'] : ['Rango B2 · reforzar', 'aviso'];
    if (/B1/.test(ex)) return v >= 160 ? ['Rango de grado A', 'ok'] : v >= 153 ? ['Rango de grado B', 'ok'] : v >= 140 ? ['Rango de grado C', 'info'] : ['Rango A2 · reforzar', 'aviso'];
    if (/Key/.test(ex)) return v >= 140 ? ['Rango de grado A', 'ok'] : v >= 120 ? ['Rango A2', 'info'] : ['Rango A1 · reforzar', 'aviso'];
    return ['Sin escala', 'neutro'];
  }
  function escalaB2(puntos) {
    var W = 1080, H = 92, x0 = 24, x1 = W - 24, MIN = 140, MAX = 190, px = function (v) { return x0 + (Math.max(MIN, Math.min(MAX, v)) - MIN) / (MAX - MIN) * (x1 - x0); };
    var bandas = [[140, 160, '#EFEBE4', 'B1'], [160, 173, '#E3EBF5', 'Grado C'], [173, 180, '#CFDDEE', 'Grado B'], [180, 190, '#AFC9E5', 'Grado A · C1']];
    var s = '<svg class="pg di-escala" viewBox="0 0 ' + W + ' ' + (H + 24) + '" role="img" aria-label="Puntuaciones orientativas de práctica del grupo en la Cambridge English Scale">';
    bandas.forEach(function (b) { s += '<rect x="' + px(b[0]) + '" y="18" width="' + (px(b[1]) - px(b[0]) - 2) + '" height="' + (H - 30) + '" rx="4" fill="' + b[2] + '"/><text x="' + ((px(b[0]) + px(b[1])) / 2) + '" y="12" text-anchor="middle">' + b[3] + '</text>'; });
    [140, 150, 160, 170, 180, 190].forEach(function (v) { s += '<text x="' + px(v) + '" y="' + (H + 6) + '" text-anchor="middle">' + v + '</text>'; });
    puntos.forEach(function (p, i) {
      var y = 30 + (i % 4) * 9, dest = p.id === 'lucia';
      s += '<circle cx="' + px(p.v) + '" cy="' + y + '" r="' + (dest ? 6 : 5) + '" fill="' + (dest ? '#C91F25' : '#233D60') + '" stroke="#fff" stroke-width="2"><title>' + esc(p.n + ': ' + p.v + ' (orientativa)') + '</title></circle>';
      if (dest) s += '<text x="' + px(p.v) + '" y="' + (y + 20) + '" text-anchor="middle" style="fill:#202020;font-weight:600">' + esc(p.n.split(' ')[0]) + '</text>';
    });
    return s + '</svg>';
  }
  vista('cambridge', function (el) {
    var d = D.d, f = F.cam = F.cam || { examen: '', estado: '' };
    var b2 = d.prepCambridge.map(function (pc) { var p = partesActuales(pc.alumno, pc), v = Math.round(media5(p)); var nSim = d.simulacros.filter(function (s) { return s.alumno === pc.alumno; }).length || pc.simulacros; return { id: pc.alumno, n: nom(pc.alumno), p: p, v: v, sims: nSim }; }).sort(function (a, b) { return b.v - a.v; });
    var filas = b2.map(function (x) {
      var debil = PARTES.slice().sort(function (a, b) { return x.p[a[0]] - x.p[b[0]]; })[0], bd = bandaB2(x.v);
      return '<tr' + (x.id === 'lucia' ? ' class="di-resalte"' : '') + '><td class="neg">' + esc(x.n) + '</td>' + PARTES.map(function (pt) { return '<td class="num' + (pt[0] === debil[0] ? ' di-debil' : '') + '">' + x.p[pt[0]] + '</td>'; }).join('') +
        '<td class="num neg">' + x.v + '</td><td>' + tag(bd[0], bd[1]) + '</td><td>' + esc(debil[1]) + '</td><td class="num">' + x.sims + '</td></tr>';
    });
    var grupos = Object.keys(PREP_GRUPOS).map(function (gid) { var g = D.grupo(gid), pg = PREP_GRUPOS[gid], bd = bandaGrupo(g.examen, pg.media); return '<tr><td class="neg">' + esc(g.nombre) + '</td><td>' + esc(g.examen) + '</td><td class="num">' + ocupados(g) + '</td><td class="num">' + pg.sim + '</td><td class="num">' + pg.media + '</td><td>' + tag(bd[0], bd[1]) + '</td></tr>'; });
    var mediaB2 = Math.round(b2.reduce(function (s, x) { return s + x.v; }, 0) / b2.length);
    var bdB2 = bandaB2(mediaB2);
    grupos.unshift('<tr><td class="neg">B2 First A</td><td>B2 First for Schools</td><td class="num">' + D.grupo('b2a').alumnos + '</td><td class="num">3</td><td class="num">' + mediaB2 + '</td><td>' + tag(bdB2[0], bdB2[1]) + '</td></tr>');
    var ins = todasInscripciones();
    var examenes = []; ins.forEach(function (x) { if (examenes.indexOf(x.examen) === -1) examenes.push(x.examen); });
    var insF = ins.filter(function (x) { return (!f.examen || x.examen === f.examen) && (!f.estado || (f.estado === 'doc' ? x.documentacion !== 'Completa' : f.estado === 'pago' ? x.pago !== 'pagado' : x.estado === f.estado)); });
    var insFilas = insF.map(function (x) {
      var docOk = x.documentacion === 'Completa';
      return '<tr><td class="neg">' + esc(nom(x.alumno)) + '</td><td>' + esc(x.examen) + '</td><td>' + esc(D.fecha(x.fecha)) + '</td><td>' + (docOk ? tag('Completa', 'ok') : tag(x.documentacion, 'aviso')) + '</td><td>' + (x.pago === 'pagado' ? tag('Pagado', 'ok') : tag('Pendiente', 'aviso')) + '</td>' +
        '<td>' + (x.estado === 'confirmada' ? tag('Confirmada', 'ok') : tag('Pendiente', 'neutro')) + '</td><td class="di-acc">' + (!docOk ? '<button type="button" class="pb pb-sec pb-peq" data-docrec="' + x.id + '">Recordar</button><button type="button" class="pb pb-fant pb-peq" data-docok="' + x.id + '">' + I('check', 13) + 'Recibida</button>' : '') + '</td></tr>';
    });
    var resumenEx = examenes.map(function (e) { var l = ins.filter(function (x) { return x.examen === e; }); return '<li><div><p class="neg">' + esc(e) + '</p><div class="meta">' + esc(D.fecha(l[0].fecha)) + ' · ' + l.length + (l.length === 1 ? ' inscrito' : ' inscritos') + '</div></div><span class="der">' + (l.filter(function (x) { return x.documentacion !== 'Completa'; }).length ? tag(l.filter(function (x) { return x.documentacion !== 'Completa'; }).length + ' sin documentación', 'aviso') : tag('Documentación completa', 'ok')) + '</span></li>'; }).join('');
    var luc = d.simulacros.filter(function (s) { return s.alumno === 'lucia'; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    var evoLucia = luc.length ? lineaMini(luc.map(function (s) { return Math.round(media5(s.partes)); }), luc.map(function (s) { return D.fecha(s.fecha, 'corta'); }), { w: 330, h: 140, min: 150, max: 180, marcas: [150, 170, 180], ref: 160, refTexto: '160 · inicio del rango B2', etiqueta: 'Evolución de Lucía en los simulacros' }) +
      '<ul class="di-hist mt-16">' + luc.slice().reverse().map(function (s, i, arr) { var v = Math.round(media5(s.partes)), prev = arr[i + 1] ? Math.round(media5(arr[i + 1].partes)) : null; return '<li><small>' + esc(D.fecha(s.fecha, 'corta')) + '</small><span><b class="cifra">' + v + '</b>' + (prev != null ? ' <span class="gris">(' + (v >= prev ? '+' : '') + (v - prev) + ')</span>' : '') + ' · ' + esc(s.examen) + '</span></li>'; }).join('') + '</ul>' : '';
    var root = raizVista(el, P.cab('Preparación para los exámenes de Cambridge', 'Convocatoria de junio de 2027 · AQ Centro de Inglés es centro examinador') +
      P.msg('<b>Puntuación orientativa de práctica, no es un resultado oficial.</b> Las cifras salen de simulacros y actividades de AQ Learn corregidas por el profesorado. Sirven para orientar la preparación; el resultado oficial lo emite Cambridge English.', 'info') +
      '<div class="pp-rejilla mt-16"><div class="c-12">' + P.panel('B2 First A · preparación por destreza', '<div class="cuerpo">' + escalaB2(b2) + '</div>' + tabla(['Alumno'].concat(PARTES.map(function (p) { return [p[1], 'num']; })).concat([['Global', 'num'], 'Banda orientativa', 'Parte a reforzar', ['Simulacros', 'num']]), filas, { clase: 'di-tabla-den' }), { sinPadding: true, sub: 'Cambridge English Scale · media del último simulacro o de la práctica acumulada · profesora: Simona Jurcikova' }) + '</div>' +
      '<div class="c-4">' + P.panel('Criterios por examen', '<ul class="di-criterios">' + CRITERIOS.map(function (c) { return '<li><b>' + esc(c.ex) + '</b><span>Escala ' + c.esc + '</span><small>' + esc(c.rango) + '</small><small class="gris">' + esc(c.bajo) + '</small></li>'; }).join('') + '<li><b>Pre A1 Starters, A1 Movers y A2 Flyers</b><small>Se informan con escudos (de 1 a 5) por destreza, sin aprobado ni suspenso.</small></li></ul>', { sinPadding: true, sub: 'Cambridge English Scale' }) +
        '</div><div class="c-4">' + (evoLucia ? P.panel('Lucía Martínez · simulacros', evoLucia, { sub: 'Media orientativa de las cinco partes' }) : '') + '</div>' +
      '<div class="c-4">' + P.panel('Convocatorias', '<ul class="pp-lista">' + resumenEx + '</ul>', { sinPadding: true }) + '</div>' +
      '<div class="c-12">' + P.panel('Preparación por grupo', tabla(['Grupo', 'Examen', ['Alumnos', 'num'], ['Simulacros', 'num'], ['Media orientativa', 'num'], 'Banda orientativa'], grupos), { sinPadding: true, sub: 'Media de práctica en la escala de cada examen' }) + '</div>' +
      '<div class="c-12">' + P.panel('Inscripciones', '<div class="pp-filtros">' + sel('f-ex', [['', 'Todos los exámenes']].concat(examenes), f.examen, 'Examen') + sel('f-es', [['', 'Todos los estados'], ['doc', 'Documentación pendiente'], ['pago', 'Pago pendiente'], ['confirmada', 'Confirmadas']], f.estado, 'Estado') + '<span class="di-total">' + insF.length + ' inscripciones</span></div>' +
        tabla(['Alumno', 'Examen', 'Fecha', 'Documentación', 'Pago', 'Inscripción', ''], insFilas), { sinPadding: true, sub: 'Plazo de inscripción hasta el ' + D.fecha(d.reglasCentro.examenes.limite) + ' · pagos sin importes en la demo' }) + '</div>' +
      '</div>');
    bindFiltros(root, f, { 'f-ex': 'examen', 'f-es': 'estado' });
    root.addEventListener('click', function (e) {
      var r = e.target.closest('[data-docrec]'), o = e.target.closest('[data-docok]');
      var buscar = function (id, dd) { return dd.inscripciones.concat(dd.dir.inscripciones).filter(function (x) { return x.id === id; })[0]; };
      if (r) { var x = buscar(r.getAttribute('data-docrec'), D.d), a = D.alumno(x.alumno);
        D.guardar(function (dd) { dd.comunicaciones.unshift({ id: 'cm-doc-' + Date.now(), fecha: dd.hoy, de: 'centro', para: a.familia, alumno: a.id, tipo: 'aviso', asunto: 'Documentación para ' + x.examen, texto: 'Para completar la inscripción de ' + a.corto + ' en ' + x.examen + ' falta: ' + x.documentacion.toLowerCase().replace(/^falta /, '') + '. Puedes subirla desde Exámenes oficiales, en AQ Portal.', leida: false, canal: 'portal' }); }, 'examenes');
        D.evento('examenes', 'Recordatorio de documentación enviado a la familia de ' + a.corto + ' (' + x.examen + ')', true); D.simulado('Recordatorio de documentación enviado a la familia de ' + a.corto); }
      if (o) { var id = o.getAttribute('data-docok'); D.guardar(function (dd) { var y = buscar(id, dd); y.documentacion = 'Completa'; if (y.pago === 'pagado') y.estado = 'confirmada'; }, 'examenes'); var y = buscar(id, D.d); D.evento('examenes', 'Documentación completa: ' + nomCorto(y.alumno) + ' (' + y.examen + ')', false); repinta(); }
    });
  });

  /* ================= AQ Learn ================= */
  vista('learn', function (el) {
    var d = D.d, f = F.lrn = F.lrn || { grupo: 'b2a' };
    var acts = d.actividades.concat(d.actividadesPropias).filter(function (a) { return a.estado !== 'borrador'; });
    var publicadas = acts.filter(function (a) { return a.estado === 'publicada'; });
    var filas = acts.slice().sort(function (a, b) { return (b.creada || '') < (a.creada || '') ? -1 : 1; }).map(function (a) {
      var ents = D.entregasDe(a.id).concat((d.writings || []).filter(function (w) { return w.actividad === a.id; })), dest = a.alumnos ? a.alumnos.length : D.alumnosDe(a.grupo).length || (D.grupo(a.grupo) || {}).alumnos || 0;
      var conNota = ents.filter(function (e) { return e.total; }); var media = conNota.length ? Math.round(conNota.reduce(function (s, e) { return s + e.aciertos / e.total; }, 0) / conNota.length * 100) : a.media;
      return '<tr><td><span class="neg">' + esc(a.titulo) + '</span><div class="peq gris">' + esc(a.tipo) + ' · ' + esc(a.unidad || '') + '</div></td><td>' + esc(gNom(a.grupo)) + '</td><td>' + esc(pNom(a.autor)) + '</td><td>' + (a.entrega ? esc(D.fecha(a.entrega, 'corta')) : '') + '</td>' +
        '<td class="di-col-ocup"><div class="fila"><span class="di-mini">' + P.barra(pct(ents.length, dest)) + '</span><span class="cifra">' + ents.length + '/' + dest + '</span></div></td><td class="num">' + (media != null ? media + ' %' : '<span class="gris">–</span>') + '</td><td>' + (a.estado === 'publicada' ? tag('Publicada', 'ok') : tag('Cerrada', 'neutro')) + '</td></tr>';
    });
    var gruposCon = d.grupos.filter(function (g) { var c = D.conceptosCond(g.id); return Object.keys(c).some(function (k) { return c[k] != null; }); });
    if (!gruposCon.some(function (g) { return g.id === f.grupo; }) && gruposCon[0]) f.grupo = gruposCon[0].id;
    var cc = gruposCon.length ? D.conceptosCond(f.grupo) : {};
    var conc = Object.keys(cc).filter(function (k) { return cc[k] != null; }).sort(function (a, b) { return cc[a] - cc[b]; });
    var concHtml = conc.length ? hbarras(conc.map(function (c, i) { return { et: D.CONCEPTOS_COND[c], v: cc[c], txt: cc[c] + ' %', clase: i === 0 ? 'debil' : '' }; })) + '<p class="peq gris mt-8">' + I('lightbulb', 13) + ' Concepto más flojo: <b>' + esc(D.CONCEPTOS_COND[conc[0]]) + '</b>. Teacher Studio lo propone como refuerzo para la próxima sesión.</p>' : P.vacio('Sin entregas todavía', '', 'chart-column');
    var uso = d.grupos.map(function (g) { var u = USO_LEARN[g.id] || [0, 0]; return '<tr><td class="neg">' + esc(g.nombre) + '</td><td>' + (u[2] ? '<span class="gris peq">' + esc(u[2]) + '</span>' : '<div class="fila"><span class="di-mini">' + P.barra(u[0]) + '</span><span class="cifra">' + u[0] + ' %</span></div>') + '</td><td class="num">' + (u[1] ? u[1] + ' min' : '') + '</td></tr>'; });
    var ents = d.entregas.length + (d.writings || []).length, activosSem = Math.round(d.grupos.reduce(function (s, g) { return s + (USO_LEARN[g.id] || [0])[0] / 100 * g.alumnos; }, 0));
    var root = raizVista(el, P.cab('AQ Learn', 'Uso de la plataforma, actividades del profesorado y conceptos que conviene reforzar', '<a class="pb pb-sec" href="learn.html#/studio">' + I('square-pen', 16) + 'Abrir Teacher Studio' + I('external-link', 13) + '</a>') +
      P.kpis([{ t: 'Alumnos activos esta semana', v: activosSem, var: pct(activosSem, indicadores().activos) + ' % de los alumnos' }, { t: 'Actividades publicadas', v: publicadas.length }, { t: 'Entregas registradas', v: ents }, { t: 'Partidas de AQ Play', v: (d.resultadosPlay || []).length + 46, var: 'Infantil y Primaria, en clase' }, { t: 'Sesiones esta semana', v: SESIONES_SEM[SESIONES_SEM.length - 1], var: '+' + (SESIONES_SEM[7] - SESIONES_SEM[6]) + ' que la anterior', tend: 'sube' }]) +
      '<div class="pp-rejilla mt-24"><div class="c-8">' + P.panel('Actividades y entregas', tabla(['Actividad', 'Grupo', 'Autora', 'Entrega', 'Entregas', ['Acierto medio', 'num'], 'Estado'], filas), { sinPadding: true, sub: 'Las actividades nuevas de Teacher Studio aparecen aquí al publicarse' }) + '</div>' +
      '<div class="c-4 pp-pila">' + P.panel('Conceptos más flojos', (gruposCon.length > 1 ? '<div class="mb-8">' + sel('f-lg', gruposCon.map(function (g) { return [g.id, g.nombre]; }), f.grupo, 'Grupo') + '</div>' : '') + concHtml, { sub: 'Conditionals Revision · ' + gNom(f.grupo) + ' · % de acierto' }) +
        '</div>' +
      '<div class="c-7">' + P.panel('Uso por grupo', tabla(['Grupo', 'Alumnos activos esta semana', ['Minutos medios', 'num']], uso), { sinPadding: true }) + '</div>' +
      '<div class="c-5">' + P.panel('Sesiones semanales', lineaMini(SESIONES_SEM, SEMANAS.map(function (s, i) { return i % 2 ? '' : s; }).concat([]).map(function (s, i, a) { return i === a.length - 1 ? SEMANAS[i] : s; }), { w: 440, h: 180, min: 150, max: 300, marcas: [150, 200, 250, 300], etiqueta: 'Sesiones semanales en AQ Learn' }), { sub: 'Inicios de sesión en AQ Learn, últimas 8 semanas' }) + '</div></div>');
    bindFiltros(root, f, { 'f-lg': 'grupo' });
  });

  /* ================= Cursos en Inglaterra ================= */
  var EST_ING = { informacion: ['Pide información', 'info'], documentacion: ['Documentación pendiente', 'aviso'], confirmada: ['Confirmada', 'ok'] };
  var DOCS = [['pasaporte', 'Pasaporte'], ['autorizacion', 'Autorización'], ['seguro', 'Seguro médico']];
  vista('inglaterra', function (el) {
    var d = D.d, I_ = d.inglaterra;
    var progs = I_.programas.map(function (p) { var sol = I_.solicitudes.filter(function (s) { return s.programa === p.id; }).length; return '<tr><td class="neg">' + esc(p.nombre) + '</td><td>' + esc(p.edad) + '</td><td>' + esc(p.fechas) + '</td><td class="di-col-ocup"><div class="fila"><span class="di-mini">' + P.barra(pct(p.ocupadas, p.plazas)) + '</span><span class="cifra">' + p.ocupadas + '/' + p.plazas + '</span></div></td><td class="num">' + (p.plazas - p.ocupadas) + '</td><td class="num">' + sol + '</td></tr>'; });
    var sols = I_.solicitudes.map(function (s) {
      var p = I_.programas.filter(function (x) { return x.id === s.programa; })[0];
      return '<tr><td class="neg">' + esc(nom(s.alumno)) + '</td><td>' + esc(p.nombre) + '</td><td>' + tag(EST_ING[s.estado][0], EST_ING[s.estado][1]) + '</td><td><div class="di-docs">' + DOCS.map(function (x) { var ok = s.documentos[x[0]]; return '<button type="button" class="di-doc' + (ok ? ' ok' : '') + '" data-doc="' + s.id + '|' + x[0] + '" aria-pressed="' + ok + '" title="' + (ok ? 'Recibido' : 'Marcar como recibido') + '">' + I(ok ? 'circle-check' : 'clock', 14) + x[1] + '</button>'; }).join('') + '</div></td>' +
        '<td>' + tag(s.pago.charAt(0).toUpperCase() + s.pago.slice(1), s.pago === 'no iniciado' ? 'neutro' : /pagad/.test(s.pago) ? 'ok' : 'aviso') + '</td><td><button type="button" class="pb pb-sec pb-peq" data-ingcom="' + s.id + '">' + I('send', 13) + 'Escribir</button></td></tr>';
    });
    var coms = d.comunicaciones.filter(function (c) { return c.tipo === 'inglaterra'; });
    var tot = I_.programas.reduce(function (s, p) { return s + p.plazas; }, 0), ocu = I_.programas.reduce(function (s, p) { return s + p.ocupadas; }, 0);
    var root = raizVista(el, P.cab('Cursos en Inglaterra', 'Verano de 2027 · programas en colegios británicos con monitores de AQ', '<button type="button" class="pb pb-pri" data-ingmas>' + I('megaphone', 16) + 'Enviar información a familias</button>') +
      P.kpis([{ t: 'Plazas ocupadas', v: ocu + '<small class="di-de"> / ' + tot + '</small>', var: pct(ocu, tot) + ' % del total' }, { t: 'Programas', v: I_.programas.length }, { t: 'Solicitudes en curso', v: I_.solicitudes.length }, { t: 'Con documentación pendiente', v: I_.solicitudes.filter(function (s) { return DOCS.some(function (x) { return !s.documentos[x[0]]; }); }).length }]) +
      '<div class="pp-rejilla mt-24"><div class="c-12">' + P.panel('Programas', tabla(['Programa', 'Edades', 'Fechas', 'Plazas', ['Libres', 'num'], ['Solicitudes', 'num']], progs), { sinPadding: true }) + '</div>' +
      '<div class="c-12">' + P.panel('Solicitudes', tabla(['Alumno', 'Programa', 'Estado', 'Documentación', 'Pago', ''], sols), { sinPadding: true, sub: 'Pulsa un documento para marcarlo como recibido · pagos en estados, sin importes' }) + '</div>' +
      '<div class="c-12">' + P.panel('Comunicaciones del programa', coms.length ? '<ul class="pp-lista">' + coms.map(function (c) { return '<li><div><p>' + esc(c.asunto) + '</p><div class="meta">' + esc(D.relativa(c.fecha)) + ' · ' + (c.leida ? 'leída' : 'sin leer') + '</div></div></li>'; }).join('') + '</ul>' : P.vacio('Sin comunicaciones todavía', 'Las que envíes desde aquí llegan al portal de cada familia.', 'mail'), { sinPadding: true }) + '</div></div>');
    root.addEventListener('click', function (e) {
      var dc = e.target.closest('[data-doc]'), cm = e.target.closest('[data-ingcom]');
      if (dc) { var p = dc.getAttribute('data-doc').split('|'); D.guardar(function (dd) { var s = dd.inglaterra.solicitudes.filter(function (x) { return x.id === p[0]; })[0]; s.documentos[p[1]] = !s.documentos[p[1]]; if (DOCS.every(function (x) { return s.documentos[x[0]]; }) && s.estado === 'documentacion') s.estado = 'confirmada'; }, 'inglaterra'); var s = I_.solicitudes.filter(function (x) { return x.id === p[0]; })[0]; D.evento('inglaterra', 'Documentación de ' + nomCorto(s.alumno) + ': ' + p[1] + (s.documentos[p[1]] ? ' recibido' : ' pendiente'), false); repinta(); }
      if (cm) { var s2 = I_.solicitudes.filter(function (x) { return x.id === cm.getAttribute('data-ingcom'); })[0], a = D.alumno(s2.alumno), pr = I_.programas.filter(function (x) { return x.id === s2.programa; })[0], falta = DOCS.filter(function (x) { return !s2.documentos[x[0]]; }).map(function (x) { return x[1].toLowerCase(); });
        D.guardar(function (dd) { dd.comunicaciones.unshift({ id: 'cm-ing-' + Date.now(), fecha: dd.hoy, de: 'centro', para: a.familia, alumno: a.id, tipo: 'inglaterra', asunto: pr.nombre + ': ' + (falta.length ? 'documentación pendiente' : 'información del viaje'), texto: falta.length ? 'Para completar la plaza de ' + a.corto + ' en ' + pr.nombre + ' necesitamos: ' + falta.join(', ') + '.' : 'Te enviamos la información práctica del viaje de ' + a.corto + ' a ' + pr.nombre + '.', leida: false, canal: 'portal' }); }, 'inglaterra');
        D.evento('inglaterra', 'Comunicación enviada a la familia de ' + a.corto + ' (' + pr.nombre + ')', true); D.simulado('Mensaje enviado a la familia de ' + a.corto + ' por AQ Portal y correo'); repinta(); }
      if (e.target.closest('[data-ingmas]')) P.dialogo('Enviar información de los cursos', '<p>Se enviará la información de los tres programas a las familias de alumnos de 9 a 17 años.</p>' + notaSim('El envío por correo no está conectado en esta demo. En AQ Portal aparece como aviso.'), [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Enviar', clase: 'pb-pri', accion: function () {
        D.guardar(function (dd) { dd.comunicaciones.unshift({ id: 'cm-ingm-' + Date.now(), fecha: dd.hoy, de: 'centro', para: 'todas', tipo: 'inglaterra', asunto: 'Cursos en Inglaterra: verano de 2027', texto: 'Quedan plazas en Bedford School, Moreton Hall y Oxford (OBS). Puedes pedir información o reservar desde Cursos en Inglaterra, en AQ Portal.', leida: false, canal: 'portal' }); }, 'inglaterra');
        D.evento('inglaterra', 'Información de los cursos de verano enviada a las familias', true); D.simulado('Información de los cursos enviada por AQ Portal y correo'); setTimeout(repinta);
      } }]);
    });
  });

  /* ================= Facturación ================= */
  vista('facturacion', function (el) {
    var d = D.d, f = F.fac = F.fac || { estado: '', mes: '2027-03', q: '' }, reg = d.reglasCentro.recibos;
    var rec = todosRecibos();
    var lista = rec.filter(function (r) {
      var fa = D.familia(r.familia); if (f.q && ((fa ? fa.tutor : '') + ' ' + r.concepto).toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
      if (f.estado && r.estado !== f.estado) return false; if (f.mes && r.fecha.slice(0, 7) !== f.mes) return false; return true;
    }).sort(function (a, b) { var o = { devuelto: 0, pendiente: 1, pagado: 2 }; return o[a.estado] - o[b.estado] || (a.fecha < b.fecha ? 1 : -1); });
    var filas = lista.map(function (r) {
      var fa = D.familia(r.familia), e = EST_REC[r.estado] || [r.estado, 'neutro'], venc = r.estado !== 'pagado' && r.vence && r.vence < hoy();
      return '<tr><td class="neg">' + esc(fa ? fa.tutor : r.familia) + '</td><td>' + esc(r.concepto) + '</td><td>' + esc(D.fecha(r.fecha, 'corta')) + '</td><td>' + (r.vence ? esc(D.fecha(r.vence, 'corta')) + (venc ? ' <span class="peq" style="color:var(--error)">vencido</span>' : '') : '') + '</td><td>' + esc(r.metodo) + '</td><td>' + tag(e[0], e[1]) + (r.recordado ? ' <span class="peq gris">· recordado ' + esc(D.relativa(r.recordado)) + '</span>' : '') + '</td>' +
        '<td class="di-acc">' + (r.estado !== 'pagado' ? '<button type="button" class="pb pb-sec pb-peq" data-recrec="' + r.id + '">' + I('bell', 13) + 'Recordar</button><button type="button" class="pb pb-fant pb-peq" data-pagado="' + r.id + '">' + I('check', 13) + 'Cobrado</button>' : '') + '</td></tr>';
    });
    var mes = rec.filter(function (r) { return r.fecha.slice(0, 7) === '2027-03'; }), mesOk = mes.filter(function (r) { return r.estado === 'pagado'; }).length;
    var pendTot = rec.filter(function (r) { return r.estado !== 'pagado'; });
    var items = [{ t: 'Pagados', n: mesOk, e: 'ok' }, { t: 'Pendientes', n: mes.filter(function (r) { return r.estado === 'pendiente'; }).length, e: 'aviso' }, { t: 'Devueltos', n: mes.filter(function (r) { return r.estado === 'devuelto'; }).length, e: 'error' }];
    var regla = '<div class="pp-pila" style="gap:12px"><label class="di-switch"><input type="checkbox" id="rr-act"' + (reg.activo ? ' checked' : '') + '><span>Enviar recordatorio automático de recibos pendientes</span></label>' +
      '<div class="di-2col"><div class="pf"><label for="rr-dias">Días tras el vencimiento</label><select id="rr-dias">' + [1, 3, 5, 7].map(function (n) { return '<option' + (reg.dias === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<div class="pf"><label for="rr-rep">Repetir cada</label><select id="rr-rep">' + [[7, '7 días'], [14, '14 días'], [0, 'No repetir']].map(function (n) { return '<option value="' + n[0] + '"' + (reg.repetir === n[0] ? ' selected' : '') + '>' + n[1] + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="pf"><label for="rr-canal">Canal</label><select id="rr-canal">' + ['Portal y correo', 'Solo AQ Portal'].map(function (n) { return '<option' + (reg.canal === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div>' +
      '<div class="di-vista-previa"><small>Vista previa</small><p>Hola, te recordamos que el recibo “Mensualidad de marzo” está pendiente. Puedes consultarlo en Recibos y pagos, en AQ Portal. Si ya lo has pagado, no hace falta que hagas nada.</p></div>' +
      '<button type="button" class="pb pb-sec" data-recall' + (pendTot.length ? '' : ' disabled') + '>' + I('send', 15) + 'Recordar ahora (' + pendTot.length + ' sin cobrar)</button>' + notaSim('Los cobros, las devoluciones y los envíos no están conectados con el banco ni con el correo en esta demo.') + '</div>';
    var root = raizVista(el, P.cab('Facturación', 'Estado de recibos por familia · sin importes en la demo') +
      P.kpis([{ t: 'Recibos de marzo', v: mes.length }, { t: 'Cobrados', v: pct(mesOk, mes.length) + ' %', var: mesOk + ' recibos' }, { t: 'Pendientes', v: items[1].n }, { t: 'Devueltos', v: items[2].n }, { t: 'Domiciliados', v: pct(mes.filter(function (r) { return r.metodo === 'Domiciliación'; }).length, mes.length) + ' %' }]) +
      '<div class="pp-rejilla mt-24"><div class="c-5">' + P.panel('Marzo de 2027', segmentos(items, mes.length) + '<ul class="di-seg-ley">' + items.map(function (x) { return '<li>' + tag(x.t, x.e) + '<b class="cifra">' + x.n + ' · ' + pct(x.n, mes.length) + ' %</b></li>'; }).join('') + '</ul>' + '<p class="peq gris mt-16">Mensualidades emitidas el 1 de marzo. Los recibos devueltos se vuelven a presentar tras avisar a la familia.</p>') + '</div><div class="c-7">' +
        P.panel('Recordatorio de recibos', regla, { sub: 'Regla del centro · se aplica a todas las familias' }) + '</div>' +
      '<div class="c-12">' + P.panel('Recibos', '<div class="pp-filtros">' + buscador('f-q', f.q, 'Buscar familia o concepto') +
        sel('f-mes', [['', 'Todos los meses'], ['2027-03', 'Marzo de 2027'], ['2027-02', 'Febrero de 2027'], ['2026-10', 'Octubre de 2026']], f.mes, 'Mes') +
        sel('f-estado', [['', 'Todos los estados'], ['pagado', 'Pagado'], ['pendiente', 'Pendiente'], ['devuelto', 'Devuelto']], f.estado, 'Estado') + '<span class="di-total">' + lista.length + ' recibos</span></div>' +
        tabla(['Familia', 'Concepto', 'Emisión', 'Vence', 'Forma de pago', 'Estado', ''], filas), { sinPadding: true }) + '</div>' +
'</div>');
    bindFiltros(root, f, { 'f-q': 'q', 'f-mes': 'mes', 'f-estado': 'estado' });
    ['rr-act', 'rr-dias', 'rr-rep', 'rr-canal'].forEach(function (id) { root.querySelector('#' + id).addEventListener('change', function () {
      var v = { activo: root.querySelector('#rr-act').checked, dias: +root.querySelector('#rr-dias').value, repetir: +root.querySelector('#rr-rep').value, canal: root.querySelector('#rr-canal').value };
      D.guardar(function (dd) { dd.reglasCentro.recibos = v; }, 'ajustes');
      var m = root.querySelector('#rr-estado'); if (!m) { root.querySelector('.di-vista-previa').insertAdjacentHTML('beforebegin', '<p class="peq" id="rr-estado" role="status" style="color:var(--ok)">' + I('circle-check', 13) + ' Regla guardada</p>'); }
    }); });
    function marcaRec(ids) {
      D.guardar(function (dd) { dd.recibos.concat(dd.dir.recibos).forEach(function (r) { if (ids.indexOf(r.id) > -1) r.recordado = dd.hoy; });
        ids.forEach(function (id) { var r = dd.recibos.concat(dd.dir.recibos).filter(function (x) { return x.id === id; })[0]; dd.comunicaciones.unshift({ id: 'cm-rec-' + id + '-' + Date.now(), fecha: dd.hoy, de: 'centro', para: r.familia, tipo: 'recibo', asunto: 'Recibo pendiente: ' + r.concepto.split(' · ')[0], texto: 'Te recordamos que el recibo “' + r.concepto + '” está pendiente. Puedes consultarlo en Recibos y pagos.', leida: false, canal: 'portal' }); });
      }, 'facturacion');
    }
    root.addEventListener('click', function (e) {
      var r = e.target.closest('[data-recrec]'), p = e.target.closest('[data-pagado]');
      if (r) { var id = r.getAttribute('data-recrec'), x = rec.filter(function (y) { return y.id === id; })[0]; marcaRec([id]); D.evento('facturacion', 'Recordatorio de recibo enviado a ' + famNombre(D.familia(x.familia)) + ' (' + x.concepto + ')', true); D.simulado('Recordatorio de recibo enviado a ' + famNombre(D.familia(x.familia))); repinta(); }
      if (p) { var id2 = p.getAttribute('data-pagado'); D.guardar(function (dd) { dd.recibos.concat(dd.dir.recibos).forEach(function (y) { if (y.id === id2) y.estado = 'pagado'; }); }, 'facturacion'); var y = rec.filter(function (z) { return z.id === id2; })[0]; D.evento('facturacion', 'Recibo marcado como cobrado: ' + y.concepto, false); repinta(); }
      if (e.target.closest('[data-recall]')) P.dialogo('Enviar recordatorios', '<p>Se enviará un recordatorio a las familias de <b>' + pendTot.length + ' recibos pendientes o devueltos</b> por ' + esc(reg.canal.toLowerCase()) + '.</p>' + notaSim('En esta demo el envío es simulado.'), [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Enviar', clase: 'pb-pri', accion: function () { marcaRec(pendTot.map(function (x) { return x.id; })); D.evento('facturacion', 'Recordatorio de recibos enviado a ' + pendTot.length + ' familias', true); D.simulado('Recordatorio enviado a ' + pendTot.length + ' familias'); setTimeout(repinta); } }]);
    });
  });

  /* ================= Comunicaciones ================= */
  var PLANTILLAS = {
    '': ['', ''],
    festivo: ['Festivo el 19 de marzo', 'El viernes 19 de marzo el centro permanece cerrado por Sant Josep. Las clases se recuperan según el calendario de cada grupo.'],
    simulacros: ['Semana de simulacros', 'Del 22 al 26 de marzo los grupos de Cambridge hacen un simulacro completo en horario de clase. Conviene traer lápiz, goma y bolígrafo.'],
    reserva: ['Reserva de plaza 2027–2028', 'Ya puedes reservar la plaza para el curso 2027–2028 desde Reserva de plaza, en AQ Portal.']
  };
  vista('comunicaciones', function (el) {
    var d = D.d, f = F.com = F.com || {}, fh = F.comh = F.comh || { tipo: '' };
    var destOps = [['todas', 'Todas las familias'], ['pend-ren', 'Familias con la reserva pendiente']].concat(d.grupos.map(function (g) { return ['grupo:' + g.id, 'Grupo ' + g.nombre]; })).concat(d.familias.map(function (fa) { return ['fam:' + fa.id, fa.tutor]; }));
    var tipos = { comentario: 'Comentario del profesorado', aviso: 'Aviso', renovacion: 'Renovación', recibo: 'Recibo', inglaterra: 'Inglaterra', asistencia: 'Asistencia', informe: 'Informe' };
    var hist = d.comunicaciones.filter(function (c) { return !fh.tipo || c.tipo === fh.tipo; });
    var destTxt = function (c) { if (c.para === 'todas') return 'Todas las familias'; var fa = D.familia(c.para); return fa ? fa.tutor : c.para; };
    var filas = hist.slice(0, 40).map(function (c) { return '<tr><td>' + esc(D.fecha(c.fecha, 'corta')) + '</td><td><span class="neg">' + esc(c.asunto) + '</span><div class="peq gris di-recorte">' + esc(c.texto) + '</div></td><td>' + esc(destTxt(c)) + '<div class="peq gris">De: ' + esc(c.de === 'centro' ? 'Centro' : pNom(c.de) || c.de) + '</div></td><td>' + esc(tipos[c.tipo] || c.tipo) + '</td><td>' + (c.para === 'todas' ? tag('Publicado', 'info') : c.leida ? tag('Leída', 'ok') : tag('Sin leer', 'neutro')) + '</td></tr>'; });
    var ind = d.comunicaciones.filter(function (c) { return c.para !== 'todas'; });
    var root = raizVista(el, P.cab('Comunicaciones', 'Mensajes del centro a las familias por AQ Portal, con copia por correo') +
      '<div class="pp-rejilla"><div class="c-4">' + P.panel('Nueva comunicación', '<form class="pp-pila" style="gap:12px" id="cm-form" novalidate>' +
        '<div class="pf"><label for="cm-dest">Destinatarios</label><select id="cm-dest">' + destOps.map(function (o) { return '<option value="' + o[0] + '"' + (f.dest === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select><span class="ayuda" id="cm-n"></span></div>' +
        '<div class="pf"><label for="cm-pl">Plantilla</label><select id="cm-pl"><option value="">Sin plantilla</option><option value="festivo">Festivo</option><option value="simulacros">Semana de simulacros</option><option value="reserva">Reserva de plaza</option></select></div>' +
        '<div class="pf"><label for="cm-as">Asunto</label><input id="cm-as" value="' + esc(f.asunto || '') + '"></div>' +
        '<div class="pf"><label for="cm-tx">Mensaje</label><textarea id="cm-tx" rows="5">' + esc(f.texto || '') + '</textarea></div>' +
        '<div class="pf"><span class="et">Canal</span><div class="pp-seg" role="group" aria-label="Canal"><button type="button" data-canal="portal" aria-pressed="' + (f.canal !== 'ambos') + '">Solo AQ Portal</button><button type="button" data-canal="ambos" aria-pressed="' + (f.canal === 'ambos') + '">AQ Portal y correo</button></div></div>' +
        '<p class="pf err di-err" id="cm-err" hidden>' + I('circle-alert', 13) + 'Escribe el asunto y el mensaje.</p>' +
        '<div class="fila-e"><span>' + P.sim('El correo es simulado') + '</span><button type="submit" class="pb pb-pri">' + I('send', 15) + 'Enviar</button></div></form>') + '</div>' +
      '<div class="c-8">' + P.kpis([{ t: 'Enviadas este mes', v: d.comunicaciones.filter(function (c) { return c.fecha >= '2027-03-01'; }).length }, { t: 'Tasa de lectura', v: pct(ind.filter(function (c) { return c.leida; }).length, ind.length) + ' %', var: 'Mensajes individuales' }, { t: 'Sin leer', v: ind.filter(function (c) { return !c.leida; }).length }]) +
        '<div class="mt-16">' + P.panel('Historial', '<div class="pp-filtros">' + sel('f-tipo', [['', 'Todos los tipos']].concat(Object.keys(tipos).map(function (t) { return [t, tipos[t]]; })), fh.tipo, 'Tipo') + '<span class="di-total">' + hist.length + ' comunicaciones</span></div>' + tabla(['Fecha', 'Asunto', 'Para', 'Tipo', 'Estado'], filas), { sinPadding: true }) + '</div></div></div>');
    bindFiltros(root, fh, { 'f-tipo': 'tipo' });
    var destSel = root.querySelector('#cm-dest');
    function destinatarios(v) {
      if (v === 'todas') return ['todas'];
      if (v === 'pend-ren') { var out = []; d.renovaciones.forEach(function (r) { if (r.estado === 'pendiente') { var fa = D.alumno(r.alumno).familia; if (out.indexOf(fa) === -1) out.push(fa); } }); return out; }
      if (v.indexOf('grupo:') === 0) { var o = []; D.alumnosDe(v.slice(6)).forEach(function (a) { if (o.indexOf(a.familia) === -1) o.push(a.familia); }); return o; }
      return [v.slice(4)];
    }
    function nTxt() { var v = destSel.value, l = destinatarios(v); root.querySelector('#cm-n').textContent = v === 'todas' ? 'Se publica en el tablón de todas las familias' : l.length + (l.length === 1 ? ' familia' : ' familias') + (v.indexOf('grupo:') === 0 ? ' con ficha en la demo' : ''); }
    nTxt(); destSel.addEventListener('change', function () { f.dest = destSel.value; nTxt(); });
    root.querySelector('#cm-pl').addEventListener('change', function () { var p = PLANTILLAS[this.value] || ['', '']; root.querySelector('#cm-as').value = p[0]; root.querySelector('#cm-tx').value = p[1]; });
    root.addEventListener('click', function (e) { var c = e.target.closest('[data-canal]'); if (c) { f.canal = c.getAttribute('data-canal'); root.querySelectorAll('[data-canal]').forEach(function (b) { b.setAttribute('aria-pressed', b === c); }); } });
    root.querySelector('#cm-form').addEventListener('submit', function (e) {
      e.preventDefault(); var as = root.querySelector('#cm-as').value.trim(), tx = root.querySelector('#cm-tx').value.trim();
      if (!as || !tx) { root.querySelector('#cm-err').hidden = false; (as ? root.querySelector('#cm-tx') : root.querySelector('#cm-as')).focus(); return; }
      var l = destinatarios(destSel.value), ts = Date.now();
      D.guardar(function (dd) { l.forEach(function (fa, i) { dd.comunicaciones.unshift({ id: 'cm-dir-' + ts + '-' + i, fecha: dd.hoy, de: 'centro', para: fa, tipo: 'aviso', asunto: as, texto: tx, leida: false, canal: f.canal === 'ambos' ? 'correo' : 'portal' }); }); }, 'comunicaciones');
      var destN = destSel.value === 'todas' ? 'todas las familias' : l.length + (l.length === 1 ? ' familia' : ' familias');
      D.evento('comunicaciones', 'Comunicación “' + as + '” enviada a ' + destN, f.canal === 'ambos');
      D.simulado(f.canal === 'ambos' ? 'Comunicación publicada en AQ Portal y enviada por correo a ' + destN : 'Comunicación publicada en AQ Portal para ' + destN);
      F.com = {}; repinta();
    });
  });

  /* ================= Informes ================= */
  function informesDisp() {
    var k = indicadores(), d = D.d;
    return [
      { id: 'ocupacion', t: 'Ocupación de grupos y aulas', s: 'Plazas, ocupación y plazas libres por grupo', ic: 'layers', cab: ['Grupo', 'Alumnos', 'Plazas', 'Ocupación'], filas: d.grupos.map(function (g) { return [g.nombre, ocupados(g), g.capacidad, pct(ocupados(g), g.capacidad) + ' %']; }) },
      { id: 'captacion', t: 'Solicitudes y matrículas del curso', s: 'De dónde llegan las solicitudes y cuántas acaban en matrícula', ic: 'inbox', cab: ['Etapa', 'Solicitudes', '% sobre el total'], filas: [['Solicitudes', k.embudo.solicitudes], ['Contactadas', k.embudo.contactadas], ['Prueba de nivel', k.embudo.pruebas], ['Propuesta', k.embudo.propuestas], ['Matrícula', k.embudo.matriculas]].map(function (x) { return [x[0], x[1], pct(x[1], k.embudo.solicitudes) + ' %']; }) },
      { id: 'renovaciones', t: 'Renovaciones 2027–2028', s: 'Estado de la reserva por grupo', ic: 'refresh-cw', cab: ['Estado', 'Alumnos'], filas: Object.keys(EST_REN).map(function (e) { return [EST_REN[e][0], k.ren[e] || 0]; }) },
      { id: 'rendimiento', t: 'Rendimiento académico', s: 'Nota media y asistencia por grupo, 2.º trimestre', ic: 'chart-column', cab: ['Grupo', 'Nota media', 'Asistencia'], filas: d.grupos.map(function (g) { return [g.nombre, MEDIA[g.id] ? fmt(MEDIA[g.id]) : 'Cualitativa', asistenciaGrupo(g.id) + ' %']; }) },
      { id: 'cambridge', t: 'Preparación Cambridge', s: 'Puntuaciones orientativas de práctica por grupo', ic: 'award', cab: ['Grupo', 'Media orientativa'], filas: Object.keys(PREP_GRUPOS).map(function (g) { return [gNom(g), PREP_GRUPOS[g].media]; }) },
      { id: 'pagos', t: 'Estado de recibos', s: 'Recibos cobrados, pendientes y devueltos (sin importes)', ic: 'wallet', cab: ['Estado', 'Recibos'], filas: ['pagado', 'pendiente', 'devuelto'].map(function (e) { return [EST_REC[e][0], todosRecibos().filter(function (r) { return r.estado === e; }).length]; }) }
    ];
  }
  vista('informes', function (el) {
    var d = D.d, lista = informesDisp();
    var trimestrales = d.grupos.map(function (g) {
      var inf = d.informes.filter(function (i) { var a = D.alumno(i.alumno); return a && a.grupo === g.id && i.trimestre === '2.º trimestre'; });
      var real = g.profesor === 'simona' || g.profesor === 'ana'; // sus informes se redactan en la demo: se cuentan los de verdad
      var pub = real ? inf.filter(function (i) { return i.estado === 'publicado'; }).length : Math.round(g.alumnos * ((g.id.length * 13) % 7) / 7);
      pub = Math.min(g.alumnos, pub);
      return '<tr><td class="neg">' + esc(g.nombre) + '</td><td>' + esc(pNom(g.profesor)) + '</td><td class="di-col-ocup"><div class="fila"><span class="di-mini">' + P.barra(pct(pub, g.alumnos), pub === g.alumnos ? 'ok' : '') + '</span><span class="cifra">' + pub + '/' + g.alumnos + '</span></div></td><td>' + (pub === g.alumnos ? tag('Listos', 'ok') : pub ? tag('En curso', 'aviso') : tag('Por hacer', 'neutro')) + '</td></tr>';
    });
    var gen = d.dir.informesGenerados || [];
    var root = raizVista(el, P.cab('Informes', 'Informes de gestión con los datos de la web, el Portal, Learn y Play') +
      '<div class="pp-rejilla"><div class="c-7">' + P.panel('Informes de gestión', '<ul class="pp-lista di-informes">' + lista.map(function (x) { return '<li><span class="di-tarea-ic e-neutro">' + I(x.ic, 16) + '</span><div><p class="neg">' + esc(x.t) + '</p><div class="meta">' + esc(x.s) + '</div></div><span class="der"><button type="button" class="pb pb-sec pb-peq" data-inf="' + x.id + '">' + I('eye', 14) + 'Ver</button></span></li>'; }).join('') + '</ul>', { sinPadding: true }) +
        (gen.length ? '<div class="mt-16">' + P.panel('Descargados', '<ul class="pp-lista">' + gen.slice().reverse().map(function (g) { return '<li>' + I('file-check', 16) + '<div><p>' + esc(g.t) + '</p><div class="meta">' + esc(D.relativa(g.fecha)) + '</div></div><span class="der">' + P.sim('PDF simulado') + '</span></li>'; }).join('') + '</ul>', { sinPadding: true }) + '</div>' : '') + '</div>' +
      '<div class="c-5">' + P.panel('Informes trimestrales a familias', tabla(['Grupo', 'Profesora', 'Publicados', 'Estado'], trimestrales), { sinPadding: true, sub: '2.º trimestre · se publican en AQ Portal de cada familia' }) + '</div></div>');
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-inf]'); if (!b) return; var x = lista.filter(function (y) { return y.id === b.getAttribute('data-inf'); })[0];
      var dlg = P.dialogo(esc(x.t), '<p class="gris peq">Curso ' + d.curso + ' · datos a ' + D.fecha(hoy()) + '</p>' + tabla(x.cab, x.filas.map(function (f) { return '<tr>' + f.map(function (c, i) { return '<td' + (i ? ' class="num"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; })),
        [{ t: 'Cerrar', clase: 'pb-fant' }, { t: I('file-text', 15) + 'Descargar PDF', clase: 'pb-pri', accion: function () { D.guardar(function (dd) { dd.dir.informesGenerados.push({ t: x.t, fecha: dd.hoy }); }, 'informes'); D.evento('informes', 'Informe “' + x.t + '” descargado por dirección', true); D.simulado('Informe “' + x.t + '” generado en PDF'); setTimeout(repinta); } }]);
      dlg.classList.add('di-dlg-ancho');
    });
  });

  /* ================= Ajustes ================= */
  vista('ajustes', function (el, ctx) {
    var d = D.d, R = d.reglasCentro;
    var sw = function (id, on, t, s) { return '<li><label class="di-switch"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span><b>' + t + '</b><small>' + s + '</small></span></label></li>'; };
    var roles = [['Dirección', 'Todo el centro: alumnos, familias, grupos, facturación, CRM e informes'], ['Profesorado', 'Sus grupos: asistencia, calificaciones, AQ Learn y comunicación con sus familias'], ['Recepción', 'CRM, matrículas, recibos y avisos; sin calificaciones'], ['Familias', 'Solo la información de sus hijos'], ['Alumnos', 'Su progreso, actividades y AQ Learn']];
    var root = raizVista(el, P.cab('Ajustes', 'Reglas del centro y preferencias de la cuenta de dirección') +
      '<div class="pp-rejilla"><div class="c-7 pp-pila">' + P.panel('Reglas del centro', '<ul class="di-reglas">' +
        sw('rg-aus', R.ausencias.activo, 'Avisar a la familia de cada ausencia', 'Cuando la profesora registra la asistencia, la familia recibe el aviso en AQ Portal (y por correo, simulado).') +
        sw('rg-rec', R.recibos.activo, 'Recordatorio de recibos pendientes', R.recibos.dias + ' días tras el vencimiento, repetido cada ' + (R.recibos.repetir || '–') + ' días. Se configura en Facturación.') +
        sw('rg-ren', R.renovacion.activo, 'Recordatorio de reserva de plaza', 'Cada ' + R.renovacion.cada + ' días a las familias sin respuesta, máximo ' + R.renovacion.maximo + ' recordatorios.') +
        sw('rg-lead', R.leads.activo, 'Aviso a recepción por cada solicitud web', 'Destinataria: ' + R.leads.aviso + '. Objetivo: responder en menos de ' + R.leads.plazo + ' horas.') +
        sw('rg-sem', R.informeSemanal.activo, 'Resumen semanal para dirección', 'Cada ' + R.informeSemanal.dia + ': matrículas, solicitudes nuevas, asistencia y recibos.') +
        sw('rg-doc', R.examenes.avisoDocs, 'Recordar documentación de exámenes', 'Hasta el ' + D.fecha(R.examenes.limite) + ', a las familias con documentación pendiente.') +
        '</ul><p class="peq gris mt-8" id="rg-ok" role="status"></p>', { sub: 'Se aplican en AQ Portal y AQ Learn. Los envíos por correo son simulados en la demo.' }) +
        P.panel('Preferencias de la cuenta', '<label class="di-switch"><input type="checkbox" id="aj-anim"' + (d.preferencias.reducirAnimaciones ? ' checked' : '') + '><span><b>Reducir animaciones</b><small>Quita transiciones en AQ Portal, AQ Learn y AQ Play.</small></span></label>') + '</div>' +
      '<div class="c-5 pp-pila">' + P.panel('Centro', '<dl class="di-dl"><dt>Nombre</dt><dd>' + esc(d.centro.nombre) + '</dd><dt>Dirección</dt><dd>' + esc(d.centro.direccion) + '</dd><dt>Teléfono</dt><dd>' + esc(d.centro.telefono) + '</dd><dt>Curso actual</dt><dd>' + esc(d.curso) + '</dd><dt>Reserva abierta</dt><dd>' + esc(d.cursoSiguiente) + '</dd></dl>') +
        P.panel('Roles y permisos', '<ul class="pp-lista">' + roles.map(function (r) { return '<li><div><p class="neg">' + r[0] + '</p><div class="meta">' + r[1] + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true, sub: 'Un único acceso para AQ Portal y AQ Learn' }) +
        P.msg('<b>Versión de producción:</b> autenticación real con verificación en dos pasos para el personal, permisos por rol, separación de la información de cada familia, cumplimiento del RGPD, registro de accesos y copias de seguridad diarias. En esta demo nada de eso está activo.', 'info') + '</div></div>');
    var mapa = { 'rg-aus': function (dd, v) { dd.reglasCentro.ausencias.activo = v; }, 'rg-rec': function (dd, v) { dd.reglasCentro.recibos.activo = v; }, 'rg-ren': function (dd, v) { dd.reglasCentro.renovacion.activo = v; }, 'rg-lead': function (dd, v) { dd.reglasCentro.leads.activo = v; }, 'rg-sem': function (dd, v) { dd.reglasCentro.informeSemanal.activo = v; }, 'rg-doc': function (dd, v) { dd.reglasCentro.examenes.avisoDocs = v; } };
    Object.keys(mapa).forEach(function (id) { root.querySelector('#' + id).addEventListener('change', function () { var v = this.checked, t = this.parentNode.querySelector('b').textContent; D.guardar(function (dd) { mapa[id](dd, v); }, 'ajustes'); root.querySelector('#rg-ok').innerHTML = I('circle-check', 13) + ' “' + esc(t) + '” ' + (v ? 'activada' : 'desactivada'); }); });
    root.querySelector('#aj-anim').addEventListener('change', function () { var v = this.checked; D.guardar(function (dd) { dd.preferencias.reducirAnimaciones = v; }); document.documentElement.classList.toggle('sin-animaciones', v); });
  });

  D.escuchar(function (m) { if (m === 'restablecer') { F = {}; vistosConf = null; } });
})();
