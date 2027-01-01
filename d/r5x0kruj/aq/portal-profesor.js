/* AQ Portal · Profesorado. Vistas del rol "profesor" (Simona, Ana).
   Todo sale del modelo compartido AQD; lo que se guarda aquí lo ven alumnos, familias y dirección. */
(function () {
  if (!window.AQP || !window.AQD) return;
  var P = Object.create(AQP), I = AQP.I, esc = AQD.esc;
  // Cada vista empieza sin los manejadores de la anterior (el contenedor es el mismo)
  P.vista = function (rol, ruta, fn) { AQP.vista(rol, ruta, function (el, ctx) { el.onclick = el.oninput = el.onchange = null; return fn(el, ctx); }); };

  /* ================= Datos propios del profesorado (inicialización idempotente) ================= */
  function sem(i) { var x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); }
  var RELLENO = {
    'eso-pet': { edad: [13, 14], nombres: ['Ainhoa Bosch Ferri', 'Jorge Lledó Miralles', 'Candela Sempere Roca', 'Óscar Peiró Alcañiz', 'Martina Vicent Sorlí', 'Nil Garcés Benet', 'Elsa Tortosa Mollá', 'Rayan Belda Climent'] },
    'c1a': { edad: [17, 18], nombres: ['Marina Fuster Calvo', 'Tomás Escrig Alcaide', 'Lucas Domingo Ribes', 'Clara Monzó Juan', 'Rocío Latorre Peña'] },
    'pri-st': { edad: [7, 8], nombres: ['Nora Aparisi Gil', 'Biel Campos Mira', 'Valeria Simó Bort', 'Eric Fabra Valls', 'Lía Company Gual', 'Dylan Chust Rovira', 'Olivia Marqués Pons', 'Jan Sabater Ros', 'Abril Moltó Giner'] },
    'eso-pet-b': { edad: [14, 15], nombres: ['Sara Carbonell Nadal', 'Pol Signes Frau', 'Laia Cortés Insa', 'Unai Guillem Senent', 'Mía Catalá Ballester', 'Gonzalo Roig Esteve', 'Judith Palau Medina'] }
  };
  var EVAL = {
    'b2a': [['Unit 5 test', '2027-01-28'], ['Writing: review', '2027-02-11'], ['Unit 6 test', '2027-02-25'], ['Speaking Part 2', '2027-03-04']],
    'pri-mo': [['Unit 4 · vocabulary', '2027-02-10'], ['Reading · The zoo', '2027-02-24']],
    'eso-pet': [['Unit 5 test', '2027-01-27'], ['Writing: email', '2027-02-10'], ['Unit 6 test', '2027-02-24']],
    'c1a': [['Unit 4 test', '2027-01-28'], ['Essay: technology', '2027-02-18'], ['Speaking Part 3', '2027-03-04']],
    'pri-st': [['Unit 4 · colours', '2027-02-08'], ['Listening · My family', '2027-02-22']],
    'eso-pet-b': [['Unit 5 test', '2027-01-28'], ['Writing: story', '2027-02-11'], ['Unit 6 test', '2027-02-25']]
  };
  var SESIONES_PASADAS = { 'pri-mo': ['2027-03-02', '2027-03-04'], 'c1a': ['2027-03-02', '2027-03-04'], 'eso-pet': ['2027-03-01', '2027-03-03', '2027-03-08'], 'pri-st': ['2027-03-01', '2027-03-03', '2027-03-08'], 'eso-pet-b': ['2027-03-02', '2027-03-04'] };

  function iniciar() {
    if (AQD.d.prVersion === 1) return;
    AQD.guardar(function (d) {
      // Completa las listas de los grupos que en el modelo base solo tienen algunas fichas (alumnos ficticios)
      Object.keys(RELLENO).forEach(function (gid) {
        var g = d.grupos.filter(function (x) { return x.id === gid; })[0]; if (!g) return;
        var ya = d.alumnos.filter(function (a) { return a.grupo === gid; }).length;
        RELLENO[gid].nombres.slice(0, Math.max(0, g.alumnos - ya)).forEach(function (n, k) {
          var id = 'pr-' + gid + '-' + k, p = n.split(' ');
          d.alumnos.push({ id: id, nombre: n, corto: p[0], grupo: gid, edad: RELLENO[gid].edad[k % 2], familia: 'fam-' + id, desde: 2020 + (k % 6), iniciales: p[0][0] + p[1][0], relleno: true });
          d.familias.push({ id: 'fam-' + id, tutor: 'Familia de ' + p[0], corto: 'Familia de ' + p[0], hijos: [id] });
        });
      });
      // Calificaciones del 2.º trimestre para el resto de alumnos (Lucía y Pablo ya las tienen)
      d.alumnos.forEach(function (a, k) {
        if (d.notas[a.id] || !EVAL[a.grupo]) return;
        var base = 5.6 + sem(k * 7 + 3) * 3.4;
        d.notas[a.id] = EVAL[a.grupo].map(function (e, i) { return { nombre: e[0], fecha: e[1], nota: Math.max(4, Math.min(10, Math.round((base + (sem(k * 11 + i) - .5) * 1.6) * 10) / 10)) }; });
      });
      // Sesiones pasadas del resto de grupos
      Object.keys(SESIONES_PASADAS).forEach(function (gid) {
        SESIONES_PASADAS[gid].forEach(function (f, fi) {
          var clave = gid + '|' + f; if (d.asistencia[clave]) return; var reg = {};
          d.alumnos.filter(function (a) { return a.grupo === gid; }).forEach(function (a, k) { var r = sem(k * 5 + fi * 17 + gid.length); reg[a.id] = r > .93 ? 'ausente-j' : r > .86 ? 'retraso' : 'presente'; });
          d.asistencia[clave] = reg;
        });
      });
      d.speaking = d.speaking || [{ id: 'sp-1', alumno: 'lucia', grupo: 'b2a', parte: 'Part 2 · Long turn', fecha: '2027-03-04', de: 'simona', criterios: { gv: 4, dm: 4, pr: 4, ic: 5, ga: 4 }, notas: 'Buena fluidez. Compara las fotos con soltura; le falta especular más (might, could).' }];
      d.prNotas = d.prNotas || [];
      d.prEvaluaciones = d.prEvaluaciones || {};
      d.prVersion = 1;
    }, 'profesor-datos');
  }
  iniciar();
  AQD.escuchar(function (m) { if (m === 'restablecer' || m === 'otra-pestana') iniciar(); });

  /* ================= Utilidades ================= */
  function yo() { return AQD.usuario(); }
  function pid() { return yo().profesor; }
  function misGrupos() { return AQD.gruposDe(pid()); }
  function esMio(gid) { var g = AQD.grupo(gid); return !!g && g.profesor === pid(); }
  function hoy() { return AQD.hoy(); }
  function fObj(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function suma(f, n) { var x = fObj(f); x.setDate(x.getDate() + n); return AQD.iso(x); }
  function uid(p) { return p + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }
  function num(n, dec) { return n == null ? '–' : (dec ? n.toFixed(dec) : String(n)).replace('.', ','); }
  function media(l) { l = l.filter(function (x) { return x != null; }); return l.length ? l.reduce(function (a, b) { return a + b; }, 0) / l.length : null; }
  function alumnosDe(gid) { return AQD.alumnosDe(gid); }
  function nombreProf(id) { var p = AQD.profesor(id); return p ? p.nombre : 'AQ Centro de Inglés'; }
  function todasActividades() { return AQD.d.actividades.concat(AQD.d.actividadesPropias || []); }
  function misActividades() { var gs = misGrupos().map(function (g) { return g.id; }); return todasActividades().filter(function (a) { return gs.indexOf(a.grupo) > -1 || a.autor === pid(); }); }
  function tituloAct(a) { return a ? (a.titulo || a.nombre || 'Actividad') : 'Actividad'; }
  function pctEnt(e) { return e && e.total ? Math.round(e.aciertos / e.total * 100) : null; }
  function enlace(href, txt, icono) { return '<a class="pr-enlace" href="' + href + '">' + esc(txt) + (icono ? I(icono, 14) : '') + '</a>'; }
  function volver(href, txt) { return '<a class="pr-volver" href="' + href + '">' + I('arrow-left', 15) + esc(txt) + '</a>'; }
  function tabla(cab, filas, clase) { return '<div class="pp-tabla-env"><table class="pp-tabla pr-tabla ' + (clase || '') + '"><thead><tr>' + cab.map(function (c) { return typeof c === 'string' ? '<th>' + c + '</th>' : '<th class="' + c[1] + '">' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + filas.join('') + '</tbody></table></div>'; }
  function fam(a) { return a ? AQD.familia(a.familia) : null; }
  function tutor(a) { var f = fam(a); return f ? f.tutor : 'la familia'; }

  var EST = {
    presente: { t: 'Presente', i: 'circle-check', e: 'ok' },
    retraso: { t: 'Retraso', i: 'clock', e: 'aviso' },
    ausente: { t: 'Ausente', i: 'circle-x', e: 'error' },
    'ausente-j': { t: 'Ausencia justificada', i: 'circle-alert', e: 'info' }
  };
  function tagAs(v) { var x = EST[v]; return x ? P.tag(x.t, x.e) : P.tag('Sin registro', 'neutro'); }
  function asistenciaDe(a) {
    var ses = [], ok = 0;
    Object.keys(AQD.d.asistencia).forEach(function (k) {
      var p = k.split('|'); if (p[0] !== a.grupo) return; var v = AQD.d.asistencia[k][a.id]; if (!v) return;
      ses.push({ fecha: p[1], estado: v }); if (v === 'presente' || v === 'retraso') ok++;
    });
    ses.sort(function (x, y) { return x.fecha < y.fecha ? 1 : -1; });
    var cuenta = ses.filter(function (x) { return x.estado !== 'ausente-j'; }).length; // las ausencias justificadas no cuentan en contra
    // El porcentaje es el mismo que ven la familia y dirección (todo el trimestre, no solo las sesiones de marzo)
    var tri = window.AQAF && AQD.grupo(a.grupo) && AQD.grupo(a.grupo).horario ? AQAF.asistencia(a.id) : null;
    return { ses: ses, pct: tri ? tri.pct : cuenta ? Math.round(ok / cuenta * 100) : ses.length ? 100 : null };
  }
  function asistenciaGrupo(gid) { var l = alumnosDe(gid).map(function (a) { return asistenciaDe(a).pct; }); var m = media(l); return m == null ? null : Math.round(m); }
  function notasDe(aid) { return (AQD.d.notas[aid] || []).filter(function (n) { return n.nota != null; }); }
  function mediaNotas(aid) { var m = media(notasDe(aid).map(function (n) { return n.nota; })); return m == null ? null : Math.round(m * 10) / 10; }
  function prepDe(aid) { return AQD.d.prepCambridge.filter(function (p) { return p.alumno === aid; })[0] || null; }
  function mediaPartes(p) { if (!p) return null; var k = Object.keys(p); return Math.round(media(k.map(function (x) { return p[x]; }))); }
  var PARTES = { reading: 'Reading', use: 'Use of English', writing: 'Writing', listening: 'Listening', speaking: 'Speaking' };

  function sesionesEntre(desde, dias) {
    var out = []; var gs = misGrupos();
    for (var k = 0; k < dias; k++) {
      var f = suma(desde, k), dd = fObj(f).getDay();
      gs.forEach(function (g) { g.horario.forEach(function (h) { if (h.dia === dd) out.push({ fecha: f, grupo: g, ini: h.ini, fin: h.fin }); }); });
    }
    return out.sort(function (a, b) { return (a.fecha + a.ini) < (b.fecha + b.ini) ? -1 : 1; });
  }
  function entregasMias() {
    var gs = misGrupos().map(function (g) { return g.id; });
    return AQD.d.entregas.filter(function (e) { var al = AQD.alumno(e.alumno); return al && gs.indexOf(al.grupo) > -1; })
      .sort(function (a, b) {
        var la = a.alumno === 'lucia' && a.actividad === 'act-cond', lb = b.alumno === 'lucia' && b.actividad === 'act-cond';
        if (la !== lb) return la ? -1 : 1; return (a.fecha || '') < (b.fecha || '') ? 1 : -1;
      });
  }
  function writingsMios() { var gs = misGrupos().map(function (g) { return g.id; }); return AQD.d.writings.filter(function (w) { var al = AQD.alumno(w.alumno); return al && gs.indexOf(al.grupo) > -1; }); }
  function incidenciasMias() { var gs = misGrupos().map(function (g) { return g.id; }); return AQD.d.incidencias.filter(function (i) { return gs.indexOf(i.grupo) > -1; }); }

  /* Contadores en la navegación */
  P.contador('profesor', 'correcciones', function () { return writingsMios().filter(function (w) { return w.estado === 'pendiente'; }).length; });
  P.contador('profesor', 'asistencia', function () { return AQD.sesionesHoy(pid()).filter(function (s) { return !AQD.d.asistencia[s.grupo.id + '|' + hoy()]; }).length; });
  P.contador('profesor', 'incidencias', function () { return incidenciasMias().filter(function (i) { return i.estado === 'abierta'; }).length; });

  /* ================= Inicio ================= */
  P.vista('profesor', 'inicio', function (el) {
    var u = yo(), gs = misGrupos(), hoyS = AQD.sesionesHoy(pid());
    var pend = writingsMios().filter(function (w) { return w.estado === 'pendiente'; });
    var ents = entregasMias(), nuevas = ents.filter(function (e) { return (e.fecha || '') >= suma(hoy(), -1); });
    var totalAl = gs.reduce(function (s, g) { return s + alumnosDe(g.id).length; }, 0);
    var prox = sesionesEntre(suma(hoy(), 1), 7).slice(0, 5);
    var lucia = AQD.entregaDe('act-cond', 'lucia');
    var luciaMia = esMio('b2a');

    var clases = hoyS.length ? '<ul class="pp-lista pr-hoy">' + hoyS.map(function (s) {
      var reg = AQD.d.asistencia[s.grupo.id + '|' + hoy()];
      return '<li><div class="pr-hora"><b>' + s.ini + '</b><small>' + s.fin + '</small></div><div><b class="neg">' + esc(s.grupo.nombre) + '</b><div class="meta">' + esc(s.grupo.aula) + ' · ' + alumnosDe(s.grupo.id).length + ' alumnos · ' + esc(s.grupo.nivel) + '</div></div>' +
        '<div class="der">' + (reg ? P.tag('Lista registrada', 'ok') : P.tag('Lista pendiente', 'aviso')) +
        '<a class="pb ' + (reg ? 'pb-sec' : 'pb-pri') + ' pb-peq" href="#/asistencia/' + s.grupo.id + '">' + I('user-check', 15) + (reg ? 'Ver lista' : 'Pasar lista') + '</a>' +
        '<a class="pb pb-fant pb-peq" href="#/grupos/' + s.grupo.id + '">Grupo</a></div></li>';
    }).join('') + '</ul>' : P.vacio('Hoy no tienes clases', 'Tus próximas clases aparecen a la derecha.', 'calendar');

    var filasEnt = ents.slice(0, 5).map(function (e) {
      var al = AQD.alumno(e.alumno), act = AQD.actividad(e.actividad), p = pctEnt(e), esL = e.alumno === 'lucia' && e.actividad === 'act-cond';
      return '<tr' + (esL ? ' class="pr-nueva"' : '') + '><td><span class="nombre">' + P.avatar(al, 'av-peq') + esc(al.nombre) + '</span></td><td>' + esc(tituloAct(act)) + '</td>' +
        '<td class="num"><b>' + e.aciertos + '/' + e.total + '</b> <span class="gris">' + p + ' %</span></td><td>' + esc(AQD.relativa(e.fecha || hoy())) + '</td>' +
        '<td>' + ((e.fecha || '') >= suma(hoy(), -1) ? P.tag('Nueva', 'info') : P.tag('Vista', 'neutro')) + '</td>' +
        '<td class="num"><a class="pr-enlace" href="learn.html#/studio/resultados/' + esc(e.actividad) + '" aria-label="Ver resultados de ' + esc(tituloAct(act)) + ' en Teacher Studio">Ver ' + I('external-link', 13) + '</a></td></tr>';
    });
    var avisoLucia = '';
    if (luciaMia && lucia) avisoLucia = '<div class="pr-destacado" role="status">' + I('circle-check', 18) + '<div><b>Lucía Martínez ha completado Conditionals Revision</b><p>' + lucia.aciertos + ' de ' + lucia.total + ' aciertos (' + pctEnt(lucia) + ' %). El resultado ya está en el seguimiento del grupo y en su ficha. La familia no recibe aviso de cada ejercicio.</p></div><a class="pb pb-osc pb-peq" href="learn.html#/studio/resultados/act-cond">Ver resultados ' + I('external-link', 13) + '</a></div>';
    else if (luciaMia) avisoLucia = '<p class="pr-nota">' + I('clock', 14) + 'Sin entregar Conditionals Revision: Lucía Martínez y Paula Torres (entrega el jueves 11).</p>';

    var acts = misActividades().filter(function (a) { return a.estado !== 'cerrada'; }).sort(function (a, b) { return (a.entrega || '') < (b.entrega || '') ? -1 : 1; });
    var filasAct = acts.map(function (a) {
      var g = AQD.grupo(a.grupo), n = AQD.entregasDe(a.id).length, tot = g ? alumnosDe(g.id).length : 0;
      var est = a.estado === 'borrador' ? P.tag('Borrador', 'neutro') : a.estado === 'programada' ? P.tag('Programada', 'info') : P.tag('Publicada', 'ok');
      return '<tr><td><b class="neg">' + esc(tituloAct(a)) + '</b><div class="gris peq">' + esc(a.tipo || '') + (a.unidad ? ' · ' + esc(a.unidad) : '') + '</div></td><td>' + esc(g ? g.nombre : '') + '</td><td>' + (a.entrega ? esc(AQD.fecha(a.entrega, 'corta')) : '–') + '</td><td class="num">' + (a.tipo === 'Writing' ? AQD.d.writings.filter(function (w) { return w.actividad === a.id; }).length : n) + '/' + tot + '</td><td>' + est + '</td></tr>';
    });

    var lateral =
      P.panel('Por corregir', pend.length ? '<ul class="pp-lista">' + pend.map(function (w) { var al = AQD.alumno(w.alumno); return '<li>' + P.avatar(al, 'av-peq') + '<div><b class="neg">' + esc(al.nombre) + '</b><div class="meta">Essay · ' + w.palabras + ' palabras · ' + esc(AQD.relativa(w.fecha)) + '</div></div><div class="der"><a class="pb pb-sec pb-peq" href="#/correcciones/' + w.id + '">Corregir</a></div></li>'; }).join('') + '</ul>' : P.vacio('Nada pendiente', 'No hay writings por corregir.', 'circle-check'), { sinPadding: true, accion: '<a href="#/correcciones">Ver todo</a>' }) +
      P.panel('Próximas clases', '<ul class="pp-lista">' + prox.map(function (s) { return '<li><div class="pr-fecha"><b>' + fObj(s.fecha).getDate() + '</b><small>' + AQD.fecha(s.fecha, 'dia').split(' ')[0] + '</small></div><div><b class="neg">' + esc(s.grupo.nombre) + '</b><div class="meta">' + s.ini + '–' + s.fin + ' · ' + esc(s.grupo.aula) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true, accion: '<a href="#/horario">Horario</a>' }) +
      P.panel('Avisos internos', '<ul class="pp-lista">' + AQD.d.avisosInternos.map(function (a) { return '<li style="align-items:flex-start">' + I('megaphone', 16) + '<div><p>' + esc(a.texto) + '</p><div class="meta">' + esc(nombreProf(a.de)) + ' · ' + esc(AQD.relativa(a.fecha)) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true });

    el.innerHTML = P.cab('Hola, ' + esc(u.corto), esc(AQD.fecha(hoy(), 'larga')) + ' · ' + (hoyS.length === 1 ? '1 clase hoy' : hoyS.length + ' clases hoy') + ' · ' + pend.length + ' writings por corregir',
      '<a class="pb pb-pri" href="#/asistencia">' + I('user-check', 16) + 'Pasar lista</a><a class="pb pb-sec" href="learn.html#/studio/nueva">' + I('plus', 16) + 'Crear actividad</a><a class="pb pb-sec" href="learn.html#/play">' + I('gamepad-2', 16) + 'Abrir AQ Play</a><a class="pb pb-sec" href="#/comunicaciones/nueva">' + I('send', 16) + 'Escribir a familias</a>') +
      P.kpis([{ t: 'Clases hoy', v: hoyS.length }, { t: 'Alumnos en tus grupos', v: totalAl, var: gs.length + ' grupos' }, { t: 'Writings por corregir', v: pend.length }, { t: 'Entregas nuevas', v: nuevas.length, var: 'últimas 48 h' }, { t: 'Asistencia media', v: (media(gs.map(function (g) { return asistenciaGrupo(g.id); })) != null ? Math.round(media(gs.map(function (g) { return asistenciaGrupo(g.id); }))) + ' %' : '–'), var: 'marzo' }]) +
      '<div class="pp-rejilla mt-24"><div class="c-8 pp-pila">' +
      P.panel('Clases de hoy', clases, { sinPadding: true, sub: esc(AQD.fecha(hoy(), 'larga')) }) +
      P.panel('Entregas recientes', avisoLucia + (filasEnt.length ? tabla(['Alumno', 'Actividad', ['Resultado', 'num'], 'Fecha', 'Estado', ''], filasEnt) : P.vacio('Sin entregas todavía', 'Cuando tus alumnos completen actividades de AQ Learn aparecerán aquí.', 'inbox')), { sinPadding: true, sub: 'Actividades de AQ Learn corregidas automáticamente', accion: '<a href="#/rendimiento">Rendimiento</a>' }) +
      P.panel('Actividades programadas', filasAct.length ? tabla(['Actividad', 'Grupo', 'Entrega', ['Entregas', 'num'], 'Estado'], filasAct) : P.vacio('No hay actividades abiertas', 'Crea una desde Teacher Studio.', 'square-pen'), { sinPadding: true, accion: '<a href="learn.html#/studio">Teacher Studio ' + I('external-link', 13) + '</a>' }) +
      '</div><div class="c-4 pp-pila">' +
      P.panel('Mis grupos', '<ul class="pp-lista">' + gs.map(function (g) { return '<li><span class="pr-nivel">' + esc(g.nivel) + '</span><div><a class="neg pr-sin" href="#/grupos/' + g.id + '">' + esc(g.nombre) + '</a><div class="meta">' + alumnosDe(g.id).length + ' alumnos · ' + esc(AQD.horarioTexto(g)) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true, accion: '<a href="#/grupos">Ver grupos</a>' }) +
      lateral + '</div></div>';
  });

  /* ================= Grupos y fichas ================= */
  P.vista('profesor', 'grupos', function (el, ctx) {
    var p = ctx.partes;
    if (p[1] && p[2] === 'alumno' && p[3]) return ficha(el, p[1], p[3]);
    if (p[1]) return grupo(el, p[1]);
    var gs = misGrupos();
    var busca = sessionStorage.getItem('aqp-busca') || ''; sessionStorage.removeItem('aqp-busca');
    var filas = gs.map(function (g) {
      var pc = AQD.proximaClase(g.id), n = alumnosDe(g.id).length, as = asistenciaGrupo(g.id);
      return '<tr><td><a class="nombre pr-sin" href="#/grupos/' + g.id + '"><span class="pr-nivel">' + esc(g.nivel) + '</span>' + esc(g.nombre) + '</a><div class="gris peq" style="margin-left:46px">' + esc(g.etapa) + ' · ' + esc(g.edad) + '</div></td>' +
        '<td class="pr-wrap">' + esc(AQD.horarioTexto(g)) + '<div class="gris peq">' + esc(g.aula) + '</div></td><td class="num">' + n + '/' + g.capacidad + '</td><td class="num">' + (as == null ? '–' : as + ' %') + '</td><td class="pr-wrap">' + esc(g.examen || 'Sin examen') + '</td>' +
        '<td>' + (pc ? esc(pc.fecha === hoy() ? 'Hoy, ' + pc.ini : AQD.fecha(pc.fecha, 'dia') + ', ' + pc.ini) : '–') + '</td><td class="num"><a class="pa-icono pr-ir" href="#/grupos/' + g.id + '" aria-label="Ver ' + esc(g.nombre) + '">' + I('chevron-right', 16) + '</a></td></tr>';
    });
    el.innerHTML = P.cab('Mis grupos', 'Curso ' + AQD.d.curso + ' · ' + gs.length + ' grupos asignados') +
      P.panel('', tabla(['Grupo', 'Horario y aula', ['Alumnos', 'num'], ['Asistencia', 'num'], 'Examen objetivo', 'Próxima clase', ''], filas), { sinPadding: true }) +
      '<div class="mt-24"></div>' +
      P.panel('Buscar alumno', '<div class="pp-filtros"><label class="pr-buscar">' + I('search', 16) + '<input type="search" id="pr-busca" placeholder="Nombre del alumno" aria-label="Buscar alumno en tus grupos" value="' + esc(busca) + '"></label></div><div id="pr-res" aria-live="polite"></div>', { sinPadding: true, sub: 'Solo alumnos de tus grupos' });
    var inp = el.querySelector('#pr-busca'), res = el.querySelector('#pr-res');
    function buscar() {
      var q = inp.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (!q) { res.innerHTML = '<p class="gris peq" style="padding:12px 18px">Escribe al menos dos letras.</p>'; return; }
      var l = []; gs.forEach(function (g) { alumnosDe(g.id).forEach(function (a) { if (a.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) > -1) l.push(a); }); });
      res.innerHTML = l.length ? '<ul class="pp-lista">' + l.map(function (a) { return '<li>' + P.avatar(a, 'av-peq') + '<div><a class="neg pr-sin" href="#/grupos/' + a.grupo + '/alumno/' + a.id + '">' + esc(a.nombre) + '</a><div class="meta">' + esc(AQD.grupo(a.grupo).nombre) + '</div></div><div class="der"><a class="pb pb-sec pb-peq" href="#/grupos/' + a.grupo + '/alumno/' + a.id + '">Ficha</a></div></li>'; }).join('') + '</ul>' : P.vacio('Sin resultados', 'No hay ningún alumno con ese nombre en tus grupos.', 'search');
    }
    inp.oninput = buscar; buscar(); if (busca) inp.focus();
  });

  function noMio(el, txt) { el.innerHTML = volver('#/grupos', 'Mis grupos') + P.msg(txt || 'Este grupo no está asignado a tu cuenta.', 'aviso'); }

  function grupo(el, gid) {
    if (!esMio(gid)) return noMio(el);
    var g = AQD.grupo(gid), als = alumnosDe(gid), pc = AQD.proximaClase(gid);
    var acts = todasActividades().filter(function (a) { return a.grupo === gid; });
    var cond = acts.some(function (a) { return a.id === 'act-cond'; });
    var filas = als.map(function (a) {
      var as = asistenciaDe(a), m = mediaNotas(a.id), e = cond ? AQD.entregaDe('act-cond', a.id) : null, pr = prepDe(a.id);
      var alerta = (as.pct != null && as.pct < 80) || (m != null && m < 6);
      return '<tr><td><a class="nombre pr-sin" href="#/grupos/' + gid + '/alumno/' + a.id + '">' + P.avatar(a, 'av-peq') + esc(a.nombre) + '</a></td><td class="num">' + (a.edad || '–') + '</td>' +
        '<td class="num">' + (as.pct == null ? '–' : as.pct + ' %') + '</td><td class="num">' + num(m, 1) + '</td>' +
        (cond ? '<td>' + (e ? '<b>' + e.aciertos + '/' + e.total + '</b>' : P.tag('Pendiente', 'aviso')) + '</td>' : '') +
        (g.examen && AQD.d.prepCambridge.length && gid === 'b2a' ? '<td class="num">' + (pr ? mediaPartes(pr.partes) : '–') + '</td>' : '') +
        '<td>' + (alerta ? P.tag('Seguimiento', 'aviso') : P.tag('Al día', 'ok')) + '</td><td class="num"><a class="pa-icono pr-ir" href="#/grupos/' + gid + '/alumno/' + a.id + '" aria-label="Ficha de ' + esc(a.corto) + '">' + I('chevron-right', 16) + '</a></td></tr>';
    });
    var cab = ['Alumno', ['Edad', 'num'], ['Asistencia', 'num'], ['Media 2.º trim.', 'num']];
    if (cond) cab.push('Conditionals'); if (gid === 'b2a') cab.push(['Cambridge', 'num']); cab.push('Estado', '');
    var filasAct = acts.map(function (a) {
      var n = a.tipo === 'Writing' ? AQD.d.writings.filter(function (w) { return w.actividad === a.id; }).length : AQD.entregasDe(a.id).length;
      var m = media(AQD.entregasDe(a.id).map(pctEnt));
      return '<tr><td><b class="neg">' + esc(tituloAct(a)) + '</b><div class="gris peq">' + esc(a.tipo || '') + '</div></td><td>' + (a.entrega ? esc(AQD.fecha(a.entrega, 'corta')) : '–') + '</td><td class="num">' + (!n && a.media != null ? '<span class="gris">–</span>' : n + '/' + als.length) + '</td><td class="num">' + (a.media != null ? a.media + ' %' : m != null ? Math.round(m) + ' %' : '–') + '</td><td>' + (a.estado === 'cerrada' ? P.tag('Cerrada', 'neutro') : P.tag('Abierta', 'ok')) + '</td></tr>';
    });
    el.innerHTML = volver('#/grupos', 'Mis grupos') +
      P.cab(esc(g.nombre), esc(AQD.horarioTexto(g)) + ' · ' + esc(g.aula) + ' · ' + esc(g.examen || 'Sin examen oficial'),
        '<a class="pb pb-pri" href="#/asistencia/' + gid + '">' + I('user-check', 16) + 'Pasar lista</a><a class="pb pb-sec" href="#/comunicaciones/nueva/' + gid + '">' + I('send', 16) + 'Escribir al grupo</a><a class="pb pb-sec" href="#/rendimiento/' + gid + '">' + I('chart-column', 16) + 'Rendimiento</a>') +
      P.kpis([{ t: 'Alumnos', v: als.length + '/' + g.capacidad }, { t: 'Asistencia', v: asistenciaGrupo(gid) == null ? '–' : asistenciaGrupo(gid) + ' %' }, { t: 'Media del trimestre', v: num(media(als.map(function (a) { return mediaNotas(a.id); })), 1) }, { t: 'Próxima clase', v: pc ? (pc.fecha === hoy() ? 'Hoy ' + pc.ini : AQD.fecha(pc.fecha, 'dia') + ' ' + pc.ini) : '–' }]) +
      '<div class="mt-24"></div>' +
      P.panel('Alumnos', als.length ? tabla(cab, filas) : P.vacio('Sin alumnos', 'Este grupo no tiene alumnos matriculados.', 'users'), { sinPadding: true, sub: 'Pulsa en un alumno para ver su ficha' }) +
      '<div class="mt-24"></div>' +
      P.panel('Actividades del grupo', acts.length ? tabla(['Actividad', 'Entrega', ['Entregas', 'num'], ['Media', 'num'], 'Estado'], filasAct) : P.vacio('Sin actividades', 'Crea y asigna una desde Teacher Studio.', 'square-pen'), { sinPadding: true, accion: '<a href="learn.html#/studio/nueva">Crear actividad ' + I('external-link', 13) + '</a>' });
  }

  function ficha(el, gid, aid) {
    var a = AQD.alumno(aid);
    if (!a || a.grupo !== gid || !esMio(gid)) return noMio(el, 'Este alumno no está en tus grupos.');
    var g = AQD.grupo(gid), f = fam(a), as = asistenciaDe(a), notas = AQD.d.notas[aid] || [], m = mediaNotas(aid);
    var acts = AQD.actividadesDeAlumno(aid);
    var sims = AQD.d.simulacros.filter(function (s) { return s.alumno === aid; }), pr = prepDe(aid);
    var coms = AQD.d.comunicaciones.filter(function (c) { return c.alumno === aid; }).map(function (c) { return { f: c.fecha, t: c.texto, tit: c.asunto, tipo: c.tipo, fam: true, de: c.de, leida: c.leida }; });
    var priv = (AQD.d.prNotas || []).filter(function (n) { return n.alumno === aid; }).map(function (n) { return { f: n.fecha, t: n.texto, tit: 'Nota interna', fam: false, de: n.de }; });
    var incs = AQD.d.incidencias.filter(function (i) { return i.alumno === aid; });
    var hist = coms.concat(priv).sort(function (x, y) { return x.f < y.f ? 1 : -1; });
    var inf = AQD.d.informes.filter(function (i) { return i.alumno === aid; });

    var datos = '<dl class="pr-dl"><div><dt>Grupo</dt><dd>' + esc(g.nombre) + ' · ' + esc(g.nivel) + '</dd></div><div><dt>Edad</dt><dd>' + (a.edad ? a.edad + ' años' : '–') + '</dd></div><div><dt>En AQ desde</dt><dd>' + a.desde + '</dd></div><div><dt>Examen objetivo</dt><dd>' + esc(g.examen || '–') + '</dd></div>' +
      '<div><dt>Familia</dt><dd>' + esc(f ? f.tutor : '–') + (f && f.relacion ? ' (' + esc(f.relacion) + ')' : '') + '</dd></div><div><dt>Contacto</dt><dd>' + (f && f.telefono ? esc(f.telefono) + ' · ' : '') + 'Mensajes por AQ Portal</dd></div></dl>';
    var asis = '<div class="fila-e"><div><b class="pr-cifra">' + (as.pct == null ? '–' : as.pct + ' %') + '</b><span class="gris peq"> de asistencia · ' + as.ses.length + ' sesiones registradas</span></div></div>' +
      (as.ses.length ? '<ul class="pp-lista pr-compacta mt-8">' + as.ses.slice(0, 6).map(function (s) { return '<li><span>' + esc(AQD.fecha(s.fecha, 'larga')) + '</span><span class="der">' + tagAs(s.estado) + '</span></li>'; }).join('') + '</ul>' : '<p class="gris peq mt-8">Sin sesiones registradas.</p>');
    var nts = notas.length ? tabla(['Evaluación', 'Fecha', ['Nota', 'num']], notas.map(function (n) { return '<tr><td>' + esc(n.nombre) + '</td><td>' + esc(AQD.fecha(n.fecha, 'corta')) + '</td><td class="num"><b>' + num(n.nota, 1) + '</b></td></tr>'; }).concat(['<tr class="pr-total"><td colspan="2">Media del trimestre</td><td class="num"><b>' + num(m, 1) + '</b></td></tr>'])) : P.vacio('Sin calificaciones', '', 'list-checks');
    var actH = acts.length ? tabla(['Actividad', 'Tipo', 'Resultado'], acts.map(function (x) {
      var e = AQD.entregaDe(x.id, aid), w = AQD.d.writings.filter(function (w) { return w.actividad === x.id && w.alumno === aid; })[0];
      var r = e ? '<b>' + e.aciertos + '/' + e.total + '</b> <span class="gris">' + esc(AQD.relativa(e.fecha || hoy())) + '</span>' : w ? (w.estado === 'corregido' ? P.tag('Corregido · ' + w.total + '/20', 'ok') : P.tag('Entregado, por corregir', 'info')) : x.estado === 'cerrada' ? P.tag('Cerrada', 'neutro') : P.tag('Pendiente', 'aviso');
      return '<tr><td>' + esc(tituloAct(x)) + '</td><td>' + esc(x.tipo || '') + '</td><td>' + r + '</td></tr>';
    })) : P.vacio('Sin actividades asignadas', '', 'book-open');
    var simH = sims.length ? tabla(['Fecha'].concat(Object.keys(PARTES).map(function (k) { return [PARTES[k], 'num']; })).concat([['Global', 'num']]), sims.map(function (s) { return '<tr><td>' + esc(AQD.fecha(s.fecha, 'corta')) + '</td>' + Object.keys(PARTES).map(function (k) { return '<td class="num">' + (s.partes[k] || '–') + '</td>'; }).join('') + '<td class="num"><b>' + mediaPartes(s.partes) + '</b></td></tr>'; }))
      : pr ? tabla(Object.keys(PARTES).map(function (k) { return [PARTES[k], 'num']; }).concat([['Global', 'num']]), ['<tr>' + Object.keys(PARTES).map(function (k) { return '<td class="num">' + pr.partes[k] + '</td>'; }).join('') + '<td class="num"><b>' + mediaPartes(pr.partes) + '</b></td></tr>']) : P.vacio('Sin simulacros', 'Todavía no ha hecho simulacros en AQ Learn.', 'award');
    var histH = (hist.length || incs.length) ? '<ul class="pp-lista">' + incs.map(function (i) { return '<li style="align-items:flex-start">' + I('triangle-alert', 16) + '<div><b class="neg">Incidencia: ' + esc(i.tipo) + '</b><p class="peq">' + esc(i.texto) + '</p><div class="meta pr-meta">' + esc(AQD.fecha(i.fecha, 'corta')) + (i.estado === 'abierta' ? P.tag('Abierta', 'aviso') : P.tag('Cerrada', 'neutro')) + '</div></div></li>'; }).join('') +
      hist.map(function (h) { return '<li style="align-items:flex-start">' + I(h.fam ? 'message-square' : 'lock', 16) + '<div><b class="neg">' + esc(h.tit) + '</b><p class="peq">' + esc(h.t) + '</p><div class="meta pr-meta">' + esc(AQD.fecha(h.f, 'corta')) + ' · ' + esc(nombreProf(h.de)) + (h.fam ? (h.leida ? P.tag('Leído por la familia', 'ok') : P.tag('Compartido con la familia', 'info')) : P.tag('Solo profesorado', 'neutro')) + '</div></div></li>'; }).join('') + '</ul>' : P.vacio('Sin comentarios', '', 'message-square');

    el.innerHTML = volver('#/grupos/' + gid, g.nombre) +
      '<header class="pp-cab"><div class="fila">' + P.avatar(a, 'av-gr') + '<div><h1>' + esc(a.nombre) + '</h1><p>' + esc(g.nombre) + ' · ' + (a.edad ? a.edad + ' años · ' : '') + 'en AQ desde ' + a.desde + '</p></div></div><div class="acciones">' +
      '<button type="button" class="pb pb-pri" data-acc="comentario">' + I('message-square', 16) + 'Añadir comentario</button><button type="button" class="pb pb-sec" data-acc="incidencia">' + I('triangle-alert', 16) + 'Registrar incidencia</button><a class="pb pb-sec" href="#/informes/' + aid + '">' + I('file-text', 16) + 'Informe trimestral</a></div></header>' +
      P.kpis([{ t: 'Asistencia', v: as.pct == null ? '–' : as.pct + ' %' }, { t: 'Media del trimestre', v: num(m, 1) }, { t: 'Actividades entregadas', v: acts.filter(function (x) { return AQD.entregaDe(x.id, aid) || AQD.d.writings.some(function (w) { return w.actividad === x.id && w.alumno === aid; }); }).length + '/' + acts.length }, { t: 'Informe 2.º trimestre', v: (function () { var i = inf.filter(function (x) { return x.trimestre === '2.º trimestre'; })[0]; return i ? (i.estado === 'publicado' ? 'Publicado' : 'Borrador') : 'Sin empezar'; })() }]) +
      '<div class="pp-rejilla mt-24"><div class="c-7 pp-pila">' +
      P.panel('Calificaciones', nts, { sinPadding: true, accion: '<a href="#/calificaciones/' + gid + '">Editar</a>' }) +
      P.panel('Actividades de AQ Learn', actH, { sinPadding: true }) +
      P.panel('Simulacros' + (g.examen ? ' de ' + esc(g.examen) : ''), simH, { sinPadding: true, sub: 'Puntuaciones orientativas en la Cambridge English Scale. No son resultados oficiales.' }) +
      '</div><div class="c-5 pp-pila">' +
      P.panel('Datos', datos) + P.panel('Asistencia', asis) +
      P.panel('Comentarios e incidencias', histH, { sinPadding: true, sub: 'La familia solo ve lo que marcas como compartido' }) +
      '</div></div>';
    el.onclick = function (e) {
      var b = e.target.closest('[data-acc]'); if (!b) return;
      if (b.dataset.acc === 'comentario') dlgComentario(a);
      if (b.dataset.acc === 'incidencia') dlgIncidencia(gid, aid);
    };
  }

  function dlgComentario(a) {
    P.dialogo('Comentario sobre ' + esc(a.corto),
      '<div class="pf"><label for="pr-c-txt">Comentario</label><textarea id="pr-c-txt" rows="5" placeholder="Qué ha ido bien, qué conviene repasar…"></textarea><span class="err pr-msg" id="pr-c-err" hidden>' + I('circle-alert', 13) + 'Escribe el comentario antes de guardarlo.</span></div>' +
      '<fieldset class="pr-radios"><legend class="et">¿Quién lo ve?</legend><label><input type="radio" name="pr-c-vis" value="familia" checked><span><b>Compartir con la familia</b><small>' + esc(tutor(a)) + ' lo verá en AQ Portal</small></span></label><label><input type="radio" name="pr-c-vis" value="interna"><span><b>Nota interna</b><small>Solo la ve el profesorado y dirección</small></span></label></fieldset>',
      [{ t: 'Cancelar', clase: 'pb-sec' }, { t: 'Guardar comentario', clase: 'pb-pri', accion: function (cerrar, d) {
        var t = d.querySelector('#pr-c-txt').value.trim(); if (!t) { d.querySelector('#pr-c-err').hidden = false; return false; }
        var vis = d.querySelector('[name="pr-c-vis"]:checked').value, u = yo();
        AQD.guardar(function (dd) {
          if (vis === 'familia') dd.comunicaciones.unshift({ id: uid('cm'), fecha: hoy(), de: pid(), para: a.familia, alumno: a.id, tipo: 'comentario', asunto: 'Comentario de ' + u.corto + ' sobre ' + a.corto, texto: t, leida: false, canal: 'portal' });
          else dd.prNotas.unshift({ id: uid('nt'), alumno: a.id, fecha: hoy(), de: pid(), texto: t });
        });
        if (vis === 'familia') AQD.simulado('Aviso por correo a ' + tutor(a) + ': tiene un comentario nuevo en AQ Portal');
        P.render();
      } }]);
  }

  var TIPOS_INC = ['Ausencia sin justificar', 'Ausencia justificada', 'Retraso', 'Comportamiento', 'Material o deberes', 'Otra'];
  function dlgIncidencia(gid, aid) {
    var gs = misGrupos(); gid = gid || (gs[0] && gs[0].id);
    function opAl(g) { return alumnosDe(g).map(function (a) { return '<option value="' + a.id + '"' + (a.id === aid ? ' selected' : '') + '>' + esc(a.nombre) + '</option>'; }).join(''); }
    var d = P.dialogo('Registrar incidencia',
      '<div class="pr-form2"><div class="pf"><label for="pr-i-g">Grupo</label><select id="pr-i-g">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === gid ? ' selected' : '') + '>' + esc(g.nombre) + '</option>'; }).join('') + '</select></div>' +
      '<div class="pf"><label for="pr-i-a">Alumno</label><select id="pr-i-a">' + opAl(gid) + '</select></div></div>' +
      '<div class="pf"><label for="pr-i-t">Tipo</label><select id="pr-i-t">' + TIPOS_INC.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></div>' +
      '<div class="pf"><label for="pr-i-x">Descripción</label><textarea id="pr-i-x" rows="3"></textarea><span class="err pr-msg" id="pr-i-err" hidden>' + I('circle-alert', 13) + 'Añade una descripción breve.</span></div>' +
      '<label class="fila peq"><input type="checkbox" id="pr-i-fam"> Comunicarlo a la familia por AQ Portal</label>',
      [{ t: 'Cancelar', clase: 'pb-sec' }, { t: 'Registrar', clase: 'pb-pri', accion: function (c, d) {
        var x = d.querySelector('#pr-i-x').value.trim(); if (!x) { d.querySelector('#pr-i-err').hidden = false; return false; }
        var g = d.querySelector('#pr-i-g').value, al = AQD.alumno(d.querySelector('#pr-i-a').value), tipo = d.querySelector('#pr-i-t').value, avisar = d.querySelector('#pr-i-fam').checked;
        if (!al) return false;
        AQD.guardar(function (dd) {
          dd.incidencias.unshift({ id: uid('inc'), fecha: hoy(), grupo: g, alumno: al.id, tipo: tipo.toLowerCase(), texto: x, estado: 'abierta', de: pid() });
          if (avisar) dd.comunicaciones.unshift({ id: uid('cm'), fecha: hoy(), de: pid(), para: al.familia, alumno: al.id, tipo: 'incidencia', asunto: tipo + ': ' + al.corto, texto: x, leida: false, canal: 'portal' });
        });
        if (avisar) AQD.simulado('Aviso por correo a ' + tutor(al) + ' sobre la incidencia');
        P.render();
      } }]);
    d.querySelector('#pr-i-g').onchange = function () { d.querySelector('#pr-i-a').innerHTML = opAl(this.value); };
  }

  /* ================= Asistencia (experiencia 10) ================= */
  var borradores = {}, editando = {}, resumenes = {};
  P.vista('profesor', 'asistencia', function (el, ctx) {
    var hoyS = AQD.sesionesHoy(pid()), gs = misGrupos();
    var gid = ctx.partes[1];
    if (!gid) { var pend = hoyS.filter(function (s) { return !AQD.d.asistencia[s.grupo.id + '|' + hoy()]; })[0]; gid = (pend || hoyS[0] || { grupo: gs[0] }).grupo.id; history.replaceState(null, '', location.pathname + location.search + '#/asistencia/' + gid); }
    if (!esMio(gid)) return noMio(el);
    var g = AQD.grupo(gid), clave = gid + '|' + hoy(), guardada = AQD.d.asistencia[clave];
    var ses = hoyS.filter(function (s) { return s.grupo.id === gid; })[0];
    var als = alumnosDe(gid);
    var modoEd = !guardada || editando[clave];
    if (!borradores[clave]) borradores[clave] = guardada ? JSON.parse(JSON.stringify(guardada)) : {};
    var b = borradores[clave];

    var selector = '<div class="pr-sesiones" role="group" aria-label="Clases de hoy">' + hoyS.map(function (s) {
      var reg = AQD.d.asistencia[s.grupo.id + '|' + hoy()];
      return '<a href="#/asistencia/' + s.grupo.id + '"' + (s.grupo.id === gid ? ' aria-current="page"' : '') + '><b>' + s.ini + '–' + s.fin + '</b><span>' + esc(s.grupo.nombre) + '</span><small>' + (reg ? I('circle-check', 13) + 'Registrada' : I('clock', 13) + 'Pendiente') + '</small></a>';
    }).join('') + '</div>';

    var reglas = P.panel('Reglas del centro', '<ul class="pr-reglas">' +
      '<li>' + I('circle-x', 16) + '<div><b>Ausencia sin justificar</b><p>Se registra una incidencia y se avisa a la familia el mismo día por AQ Portal.</p></div></li>' +
      '<li>' + I('circle-alert', 16) + '<div><b>Ausencia justificada</b><p>Queda en la ficha del alumno. No se envía aviso.</p></div></li>' +
      '<li>' + I('clock', 16) + '<div><b>Retraso</b><p>Queda en la ficha del alumno y cuenta como asistencia.</p></div></li></ul>' +
      '<p class="gris peq mt-8">Reglas configuradas por dirección. ' + P.sim('Copia por correo simulada') + '</p>');
    var hist = Object.keys(AQD.d.asistencia).filter(function (k) { return k.split('|')[0] === gid && k !== clave; }).sort().reverse().slice(0, 5);
    var histP = P.panel('Sesiones anteriores', hist.length ? '<ul class="pp-lista pr-compacta">' + hist.map(function (k) {
      var r = AQD.d.asistencia[k], v = Object.keys(r).map(function (x) { return r[x]; });
      var aus = v.filter(function (x) { return x === 'ausente' || x === 'ausente-j'; }).length, ret = v.filter(function (x) { return x === 'retraso'; }).length;
      return '<li><span>' + esc(AQD.fecha(k.split('|')[1], 'larga')) + '</span><span class="der gris peq">' + (v.length - aus) + '/' + v.length + ' · ' + aus + ' aus. · ' + ret + ' ret.</span></li>';
    }).join('') + '</ul>' : P.vacio('Sin sesiones anteriores', '', 'history'), { sinPadding: true });

    var sub = esc(g.nombre) + ' · ' + esc(AQD.fecha(hoy(), 'larga')) + (ses ? ' · ' + ses.ini + '–' + ses.fin : ' · hoy no hay clase de este grupo') + ' · ' + esc(g.aula);
    var cuerpo;
    if (!als.length) cuerpo = P.panel('', P.vacio('Sin alumnos', 'Este grupo no tiene alumnos en la lista.', 'users'));
    else if (!modoEd) cuerpo = resumen(clave, g, als, guardada);
    else cuerpo = lista(clave, als, b);

    el.innerHTML = volver('#/inicio', 'Inicio') + P.cab('Pasar lista', sub, modoEd ? '' : '<button type="button" class="pb pb-sec" data-acc="editar">' + I('pencil', 16) + 'Editar lista</button>') +
      (hoyS.length > 1 || !ses ? selector : '') +
      '<div class="pp-rejilla"><div class="c-8">' + cuerpo + '</div><div class="c-4 pp-pila">' + reglas + histP + '</div></div>';

    function contar() {
      var c = { presente: 0, retraso: 0, ausente: 0, sin: 0 };
      als.forEach(function (a) { var v = b[a.id]; if (!v) c.sin++; else if (v === 'ausente-j') c.ausente++; else c[v]++; });
      var z = el.querySelector('#pr-cuenta'); if (z) z.innerHTML = cuentaHtml(c);
      var s = el.querySelector('#pr-guardar'); if (s) s.setAttribute('aria-disabled', c.sin ? 'true' : 'false');
      var er = el.querySelector('#pr-err'); if (er && !c.sin) er.hidden = true;
      return c;
    }
    el.onclick = function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.acc === 'editar') { editando[clave] = true; borradores[clave] = JSON.parse(JSON.stringify(AQD.d.asistencia[clave])); delete resumenes[clave]; P.render(); return; }
      if (t.dataset.acc === 'todos') { als.forEach(function (a) { if (!b[a.id]) b[a.id] = 'presente'; }); pintaFilas(); return; }
      if (t.dataset.acc === 'limpiar') { Object.keys(b).forEach(function (k) { delete b[k]; }); pintaFilas(); return; }
      if (t.dataset.est) { var aid = t.closest('[data-al]').dataset.al; var v = t.dataset.est; b[aid] = (v === 'ausente' && (b[aid] === 'ausente' || b[aid] === 'ausente-j')) ? b[aid] : v; pintaFila(aid); contar(); return; }
      if (t.dataset.acc === 'just') { var id = t.closest('[data-al]').dataset.al; b[id] = b[id] === 'ausente-j' ? 'ausente' : 'ausente-j'; pintaFila(id); contar(); return; }
      if (t.dataset.acc === 'guardar') {
        var c = contar();
        if (c.sin) { var er = el.querySelector('#pr-err'); er.hidden = false; er.innerHTML = I('circle-alert', 15) + 'Faltan por marcar ' + c.sin + (c.sin === 1 ? ' alumno' : ' alumnos') + ': ' + esc(als.filter(function (a) { return !b[a.id]; }).map(function (a) { return a.corto; }).join(', ')) + '.'; var p = el.querySelector('[data-al="' + als.filter(function (a) { return !b[a.id]; })[0].id + '"] button'); p && p.focus(); return; }
        guardarLista(clave, g, als, b); editando[clave] = false; delete borradores[clave]; P.render(); window.scrollTo(0, 0);
      }
      if (t.dataset.acc === 'cancelar') { editando[clave] = false; delete borradores[clave]; P.render(); }
    };
    function pintaFila(aid) { var li = el.querySelector('[data-al="' + aid + '"]'); if (li) li.outerHTML = filaHtml(AQD.alumno(aid), b[aid]); }
    function pintaFilas() { als.forEach(function (a) { pintaFila(a.id); }); contar(); }
    if (modoEd && als.length) contar();
  });

  function cuentaHtml(c) {
    return '<span>' + I('circle-check', 15) + '<b>' + c.presente + '</b> ' + (c.presente === 1 ? 'presente' : 'presentes') + '</span><span>' + I('clock', 15) + '<b>' + c.retraso + '</b> ' + (c.retraso === 1 ? 'retraso' : 'retrasos') + '</span><span>' + I('circle-x', 15) + '<b>' + c.ausente + '</b> ' + (c.ausente === 1 ? 'ausente' : 'ausentes') + '</span>' + (c.sin ? '<span class="pr-sin-m">' + I('circle-dot', 15) + '<b>' + c.sin + '</b> sin marcar</span>' : '<span class="pr-listo">' + I('check', 15) + 'Todos marcados</span>');
  }
  function filaHtml(a, v) {
    var aus = v === 'ausente' || v === 'ausente-j';
    function bt(est, txt, ic) { var on = est === 'ausente' ? aus : v === est; return '<button type="button" class="pr-as-b pr-as-' + est + '" data-est="' + est + '" aria-pressed="' + on + '">' + I(ic, 18) + '<span>' + txt + '</span></button>'; }
    return '<li class="pr-as-fila' + (v ? ' marcada' : '') + '" data-al="' + a.id + '"><div class="pr-as-al">' + P.avatar(a) + '<div><b>' + esc(a.nombre) + '</b>' + (aus ? '<button type="button" class="pr-just" data-acc="just" aria-pressed="' + (v === 'ausente-j') + '">' + I(v === 'ausente-j' ? 'circle-check' : 'plus', 14) + (v === 'ausente-j' ? 'Justificada' : 'Marcar como justificada') + '</button>' : '<small>' + (v ? EST[v].t : 'Sin marcar') + '</small>') + '</div></div>' +
      '<div class="pr-as-bs" role="group" aria-label="Asistencia de ' + esc(a.corto) + '">' + bt('presente', 'Presente', 'circle-check') + bt('retraso', 'Retraso', 'clock') + bt('ausente', 'Ausente', 'circle-x') + '</div></li>';
  }
  function lista(clave, als, b) {
    return '<section class="pp-panel pr-as">' +
      '<header class="pr-as-cab"><div id="pr-cuenta" class="pr-cuenta" aria-live="polite"></div><div class="fila"><button type="button" class="pb pb-sec pr-todos" data-acc="todos">' + I('list-checks', 17) + 'Todos presentes</button><button type="button" class="pb pb-fant" data-acc="limpiar">' + I('rotate-ccw', 15) + 'Borrar</button></div></header>' +
      '<ul class="pr-as-lista">' + als.map(function (a) { return filaHtml(a, b[a.id]); }).join('') + '</ul>' +
      '<footer class="pr-as-pie"><p class="pm pm-error pr-msg" id="pr-err" role="alert" hidden></p><div class="fila" style="margin-left:auto">' + (AQD.d.asistencia[clave] ? '<button type="button" class="pb pb-sec pb-gr" data-acc="cancelar">Cancelar</button>' : '') + '<button type="button" class="pb pb-pri pb-gr" id="pr-guardar" data-acc="guardar">' + I('save', 17) + 'Guardar lista</button></div></footer></section>';
  }
  function guardarLista(clave, g, als, b) {
    var u = yo(), fecha = clave.split('|')[1], acciones = [];
    var ses = AQD.sesionesHoy(pid()).filter(function (s) { return s.grupo.id === g.id; })[0];
    AQD.guardar(function (d) {
      d.asistencia[clave] = JSON.parse(JSON.stringify(b));
      als.forEach(function (a) {
        var v = b[a.id], inc = d.incidencias.filter(function (i) { return i.sesion === clave && i.alumno === a.id; })[0];
        if (v === 'ausente') {
          if (inc) { if (inc.estado !== 'abierta') { inc.estado = 'abierta'; } return; }
          d.incidencias.unshift({ id: uid('inc'), fecha: fecha, grupo: g.id, alumno: a.id, tipo: 'ausencia sin justificar', texto: 'No ha venido a clase (' + (ses ? ses.ini + '–' + ses.fin : 'hoy') + ') sin aviso previo. Aviso enviado a la familia el mismo día.', estado: 'abierta', sesion: clave, de: pid() });
          var f = AQD.familia(a.familia), saludo = f && f.tutor.indexOf('Familia') !== 0 ? 'Hola, ' + f.corto + '. ' : 'Hola. ';
          d.comunicaciones.unshift({ id: uid('cm-as'), fecha: fecha, de: pid(), para: a.familia, alumno: a.id, tipo: 'asistencia', asunto: 'Ausencia de ' + a.corto + ' hoy en ' + g.nombre,
            texto: saludo + a.corto + ' no ha venido hoy a la clase de ' + g.nombre + (ses ? ' (' + ses.ini + '–' + ses.fin + ')' : '') + '. Si ha sido por un motivo justificado, puedes indicarlo desde el apartado Asistencia o respondiendo a este mensaje. ' + u.nombre + '.',
            leida: false, canal: 'portal', sesion: clave });
          acciones.push({ a: a, tipo: 'aviso' });
        } else if (inc && inc.estado === 'abierta') {
          inc.estado = 'cerrada'; inc.texto += ' Corregido en la lista: ' + (EST[v] ? EST[v].t.toLowerCase() : v) + '.';
          acciones.push({ a: a, tipo: 'corregida' });
        }
      });
    }, 'asistencia');
    var v = als.map(function (a) { return b[a.id]; });
    var pres = v.filter(function (x) { return x === 'presente'; }).length, ret = v.filter(function (x) { return x === 'retraso'; }).length, aus = v.filter(function (x) { return x === 'ausente'; }).length, just = v.filter(function (x) { return x === 'ausente-j'; }).length;
    var avisos = acciones.filter(function (x) { return x.tipo === 'aviso'; });
    AQD.evento('asistencia', u.nombre + ' ha pasado lista en ' + g.nombre + ': ' + (pres + ret) + ' de ' + als.length + ' en clase' + (aus ? ', ' + aus + (aus === 1 ? ' ausencia' : ' ausencias') + ' sin justificar' : '') + (avisos.length ? '. Aviso a la familia de ' + avisos.map(function (x) { return x.a.corto; }).join(', ') : '') + '.', avisos.length > 0);
    avisos.forEach(function (x) { AQD.simulado('Aviso de ausencia enviado a la familia de ' + x.a.nombre.split(' ').slice(0, 2).join(' ')); });
    resumenes[clave] = { pres: pres, ret: ret, aus: aus, just: just, acciones: acciones, hora: AQD.ahora() };
  }
  function resumen(clave, g, als, reg) {
    var r = resumenes[clave];
    var v = als.map(function (a) { return reg[a.id]; });
    var c = { presente: v.filter(function (x) { return x === 'presente'; }).length, retraso: v.filter(function (x) { return x === 'retraso'; }).length, ausente: v.filter(function (x) { return x === 'ausente' || x === 'ausente-j'; }).length, sin: als.filter(function (a) { return !reg[a.id]; }).length };
    var aus = als.filter(function (a) { return reg[a.id] === 'ausente'; });
    var hechos = aus.map(function (a) {
      var cm = AQD.d.comunicaciones.filter(function (x) { return x.sesion === clave && x.alumno === a.id; })[0];
      return '<li>' + I('send', 16) + '<div><b>Aviso a ' + esc(tutor(a)) + '</b><p>' + esc(cm ? cm.asunto : 'Ausencia sin justificar') + '. Enviado por AQ Portal' + (cm ? (cm.leida ? ', ya leído.' : ', pendiente de leer.') : '.') + '</p></div>' + P.sim('Copia por correo') + '</li>' +
        '<li>' + I('triangle-alert', 16) + '<div><b>Incidencia registrada</b><p>' + esc(a.nombre) + ': ausencia sin justificar. La ves en Incidencias y en su ficha.</p></div></li>';
    }).join('');
    return '<section class="pp-panel">' +
      '<div class="cuerpo">' + P.msg('<b>Lista guardada' + (r ? ' a las ' + r.hora : '') + '.</b> ' + (c.presente + c.retraso) + ' de ' + als.length + ' alumnos en clase' + (c.ausente ? ', ' + c.ausente + (c.ausente === 1 ? ' ausente' : ' ausentes') : '') + '.', 'ok') +
      '<div class="pr-cuenta mt-16">' + cuentaHtml(c) + '</div>' +
      (hechos ? '<h3 class="pr-h3">Qué se ha hecho al guardar</h3><ul class="pr-reglas mt-8">' + hechos + '</ul>' : '<p class="gris peq mt-16">No hay ausencias sin justificar, así que no se ha enviado ningún aviso a las familias.</p>') +
      '</div><ul class="pp-lista pr-compacta" style="border-top:1px solid var(--aq-linea-2)">' + als.map(function (a) { return '<li>' + P.avatar(a, 'av-peq') + '<a class="pr-sin" href="#/grupos/' + g.id + '/alumno/' + a.id + '">' + esc(a.nombre) + '</a><span class="der">' + tagAs(reg[a.id]) + '</span></li>'; }).join('') + '</ul></section>';
  }

  /* ================= Horario semanal ================= */
  P.vista('profesor', 'horario', function (el) {
    var lunes = suma(hoy(), 1 - fObj(hoy()).getDay()), INI = 16 * 60, FIN = 21 * 60, PASO = 15;
    function min(h) { var p = h.split(':'); return +p[0] * 60 + +p[1]; }
    var filas = (FIN - INI) / PASO;
    var dias = [0, 1, 2, 3, 4].map(function (k) { return suma(lunes, k); });
    var extra = [{ dia: 4, ini: '16:00', fin: '17:00', t: 'Reunión de coordinación', s: 'Aula 5' }];
    var h = '<div class="pr-horario" style="--filas:' + filas + '"><div class="pr-h-horas">' + Array.apply(null, Array(FIN / 60 - INI / 60)).map(function (_, i) { return '<span style="grid-row:' + (i * 4 + 1) + '">' + (16 + i) + ':00</span>'; }).join('') + '</div>' +
      dias.map(function (f, k) {
        var dd = k + 1, esHoy = f === hoy();
        var bloques = misGrupos().map(function (g) { return g.horario.filter(function (x) { return x.dia === dd; }).map(function (x) { return { g: g, ini: x.ini, fin: x.fin }; }); }).reduce(function (a, b) { return a.concat(b); }, []);
        var ev = extra.filter(function (x) { return x.dia === dd; });
        return '<div class="pr-h-dia' + (esHoy ? ' hoy' : '') + '"><div class="pr-h-cab">' + esc(AQD.fecha(f, 'dia')) + (esHoy ? ' <span>Hoy</span>' : '') + '</div><div class="pr-h-col">' +
          bloques.map(function (b) { var reg = AQD.d.asistencia[b.g.id + '|' + f]; return '<a class="pr-h-b nv-' + b.g.nivel.replace(/\s/g, '') + '" href="#/grupos/' + b.g.id + '" style="grid-row:' + ((min(b.ini) - INI) / PASO + 1) + ' / ' + ((min(b.fin) - INI) / PASO + 1) + '"><b>' + esc(b.g.nombre) + '</b><small>' + b.ini + '–' + b.fin + ' · ' + esc(b.g.aula) + '</small>' + (reg ? '<small>' + I('circle-check', 12) + 'Lista registrada</small>' : '') + '</a>'; }).join('') +
          ev.map(function (x) { return '<div class="pr-h-b pr-h-ev" style="grid-row:' + ((min(x.ini) - INI) / PASO + 1) + ' / ' + ((min(x.fin) - INI) / PASO + 1) + '"><b>' + esc(x.t) + '</b><small>' + x.ini + '–' + x.fin + ' · ' + esc(x.s) + '</small></div>'; }).join('') +
          '</div></div>';
      }).join('') + '</div>';
    var horas = misGrupos().reduce(function (s, g) { return s + g.horario.reduce(function (t, x) { return t + (min(x.fin) - min(x.ini)); }, 0); }, 0);
    el.innerHTML = P.cab('Horario', 'Semana del ' + fObj(lunes).getDate() + ' al ' + fObj(suma(lunes, 4)).getDate() + ' de marzo · ' + num(horas / 60, horas % 60 ? 1 : 0) + ' horas de clase') +
      P.panel('', h, { sinPadding: true, clase: 'pr-h-panel' }) +
      '<p class="gris peq mt-16">' + I('info', 14) + ' El viernes 19 de marzo el centro permanece cerrado por Sant Josep. La semana del 22 al 26 los grupos de Cambridge hacen un simulacro en horario de clase.</p>';
  });

  /* ================= Calificaciones ================= */
  function selectorGrupo(base, gid) {
    return '<div class="pp-seg pr-seg" role="group" aria-label="Grupo">' + misGrupos().map(function (g) { return '<button type="button" data-ir="' + base + '/' + g.id + '" aria-pressed="' + (g.id === gid) + '">' + esc(g.nombre) + '</button>'; }).join('') + '</div>';
  }
  function irDe() {}
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#pa-contenido [data-ir]'); if (b) P.ir(b.dataset.ir); });
  P.vista('profesor', 'calificaciones', function (el, ctx) {
    var gid = ctx.partes[1] || (misGrupos()[0] || {}).id;
    if (!esMio(gid)) return noMio(el);
    var g = AQD.grupo(gid), als = alumnosDe(gid);
    var cols = [];
    als.forEach(function (a) { (AQD.d.notas[a.id] || []).forEach(function (n) { if (!cols.some(function (c) { return c.nombre === n.nombre; })) cols.push({ nombre: n.nombre, fecha: n.fecha }); }); });
    ((AQD.d.prEvaluaciones || {})[gid] || []).forEach(function (c) { if (!cols.some(function (x) { return x.nombre === c.nombre; })) cols.push(c); });
    cols.sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    function val(aid, c) { var n = (AQD.d.notas[aid] || []).filter(function (x) { return x.nombre === c; })[0]; return n && n.nota != null ? String(n.nota).replace('.', ',') : ''; }
    var cab = ['Alumno'].concat(cols.map(function (c) { return [esc(c.nombre) + '<small>' + esc(AQD.fecha(c.fecha, 'corta')) + '</small>', 'num pr-col'] })).concat([['Media', 'num']]);
    var filas = als.map(function (a) {
      return '<tr><td><span class="nombre">' + P.avatar(a, 'av-peq') + esc(a.nombre) + '</span></td>' + cols.map(function (c, i) { return '<td class="num"><input class="pin pr-nota-in" inputmode="decimal" data-a="' + a.id + '" data-c="' + i + '" value="' + val(a.id, c.nombre) + '" aria-label="' + esc(c.nombre) + ', ' + esc(a.corto) + '"></td>'; }).join('') + '<td class="num"><b data-media="' + a.id + '">' + num(mediaNotas(a.id), 1) + '</b></td></tr>';
    });
    filas.push('<tr class="pr-total"><td>Media del grupo</td>' + cols.map(function (c) { return '<td class="num">' + num(media(als.map(function (a) { var v = val(a.id, c.nombre); return v ? parseFloat(v.replace(',', '.')) : null; })), 1) + '</td>'; }).join('') + '<td class="num">' + num(media(als.map(function (a) { return mediaNotas(a.id); })), 1) + '</td></tr>');
    el.innerHTML = P.cab('Calificaciones', '2.º trimestre · escala de 0 a 10. Las familias ven las notas de las pruebas en su portal.', '<button type="button" class="pb pb-sec" data-acc="nueva">' + I('plus', 16) + 'Añadir evaluación</button>') +
      selectorGrupo('calificaciones', gid) + '<div class="mt-16"></div>' +
      P.panel(esc(g.nombre), als.length ? '<form id="pr-cal" novalidate>' + tabla(cab, filas, 'pr-cal') + '</form>' : P.vacio('Sin alumnos', '', 'users'), { sinPadding: true, sub: als.length + ' alumnos · ' + cols.length + ' evaluaciones', pie: als.length ? '<div class="fila-e"><span id="pr-cal-msg" class="peq gris" aria-live="polite">Usa coma o punto para los decimales.</span><button type="button" class="pb pb-pri" data-acc="guardar">' + I('save', 16) + 'Guardar cambios</button></div>' : '' });
    irDe(el);
    el.oninput = function (e) { if (e.target.classList.contains('pr-nota-in')) { e.target.classList.remove('err'); el.querySelector('#pr-cal-msg').textContent = 'Hay cambios sin guardar.'; } };
    el.onclick = function (e) {
      var b = e.target.closest('[data-acc]'); if (!b) return;
      if (b.dataset.acc === 'nueva') {
        P.dialogo('Añadir evaluación a ' + esc(g.nombre), '<div class="pf"><label for="pr-ev-n">Nombre</label><input id="pr-ev-n" placeholder="Unit 7 test"><span class="err pr-msg" id="pr-ev-err" hidden>' + I('circle-alert', 13) + 'Pon un nombre que no exista ya.</span></div><div class="pf"><label for="pr-ev-f">Fecha</label><input id="pr-ev-f" type="date" value="' + hoy() + '"></div>',
          [{ t: 'Cancelar' }, { t: 'Añadir columna', clase: 'pb-pri', accion: function (c, d) {
            var n = d.querySelector('#pr-ev-n').value.trim(), f = d.querySelector('#pr-ev-f').value || hoy();
            if (!n || cols.some(function (x) { return x.nombre.toLowerCase() === n.toLowerCase(); })) { d.querySelector('#pr-ev-err').hidden = false; return false; }
            AQD.guardar(function (dd) { dd.prEvaluaciones = dd.prEvaluaciones || {}; (dd.prEvaluaciones[gid] = dd.prEvaluaciones[gid] || []).push({ nombre: n, fecha: f }); });
            P.render();
          } }]);
      }
      if (b.dataset.acc === 'guardar') {
        var malas = 0, cambios = [];
        el.querySelectorAll('.pr-nota-in').forEach(function (inp) {
          var t = inp.value.trim().replace(',', '.'); if (t === '') { cambios.push([inp.dataset.a, +inp.dataset.c, null]); return; }
          var v = Number(t); if (isNaN(v) || v < 0 || v > 10) { inp.classList.add('err'); malas++; return; }
          cambios.push([inp.dataset.a, +inp.dataset.c, Math.round(v * 10) / 10]);
        });
        var m = el.querySelector('#pr-cal-msg');
        if (malas) { m.className = 'peq pr-error'; m.innerHTML = I('circle-alert', 14) + ' Revisa ' + malas + (malas === 1 ? ' nota' : ' notas') + ': deben ir de 0 a 10.'; return; }
        AQD.guardar(function (dd) {
          cambios.forEach(function (x) {
            var c = cols[x[1]], l = dd.notas[x[0]] = dd.notas[x[0]] || [], n = l.filter(function (y) { return y.nombre === c.nombre; })[0];
            if (x[2] == null) { if (n) l.splice(l.indexOf(n), 1); return; }
            if (n) n.nota = x[2]; else l.push({ nombre: c.nombre, fecha: c.fecha, nota: x[2] });
          });
        });
        P.render(); var m2 = el.querySelector('#pr-cal-msg'); if (m2) { m2.className = 'peq pr-ok'; m2.innerHTML = I('circle-check', 14) + ' Calificaciones guardadas.'; }
      }
    };
  });

  /* ================= Writing, Speaking y respuestas abiertas ================= */
  var RUB_W = [
    { k: 'content', t: 'Content', d: ['Contenido irrelevante; el lector no está informado.', 'Malinterpreta parte de la tarea; el lector apenas está informado.', 'Entre las bandas 1 y 3.', 'Omisiones o irrelevancias menores; el lector está informado en general.', 'Entre las bandas 3 y 5.', 'Todo es relevante; el lector está totalmente informado.'] },
    { k: 'communicative', t: 'Communicative Achievement', d: ['Por debajo de la banda 1.', 'Registro poco adecuado; ideas simples comunicadas con dificultad.', 'Entre las bandas 1 y 3.', 'Convenciones del género adecuadas; mantiene la atención del lector.', 'Entre las bandas 3 y 5.', 'Registro y convenciones muy bien usados; ideas directas y complejas.'] },
    { k: 'organisation', t: 'Organisation', d: ['Por debajo de la banda 1.', 'Conectado con conectores básicos y repetitivos.', 'Entre las bandas 1 y 3.', 'Bien organizado y coherente, con variedad de conectores.', 'Entre las bandas 3 y 5.', 'Organización muy clara con recursos de cohesión variados.'] },
    { k: 'language', t: 'Language', d: ['Por debajo de la banda 1.', 'Vocabulario y estructuras básicos; errores que dificultan.', 'Entre las bandas 1 y 3.', 'Variedad de vocabulario y estructuras; los errores no impiden entender.', 'Entre las bandas 3 y 5.', 'Vocabulario y gramática amplios y precisos; errores ocasionales.'] }
  ];
  var RUB_S = [{ k: 'gv', t: 'Grammar and Vocabulary' }, { k: 'dm', t: 'Discourse Management' }, { k: 'pr', t: 'Pronunciation' }, { k: 'ic', t: 'Interactive Communication' }, { k: 'ga', t: 'Global Achievement' }];
  var borrW = {};
  function escala(k, v, t) { return '<div class="pr-escala" role="group" aria-label="' + esc(t) + '">' + [0, 1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-k="' + k + '" data-v="' + n + '" aria-pressed="' + (v === n) + '">' + n + '</button>'; }).join('') + '</div>'; }
  function tabsCorr(act) { return '<nav class="pp-tabs" aria-label="Correcciones">' + [['correcciones', 'Writing'], ['correcciones/speaking', 'Speaking'], ['correcciones/abiertas', 'Respuestas abiertas']].map(function (t) { return '<a href="#/' + t[0] + '"' + (t[0] === act ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>'; }

  P.vista('profesor', 'correcciones', function (el, ctx) {
    var p1 = ctx.partes[1];
    if (p1 === 'speaking') return speaking(el);
    if (p1 === 'abiertas') return abiertas(el);
    if (p1) return corregirWriting(el, p1);
    var ws = writingsMios().sort(function (a, b) { return a.estado === b.estado ? (a.fecha < b.fecha ? 1 : -1) : a.estado === 'pendiente' ? -1 : 1; });
    var filas = ws.map(function (w) {
      var al = AQD.alumno(w.alumno), act = AQD.actividad(w.actividad);
      return '<tr><td><span class="nombre">' + P.avatar(al, 'av-peq') + esc(al.nombre) + '</span></td><td>' + esc(tituloAct(act)) + '<div class="gris peq">' + esc(AQD.grupo(al.grupo).nombre) + '</div></td><td>' + esc(AQD.relativa(w.fecha)) + '</td><td class="num">' + w.palabras + '</td>' +
        '<td>' + (w.estado === 'corregido' ? P.tag('Corregido · ' + w.total + '/20', 'ok') : P.tag('Por corregir', 'aviso')) + '</td><td class="num"><a class="pb ' + (w.estado === 'corregido' ? 'pb-sec' : 'pb-pri') + ' pb-peq" href="#/correcciones/' + w.id + '">' + (w.estado === 'corregido' ? 'Ver corrección' : 'Corregir') + '</a></td></tr>';
    });
    var pend = ws.filter(function (w) { return w.estado === 'pendiente'; }).length;
    el.innerHTML = P.cab('Writing y Speaking', pend ? pend + ' writings por corregir' : 'Todo corregido') + tabsCorr('correcciones') +
      P.panel('Entregas de Writing', filas.length ? tabla(['Alumno', 'Tarea', 'Entregado', ['Palabras', 'num'], 'Estado', ''], filas) : P.vacio('No hay entregas de Writing', 'Cuando tus alumnos entreguen un writing en AQ Learn aparecerá aquí.', 'pen-line'), { sinPadding: true, sub: 'Rúbrica de Cambridge English: cuatro criterios de 0 a 5' });
  });

  function corregirWriting(el, wid) {
    var w = AQD.d.writings.filter(function (x) { return x.id === wid; })[0];
    var al = w && AQD.alumno(w.alumno);
    if (!w || !esMio(al.grupo)) { el.innerHTML = volver('#/correcciones', 'Writing y Speaking') + P.msg('No encontramos esta entrega.', 'aviso'); return; }
    var act = AQD.actividad(w.actividad), hecho = w.estado === 'corregido';
    if (!borrW[wid]) borrW[wid] = { r: JSON.parse(JSON.stringify(w.rubrica || {})), c: w.comentario || '', fam: false, nota: true };
    var st = borrW[wid];
    function total() { return RUB_W.reduce(function (s, r) { return s + (st.r[r.k] || 0); }, 0); }
    function completa() { return RUB_W.every(function (r) { return st.r[r.k] != null; }); }
    function rub() {
      return RUB_W.map(function (r) { var v = st.r[r.k]; return '<div class="pr-crit"><div class="fila-e"><b>' + r.t + '</b><span class="cifra gris">' + (v == null ? '–' : v) + '/5</span></div>' + escala(r.k, v, r.t) + '<p class="peq gris">' + (v == null ? 'Elige una banda.' : 'Banda ' + v + ': ' + esc(r.d[v])) + '</p></div>'; }).join('') +
        '<div class="pr-total-rub"><span>Total</span><b>' + total() + '/20</b></div>';
    }
    var parrafos = esc(w.texto).split('\n\n').map(function (p) { return '<p>' + p + '</p>'; }).join('');
    el.innerHTML = volver('#/correcciones', 'Writing y Speaking') +
      P.cab(esc(tituloAct(act)), esc(al.nombre) + ' · ' + esc(AQD.grupo(al.grupo).nombre) + ' · entregado ' + esc(AQD.relativa(w.fecha)), hecho ? P.tag('Corregido y devuelto', 'ok') : P.tag('Por corregir', 'aviso')) +
      '<div class="pp-rejilla"><div class="c-7">' + P.panel('Texto del alumno', '<article class="pr-texto" lang="en">' + parrafos + '</article>', { sub: w.palabras + ' palabras · objetivo 140–190', accion: w.palabras < 140 || w.palabras > 190 ? P.tag('Fuera de extensión', 'aviso') : P.tag('Extensión correcta', 'ok') }) + '</div>' +
      '<div class="c-5 pp-pila"><section class="pp-panel"><header><div><h2>Rúbrica B2 First</h2><p>Writing Part 1 · Essay</p></div></header><div class="cuerpo" id="pr-rub">' + rub() + '</div></section>' +
      P.panel('Comentario para el alumno', '<div class="pf"><label for="pr-w-c" class="sr-only">Comentario</label><textarea id="pr-w-c" rows="6" lang="en" placeholder="Feedback in English for the student…">' + esc(st.c) + '</textarea></div>' +
        '<label class="fila peq mt-8"><input type="checkbox" id="pr-w-nota"' + (st.nota ? ' checked' : '') + (hecho ? ' disabled' : '') + '> Añadir a calificaciones como “Writing: essay” (total / 2)</label>' +
        '<label class="fila peq mt-8"><input type="checkbox" id="pr-w-fam"' + (st.fam ? ' checked' : '') + '> Compartir también el comentario con la familia</label>' +
        '<p class="pm pm-error pr-msg mt-8" id="pr-w-err" role="alert" hidden></p>',
        { pie: '<div class="fila" style="justify-content:flex-end"><button type="button" class="pb pb-sec" data-acc="borrador">Guardar borrador</button><button type="button" class="pb pb-pri" data-acc="devolver">' + I('send', 16) + (hecho ? 'Guardar cambios' : 'Guardar y devolver') + '</button></div>' }) +
      '</div></div>';
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { st.r[b.dataset.k] = +b.dataset.v; el.querySelector('#pr-rub').innerHTML = rub(); var f = el.querySelector('#pr-rub [data-k="' + b.dataset.k + '"][data-v="' + b.dataset.v + '"]'); f && f.focus(); return; }
      st.c = el.querySelector('#pr-w-c').value; st.fam = el.querySelector('#pr-w-fam').checked; st.nota = el.querySelector('#pr-w-nota').checked;
      if (b.dataset.acc === 'borrador') { AQD.guardar(function () { w.rubrica = st.r; w.comentario = st.c; }); var m = el.querySelector('#pr-w-err'); m.hidden = false; m.className = 'pm pm-ok pr-msg mt-8'; m.innerHTML = I('circle-check', 16) + '<div>Borrador guardado. El alumno todavía no lo ve.</div>'; return; }
      if (b.dataset.acc === 'devolver') {
        var er = el.querySelector('#pr-w-err');
        if (!completa()) { er.hidden = false; er.className = 'pm pm-error pr-msg mt-8'; er.innerHTML = I('circle-alert', 16) + '<div>Puntúa los cuatro criterios antes de devolver el writing.</div>'; return; }
        if (!st.c.trim()) { er.hidden = false; er.className = 'pm pm-error pr-msg mt-8'; er.innerHTML = I('circle-alert', 16) + '<div>Escribe un comentario para el alumno.</div>'; return; }
        var t = total(), primera = w.estado !== 'corregido';
        AQD.guardar(function (d) {
          var ww = d.writings.filter(function (x) { return x.id === wid; })[0];
          ww.rubrica = st.r; ww.total = t; ww.comentario = st.c.trim(); ww.estado = 'corregido'; ww.corregido = hoy(); ww.corrector = pid();
          if (primera && st.nota) { var l = d.notas[al.id] = d.notas[al.id] || []; if (!l.some(function (n) { return n.nombre === 'Writing: essay'; })) l.push({ nombre: 'Writing: essay', fecha: hoy(), nota: t / 2 }); }
          if (st.fam) d.comunicaciones.unshift({ id: uid('cm'), fecha: hoy(), de: pid(), para: al.familia, alumno: al.id, tipo: 'comentario', asunto: 'Writing corregido: ' + tituloAct(act), texto: st.c.trim(), leida: false, canal: 'portal' });
        });
        AQD.evento('aprendizaje', yo().nombre + ' ha corregido el writing de ' + al.nombre.split(' ').slice(0, 2).join(' ') + ' (' + t + '/20).', false);
        delete borrW[wid]; P.render();
        el.querySelector('.pp-cab').insertAdjacentHTML('afterend', P.msg('<b>Writing devuelto a ' + esc(al.corto) + '.</b> Lo verá en AQ Learn con la rúbrica y tu comentario.' + (st.fam ? ' La familia ha recibido el comentario en AQ Portal.' : ' La familia no recibe aviso.'), 'ok') + '<div class="mt-16"></div>');
      }
    };
  }

  var borrS = { r: {} };
  function speaking(el) {
    var gs = misGrupos(); if (!borrS.g || !esMio(borrS.g)) borrS = { g: (gs.filter(function (g) { return g.id === 'b2a'; })[0] || gs[0]).id, r: {}, parte: 'Part 3 · Collaborative task' };
    var als = alumnosDe(borrS.g); if (!borrS.a || !als.some(function (a) { return a.id === borrS.a; })) borrS.a = als[0] && als[0].id;
    var lista = (AQD.d.speaking || []).filter(function (s) { return esMio(s.grupo); }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    function rub() { return RUB_S.map(function (r) { return '<div class="pr-crit"><div class="fila-e"><b>' + r.t + '</b><span class="cifra gris">' + (borrS.r[r.k] == null ? '–' : borrS.r[r.k]) + '/5</span></div>' + escala(r.k, borrS.r[r.k], r.t) + '</div>'; }).join('') + '<div class="pr-total-rub"><span>Total</span><b>' + RUB_S.reduce(function (s, r) { return s + (borrS.r[r.k] || 0); }, 0) + '/25</b></div>'; }
    el.innerHTML = P.cab('Writing y Speaking', 'Evaluación de Speaking con la rúbrica de Cambridge English') + tabsCorr('correcciones/speaking') +
      '<div class="pp-rejilla"><div class="c-7 pp-pila">' +
      P.panel('Nueva evaluación', '<div class="pr-form3"><div class="pf"><label for="pr-s-g">Grupo</label><select id="pr-s-g">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === borrS.g ? ' selected' : '') + '>' + esc(g.nombre) + '</option>'; }).join('') + '</select></div>' +
        '<div class="pf"><label for="pr-s-a">Alumno</label><select id="pr-s-a">' + als.map(function (a) { return '<option value="' + a.id + '"' + (a.id === borrS.a ? ' selected' : '') + '>' + esc(a.nombre) + '</option>'; }).join('') + '</select></div>' +
        '<div class="pf"><label for="pr-s-p">Parte</label><select id="pr-s-p">' + ['Part 1 · Interview', 'Part 2 · Long turn', 'Part 3 · Collaborative task', 'Part 4 · Discussion'].map(function (x) { return '<option' + (x === borrS.parte ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div></div>' +
        '<div class="pr-audio mt-16"><button type="button" class="pa-icono" data-acc="play" aria-label="Reproducir la grabación">' + I(borrS.sonando ? 'pause' : 'play', 18) + '</button><div class="pr-onda" aria-hidden="true">' + Array.apply(null, Array(48)).map(function (_, i) { return '<i style="height:' + (20 + Math.round(sem(i + 3) * 70)) + '%"></i>'; }).join('') + '</div><span class="cifra gris peq">' + (borrS.sonando ? '0:12' : '0:00') + ' / 2:05</span>' + P.sim('Grabación simulada') + '</div>' +
        '<div class="pr-rub-s mt-16" id="pr-srub">' + rub() + '</div>' +
        '<div class="pf mt-16"><label for="pr-s-n">Notas para el alumno</label><textarea id="pr-s-n" rows="3" placeholder="Qué ha hecho bien y qué debe practicar">' + esc(borrS.n || '') + '</textarea></div>' +
        '<label class="fila peq mt-8"><input type="checkbox" id="pr-s-cal" checked> Añadir a calificaciones (total / 2,5)</label><p class="pm pm-error pr-msg mt-8" id="pr-s-err" role="alert" hidden></p>',
        { pie: '<div class="fila" style="justify-content:flex-end"><button type="button" class="pb pb-pri" data-acc="guardar">' + I('save', 16) + 'Guardar evaluación</button></div>' }) +
      '</div><div class="c-5">' + P.panel('Evaluaciones recientes', lista.length ? '<ul class="pp-lista">' + lista.map(function (s) { var a = AQD.alumno(s.alumno), t = Object.keys(s.criterios).reduce(function (x, k) { return x + s.criterios[k]; }, 0); return '<li style="align-items:flex-start">' + P.avatar(a, 'av-peq') + '<div><b class="neg">' + esc(a.nombre) + '</b><div class="meta">' + esc(s.parte) + ' · ' + esc(AQD.fecha(s.fecha, 'corta')) + '</div>' + (s.notas ? '<p class="peq mt-8">' + esc(s.notas) + '</p>' : '') + '</div><span class="der cifra neg">' + t + '/25</span></li>'; }).join('') + '</ul>' : P.vacio('Sin evaluaciones', '', 'mic'), { sinPadding: true }) + '</div></div>';
    el.onchange = function (e) {
      if (e.target.id === 'pr-s-g') { borrS.g = e.target.value; borrS.a = null; borrS.r = {}; P.render(); }
      if (e.target.id === 'pr-s-a') { borrS.a = e.target.value; }
      if (e.target.id === 'pr-s-p') { borrS.parte = e.target.value; }
    };
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k) { borrS.r[b.dataset.k] = +b.dataset.v; el.querySelector('#pr-srub').innerHTML = rub(); var f = el.querySelector('#pr-srub [data-k="' + b.dataset.k + '"][data-v="' + b.dataset.v + '"]'); f && f.focus(); return; }
      if (b.dataset.acc === 'play') { borrS.n = el.querySelector('#pr-s-n').value; borrS.sonando = !borrS.sonando; if (borrS.sonando) AQD.simulado('Reproducción de una grabación de ejemplo. En la versión final el alumno graba su respuesta en AQ Learn.'); P.render(); return; }
      if (b.dataset.acc === 'guardar') {
        var er = el.querySelector('#pr-s-err');
        if (!borrS.a) { er.hidden = false; er.innerHTML = I('circle-alert', 16) + '<div>Elige un alumno.</div>'; return; }
        if (!RUB_S.every(function (r) { return borrS.r[r.k] != null; })) { er.hidden = false; er.innerHTML = I('circle-alert', 16) + '<div>Puntúa los cinco criterios.</div>'; return; }
        var a = AQD.alumno(borrS.a), n = el.querySelector('#pr-s-n').value.trim(), cal = el.querySelector('#pr-s-cal').checked, t = RUB_S.reduce(function (s, r) { return s + borrS.r[r.k]; }, 0);
        AQD.guardar(function (d) {
          d.speaking = d.speaking || []; d.speaking.unshift({ id: uid('sp'), alumno: a.id, grupo: a.grupo, parte: borrS.parte, fecha: hoy(), de: pid(), criterios: JSON.parse(JSON.stringify(borrS.r)), notas: n });
          if (cal) { var l = d.notas[a.id] = d.notas[a.id] || []; var nom = 'Speaking ' + borrS.parte.split(' · ')[0]; var ex = l.filter(function (x) { return x.nombre === nom; })[0]; var v = Math.round(t / 2.5 * 10) / 10; if (ex) { ex.nota = v; ex.fecha = hoy(); } else l.push({ nombre: nom, fecha: hoy(), nota: v }); }
        });
        borrS.r = {}; borrS.n = ''; borrS.sonando = false; P.render();
        el.querySelector('.pp-tabs').insertAdjacentHTML('afterend', P.msg('Evaluación de ' + esc(a.corto) + ' guardada (' + t + '/25).' + (cal ? ' Añadida a calificaciones.' : ''), 'ok') + '<div class="mt-16"></div>');
      }
    };
  }

  function abiertas(el) {
    var items = [];
    entregasMias().forEach(function (e) {
      if (e.actividad !== 'act-cond' || !e.respuestas) return;
      AQD.CONDITIONALS.forEach(function (q) { if ((q.tipo === 'hueco' || q.tipo === 'transformacion') && (e.resultados[q.id] === false || (e.revisadas && e.revisadas[q.id]))) items.push({ e: e, q: q, rev: e.revisadas && e.revisadas[q.id] }); });
    });
    items.sort(function (a, b) { return !!a.rev === !!b.rev ? 0 : a.rev ? 1 : -1; });
    var pend = items.filter(function (x) { return !x.rev; }).length;
    el.innerHTML = P.cab('Writing y Speaking', 'Respuestas escritas que AQ Learn ha marcado como incorrectas') + tabsCorr('correcciones/abiertas') +
      P.msg('AQ Learn corrige solo las respuestas cerradas y las escritas que coinciden con las formas aceptadas. Aquí revisas las demás: si aceptas una, la nota del alumno y el seguimiento del grupo se actualizan.', 'info') + '<div class="mt-16"></div>' +
      P.panel('Conditionals Revision · ' + pend + ' por revisar', items.length ? '<ul class="pp-lista">' + items.map(function (x) {
        var al = AQD.alumno(x.e.alumno);
        return '<li class="pr-abierta" style="align-items:flex-start">' + P.avatar(al, 'av-peq') + '<div style="min-width:0"><b class="neg">' + esc(al.nombre) + '</b><div class="meta" lang="en">' + esc(x.q.enunciado) + (x.q.pista ? ' · ' + esc(x.q.pista) : '') + '</div>' +
          '<div class="pr-resp"><span><small>Respuesta</small><b lang="en">' + esc(x.e.respuestas[x.q.id]) + '</b></span><span><small>Esperada</small><b lang="en">' + esc(x.q.correctas[0].replace(/\bi\b/g, 'I')) + '</b></span></div></div>' +
          '<div class="der">' + (x.rev ? (x.rev === 'aceptada' ? P.tag('Aceptada', 'ok') : P.tag('Incorrecta', 'neutro')) : '<button type="button" class="pb pb-sec pb-peq" data-e="' + x.e.id + '" data-q="' + x.q.id + '" data-r="mantenida">Incorrecta</button><button type="button" class="pb pb-osc pb-peq" data-e="' + x.e.id + '" data-q="' + x.q.id + '" data-r="aceptada">Aceptar</button>') + '</div></li>';
      }).join('') + '</ul>' : P.vacio('Nada por revisar', '', 'circle-check'), { sinPadding: true, accion: '<a href="learn.html#/studio/resultados/act-cond">Resultados ' + I('external-link', 13) + '</a>' });
    el.onclick = function (ev) {
      var b = ev.target.closest('[data-r]'); if (!b) return;
      AQD.guardar(function (d) {
        var e = d.entregas.filter(function (x) { return x.id === b.dataset.e; })[0]; if (!e) return;
        e.revisadas = e.revisadas || {}; e.revisadas[b.dataset.q] = b.dataset.r;
        if (b.dataset.r === 'aceptada' && !e.resultados[b.dataset.q]) { e.resultados[b.dataset.q] = true; e.aciertos++; }
      });
      P.render();
    };
  }

  /* ================= Informes trimestrales ================= */
  var TRIM = '2.º trimestre';
  function informeDe(aid) { return AQD.d.informes.filter(function (i) { return i.alumno === aid && i.trimestre === TRIM; })[0] || null; }
  var DESTREZAS = ['Reading', 'Use of English', 'Writing', 'Listening', 'Speaking'];
  var VALOR = ['Muy bien', 'Bien', 'A reforzar'];
  P.vista('profesor', 'informes', function (el, ctx) {
    if (ctx.partes[1]) return editorInforme(el, ctx.partes[1]);
    var gs = misGrupos(), filtro = ctx.partes[1];
    var filas = [], n = { pub: 0, bor: 0, sin: 0 };
    gs.forEach(function (g) {
      alumnosDe(g.id).forEach(function (a) {
        var i = informeDe(a.id); if (!i) n.sin++; else if (i.estado === 'publicado') n.pub++; else n.bor++;
        filas.push('<tr><td><span class="nombre">' + P.avatar(a, 'av-peq') + esc(a.nombre) + '</span></td><td>' + esc(g.nombre) + '</td><td>' + (!i ? P.tag('Sin empezar', 'neutro') : i.estado === 'publicado' ? P.tag('Publicado ' + AQD.fecha(i.fecha, 'corta'), 'ok') : P.tag('Borrador', 'aviso')) + '</td><td class="num"><a class="pb ' + (i && i.estado === 'borrador' ? 'pb-pri' : 'pb-sec') + ' pb-peq" href="#/informes/' + a.id + '">' + (!i ? 'Empezar' : i.estado === 'publicado' ? 'Ver' : 'Continuar') + '</a></td></tr>');
      });
    });
    el.innerHTML = P.cab('Informes trimestrales', TRIM + ' · se publican para las familias antes del 26 de marzo') +
      P.kpis([{ t: 'Publicados', v: n.pub }, { t: 'En borrador', v: n.bor }, { t: 'Sin empezar', v: n.sin }]) + '<div class="mt-24"></div>' +
      P.panel('Alumnos', tabla(['Alumno', 'Grupo', 'Estado', ''], filas), { sinPadding: true, sub: 'Cada informe lo revisa y publica su profesora. La familia lo ve en AQ Portal al publicarlo.' });
  });

  function generarTexto(a) {
    var as = asistenciaDe(a), m = mediaNotas(a.id), e = AQD.entregaDe('act-cond', a.id), sims = AQD.d.simulacros.filter(function (s) { return s.alumno === a.id; }), pr = prepDe(a.id), g = AQD.grupo(a.grupo);
    var t = [];
    t.push(a.corto + ' ha tenido un segundo trimestre ' + (m != null && m >= 7.5 ? 'muy constante' : m != null && m >= 6 ? 'constante' : 'con altibajos') + ' en ' + g.nombre + '. ' + (as.pct != null ? 'Ha asistido al ' + as.pct + ' % de las clases registradas' : 'Su asistencia ha sido regular') + (m != null ? ' y su media en las pruebas del trimestre es de ' + num(m, 1) + '.' : '.'));
    if (sims.length > 1) {
      var p0 = mediaPartes(sims[0].partes), p1 = mediaPartes(sims[sims.length - 1].partes), ult = sims[sims.length - 1].partes;
      var orden = Object.keys(ult).sort(function (x, y) { return ult[y] - ult[x]; });
      t.push('En los simulacros de ' + sims[0].examen + ' (puntuaciones orientativas, no oficiales) ha pasado de ' + p0 + ' a ' + p1 + ' puntos de media en la Cambridge English Scale. Sus partes más sólidas son ' + PARTES[orden[0]] + ' y ' + PARTES[orden[1]] + ', y la que más conviene trabajar es ' + PARTES[orden[orden.length - 1]] + '.');
    } else if (pr) {
      var o = Object.keys(pr.partes).sort(function (x, y) { return pr.partes[y] - pr.partes[x]; });
      t.push('En la práctica de ' + g.examen + ' destaca en ' + PARTES[o[0]] + ' y debe seguir trabajando ' + PARTES[o[o.length - 1]] + ' (puntuaciones orientativas).');
    }
    if (e) {
      var fl = AQD.CONDITIONALS.filter(function (q) { return !e.resultados[q.id]; }).map(function (q) { return AQD.CONCEPTOS_COND[q.concepto]; });
      fl = fl.filter(function (x, i) { return fl.indexOf(x) === i; });
      t.push('En la última actividad de conditionals ha acertado ' + e.aciertos + ' de ' + e.total + (fl.length ? '; le conviene repasar ' + fl.join(' y ').toLowerCase() + '.' : ', sin fallos.'));
    }
    t.push('Para el tercer trimestre le propongo mantener el ritmo de práctica en AQ Learn y preparar con calma el simulacro de la semana del 22 de marzo.');
    return t.join('\n\n');
  }

  var borrI = {};
  function editorInforme(el, aid) {
    var a = AQD.alumno(aid);
    if (!a || !esMio(a.grupo)) { el.innerHTML = volver('#/informes', 'Informes') + P.msg('Este alumno no está en tus grupos.', 'aviso'); return; }
    var i = informeDe(aid), g = AQD.grupo(a.grupo), as = asistenciaDe(a), m = mediaNotas(aid), pr = prepDe(aid), sims = AQD.d.simulacros.filter(function (s) { return s.alumno === aid; });
    var pub = i && i.estado === 'publicado';
    if (!borrI[aid]) borrI[aid] = { t: i ? i.texto || '' : '', d: i && i.destrezas ? JSON.parse(JSON.stringify(i.destrezas)) : {}, asistido: i && i.asistido };
    var st = borrI[aid];
    var anterior = AQD.d.informes.filter(function (x) { return x.alumno === aid && x.trimestre !== TRIM && x.estado === 'publicado'; })[0];
    var datos = '<dl class="pr-dl pr-dl-1"><div><dt>Asistencia</dt><dd>' + (as.pct == null ? '–' : as.pct + ' % · ' + as.ses.length + ' sesiones') + '</dd></div><div><dt>Media del trimestre</dt><dd>' + num(m, 1) + ' · ' + notasDe(aid).length + ' pruebas</dd></div>' +
      (sims.length ? '<div><dt>Simulacros (orientativo)</dt><dd>' + sims.map(function (s) { return mediaPartes(s.partes); }).join(' → ') + '</dd></div>' : pr ? '<div><dt>Práctica Cambridge</dt><dd>' + mediaPartes(pr.partes) + ' (orientativo)</dd></div>' : '') +
      (AQD.entregaDe('act-cond', aid) ? '<div><dt>Conditionals Revision</dt><dd>' + AQD.entregaDe('act-cond', aid).aciertos + '/10</dd></div>' : '') +
      '<div><dt>Comentarios compartidos</dt><dd>' + AQD.d.comunicaciones.filter(function (c) { return c.alumno === aid && c.tipo === 'comentario'; }).length + '</dd></div></dl>' +
      (anterior ? '<h3 class="pr-h3">Informe del ' + esc(anterior.trimestre) + '</h3><p class="peq gris mt-8">' + esc(anterior.texto) + '</p>' : '');
    el.innerHTML = volver('#/informes', 'Informes trimestrales') +
      P.cab('Informe del ' + TRIM, esc(a.nombre) + ' · ' + esc(g.nombre), pub ? P.tag('Publicado el ' + AQD.fecha(i.fecha), 'ok') : P.tag(i ? 'Borrador' : 'Sin empezar', i ? 'aviso' : 'neutro')) +
      '<div class="pp-rejilla"><div class="c-8 pp-pila">' +
      P.panel('Valoración por destrezas', '<div class="pr-destrezas">' + DESTREZAS.map(function (d) { return '<div class="fila-e"><span class="neg">' + d + '</span><div class="pp-seg" role="group" aria-label="' + d + '">' + VALOR.map(function (v) { return '<button type="button" data-d="' + d + '" data-v="' + v + '" aria-pressed="' + (st.d[d] === v) + '"' + (pub ? ' disabled' : '') + '>' + v + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>') +
      P.panel('Texto del informe', '<div class="fila-e" style="margin-bottom:10px"><span class="peq gris">' + (st.asistido ? 'Borrador compuesto a partir de los datos. Revísalo y edítalo antes de publicar.' : 'Escribe el texto o genera un borrador con los datos del alumno.') + '</span>' + (pub ? '' : '<button type="button" class="pb pb-sec pb-peq" data-acc="generar">' + I('sparkles', 15) + 'Generar borrador</button>') + '</div>' +
        '<div class="pf"><label for="pr-inf-t" class="sr-only">Texto del informe</label><textarea id="pr-inf-t" rows="12"' + (pub ? ' readonly' : '') + '>' + esc(st.t) + '</textarea></div>' +
        '<p class="mt-8">' + P.sim('Borrador asistido simulado: se compone con plantillas a partir de los datos, no usa IA') + '</p><p class="pm pm-error pr-msg mt-8" id="pr-inf-err" role="alert" hidden></p>',
        { pie: pub ? '<p class="peq gris">La familia ya puede verlo en AQ Portal.</p>' : '<div class="fila" style="justify-content:flex-end"><button type="button" class="pb pb-sec" data-acc="guardar">Guardar borrador</button><button type="button" class="pb pb-pri" data-acc="publicar">' + I('send', 16) + 'Publicar para la familia</button></div>' }) +
      '</div><div class="c-4">' + P.panel('Datos del trimestre', datos, { sub: 'Salen de asistencia, calificaciones y AQ Learn' }) + '</div></div>';
    function leer() { var x = el.querySelector('#pr-inf-t'); if (x) st.t = x.value; }
    function guardar(estado) {
      AQD.guardar(function (d) {
        var x = d.informes.filter(function (y) { return y.alumno === aid && y.trimestre === TRIM; })[0];
        if (!x) { x = { id: 'inf-' + aid + '-2', alumno: aid, trimestre: TRIM, autor: pid() }; d.informes.unshift(x); }
        x.texto = st.t.trim(); x.destrezas = st.d; x.estado = estado; x.asistido = !!st.asistido; if (estado === 'publicado') x.fecha = hoy();
        if (estado === 'publicado') d.comunicaciones.unshift({ id: uid('cm'), fecha: hoy(), de: pid(), para: a.familia, alumno: aid, tipo: 'informe', asunto: 'Informe del ' + TRIM + ' de ' + a.corto, texto: 'Ya puedes leer el informe del ' + TRIM + ' de ' + a.corto + ' en el apartado Progreso.', leida: false, canal: 'portal' });
      });
    }
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; leer();
      if (b.dataset.d) { st.d[b.dataset.d] = b.dataset.v; el.querySelectorAll('[data-d="' + b.dataset.d + '"]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.v === b.dataset.v); }); return; }
      if (b.dataset.acc === 'generar') {
        var hacer = function () { st.t = generarTexto(a); st.asistido = true; if (!Object.keys(st.d).length && (sims.length || pr)) { var p = sims.length ? sims[sims.length - 1].partes : pr.partes; var map = { Reading: p.reading, 'Use of English': p.use, Writing: p.writing, Listening: p.listening, Speaking: p.speaking }; var md = media(Object.keys(map).map(function (k) { return map[k]; })); DESTREZAS.forEach(function (k) { st.d[k] = map[k] >= md + 3 ? 'Muy bien' : map[k] <= md - 3 ? 'A reforzar' : 'Bien'; }); } P.render(); };
        if (st.t.trim()) P.dialogo('Sustituir el texto', '<p>Ya hay texto en el informe. Si generas un borrador nuevo, se sustituye.</p>', [{ t: 'Cancelar' }, { t: 'Sustituir', clase: 'pb-pri', accion: hacer }]); else hacer();
        return;
      }
      var er = el.querySelector('#pr-inf-err');
      if (b.dataset.acc === 'guardar') { guardar('borrador'); er.hidden = false; er.className = 'pm pm-ok pr-msg mt-8'; er.innerHTML = I('circle-check', 16) + '<div>Borrador guardado. La familia todavía no lo ve.</div>'; return; }
      if (b.dataset.acc === 'publicar') {
        if (st.t.trim().length < 60) { er.hidden = false; er.className = 'pm pm-error pr-msg mt-8'; er.innerHTML = I('circle-alert', 16) + '<div>El informe es demasiado corto para publicarlo.</div>'; return; }
        if (DESTREZAS.some(function (k) { return !st.d[k]; })) { er.hidden = false; er.className = 'pm pm-error pr-msg mt-8'; er.innerHTML = I('circle-alert', 16) + '<div>Valora las cinco destrezas antes de publicar.</div>'; return; }
        P.dialogo('Publicar el informe', '<p>' + esc(tutor(a)) + ' podrá leer el informe del ' + TRIM + ' de ' + esc(a.corto) + ' en AQ Portal y recibirá un aviso. Después de publicarlo solo dirección puede retirarlo.</p>', [{ t: 'Revisar otra vez' }, { t: 'Publicar', clase: 'pb-pri', accion: function () {
          guardar('publicado'); AQD.evento('informes', yo().nombre + ' ha publicado el informe del ' + TRIM + ' de ' + a.nombre.split(' ').slice(0, 2).join(' ') + '.', false);
          AQD.simulado('Aviso por correo a ' + tutor(a) + ': informe trimestral disponible'); delete borrI[aid]; P.render();
        } }]);
      }
    };
  }

  /* ================= Rendimiento ================= */
  P.vista('profesor', 'rendimiento', function (el, ctx) {
    var gid = ctx.partes[1] || (esMio('b2a') ? 'b2a' : (misGrupos().filter(function (g) { return todasActividades().some(function (a) { return a.grupo === g.id; }); })[0] || misGrupos()[0] || {}).id);
    if (!esMio(gid)) return noMio(el);
    var g = AQD.grupo(gid), als = alumnosDe(gid), acts = todasActividades().filter(function (a) { return a.grupo === gid; });
    var tieneCond = acts.some(function (a) { return a.id === 'act-cond'; });
    var cc = tieneCond ? AQD.conceptosCond(gid) : {};
    var conceptos = Object.keys(AQD.CONCEPTOS_COND).filter(function (k) { return cc[k] != null; }).map(function (k) { return { k: k, t: AQD.CONCEPTOS_COND[k], v: cc[k] }; }).sort(function (a, b) { return a.v - b.v; });
    var entCond = tieneCond ? AQD.entregasDe('act-cond').filter(function (e) { var x = AQD.alumno(e.alumno); return x && x.grupo === gid; }) : [];
    var concH = conceptos.length ? '<ul class="pr-conceptos">' + conceptos.map(function (c) {
      var est = c.v < 60 ? ['A repasar', 'error', 'rojo'] : c.v < 75 ? ['Reforzar', 'aviso', 'aviso'] : ['Consolidado', 'ok', 'ok'];
      return '<li><div class="fila-e"><b>' + esc(c.t) + '</b><span class="fila"><span class="cifra neg">' + c.v + ' %</span>' + P.tag(est[0], est[1]) + '</span></div>' + P.barra(c.v, est[2]) +
        (c.v < 60 ? '<div class="pr-repaso"><p class="peq">' + I('lightbulb', 14) + ' Es el concepto con más fallos del grupo. Conviene repasarlo en clase y asignar práctica específica.</p><a class="pb pb-pri pb-peq" href="learn.html#/studio/resultados/act-cond">' + I('target', 15) + 'Asignar repaso</a></div>' : '') + '</li>';
    }).join('') + '</ul><p class="peq gris mt-16">Calculado con ' + entCond.length + ' entregas de Conditionals Revision en AQ Learn.</p>' : P.vacio('Aún no hay resultados por concepto', 'Cuando el grupo complete actividades de AQ Learn verás aquí qué conceptos fallan más.', 'chart-column');

    var filasAct = acts.map(function (a) {
      var ents = AQD.entregasDe(a.id).filter(function (e) { var x = AQD.alumno(e.alumno); return x && x.grupo === gid; });
      var m = a.media != null ? a.media : ents.length ? Math.round(media(ents.map(pctEnt))) : null;
      var n = a.tipo === 'Writing' ? AQD.d.writings.filter(function (w) { return w.actividad === a.id; }).length : ents.length;
      return '<tr><td><b class="neg">' + esc(tituloAct(a)) + '</b><div class="gris peq">' + esc(a.tipo || '') + (a.unidad ? ' · ' + esc(a.unidad) : '') + '</div></td><td class="num">' + (!n && a.media != null ? '<span class="gris">–</span>' : n + '/' + als.length) + '</td><td style="min-width:140px">' + (m != null ? '<div class="fila">' + P.barra(m, m < 60 ? 'rojo' : m < 75 ? 'aviso' : 'ok') + '<span class="cifra neg">' + m + ' %</span></div>' : '<span class="gris">–</span>') + '</td><td>' + (a.estado === 'cerrada' ? P.tag('Cerrada', 'neutro') : P.tag('Abierta', 'ok')) + '</td></tr>';
    });
    var filasAl = als.map(function (a) {
      var e = tieneCond ? AQD.entregaDe('act-cond', a.id) : null, as = asistenciaDe(a).pct, m = mediaNotas(a.id), pr = prepDe(a.id);
      var fl = e ? AQD.CONDITIONALS.filter(function (q) { return !e.resultados[q.id]; }).map(function (q) { return q.concepto; }) : [];
      var peor = fl.length ? AQD.CONCEPTOS_COND[fl.sort(function (x, y) { return fl.filter(function (z) { return z === y; }).length - fl.filter(function (z) { return z === x; }).length; })[0]] : null;
      return '<tr><td><a class="nombre pr-sin" href="#/grupos/' + gid + '/alumno/' + a.id + '">' + P.avatar(a, 'av-peq') + esc(a.nombre) + '</a></td>' + (tieneCond ? '<td class="num">' + (e ? pctEnt(e) + ' %' : '<span class="gris">Sin entregar</span>') + '</td><td>' + (peor ? esc(peor) : e ? '<span class="gris">Sin fallos</span>' : '–') + '</td>' : '') + '<td class="num">' + num(m, 1) + '</td><td class="num">' + (as == null ? '–' : as + ' %') + '</td>' + (gid === 'b2a' ? '<td class="num">' + (pr ? mediaPartes(pr.partes) : '–') + '</td>' : '') + '</tr>';
    });
    var cabAl = ['Alumno'].concat(tieneCond ? [['Conditionals', 'num'], 'Repasar'] : []).concat([['Media', 'num'], ['Asistencia', 'num']]).concat(gid === 'b2a' ? [['Cambridge', 'num']] : []);

    var exam = '';
    if (gid === 'b2a') {
      var preps = als.map(function (a) { return { a: a, p: prepDe(a.id) }; }).filter(function (x) { return x.p; });
      var medP = {}; Object.keys(PARTES).forEach(function (k) { medP[k] = Math.round(media(preps.map(function (x) { return x.p.partes[k]; }))); });
      var ins = AQD.d.inscripciones.filter(function (x) { var y = AQD.alumno(x.alumno); return y && y.grupo === gid; });
      exam = '<div class="mt-24"></div>' + P.panel('Exámenes de Cambridge', '<div class="pr-examen"><div><h3>Práctica en AQ Learn <span class="pt pt-info">' + I('info', 13) + 'Orientativo</span></h3><p class="peq gris mt-8">Media del grupo por parte en la Cambridge English Scale. B2 empieza en 160. No son resultados oficiales ni anticipan la nota del examen.</p>' +
        '<ul class="pr-escala-c" aria-label="Media del grupo por parte">' + Object.keys(PARTES).map(function (k) { var v = medP[k], x = Math.max(0, Math.min(100, (v - 140) / 50 * 100)); return '<li><span>' + PARTES[k] + '</span><div class="pr-eje"><i class="pr-ref" style="left:40%"></i><b class="' + (v < 160 ? 'bajo' : '') + '" style="width:' + x + '%"></b></div><span class="cifra neg">' + v + '</span>' + (v < 160 ? P.tag('Por debajo de B2', 'aviso') : P.tag('Nivel B2', 'ok')) + '</li>'; }).join('') + '</ul><div class="pr-eje-leyenda"><span>140</span><span>160 · B2</span><span>180 · C1</span><span>190</span></div></div>' +
        '<div><h3>Resultados oficiales</h3><p class="peq gris mt-8">Convocatoria de junio de 2027. Cambridge publica los resultados unas semanas después del examen; aparecerán aquí y en el portal de cada familia.</p>' +
        (ins.length ? '<ul class="pp-lista pr-compacta mt-8">' + ins.map(function (x) { var y = AQD.alumno(x.alumno); return '<li><span>' + esc(y.nombre) + '</span><span class="der">' + P.tag(x.estado === 'confirmada' ? 'Inscrita' : 'Inscripción pendiente', x.estado === 'confirmada' ? 'ok' : 'aviso') + '</span></li>'; }).join('') + '</ul>' : '') + '<p class="peq mt-8">' + P.tag('Sin resultados oficiales todavía', 'neutro') + '</p></div></div>');
    }

    var mediaAct = media(acts.map(function (a) { var ents = AQD.entregasDe(a.id).filter(function (e) { var x = AQD.alumno(e.alumno); return x && x.grupo === gid; }); return a.media != null ? a.media : ents.length ? media(ents.map(pctEnt)) : null; }));
    el.innerHTML = P.cab('Rendimiento', 'Resultados de AQ Learn, calificaciones y asistencia de cada grupo') + selectorGrupo('rendimiento', gid) + '<div class="mt-16"></div>' +
      P.kpis([{ t: 'Media en actividades', v: mediaAct == null ? '–' : Math.round(mediaAct) + ' %' }, tieneCond ? { t: 'Entregas de Conditionals', v: entCond.length + '/' + als.length } : { t: 'Actividades asignadas', v: acts.length }, { t: 'Media del trimestre', v: num(media(als.map(function (a) { return mediaNotas(a.id); })), 1) }, { t: 'Asistencia', v: asistenciaGrupo(gid) == null ? '–' : asistenciaGrupo(gid) + ' %' }]) +
      '<div class="pp-rejilla mt-24"><div class="c-5">' + P.panel('Conceptos a repasar', concH, { sub: tieneCond ? 'Conditionals Revision · % de acierto por concepto' : esc(g.nombre) }) + '</div>' +
      '<div class="c-7 pp-pila">' + P.panel('Resultados por actividad', acts.length ? tabla(['Actividad', ['Entregas', 'num'], 'Media', 'Estado'], filasAct) : P.vacio('Sin actividades', '', 'book-open'), { sinPadding: true }) +
      P.panel('Por alumno', tabla(cabAl, filasAl), { sinPadding: true, sub: 'Rendimiento individual' }) + '</div></div>' + exam;
    irDe(el);
  });

  /* ================= Comunicaciones ================= */
  P.vista('profesor', 'comunicaciones', function (el, ctx) {
    var nueva = ctx.partes[1] === 'nueva', pre = ctx.partes[2], gs = misGrupos();
    var mias = AQD.d.comunicaciones.filter(function (c) { return c.de === pid(); });
    var envios = [], vistos = {};
    mias.forEach(function (c) {
      var k = c.envio || c.id; if (vistos[k]) { vistos[k].n++; if (c.leida) vistos[k].leidas++; return; }
      vistos[k] = { c: c, n: 1, leidas: c.leida ? 1 : 0 }; envios.push(vistos[k]);
    });
    envios.sort(function (a, b) { return a.c.fecha < b.c.fecha ? 1 : -1; });
    var TIPO = { comentario: ['Comentario', 'info'], asistencia: ['Asistencia', 'error'], informe: ['Informe', 'ok'], aviso: ['Aviso de clase', 'neutro'], incidencia: ['Incidencia', 'aviso'], recordatorio: ['Recordatorio', 'neutro'] };
    var filas = envios.map(function (x) {
      var c = x.c, al = c.alumno && AQD.alumno(c.alumno), f = AQD.familia(c.para), tp = TIPO[c.tipo] || [c.tipo, 'neutro'];
      var para = c.grupo ? 'Familias de ' + AQD.grupo(c.grupo).nombre + ' (' + x.n + ')' : f ? f.tutor + (al && f.tutor.indexOf('Familia') !== 0 ? ' · ' + al.corto : '') : c.para;
      return '<tr><td><b class="neg">' + esc(c.asunto) + '</b><div class="gris peq pr-recorte">' + esc(c.texto) + '</div></td><td>' + esc(para) + '</td><td>' + P.tag(tp[0], tp[1]) + '</td><td>' + esc(AQD.fecha(c.fecha, 'corta')) + '</td><td>' + (x.n > 1 ? '<span class="cifra">' + x.leidas + '/' + x.n + '</span> <span class="gris peq">leídos</span>' : c.leida ? P.tag('Leído', 'ok') : P.tag('No leído', 'neutro')) + '</td></tr>';
    });
    var destOps = gs.map(function (g) { return '<option value="g:' + g.id + '"' + (g.id === pre ? ' selected' : '') + '>Todas las familias de ' + esc(g.nombre) + ' (' + alumnosDe(g.id).length + ')</option>'; }).join('') +
      gs.map(function (g) { return '<optgroup label="' + esc(g.nombre) + '">' + alumnosDe(g.id).map(function (a) { return '<option value="a:' + a.id + '">' + esc(tutor(a)) + ' · ' + esc(a.corto) + '</option>'; }).join('') + '</optgroup>'; }).join('');
    var form = P.panel('Nuevo mensaje', '<form id="pr-msg" class="pp-pila" style="gap:14px" novalidate>' +
      '<div class="pr-form2"><div class="pf"><label for="pr-m-d">Para</label><select id="pr-m-d">' + destOps + '</select></div><div class="pf"><label for="pr-m-t">Tipo</label><select id="pr-m-t"><option value="aviso">Aviso de clase</option><option value="recordatorio">Recordatorio</option><option value="comentario">Comentario</option></select></div></div>' +
      '<div class="pf"><label for="pr-m-a">Asunto</label><input id="pr-m-a" maxlength="90"></div><div class="pf"><label for="pr-m-x">Mensaje</label><textarea id="pr-m-x" rows="6"></textarea></div>' +
      '<label class="fila peq"><input type="checkbox" id="pr-m-c" checked> Enviar también una copia por correo ' + P.sim('Correo simulado') + '</label><p class="pm pm-error pr-msg" id="pr-m-err" role="alert" hidden></p></form>',
      { pie: '<div class="fila" style="justify-content:flex-end"><a class="pb pb-sec" href="#/comunicaciones">Cancelar</a><button type="button" class="pb pb-pri" data-acc="enviar">' + I('send', 16) + 'Enviar por AQ Portal</button></div>' });
    var nota = P.panel('Qué reciben las familias', '<ul class="pr-reglas"><li>' + I('message-square', 16) + '<div><b>Lo que envías desde aquí</b><p>Mensajes al grupo o a una familia.</p></div></li><li>' + I('user-check', 16) + '<div><b>Avisos de asistencia</b><p>Ausencias sin justificar, según las reglas del centro.</p></div></li><li>' + I('file-text', 16) + '<div><b>Comentarios e informes</b><p>Los que compartes o publicas desde la ficha o Informes.</p></div></li><li>' + I('book-open', 16) + '<div><b>Los ejercicios no generan avisos</b><p>Los resultados de AQ Learn los ves tú; la familia ve el progreso general en su portal.</p></div></li></ul>');
    el.innerHTML = P.cab('Comunicaciones', 'Mensajes a las familias de tus grupos', nueva ? '' : '<a class="pb pb-pri" href="#/comunicaciones/nueva">' + I('plus', 16) + 'Nuevo mensaje</a>') +
      '<div class="pp-rejilla"><div class="c-8 pp-pila">' + (nueva ? form : '') +
      P.panel('Enviados', filas.length ? tabla(['Mensaje', 'Para', 'Tipo', 'Fecha', 'Lectura'], filas) : P.vacio('Sin mensajes enviados', '', 'send'), { sinPadding: true }) +
      '</div><div class="c-4">' + nota + '</div></div>';
    el.onclick = function (e) {
      var b = e.target.closest('[data-acc="enviar"]'); if (!b) return;
      var d = el.querySelector('#pr-m-d').value, tipo = el.querySelector('#pr-m-t').value, as = el.querySelector('#pr-m-a').value.trim(), tx = el.querySelector('#pr-m-x').value.trim(), cor = el.querySelector('#pr-m-c').checked;
      var er = el.querySelector('#pr-m-err');
      if (!as || !tx) { er.hidden = false; er.innerHTML = I('circle-alert', 16) + '<div>' + (!as ? 'Pon un asunto.' : 'Escribe el mensaje.') + '</div>'; return; }
      var p = d.split(':'), dest = p[0] === 'g' ? alumnosDe(p[1]) : [AQD.alumno(p[1])], envio = uid('env');
      var fams = []; dest.forEach(function (a) { if (fams.indexOf(a.familia) === -1) fams.push(a.familia); });
      AQD.guardar(function (dd) {
        fams.forEach(function (fid) { var a = dest.filter(function (x) { return x.familia === fid; })[0]; dd.comunicaciones.unshift({ id: uid('cm'), envio: p[0] === 'g' ? envio : undefined, grupo: p[0] === 'g' ? p[1] : undefined, fecha: hoy(), de: pid(), para: fid, alumno: p[0] === 'a' ? a.id : undefined, tipo: tipo, asunto: as, texto: tx, leida: false, canal: 'portal' }); });
      });
      if (cor) AQD.simulado('Copia por correo enviada a ' + (fams.length === 1 ? tutor(dest[0]) : fams.length + ' familias'));
      P.ir('comunicaciones');
      setTimeout(function () { var c = document.querySelector('#pa-contenido .pp-cab'); if (c) c.insertAdjacentHTML('afterend', P.msg('Mensaje enviado a ' + (fams.length === 1 ? esc(tutor(dest[0])) : fams.length + ' familias') + ' por AQ Portal.', 'ok') + '<div class="mt-16"></div>'); }, 30);
    };
  });

  /* ================= Incidencias ================= */
  var filtroInc = 'abierta';
  P.vista('profesor', 'incidencias', function (el) {
    var l = incidenciasMias().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var vis = filtroInc === 'todas' ? l : l.filter(function (i) { return i.estado === filtroInc; });
    var filas = vis.map(function (i) {
      var a = AQD.alumno(i.alumno), g = AQD.grupo(i.grupo), avis = AQD.d.comunicaciones.some(function (c) { return c.alumno === i.alumno && ((i.sesion && c.sesion === i.sesion) || (c.tipo === 'incidencia' && c.fecha === i.fecha)); });
      return '<tr><td>' + esc(AQD.fecha(i.fecha, 'corta')) + '</td><td>' + (a ? '<a class="nombre pr-sin" href="#/grupos/' + a.grupo + '/alumno/' + a.id + '">' + P.avatar(a, 'av-peq') + esc(a.nombre) + '</a>' : '–') + '<div class="gris peq" style="margin-left:36px">' + esc(g ? g.nombre : '') + '</div></td><td><b class="neg">' + esc(i.tipo.charAt(0).toUpperCase() + i.tipo.slice(1)) + '</b><div class="gris peq">' + esc(i.texto) + '</div></td>' +
        '<td>' + (avis ? P.tag('Familia avisada', 'info') : '<span class="gris peq">Sin aviso</span>') + '</td><td>' + (i.estado === 'abierta' ? P.tag('Abierta', 'aviso') : P.tag('Cerrada', 'neutro')) + '</td><td class="num">' + (i.estado === 'abierta' ? '<button type="button" class="pb pb-sec pb-peq" data-cerrar="' + i.id + '">Cerrar</button>' : '') + '</td></tr>';
    });
    el.innerHTML = P.cab('Incidencias', 'Ausencias, retrasos y otras incidencias de tus grupos', '<button type="button" class="pb pb-pri" data-acc="nueva">' + I('plus', 16) + 'Registrar incidencia</button>') +
      P.panel('', '<div class="pp-filtros"><div class="pp-seg" role="group" aria-label="Filtrar">' + [['abierta', 'Abiertas'], ['cerrada', 'Cerradas'], ['todas', 'Todas']].map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filtroInc === f[0]) + '">' + f[1] + ' (' + (f[0] === 'todas' ? l.length : l.filter(function (i) { return i.estado === f[0]; }).length) + ')</button>'; }).join('') + '</div></div>' +
        (filas.length ? tabla(['Fecha', 'Alumno', 'Incidencia', 'Familia', 'Estado', ''], filas) : P.vacio(filtroInc === 'abierta' ? 'No hay incidencias abiertas' : 'Sin incidencias', 'Las ausencias sin justificar que marques al pasar lista aparecen aquí automáticamente.', 'circle-check')), { sinPadding: true });
    el.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.f) { filtroInc = b.dataset.f; P.render(); }
      if (b.dataset.acc === 'nueva') dlgIncidencia();
      if (b.dataset.cerrar) { AQD.guardar(function (d) { var i = d.incidencias.filter(function (x) { return x.id === b.dataset.cerrar; })[0]; if (i) { i.estado = 'cerrada'; } }); P.render(); }
    };
  });
})();
