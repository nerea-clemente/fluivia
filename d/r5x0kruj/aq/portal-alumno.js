/* AQ Portal · Portal del alumno (Lucía, B2 First A; Pablo, Movers, Primaria).
   También define AQAF: consultas y componentes que comparten el portal del alumno y el de familias. */
(function () {
  var I = function (n, s) { return AQI.svg(n, s); };
  var esc = AQD.esc;
  var HOY = function () { return AQD.hoy(); };

  /* ---------- Fechas ---------- */
  function obj(s) { var p = s.split('T')[0].split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function mas(s, n) { var f = obj(s); f.setDate(f.getDate() + n); return AQD.iso(f); }
  function diaSem(s) { return obj(s).getDay(); }
  function lunesDe(s) { var d = diaSem(s); return mas(s, d === 0 ? -6 : 1 - d); }
  function difDias(a, b) { return Math.round((obj(b) - obj(a)) / 864e5); }
  var FESTIVOS = { '2027-03-19': 'Festivo (Sant Josep)' };

  /* ---------- Datos fijos de la demo que no están en datos.js (no se guardan) ---------- */
  // Trayectoria en AQ (cursos anteriores) y certificados oficiales ya obtenidos (ficticios)
  var TRAYECTORIA = {
    lucia: [
      { curso: '2019–2020', grupo: 'Movers', nivel: 'A1' },
      { curso: '2020–2021', grupo: 'Flyers', nivel: 'A2' },
      { curso: '2021–2022', grupo: 'A2 Key A', nivel: 'A2', cert: 'A2 Key for Schools' },
      { curso: '2022–2023', grupo: 'B1 Preliminary A', nivel: 'B1' },
      { curso: '2023–2024', grupo: 'B1 Preliminary B', nivel: 'B1', cert: 'B1 Preliminary for Schools' },
      { curso: '2024–2025', grupo: 'B2 Pre-First', nivel: 'B1+' },
      { curso: '2025–2026', grupo: 'B2 First B', nivel: 'B2' }
    ],
    pablo: [
      { curso: '2023–2024', grupo: 'Little Stars B', nivel: 'Pre A1' },
      { curso: '2024–2025', grupo: 'Starters', nivel: 'Pre A1' },
      { curso: '2025–2026', grupo: 'Starters', nivel: 'Pre A1', cert: 'Pre A1 Starters' }
    ]
  };
  // Actividades ya cerradas que el alumno entregó antes de la demo
  var HECHAS = { lucia: { 'act-reported': { aciertos: 6, total: 8, fecha: '2027-03-01' } } };
  // Incidencias de asistencia del 2.º trimestre anteriores a marzo
  var ASIS_HIST = { lucia: { '2027-01-21': 'retraso', '2027-02-02': 'ausente-j' }, pablo: { '2027-02-16': 'ausente-j' } };
  var INICIO_TRIM = '2027-01-11';
  // Historial del trimestre: el de Lucía y Pablo está escrito a mano; el resto sale de una semilla por alumno (siempre igual)
  function histAsis(id, f) {
    if (ASIS_HIST[id]) return ASIS_HIST[id][f] || 'presente';
    var h = 0; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
    var x = Math.sin(h * 12.9898 + (+f.replace(/-/g, '')) * 0.0137) * 43758.5453; x = x - Math.floor(x);
    return x > .955 ? 'ausente-j' : x > .93 ? 'ausente' : x > .89 ? 'retraso' : 'presente';
  }
  var PARTES = { reading: 'Reading', use: 'Use of English', writing: 'Writing', listening: 'Listening', speaking: 'Speaking' };
  var COLORES_PARTE = { reading: '#2F8A5B', use: '#23508F', writing: '#D4593F', listening: '#7B62C9', speaking: '#1C8C8C' };
  var COMP = { grammar: ['Grammar', 'spell-check'], vocabulary: ['Vocabulary', 'book-a'], listening: ['Listening', 'headphones'], reading: ['Reading', 'book-open'], writing: ['Writing', 'pen-line'], speaking: ['Speaking', 'mic'], pronunciation: ['Pronunciation', 'audio-lines'], use: ['Use of English', 'whole-word'] };

  // Mensajes entre alumno y profesorado (se crean una vez y se guardan con el resto de datos)
  function iniciaDatos() {
    if (AQD.d.mensajesAlumno) return;
    AQD.guardar(function (d) {
      d.mensajesAlumno = [
        { id: 'ma-1', alumno: 'lucia', de: 'simona', fecha: '2027-03-04', hora: '19:10', texto: 'Hi Lucía, great job in today\'s Speaking Part 2. Remember to compare the two photos before you give your opinion.' },
        { id: 'ma-2', alumno: 'lucia', de: 'lucia', fecha: '2027-03-04', hora: '20:02', texto: 'Thank you! I\'ll practise that for the mock exam.' },
        { id: 'ma-3', alumno: 'lucia', de: 'simona', fecha: '2027-03-08', hora: '18:45', texto: 'The Conditionals Revision is now on AQ Learn. It\'s due on Thursday. Pay special attention to the third conditional.' },
        { id: 'ma-4', alumno: 'pablo', de: 'ana', fecha: '2027-03-04', hora: '18:40', texto: '¡Muy bien hoy, Pablo! En AQ Play tienes el juego de los animales para practicar en casa.' }
      ];
    }, 'init-alumno');
  }

  /* ---------- Consultas ---------- */
  var AQAF = {
    I: I, obj: obj, mas: mas, lunesDe: lunesDe, difDias: difDias, PARTES: PARTES, COLORES_PARTE: COLORES_PARTE, COMP: COMP,
    nombreCorto: function (id) { var a = AQD.alumno(id); return a ? a.nombre.split(' ').slice(0, 2).join(' ') : ''; },
    profesorDe: function (id) { var a = AQD.alumno(id); var g = a && AQD.grupo(a.grupo); return g ? AQD.profesor(g.profesor) : null; },
    esPeque: function (id) { var a = AQD.alumno(id); var g = a && AQD.grupo(a.grupo); return !!g && (g.etapa === 'Primaria' || g.etapa === 'Infantil'); },

    /* Sesiones del trimestre con su estado. Los registros del profesorado (AQD.d.asistencia) mandan. */
    asistencia: function (id) {
      var a = AQD.alumno(id); var g = AQD.grupo(a.grupo); var hoy = HOY(); var out = [];
      var dias = g.horario.map(function (h) { return h.dia; });
      for (var f = INICIO_TRIM; f <= hoy; f = mas(f, 1)) {
        var k = dias.indexOf(diaSem(f)); if (k === -1 || FESTIVOS[f]) continue;
        var reg = AQD.d.asistencia[g.id + '|' + f]; var v = reg ? reg[id] : null;
        if (v && typeof v === 'object') v = v.estado;
        var estado = v ? AQAF.normAsis(v) : f < hoy ? histAsis(id, f) : 'pendiente';
        var avF = (AQD.d.avisosAusencia || []).filter(function (x) { return x.alumno === id && x.fecha === f; })[0];
        if (!v && avF && f < hoy) estado = 'ausente-j';
        out.push({ fecha: f, ini: g.horario[k].ini, fin: g.horario[k].fin, estado: estado, registrada: !!v, nota: avF ? 'Ausencia avisada por la familia (' + avF.motivo.toLowerCase() + ')' : '' });
      }
      var hechas = out.filter(function (s) { return s.estado !== 'pendiente'; });
      var n = function (e) { return hechas.filter(function (s) { return s.estado === e; }).length; };
      var pres = n('presente') + n('retraso');
      return { sesiones: out.reverse(), total: hechas.length, presentes: pres, ausJ: n('ausente-j'), ausNJ: n('ausente'), retrasos: n('retraso'), pct: hechas.length ? Math.round(pres / hechas.length * 100) : 100, puntualidad: pres ? Math.round(n('presente') / pres * 100) : 100 };
    },
    normAsis: function (v) { v = String(v).toLowerCase(); if (v.indexOf('retras') === 0) return 'retraso'; if (v.indexOf('ausen') === 0 || v.indexOf('falta') === 0) return /j/.test(v.replace('ausente', '').replace('falta', '')) || v.indexOf('justif') > -1 ? 'ausente-j' : 'ausente'; return 'presente'; },
    tagAsis: function (e) {
      return { presente: AQP.tag('Presente', 'ok'), retraso: AQP.tag('Retraso', 'aviso'), 'ausente-j': AQP.tag('Ausencia justificada', 'info'), ausente: AQP.tag('Ausencia', 'error'), pendiente: AQP.tag('Pendiente de registrar', 'neutro') }[e];
    },

    /* Deberes y actividades asignadas en AQ Learn con su estado para el alumno */
    tareas: function (id) {
      var hoy = HOY();
      return AQD.actividadesDeAlumno(id).map(function (act) {
        var e = AQD.entregaDe(act.id, id), t = { act: act, href: act.tipo === 'AQ Play' ? 'learn.html#/play' : 'learn.html#/actividad/' + act.id };
        var w = (AQD.d.writings || []).filter(function (x) { return x.actividad === act.id && x.alumno === id; })[0];
        var p = (AQD.d.resultadosPlay || []).filter(function (x) { return x.alumno === id && (x.actividad === act.id || (act.juego && x.juego === act.juego)); })[0];
        var h = HECHAS[id] && HECHAS[id][act.id];
        if (e) { t.estado = 'entregada'; t.fecha = e.fecha; t.aciertos = e.aciertos; t.total = e.total; t.pct = Math.round(e.aciertos / e.total * 100); t.entrega = e; }
        else if (w) { t.estado = w.estado === 'corregido' || w.nota != null ? 'entregada' : 'revision'; t.fecha = w.fecha; }
        else if (p) { t.estado = 'entregada'; t.fecha = p.fecha || hoy; if (p.aciertos != null) { t.aciertos = p.aciertos; t.total = p.total; t.pct = Math.round(p.aciertos / p.total * 100); } }
        else if (h) { t.estado = 'entregada'; t.fecha = h.fecha; t.aciertos = h.aciertos; t.total = h.total; t.pct = Math.round(h.aciertos / h.total * 100); }
        else if (act.estado === 'cerrada') t.estado = 'no-entregada';
        else if (act.entrega < hoy) t.estado = 'atrasada';
        else t.estado = 'pendiente';
        t.dias = difDias(hoy, act.entrega);
        return t;
      }).sort(function (a, b) {
        var o = { atrasada: 0, pendiente: 1, revision: 2, entregada: 3, 'no-entregada': 4 };
        return o[a.estado] - o[b.estado] || (a.estado === 'entregada' ? (b.fecha > a.fecha ? 1 : -1) : a.act.entrega < b.act.entrega ? -1 : 1);
      });
    },
    tagTarea: function (t) {
      if (t.estado === 'entregada') return AQP.tag(t.total ? 'Entregada · ' + t.aciertos + '/' + t.total : 'Entregada', 'ok');
      if (t.estado === 'revision') return AQP.tag('Entregada · en corrección', 'info');
      if (t.estado === 'atrasada') return AQP.tag('Fuera de plazo', 'error');
      if (t.estado === 'no-entregada') return AQP.tag('No entregada', 'neutro');
      return AQP.tag(t.dias === 0 ? 'Para hoy' : t.dias === 1 ? 'Para mañana' : 'Para el ' + AQD.fecha(t.act.entrega, 'corta'), t.dias <= 2 ? 'aviso' : 'neutro');
    },
    compHtml: function (c) { var x = COMP[c] || [c, 'circle-dot']; return '<span class="al-comp" style="--c:var(--c-' + c + ');--cs:var(--c-' + c + '-s)">' + I(x[1], 13) + esc(x[0]) + '</span>'; },

    /* Simulacros (puntuaciones orientativas en la Cambridge English Scale) */
    simulacros: function (id) {
      return (AQD.d.simulacros || []).filter(function (s) { return s.alumno === id && s.partes; }).slice().sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    },
    global: function (s) { var k = Object.keys(s.partes); return Math.round(k.reduce(function (t, x) { return t + s.partes[x]; }, 0) / k.length); },
    mediaNotas: function (id) { var n = (AQD.d.notas || {})[id] || []; return n.length ? Math.round(n.reduce(function (t, x) { return t + x.nota; }, 0) / n.length * 10) / 10 : null; },
    comentarios: function (id) { return AQD.d.comunicaciones.filter(function (c) { return c.tipo === 'comentario' && c.alumno === id; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }); },
    informes: function (id) { return AQD.d.informes.filter(function (x) { return x.alumno === id && x.estado === 'publicado'; }); },
    trayectoria: function (id) {
      var a = AQD.alumno(id), g = AQD.grupo(a.grupo);
      return (TRAYECTORIA[id] || []).concat([{ curso: AQD.d.curso, grupo: g.nombre, nivel: g.nivel, actual: true }]);
    },

    /* Exámenes oficiales y simulacros próximos */
    examenes: function (id) {
      var a = AQD.alumno(id), g = AQD.grupo(a.grupo), out = [];
      if (g.examen) {
        var lun = '2027-03-22', dias = g.horario.map(function (h) { return h.dia; });
        var partes = g.nivel === 'B2' || g.nivel === 'C1' ? ['Reading and Use of English y Writing', 'Listening y Speaking'] : ['Reading and Writing y Listening', 'Speaking'];
        var n = 0;
        for (var f = lun; f <= '2027-03-26'; f = mas(f, 1)) { var k = dias.indexOf(diaSem(f)); if (k > -1) { out.push({ fecha: f, ini: g.horario[k].ini, tipo: 'simulacro', titulo: 'Simulacro ' + g.examen.replace(' for Schools', ''), sub: partes[n] || 'Simulacro completo', estado: 'En horario de clase · ' + g.aula }); n++; } }
      }
      AQD.d.inscripciones.filter(function (x) { return x.alumno === id; }).forEach(function (x) { out.push({ fecha: x.fecha, tipo: 'oficial', titulo: x.examen, sub: x.centro, estado: x.estado, ins: x }); });
      return out.sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    },

    /* Eventos del calendario académico de un alumno entre dos fechas */
    eventos: function (id, desde, hasta) {
      var a = AQD.alumno(id), g = AQD.grupo(a.grupo), prof = AQD.profesor(g.profesor), out = [], ex = AQAF.examenes(id);
      var dSim = {}; ex.forEach(function (e) { if (e.tipo === 'simulacro') dSim[e.fecha] = 1; });
      for (var f = desde; f <= hasta; f = mas(f, 1)) {
        if (FESTIVOS[f]) { out.push({ fecha: f, tipo: 'festivo', titulo: FESTIVOS[f], sub: 'El centro está cerrado', al: id }); continue; }
        g.horario.forEach(function (h) { if (h.dia === diaSem(f) && !dSim[f]) out.push({ fecha: f, ini: h.ini, fin: h.fin, tipo: 'clase', titulo: 'Clase de ' + g.nombre, sub: g.aula + ' · ' + prof.nombre.split(' ')[0], al: id }); });
      }
      ex.forEach(function (e) { if (e.fecha >= desde && e.fecha <= hasta) out.push({ fecha: e.fecha, ini: e.ini, tipo: e.tipo === 'oficial' ? 'examen' : 'simulacro', titulo: e.titulo, sub: e.tipo === 'oficial' ? 'Examen oficial de Cambridge · ' + (e.estado === 'confirmada' ? 'inscripción confirmada' : 'inscripción pendiente') : e.sub, al: id }); });
      AQAF.tareas(id).forEach(function (t) { var f = t.act.entrega; if (f >= desde && f <= hasta && t.estado !== 'no-entregada') out.push({ fecha: f, tipo: 'entrega', titulo: 'Entrega: ' + t.act.titulo, sub: t.estado === 'entregada' ? 'Ya entregada' : t.act.tipo + ' · AQ Learn', al: id, hecha: t.estado === 'entregada' }); });
      var ins = AQD.d.inscripciones.filter(function (x) { return x.alumno === id && x.estado !== 'confirmada'; });
      if (ins.length && '2027-03-26' >= desde && '2027-03-26' <= hasta) out.push({ fecha: '2027-03-26', tipo: 'aviso', titulo: 'Fin del plazo de inscripción a Cambridge', sub: ins[0].examen, al: id });
      var orden = { festivo: 0, examen: 1, simulacro: 2, clase: 3, entrega: 4, aviso: 5 };
      return out.sort(function (x, y) { return x.fecha < y.fecha ? -1 : x.fecha > y.fecha ? 1 : orden[x.tipo] - orden[y.tipo] || ((x.ini || '') < (y.ini || '') ? -1 : 1); });
    },
    TIPOS_EV: { clase: ['Clase', 'school'], entrega: ['Entrega', 'clipboard-check'], simulacro: ['Simulacro', 'timer'], examen: ['Examen oficial', 'award'], festivo: ['Festivo', 'calendar'], aviso: ['Plazo', 'flag'] },

    /* Recomendaciones de práctica a partir de los datos del alumno */
    recomendaciones: function (id) {
      var out = [], tareas = AQAF.tareas(id), sims = AQAF.simulacros(id);
      var cond = tareas.filter(function (t) { return t.act.id === 'act-cond'; })[0];
      if (cond && cond.entrega) {
        var fallos = {}; AQD.CONDITIONALS.forEach(function (q) { if (!cond.entrega.resultados[q.id]) fallos[q.concepto] = (fallos[q.concepto] || 0) + 1; });
        var peor = Object.keys(fallos).sort(function (a, b) { return fallos[b] - fallos[a]; })[0];
        if (peor) { var tot = AQD.CONDITIONALS.filter(function (q) { return q.concepto === peor; }).length; out.push({ comp: 'grammar', titulo: AQD.CONCEPTOS_COND[peor], texto: 'En Conditionals Revision fallaste ' + fallos[peor] + ' de ' + tot + ' preguntas de este tipo.', href: 'learn.html#/practice', cta: 'Practicar' }); }
        else out.push({ comp: 'grammar', titulo: 'Mixed conditionals (ampliación)', texto: 'Has acertado todo en Conditionals Revision. Puedes seguir con ejercicios de nivel C1.', href: 'learn.html#/practice', cta: 'Practicar' });
      } else if (cond && cond.estado !== 'no-entregada') {
        out.push({ comp: 'grammar', titulo: 'Third conditional', texto: 'Tu profesora recomienda repasarlo antes del simulacro. Empieza por Conditionals Revision.', href: cond.href, cta: 'Empezar' });
      }
      if (sims.length) {
        var ult = sims[sims.length - 1]; var p = Object.keys(ult.partes).sort(function (a, b) { return ult.partes[a] - ult.partes[b]; })[0];
        var tarea = tareas.filter(function (t) { return t.act.competencia === p && t.estado === 'pendiente'; })[0];
        out.push({ comp: p, titulo: PARTES[p] + (p === 'use' ? ': word formation' : ''), texto: 'Es la parte con la puntuación más baja de tu último simulacro (' + ult.partes[p] + ', orientativa).', href: tarea ? tarea.href : 'learn.html#/examen', cta: tarea ? 'Empezar' : 'Preparar' });
      }
      var wr = tareas.filter(function (t) { return t.act.competencia === 'writing' && t.estado === 'pendiente'; })[0];
      if (wr) out.push({ comp: 'writing', titulo: 'Essay: organiza tus ideas', texto: 'Tienes el essay para el ' + AQD.fecha(wr.act.entrega, 'corta') + '. Haz un esquema de cuatro párrafos antes de escribir.', href: wr.href, cta: 'Abrir' });
      if (AQAF.esPeque(id)) {
        out.push({ comp: 'vocabulary', titulo: 'Animals', texto: 'Juega a Listen & Touch para repasar los animales de la Unit 5.', href: 'learn.html#/play', cta: 'Jugar' });
        out.push({ comp: 'listening', titulo: 'Songs and stories', texto: 'Escucha la canción de la Unit 5 y señala los animales que oigas.', href: 'learn.html#/practice', cta: 'Escuchar' });
      }
      return out.slice(0, 3);
    },

    /* ---------- Componentes ---------- */
    // Semana en columnas (escritorio) o lista (móvil). ids: alumnos que se muestran
    semana: function (ids, lunes, o) {
      o = o || {}; var dom = mas(lunes, 6), hoy = HOY(), ev = [];
      ids.forEach(function (id) { ev = ev.concat(AQAF.eventos(id, lunes, dom)); });
      var h = '<div class="al-semana' + (o.compacta ? ' compacta' : '') + '">';
      for (var i = 0; i < 7; i++) {
        var f = mas(lunes, i), del = ev.filter(function (e) { return e.fecha === f; });
        var finde = i > 4; if (finde && !del.length) continue;
        h += '<div class="al-dia' + (f === hoy ? ' hoy' : '') + (f < hoy ? ' pasado' : '') + (del.length ? '' : ' vacio') + '"><div class="al-dia-cab"><span>' + AQD.fecha(f, 'dia').split(' ')[0] + '</span><b>' + obj(f).getDate() + '</b>' + (f === hoy ? '<em>Hoy</em>' : '') + '</div><div class="al-dia-ev">' +
          (del.length ? del.map(function (e) { return AQAF.evHtml(e, ids.length > 1); }).join('') : '<span class="al-nada">Sin clase</span>') + '</div></div>';
      }
      return h + '</div>';
    },
    evHtml: function (e, conNombre) {
      var t = AQAF.TIPOS_EV[e.tipo];
      return '<div class="al-ev al-ev-' + e.tipo + (e.hecha ? ' hecha' : '') + '">' + I(e.hecha ? 'circle-check' : t[1], 14) + '<div><b>' + esc(e.titulo) + '</b><small>' + (e.ini ? esc(e.ini) + (e.fin ? '–' + esc(e.fin) : '') + ' · ' : '') + esc(e.sub || '') + (conNombre ? ' · ' + esc(AQD.alumno(e.al).corto) : '') + '</small></div></div>';
    },
    // Mes con días marcados + agenda del día elegido
    mes: function (el, ids, estado) {
      var hoy = HOY(); var ym = estado.mes; var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
      var primero = ym + '-01', ult = AQD.iso(new Date(y, m, 0)), ini = lunesDe(primero), fin = mas(lunesDe(ult), 6);
      var ev = []; ids.forEach(function (id) { ev = ev.concat(AQAF.eventos(id, ini, fin)); });
      if (!estado.dia || estado.dia.slice(0, 7) !== ym) estado.dia = hoy.slice(0, 7) === ym ? hoy : (ev.filter(function (e) { return e.fecha >= primero && e.tipo !== 'clase'; })[0] || { fecha: primero }).fecha;
      var prev = AQD.iso(new Date(y, m - 2, 1)).slice(0, 7), next = AQD.iso(new Date(y, m, 1)).slice(0, 7);
      var h = '<div class="al-mes-cab"><h2>' + AQD.MESES[m - 1].charAt(0).toUpperCase() + AQD.MESES[m - 1].slice(1) + ' ' + y + '</h2><div class="fila"><button type="button" class="pa-icono" data-mes="' + prev + '" aria-label="Mes anterior"' + (prev < '2027-01' ? ' disabled' : '') + '>' + I('chevron-left', 18) + '</button><button type="button" class="pb pb-sec pb-peq" data-mes="' + hoy.slice(0, 7) + '">Hoy</button><button type="button" class="pa-icono" data-mes="' + next + '" aria-label="Mes siguiente"' + (next > '2027-06' ? ' disabled' : '') + '>' + I('chevron-right', 18) + '</button></div></div>';
      h += '<div class="al-mes" role="grid" aria-label="Calendario del mes"><div class="al-mes-sem" role="row">' + ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map(function (d) { return '<span role="columnheader">' + d + '</span>'; }).join('') + '</div>';
      for (var f = ini; f <= fin; f = mas(f, 1)) {
        if (diaSem(f) === 1) h += '<div class="al-mes-fila" role="row">';
        var del = ev.filter(function (e) { return e.fecha === f; }); var tipos = {}; del.forEach(function (e) { tipos[e.tipo] = 1; });
        var fuera = f.slice(0, 7) !== ym;
        var resumen = del.filter(function (e) { return e.tipo !== 'clase'; });
        h += '<button type="button" role="gridcell" class="al-mes-dia' + (fuera ? ' fuera' : '') + (f === hoy ? ' hoy' : '') + '" data-dia="' + f + '" aria-pressed="' + (f === estado.dia) + '" aria-label="' + AQD.fecha(f, 'larga') + ': ' + (del.length ? del.length + ' eventos' : 'sin eventos') + '"><span class="n">' + obj(f).getDate() + '</span>' +
          '<span class="marcas">' + Object.keys(tipos).map(function (t) { return '<i class="al-marca al-m-' + t + '"></i>'; }).join('') + '</span>' +
          (resumen.length ? '<span class="al-mes-txt">' + esc(resumen[0].titulo.replace('Entrega: ', '')) + (resumen.length > 1 ? ' +' + (resumen.length - 1) : '') + '</span>' : '') + '</button>';
        if (diaSem(f) === 0) h += '</div>';
      }
      h += '</div><div class="al-mes-ley">' + Object.keys(AQAF.TIPOS_EV).map(function (t) { return '<span><i class="al-marca al-m-' + t + '"></i>' + AQAF.TIPOS_EV[t][0] + '</span>'; }).join('') + '</div>';
      var delDia = ev.filter(function (e) { return e.fecha === estado.dia; });
      var agenda = '<div class="al-agenda" aria-live="polite"><h3>' + AQD.fecha(estado.dia, 'larga') + '</h3>' + (delDia.length ? delDia.map(function (e) { return AQAF.evHtml(e, ids.length > 1); }).join('') : '<p class="gris peq">No hay nada previsto este día.</p>') + '</div>';
      var evP = []; ids.forEach(function (id) { evP = evP.concat(AQAF.eventos(id, hoy, '2027-06-30')); }); evP.sort(function (x, y) { return x.fecha < y.fecha ? -1 : x.fecha > y.fecha ? 1 : 0; });
      var prox = evP.filter(function (e) { return e.tipo !== 'clase'; }).slice(0, 8);
      el.innerHTML = '<div class="al-cal"><div class="al-cal-mes">' + h + '</div><div class="al-cal-lado">' + agenda + '<div class="al-agenda"><h3>Próximas fechas</h3>' + (prox.length ? prox.map(function (e) { return '<div class="al-prox"><span class="al-prox-f"><b>' + obj(e.fecha).getDate() + '</b>' + AQD.MESES[obj(e.fecha).getMonth()].slice(0, 3) + '</span>' + AQAF.evHtml(e, ids.length > 1) + '</div>'; }).join('') : '<p class="gris peq">No hay fechas importantes en este periodo.</p>') + '</div></div></div>';
      el.querySelectorAll('[data-mes]').forEach(function (b) { b.addEventListener('click', function () { estado.mes = b.getAttribute('data-mes'); estado.dia = b.getAttribute('data-mes') === hoy.slice(0, 7) ? hoy : null; AQAF.mes(el, ids, estado); AQI.pinta(el); }); });
      el.querySelectorAll('[data-dia]').forEach(function (b) { b.addEventListener('click', function () { var d = b.getAttribute('data-dia'); estado.dia = d; if (d.slice(0, 7) !== ym) estado.mes = d.slice(0, 7); AQAF.mes(el, ids, estado); AQI.pinta(el); var x = el.querySelector('[data-dia="' + d + '"]'); if (x) x.focus(); }); });
    },
    // Gráfico de simulacros con aviso de que son orientativos
    graficoSimulacros: function (sims) {
      if (!sims.length) return AQP.vacio('Todavía no hay simulacros', 'Cuando hagas un simulacro en AQ Learn, verás aquí la evolución.', 'chart-line');
      var et = sims.map(function (s) { return AQD.fecha(s.fecha, 'corta'); });
      var series = Object.keys(PARTES).filter(function (p) { return sims[0].partes[p] != null; }).map(function (p) { return { nombre: PARTES[p], color: COLORES_PARTE[p], datos: sims.map(function (s) { return s.partes[p]; }) }; });
      series.unshift({ nombre: 'Global', color: '#202020', datos: sims.map(AQAF.global) });
      return AQP.lineas(series, et, { min: 145, max: 185, alto: 200, referencia: 160, refTexto: '160 · nivel B2', etiqueta: 'Evolución de las puntuaciones orientativas en los simulacros' }) +
        '<div class="mt-8">' + AQP.leyenda(series.map(function (s) { return [s.nombre, s.color]; })) + '</div>';
    },
    saludo: function () { var h = parseInt(AQD.ahora(), 10); return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'; }
  };
  window.AQAF = AQAF;

  /* ================= Vistas del alumno ================= */
  function alDe(ctx) { return ctx.u.alumno; }

  AQP.vista('alumno', 'inicio', function (el, ctx) {
    iniciaDatos();
    var id = alDe(ctx), a = AQD.alumno(id), g = AQD.grupo(a.grupo), prof = AQD.profesor(g.profesor), peque = AQAF.esPeque(id), hoy = HOY();
    var pc = AQD.proximaClase(g.id), tareas = AQAF.tareas(id), pend = tareas.filter(function (t) { return t.estado === 'pendiente' || t.estado === 'atrasada'; });
    var sims = AQAF.simulacros(id), ex = AQAF.examenes(id).filter(function (e) { return e.fecha >= hoy; }), asis = AQAF.asistencia(id);
    var unidad = (tareas.filter(function (t) { return t.estado === 'pendiente'; })[0] || tareas[0] || { act: { unidad: '' } }).act.unidad;

    var cab = '<header class="al-cab"><div class="al-cab-txt"><p class="al-fecha">' + AQD.fecha(hoy, 'larga') + '</p><h1>' + (peque ? 'Hola, ' : AQAF.saludo() + ', ') + esc(a.corto) + '</h1>' +
      '<div class="al-chips"><span>' + I('graduation-cap', 14) + 'Nivel ' + esc(g.nivel) + '</span><span>' + I('users', 14) + esc(g.nombre) + '</span><span>' + I('user', 14) + esc(prof.nombre) + '</span>' + (g.examen ? '<span>' + I('award', 14) + esc(g.examen) + '</span>' : '') + '</div></div>' +
      '<a class="pb pb-pri pb-gr" href="learn.html#/inicio">' + I('book-open', 17) + 'Abrir AQ Learn</a></header>';

    // Próxima clase
    var clase = pc ? '<div class="al-prox-clase"><div class="al-pc-hora"><small>' + (pc.fecha === hoy ? 'Hoy' : AQD.relativa(pc.fecha).replace(/^el /, '')) + '</small><b>' + pc.ini + '</b><span>' + pc.ini + '–' + pc.fin + '</span></div>' +
      '<div class="al-pc-info"><small>Tu próxima clase</small><b>' + esc(g.nombre) + (unidad ? ' · ' + esc(unidad) : '') + '</b><span>' + I('door-open', 14) + esc(pc.aula) + '<span class="sep"></span>' + AQP.avatar(prof, 'av-peq') + esc(prof.nombre) + '</span></div>' +
      '<a class="pb pb-sec" href="#/calendario">' + I('calendar', 16) + 'Calendario</a></div>' : '';

    // Deberes y actividades
    var listaT = tareas.filter(function (t) { return t.estado !== 'no-entregada'; }).slice(0, peque ? 4 : 6);
    var deberes = listaT.length ? '<ul class="pp-lista al-tareas">' + listaT.map(function (t) {
      var hecha = t.estado === 'entregada' || t.estado === 'revision';
      return '<li class="' + (hecha ? 'hecha' : '') + '"><span class="al-t-ic" style="--c:var(--c-' + t.act.competencia + ');--cs:var(--c-' + t.act.competencia + '-s)">' + I(hecha ? 'circle-check' : (COMP[t.act.competencia] || ['', 'clipboard-check'])[1], 18) + '</span>' +
        '<div class="al-t-txt"><b>' + esc(t.act.titulo) + '</b><span class="meta">' + esc(t.act.tipo) + ' · ' + esc(t.act.unidad) + ' · ' + t.act.minutos + ' min' + (hecha && t.fecha ? ' · entregada ' + AQD.relativa(t.fecha) : '') + '</span></div>' +
        '<div class="der">' + AQAF.tagTarea(t) + (hecha ? (t.act.id === 'act-cond' || t.total ? '<a class="pb pb-fant pb-peq" href="#/resultados">Ver resultado</a>' : '') : '<a class="pb ' + (t === pend[0] ? 'pb-pri' : 'pb-sec') + ' pb-peq" href="' + t.href + '">' + (t.act.tipo === 'AQ Play' ? 'Jugar' : 'Empezar') + I('arrow-right', 14) + '</a>') + '</div></li>';
    }).join('') + '</ul>' : AQP.vacio('No tienes deberes pendientes', 'Cuando tu profesora asigne una actividad, aparecerá aquí.', 'clipboard-check');
    var pDeberes = AQP.panel(peque ? 'Tus actividades' : 'Deberes y actividades', deberes, { sinPadding: true, sub: pend.length ? pend.length + (pend.length === 1 ? ' pendiente' : ' pendientes') + ' · se hacen en AQ Learn' : 'Todo al día', accion: '<a href="learn.html#/inicio">Ir a AQ Learn</a>' });

    // Semana
    var pSemana = AQP.panel('Esta semana', AQAF.semana([id], AQAF.lunesDe(hoy)), { sub: 'Del ' + AQD.fecha(AQAF.lunesDe(hoy)) + ' al ' + AQD.fecha(mas(AQAF.lunesDe(hoy), 6)), accion: '<a href="#/calendario">Ver mes</a>' });

    // Exámenes
    var pEx = AQP.panel('Próximos exámenes', ex.length ? '<ul class="pp-lista">' + ex.slice(0, 4).map(function (e) {
      return '<li><span class="al-fecha-c"><b>' + obj(e.fecha).getDate() + '</b>' + AQD.MESES[obj(e.fecha).getMonth()].slice(0, 3) + '</span><div><b class="neg">' + esc(e.titulo) + '</b><div class="meta">' + esc(e.tipo === 'oficial' ? 'Examen oficial' : e.sub) + '</div></div><div class="der">' +
        (e.tipo === 'oficial' ? AQP.tag(e.estado === 'confirmada' ? 'Inscrito' : 'Inscripción pendiente', e.estado === 'confirmada' ? 'ok' : 'aviso') : AQP.tag('Simulacro', 'info')) + '</div></li>';
    }).join('') + '</ul>' : AQP.vacio('Sin exámenes próximos', '', 'award'), { sinPadding: true, pie: g.examen && !peque ? '<a class="al-enlace" href="learn.html#/examen">' + I('graduation-cap', 15) + 'Preparar el simulacro en Exam Preparation' + I('arrow-right', 14) + '</a>' : '' });

    // Recomendaciones
    var rec = AQAF.recomendaciones(id);
    var pRec = AQP.panel(peque ? 'Para practicar en casa' : 'Recomendado para practicar', rec.length ? '<div class="al-recs">' + rec.map(function (r) {
      return '<a class="al-rec" href="' + r.href + '" style="--c:var(--c-' + r.comp + ');--cs:var(--c-' + r.comp + '-s)"><span class="al-rec-ic">' + I((COMP[r.comp] || ['', 'target'])[1], 18) + '</span><div><b>' + esc(r.titulo) + '</b><p>' + esc(r.texto) + '</p></div><span class="al-rec-cta">' + esc(r.cta) + I('arrow-right', 14) + '</span></a>';
    }).join('') + '</div>' : AQP.vacio('Nada que recomendar por ahora', '', 'target'), { sub: 'Según tus últimos resultados' });

    // Resultados
    var notas = (AQD.d.notas[id] || []).slice().reverse(), media = AQAF.mediaNotas(id), ult = sims[sims.length - 1], ant = sims[sims.length - 2];
    var cond = tareas.filter(function (t) { return t.act.id === 'act-cond' && t.estado === 'entregada'; })[0];
    var res = '<div class="al-res-kpis">' +
      '<div><small>Media del trimestre</small><b>' + (media != null ? String(media).replace('.', ',') : '–') + '</b><span class="gris peq">sobre 10</span></div>' +
      (ult ? '<div><small>Último simulacro</small><b>' + AQAF.global(ult) + '</b><span class="gris peq">orientativo' + (ant ? ' · ' + (AQAF.global(ult) >= AQAF.global(ant) ? '+' : '') + (AQAF.global(ult) - AQAF.global(ant)) : '') + '</span></div>' : '<div><small>Asistencia</small><b>' + asis.pct + ' %</b><span class="gris peq">este trimestre</span></div>') +
      (cond ? '<div><small>Conditionals Revision</small><b>' + cond.aciertos + '/' + cond.total + '</b><span class="gris peq">entregada ' + AQD.relativa(cond.fecha) + '</span></div>' : '<div><small>Actividades entregadas</small><b>' + tareas.filter(function (t) { return t.estado === 'entregada' || t.estado === 'revision'; }).length + '/' + tareas.length + '</b><span class="gris peq">en AQ Learn</span></div>') +
      '</div><ul class="pp-lista al-notas">' + notas.slice(0, 3).map(function (n) { return '<li><div><b class="neg">' + esc(n.nombre) + '</b><div class="meta">' + AQD.fecha(n.fecha) + '</div></div><span class="der al-nota">' + String(n.nota).replace('.', ',') + '</span></li>'; }).join('') + '</ul>';
    var pRes = AQP.panel('Resultados', res, { sinPadding: true, accion: '<a href="#/resultados">Ver todos</a>' });

    // Comentarios y avisos
    var com = AQAF.comentarios(id);
    var coms = com.length ? com.slice(0, 2).map(function (c) { var p = AQD.profesor(c.de); return '<figure class="al-coment"><blockquote>' + esc(c.texto) + '</blockquote><figcaption>' + AQP.avatar(p, 'av-peq') + '<span><b>' + esc(p ? p.nombre : 'AQ') + '</b> · ' + AQD.relativa(c.fecha) + '</span></figcaption></figure>'; }).join('') : '<p class="gris peq">Todavía no hay comentarios.</p>';
    var pCom = AQP.panel(peque ? 'Lo que dice tu profe' : 'Comentarios del profesorado', coms);
    var avisos = AQD.d.avisos.slice();
    var pAv = AQP.panel('Avisos del centro', '<ul class="pp-lista">' + avisos.map(function (v) { return '<li class="al-aviso"><span class="al-av-ic ' + (v.tipo === 'aviso' ? 'aviso' : '') + '">' + I(v.tipo === 'aviso' ? 'triangle-alert' : 'megaphone', 16) + '</span><div><b class="neg">' + esc(v.titulo) + '</b><div class="meta">' + esc(v.texto) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true });

    // Historial académico
    var tray = AQAF.trayectoria(id), infs = AQAF.informes(id), anos = +AQD.d.curso.slice(0, 4) - a.desde + 1;
    var hist = '<div class="al-hist"><div class="al-hist-res"><div><b>' + anos + '</b><small>' + (anos === 1 ? 'curso' : 'cursos') + ' en AQ</small></div><div><b>' + tray.filter(function (t) { return t.cert; }).length + '</b><small>certificados oficiales</small></div><div><b>' + infs.length + '</b><small>informes publicados</small></div></div>' +
      '<ol class="al-linea">' + tray.map(function (t) { return '<li class="' + (t.actual ? 'actual' : '') + '"><span class="pto"></span><small>' + esc(t.curso) + '</small><b>' + esc(t.grupo) + '</b><span class="gris peq">' + esc(t.nivel) + '</span>' + (t.cert ? '<span class="al-cert">' + I('award', 12) + esc(t.cert) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      (infs.length ? '<div class="al-infs">' + infs.map(function (x) { return '<button type="button" class="al-inf" data-inf="' + x.id + '">' + I('file-text', 16) + '<span><b>Informe del ' + esc(x.trimestre) + '</b><small>' + esc(AQD.profesor(x.autor).nombre) + ' · ' + AQD.fecha(x.fecha) + '</small></span>' + I('chevron-right', 15) + '</button>'; }).join('') + '</div>' : '') + '</div>';
    var pHist = AQP.panel(peque ? 'Tus cursos en AQ' : 'Historial académico', hist, { sub: 'En AQ desde ' + a.desde });

    el.innerHTML = '<div class="al' + (peque ? ' al-peque' : '') + '">' + cab +
      '<div class="pp-rejilla">' +
        '<div class="c-8 pp-pila">' + clase + pDeberes + pSemana + '</div>' +
        '<div class="c-4 pp-pila al-lado">' + pEx + pRec + '</div>' +
        '<div class="c-5 al-m6">' + pRes + '</div>' +
        '<div class="c-7 pp-pila al-m6">' + pCom + pAv + '</div>' +
        '<div class="c-12">' + pHist + '</div>' +
      '</div></div>';
    el.querySelectorAll('[data-inf]').forEach(function (b) { b.addEventListener('click', function () { abreInforme(b.getAttribute('data-inf')); }); });
  });

  function abreInforme(idInf) {
    var x = AQD.d.informes.filter(function (i) { return i.id === idInf; })[0]; if (!x) return;
    var p = AQD.profesor(x.autor), a = AQD.alumno(x.alumno);
    AQP.dialogo('Informe del ' + esc(x.trimestre), '<div class="fila">' + AQP.avatar(p) + '<div><b>' + esc(p.nombre) + '</b><div class="gris peq">' + esc(a.nombre) + ' · ' + esc(AQD.grupo(a.grupo).nombre) + ' · publicado el ' + AQD.fecha(x.fecha) + '</div></div></div><p style="line-height:1.65">' + esc(x.texto) + '</p>',
      [{ t: I('file-text', 15) + 'Descargar PDF', clase: 'pb-sec', accion: function () { AQD.simulado('Descarga del informe en PDF'); return false; } }, { t: 'Cerrar', clase: 'pb-pri' }]);
  }
  AQAF.abreInforme = abreInforme;

  AQP.vista('alumno', 'calendario', function (el, ctx) {
    var id = alDe(ctx), hoy = HOY();
    el.innerHTML = '<div class="al">' + AQP.cab('Calendario', 'Clases, entregas, simulacros y exámenes de ' + esc(AQD.grupo(AQD.alumno(id).grupo).nombre) + '.') +
      AQP.panel('Esta semana', AQAF.semana([id], AQAF.lunesDe(hoy)), { sub: 'Del ' + AQD.fecha(AQAF.lunesDe(hoy)) + ' al ' + AQD.fecha(mas(AQAF.lunesDe(hoy), 6)) }) +
      '<div class="pp-panel mt-24"><div id="al-mes"></div></div></div>';
    AQAF.mes(el.querySelector('#al-mes'), [id], { mes: hoy.slice(0, 7) });
  });

  AQP.vista('alumno', 'resultados', function (el, ctx) {
    var id = alDe(ctx), a = AQD.alumno(id), g = AQD.grupo(a.grupo), peque = AQAF.esPeque(id);
    var notas = AQD.d.notas[id] || [], sims = AQAF.simulacros(id), tareas = AQAF.tareas(id), asis = AQAF.asistencia(id), media = AQAF.mediaNotas(id);
    var entregadas = tareas.filter(function (t) { return t.estado === 'entregada' || t.estado === 'revision'; });
    var ult = sims[sims.length - 1];
    var h = AQP.cab('Resultados', 'Notas del ' + '2.º trimestre, actividades de AQ Learn' + (sims.length ? ' y simulacros' : '') + '.') +
      AQP.kpis([
        { t: 'Media del trimestre', v: media != null ? String(media).replace('.', ',') : '–' },
        { t: 'Actividades entregadas', v: entregadas.length + '/' + tareas.length },
        { t: 'Asistencia', v: asis.pct + ' %' },
        ult ? { t: 'Último simulacro (orientativo)', v: AQAF.global(ult), var: sims.length > 1 ? (AQAF.global(ult) - AQAF.global(sims[0]) >= 0 ? '+' : '') + (AQAF.global(ult) - AQAF.global(sims[0])) + ' desde noviembre' : '', tend: sims.length > 1 && AQAF.global(ult) > AQAF.global(sims[0]) ? 'sube' : 'neutra' } : { t: 'Informes publicados', v: AQAF.informes(id).length }
      ]);
    h += '<div class="pp-rejilla mt-24">';
    if (sims.length) {
      h += '<div class="c-8">' + AQP.panel('Preparación para Cambridge ' + g.nivel, AQAF.graficoSimulacros(sims), { sub: 'Simulacros de ' + esc(g.examen) + ' en AQ Learn · Cambridge English Scale', accion: '<a href="learn.html#/examen">Nuevo simulacro</a>', pie: AQP.msg('Son puntuaciones orientativas calculadas en los simulacros de AQ. No son resultados oficiales de Cambridge ni anticipan la nota del examen.', 'info') }) + '</div>';
      var partes = Object.keys(PARTES).filter(function (p) { return ult.partes[p] != null; });
      h += '<div class="c-4">' + AQP.panel('Último simulacro por partes', '<div class="al-partes">' + partes.map(function (p) { return '<div><div class="fila-e"><span>' + esc(PARTES[p]) + '</span><b class="cifra">' + ult.partes[p] + '</b></div><div class="al-escala"><i style="left:' + ((ult.partes[p] - 140) / 50 * 100) + '%;background:' + COLORES_PARTE[p] + '"></i><span style="left:40%"></span></div></div>'; }).join('') + '</div><p class="gris peq mt-16">' + AQD.fecha(ult.fecha) + ' · escala de 140 a 190. La marca gris es 160, el inicio del nivel B2.</p>', { sub: 'Orientativo' }) + '</div>';
      h += '<div class="c-12">' + AQP.panel('Simulacros realizados', '<div class="pp-tabla-env"><table class="pp-tabla"><thead><tr><th>Fecha</th><th>Examen</th>' + Object.keys(PARTES).map(function (p) { return '<th class="num">' + PARTES[p] + '</th>'; }).join('') + '<th class="num">Global</th></tr></thead><tbody>' +
        sims.slice().reverse().map(function (s) { return '<tr><td>' + AQD.fecha(s.fecha) + '</td><td>' + esc(s.examen) + '</td>' + Object.keys(PARTES).map(function (p) { return '<td class="num">' + (s.partes[p] != null ? s.partes[p] : '–') + '</td>'; }).join('') + '<td class="num"><b>' + AQAF.global(s) + '</b></td></tr>'; }).join('') + '</tbody></table></div>', { sinPadding: true, sub: 'Puntuaciones orientativas' }) + '</div>';
    }
    h += '<div class="c-6">' + AQP.panel('Notas del trimestre', notas.length ? '<ul class="pp-lista al-notas">' + notas.slice().reverse().map(function (n) { return '<li><div><b class="neg">' + esc(n.nombre) + '</b><div class="meta">' + AQD.fecha(n.fecha) + '</div></div><div class="der"><div style="width:90px">' + AQP.barra(n.nota * 10) + '</div><span class="al-nota">' + String(n.nota).replace('.', ',') + '</span></div></li>'; }).join('') + '</ul>' : AQP.vacio('Sin notas todavía', '', 'list-checks'), { sinPadding: true, sub: 'Sobre 10 · las pone ' + esc(AQD.profesor(g.profesor).nombre) }) + '</div>';
    h += '<div class="c-6">' + AQP.panel('Actividades de AQ Learn', '<ul class="pp-lista">' + tareas.map(function (t) { return '<li><div style="min-width:0"><b class="neg">' + esc(t.act.titulo) + '</b><div class="meta">' + AQAF.compHtml(t.act.competencia) + ' ' + esc(t.act.unidad) + '</div></div><div class="der">' + AQAF.tagTarea(t) + '</div></li>'; }).join('') + '</ul>', { sinPadding: true }) + '</div>';
    var cond = tareas.filter(function (t) { return t.act.id === 'act-cond' && t.entrega; })[0];
    if (cond) {
      var c = {}; AQD.CONDITIONALS.forEach(function (q) { c[q.concepto] = c[q.concepto] || [0, 0]; c[q.concepto][1]++; if (cond.entrega.resultados[q.id]) c[q.concepto][0]++; });
      h += '<div class="c-12">' + AQP.panel('Conditionals Revision por tipo', '<div class="al-conceptos">' + Object.keys(c).map(function (k) { var pct = Math.round(c[k][0] / c[k][1] * 100); return '<div><span>' + esc(AQD.CONCEPTOS_COND[k]) + '</span>' + AQP.barra(pct, pct < 60 ? 'rojo' : pct < 100 ? 'aviso' : 'ok') + '<b class="cifra">' + c[k][0] + '/' + c[k][1] + '</b></div>'; }).join('') + '</div>', { sub: 'Entregada ' + AQD.relativa(cond.fecha) + ' · ' + cond.aciertos + '/' + cond.total + ' aciertos', accion: '<a href="learn.html#/practice">Practicar lo que falló</a>' }) + '</div>';
    }
    var infs = AQAF.informes(id);
    h += '<div class="c-12">' + AQP.panel('Informes trimestrales', infs.length ? '<div class="al-infs">' + infs.map(function (x) { return '<button type="button" class="al-inf" data-inf="' + x.id + '">' + I('file-text', 16) + '<span><b>Informe del ' + esc(x.trimestre) + '</b><small>' + esc(AQD.profesor(x.autor).nombre) + ' · ' + AQD.fecha(x.fecha) + '</small></span>' + I('chevron-right', 15) + '</button>'; }).join('') + '</div>' : AQP.vacio('Sin informes publicados', '', 'file-text')) + '</div>';
    el.innerHTML = '<div class="al' + (peque ? ' al-peque' : '') + '">' + h + '</div></div>';
    el.querySelectorAll('[data-inf]').forEach(function (b) { b.addEventListener('click', function () { abreInforme(b.getAttribute('data-inf')); }); });
  });

  var RECURSOS = {
    b2: [
      { c: 'grammar', t: 'Unit 7 · Conditionals (resumen)', f: 'PDF · 2 páginas', u: 'Unit 7' },
      { c: 'vocabulary', t: 'Unit 7 · Vocabulary list: technology and the environment', f: 'PDF · 1 página', u: 'Unit 7' },
      { c: 'listening', t: 'Listening Part 3 · audio de clase', f: 'Audio · 6 min', u: 'Unit 7' },
      { c: 'use', t: 'Word formation: prefijos y sufijos frecuentes', f: 'PDF · 3 páginas', u: 'Unit 7' },
      { c: 'writing', t: 'Cómo escribir un essay en el B2 First', f: 'Guía · PDF', u: 'Cambridge' },
      { c: 'speaking', t: 'Speaking Part 2: comparar fotos', f: 'Frases útiles · PDF', u: 'Cambridge' },
      { c: 'reading', t: 'B2 First for Schools · sample paper', f: 'Cambridge English · enlace', u: 'Cambridge' },
      { c: 'grammar', t: 'Unit 6 · Reported speech (resumen)', f: 'PDF · 2 páginas', u: 'Unit 6' }
    ],
    peque: [
      { c: 'vocabulary', t: 'Unit 5 · Animals (picture dictionary)', f: 'PDF con dibujos', u: 'Unit 5' },
      { c: 'listening', t: 'Unit 5 · Song: Old MacDonald', f: 'Audio · 2 min', u: 'Unit 5' },
      { c: 'reading', t: 'Story: The zoo', f: 'Cuento · PDF', u: 'Unit 4' },
      { c: 'pronunciation', t: 'Sonidos: /ɪ/ y /iː/ (ship, sheep)', f: 'Audio · 3 min', u: 'Unit 5' }
    ]
  };
  AQP.vista('alumno', 'recursos', function (el, ctx) {
    var id = alDe(ctx), peque = AQAF.esPeque(id), lista = peque ? RECURSOS.peque : RECURSOS.b2, filtro = 'todos';
    function pinta() {
      var comps = ['todos'].concat(lista.map(function (r) { return r.c; }).filter(function (c, i, s) { return s.indexOf(c) === i; }));
      var vis = lista.filter(function (r) { return filtro === 'todos' || r.c === filtro; });
      el.innerHTML = '<div class="al' + (peque ? ' al-peque' : '') + '">' + AQP.cab('Recursos', 'Material que comparte tu profesora y práctica en AQ Learn.') +
        '<div class="pp-rejilla"><div class="c-8">' + AQP.panel('Material de clase', '<div class="pp-filtros"><div class="pp-seg" role="group" aria-label="Filtrar por competencia">' + comps.map(function (c) { return '<button type="button" data-f="' + c + '" aria-pressed="' + (c === filtro) + '">' + (c === 'todos' ? 'Todo' : esc(COMP[c][0])) + '</button>'; }).join('') + '</div></div>' +
          '<ul class="pp-lista">' + vis.map(function (r, i) { return '<li><span class="al-t-ic" style="--c:var(--c-' + r.c + ');--cs:var(--c-' + r.c + '-s)">' + I(/Audio/.test(r.f) ? 'headphones' : /enlace/.test(r.f) ? 'external-link' : 'file-text', 18) + '</span><div style="min-width:0"><b class="neg">' + esc(r.t) + '</b><div class="meta">' + esc(r.f) + ' · ' + esc(r.u) + '</div></div><div class="der"><button type="button" class="pb pb-sec pb-peq" data-rec="' + esc(r.t) + '">' + I(/Audio/.test(r.f) ? 'play' : 'eye', 14) + (/Audio/.test(r.f) ? 'Escuchar' : 'Abrir') + '</button></div></li>'; }).join('') + '</ul>', { sinPadding: true, sub: 'Subido por ' + esc(AQAF.profesorDe(id).nombre), accion: AQP.sim('Archivos simulados') }) + '</div>' +
        '<div class="c-4">' + AQP.panel('Practicar en AQ Learn', '<div class="al-recs">' +
          (peque ? [['gamepad-2', 'AQ Play', 'Juegos de la Unit 5', 'learn.html#/play', 'vocabulary'], ['target', 'Practice', 'Ejercicios cortos', 'learn.html#/practice', 'grammar']] :
            [['target', 'Practice', 'Grammar, vocabulary y Use of English', 'learn.html#/practice', 'grammar'], ['graduation-cap', 'Exam Preparation', 'Simulacros de B2 First por partes', 'learn.html#/examen', 'use'], ['clipboard-check', 'Conditionals Revision', 'Actividad asignada por Simona', 'learn.html#/actividad/act-cond', 'grammar']]).map(function (x) {
            return '<a class="al-rec" href="' + x[3] + '" style="--c:var(--c-' + x[4] + ');--cs:var(--c-' + x[4] + '-s)"><span class="al-rec-ic">' + I(x[0], 18) + '</span><div><b>' + x[1] + '</b><p>' + x[2] + '</p></div><span class="al-rec-cta">' + I('arrow-right', 14) + '</span></a>';
          }).join('') + '</div>') + '</div></div></div>';
      el.querySelectorAll('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filtro = b.getAttribute('data-f'); pinta(); AQI.pinta(el); }); });
      el.querySelectorAll('[data-rec]').forEach(function (b) { b.addEventListener('click', function () { AQD.simulado('Abrir “' + b.getAttribute('data-rec') + '”. En la versión final se abre el archivo que sube la profesora.'); }); });
    }
    pinta();
  });

  AQP.vista('alumno', 'mensajes', function (el, ctx) {
    iniciaDatos();
    var id = alDe(ctx), a = AQD.alumno(id), prof = AQAF.profesorDe(id), peque = AQAF.esPeque(id);
    function pinta() {
      var hilo = AQD.d.mensajesAlumno.filter(function (m) { return m.alumno === id; });
      var com = AQAF.comentarios(id);
      el.innerHTML = '<div class="al' + (peque ? ' al-peque' : '') + '">' + AQP.cab('Mensajes', 'Habla con tu profesora y consulta los avisos del centro.') +
        '<div class="pp-rejilla"><div class="c-7">' + AQP.panel('<span class="fila">' + AQP.avatar(prof, 'av-peq') + esc(prof.nombre) + '</span>', '<div class="al-hilo" aria-live="polite">' + hilo.map(function (m) {
          var mio = m.de === id; return '<div class="al-msj' + (mio ? ' mio' : '') + '"><p>' + esc(m.texto) + '</p><small>' + (mio ? 'Tú' : esc(prof.nombre.split(' ')[0])) + ' · ' + AQD.relativa(m.fecha) + ', ' + esc(m.hora) + '</small></div>';
        }).join('') + '</div>', { sub: esc(AQD.grupo(a.grupo).nombre), pie: '<form class="al-responder" id="al-form"><label class="sr-only" for="al-txt">Escribe a ' + esc(prof.nombre) + '</label><textarea id="al-txt" rows="2" class="pin" placeholder="' + (peque ? 'Escribe a tu profe' : 'Escribe un mensaje a ' + esc(prof.nombre.split(' ')[0])) + '"></textarea><button class="pb pb-pri" type="submit">' + I('send', 15) + 'Enviar</button></form><p class="err peq" id="al-err" role="alert" hidden></p>' }) + '</div>' +
        '<div class="c-5 pp-pila">' + AQP.panel('Comentarios del profesorado', com.length ? com.map(function (c) { var p = AQD.profesor(c.de); return '<figure class="al-coment"><blockquote>' + esc(c.texto) + '</blockquote><figcaption>' + AQP.avatar(p, 'av-peq') + '<span><b>' + esc(p.nombre) + '</b> · ' + AQD.fecha(c.fecha) + '</span></figcaption></figure>'; }).join('') : '<p class="gris peq">Sin comentarios.</p>') +
        AQP.panel('Avisos del centro', '<ul class="pp-lista">' + AQD.d.avisos.map(function (v) { return '<li class="al-aviso"><span class="al-av-ic">' + I('megaphone', 16) + '</span><div><b class="neg">' + esc(v.titulo) + '</b><div class="meta">' + esc(v.texto) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true }) + '</div></div></div>';
      el.querySelector('#al-form').addEventListener('submit', function (e) {
        e.preventDefault(); var t = el.querySelector('#al-txt').value.trim(), err = el.querySelector('#al-err');
        if (!t) { err.hidden = false; err.textContent = 'Escribe el mensaje antes de enviarlo.'; return; }
        AQD.guardar(function (d) { d.mensajesAlumno.push({ id: 'ma-' + Date.now(), alumno: id, de: id, fecha: d.hoy, hora: AQD.ahora(), texto: t }); }, 'mensaje-alumno');
        pinta(); AQI.pinta(el); var h = el.querySelector('.al-hilo'); h.scrollTop = h.scrollHeight;
        AQD.simulado('Aviso de mensaje nuevo a ' + prof.nombre);
      });
      var h = el.querySelector('.al-hilo'); h.scrollTop = h.scrollHeight;
    }
    pinta();
  });
})();
