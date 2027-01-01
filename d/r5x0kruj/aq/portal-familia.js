/* AQ Portal · Portal de familias (Laura Soler, madre de Lucía y Pablo). Mobile first.
   Usa AQAF (portal-alumno.js) para asistencia, deberes, calendario y simulacros. */
(function () {
  var I = function (n, s) { return AQI.svg(n, s); };
  var esc = AQD.esc;
  var F = function () { return AQAF; };
  var VACIO = '<svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>';

  /* ---------- Datos propios del portal de familias (se crean una vez) ---------- */
  function iniciaDatos() {
    if (AQD.d.documentosFamilia) return;
    AQD.guardar(function (d) {
      d.documentosFamilia = [
        { id: 'doc-1', familia: 'fam-martinez', alumno: 'lucia', titulo: 'Matrícula 2026–2027 · Lucía', tipo: 'firma', estado: 'firmado', fecha: '2026-09-02' },
        { id: 'doc-2', familia: 'fam-martinez', alumno: 'pablo', titulo: 'Matrícula 2026–2027 · Pablo', tipo: 'firma', estado: 'firmado', fecha: '2026-09-02' },
        { id: 'doc-3', familia: 'fam-martinez', alumno: null, titulo: 'Autorización de uso de imagen 2026–2027', tipo: 'firma', estado: 'pendiente', fecha: '2027-03-01', texto: 'Autorizas a AQ a usar fotos de clase en las que aparezcan Lucía y Pablo en la web y en las redes del centro. Puedes retirarla cuando quieras.' },
        { id: 'doc-4', familia: 'fam-martinez', alumno: 'lucia', titulo: 'Copia del DNI de Lucía (examen de Cambridge)', tipo: 'subida', estado: 'pendiente', fecha: '2027-03-05', ligado: 'ins-1' },
        { id: 'doc-5', familia: 'fam-martinez', alumno: null, titulo: 'Protección de datos (RGPD): información y consentimiento', tipo: 'lectura', estado: 'aceptado', fecha: '2026-09-02' },
        { id: 'doc-6', familia: 'fam-martinez', alumno: null, titulo: 'Normas del centro y calendario 2026–2027', tipo: 'lectura', estado: 'aceptado', fecha: '2026-09-02' }
      ];
      d.avisosAusencia = d.avisosAusencia || [];
    }, 'init-familia');
  }

  function fam(ctx) { return AQD.familia(ctx.u.familia); }
  function hijos(ctx) { return fam(ctx).hijos; }
  function hijoSel(ctx) { var h = localStorage.getItem('aqp-hijo'); return hijos(ctx).indexOf(h) > -1 ? h : hijos(ctx)[0]; }
  function nombre(id) { return AQD.alumno(id).corto; }
  function corto(id) { return F().nombreCorto(id); }

  function selector(ctx, opciones) {
    var sel = opciones && opciones.valor || hijoSel(ctx);
    var lista = hijos(ctx).slice(); if (opciones && opciones.ambos) lista.push('ambos');
    return '<div class="fa-hijos' + (lista.length > 2 ? ' tres' : '') + '" role="group" aria-label="Elegir hijo o hija">' + lista.map(function (id) {
      if (id === 'ambos') return '<button type="button" data-hijo="ambos" aria-pressed="' + (sel === 'ambos') + '"><span class="av av-peq fa-av-ambos" aria-hidden="true">' + I('users', 13) + '</span><span><b>Los dos</b><small>Calendario conjunto</small></span></button>';
      var a = AQD.alumno(id), g = AQD.grupo(a.grupo);
      return '<button type="button" data-hijo="' + id + '" aria-pressed="' + (sel === id) + '">' + AQP.avatar(a, 'av-peq fa-av-' + id) + '<span><b>' + esc(a.corto) + '</b><small>' + esc(g.nombre) + ' · ' + esc(g.etapa === 'Primaria' ? 'Primaria' : g.nivel) + '</small></span></button>';
    }).join('') + '</div>';
  }
  function enlazaSelector(el, fn) {
    el.querySelectorAll('[data-hijo]').forEach(function (b) {
      b.addEventListener('click', function () { var h = b.getAttribute('data-hijo'); if (fn) return fn(h); localStorage.setItem('aqp-hijo', h); AQP.render(); });
    });
  }
  function pinta(el, html) { el.innerHTML = '<div class="fa">' + html + '</div>'; AQI.pinta(el); }

  /* ---------- Pendientes de la familia ---------- */
  function renovPend(ctx) { return hijos(ctx).filter(function (id) { var r = AQD.renovacion(id); return r && (r.estado === 'pendiente' || r.estado === 'info'); }); }
  function mensajes(ctx) {
    var f = fam(ctx);
    var lista = AQD.d.comunicaciones.filter(function (c) { return c.para === f.id || c.para === 'todas'; }).slice();
    // Recordatorio de reserva enviado desde dirección sin comunicación propia
    hijos(ctx).forEach(function (id) {
      var r = AQD.renovacion(id); if (!r || !r.recordatorios || r.estado === 'confirmada') return;
      var hay = lista.some(function (c) { return c.tipo === 'renovacion' && c.id !== 'cm-3' && (!c.alumno || c.alumno === id); });
      if (!hay) lista.push({ id: 'rec-' + id, fecha: (r.ultimoRecordatorio || AQD.hoy()).slice(0, 10), de: 'centro', para: f.id, alumno: id, tipo: 'renovacion', asunto: 'Recordatorio: reserva de plaza 2027–2028 de ' + nombre(id), texto: 'Te recordamos que la plaza de ' + nombre(id) + ' para el curso 2027–2028 está pendiente de confirmar. Puedes hacerlo desde Reserva de plaza en AQ Portal.', leida: !!(AQD.d.leidasFamilia || {})['rec-' + id], canal: 'portal', sintetica: true });
    });
    return lista.sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; });
  }
  function noLeidos(ctx) { return mensajes(ctx).filter(function (m) { return !m.leida; }).length; }
  AQP.contador('familia', 'reserva', function () { var u = AQD.usuario(); if (u.rol !== 'familia') return 0; return renovPend({ u: u }).length; });
  AQP.contador('familia', 'mensajes', function () { var u = AQD.usuario(); if (u.rol !== 'familia') return 0; return noLeidos({ u: u }); });

  var TIPO_MSG = { comentario: ['Comentario', 'message-circle', 'info'], aviso: ['Aviso del centro', 'megaphone', 'neutro'], renovacion: ['Reserva de plaza', 'calendar-check', 'aviso'], asistencia: ['Asistencia', 'user-check', 'error'], tutoria: ['Tutoría', 'users', 'info'], examen: ['Exámenes', 'award', 'neutro'] };

  /* ================= Inicio ================= */
  AQP.vista('familia', 'inicio', function (el, ctx) {
    iniciaDatos();
    var id = hijoSel(ctx), a = AQD.alumno(id), g = AQD.grupo(a.grupo), prof = AQD.profesor(g.profesor), hoy = AQD.hoy();
    var asis = F().asistencia(id), tareas = F().tareas(id), media = F().mediaNotas(id), sims = F().simulacros(id);
    var hechas = tareas.filter(function (t) { return t.estado === 'entregada' || t.estado === 'revision'; }), pend = tareas.filter(function (t) { return t.estado === 'pendiente' || t.estado === 'atrasada'; });

    // Acciones pendientes (compactas)
    var acc = [], filaRes = '';
    var rp = renovPend(ctx);
    if (rp.length) {
      var rec = rp.some(function (h) { return AQD.renovacion(h).recordatorios > 0; });
      filaRes = '<div class="fa-acc fa-acc-pri fa-reserva" role="region" aria-label="Reserva de plaza"><span class="fa-acc-ic">' + I('calendar-check', 18) + '</span><div><b>Reserva de plaza 2027–2028</b><span>' + rp.map(nombre).join(' y ') + (rp.length > 1 ? ' tienen' : ' tiene') + ' la plaza pendiente de confirmar' + (rec ? '. El centro te ha enviado un recordatorio.' : '.') + '</span></div><a class="pb pb-pri" href="#/reserva">Revisar</a></div>';
    }
    AQD.d.inscripciones.filter(function (x) { return hijos(ctx).indexOf(x.alumno) > -1 && x.estado !== 'confirmada'; }).forEach(function (x) {
      acc.push('<li class="fa-acc"><span class="fa-acc-ic">' + I('award', 18) + '</span><div><b>Inscripción a ' + esc(x.examen) + '</b><span>' + esc(nombre(x.alumno)) + ' · ' + (x.documentacion !== 'Completa' ? esc(x.documentacion) : 'Falta confirmar la inscripción') + ' · plazo hasta el 26 de marzo</span></div><a class="pb pb-sec pb-peq" href="#/examenes">Ver</a></li>');
    });
    AQD.d.recibos.filter(function (r) { return r.familia === ctx.u.familia && r.estado === 'pendiente'; }).forEach(function (r) {
      acc.push('<li class="fa-acc"><span class="fa-acc-ic">' + I('receipt', 18) + '</span><div><b>Recibo pendiente</b><span>' + esc(r.concepto) + (r.vence ? ' · vence el ' + AQD.fecha(r.vence) : '') + '</span></div><a class="pb pb-sec pb-peq" href="#/pagos">Ver</a></li>');
    });
    var docP = (AQD.d.documentosFamilia || []).filter(function (d) { return d.estado === 'pendiente' && d.tipo === 'firma'; });
    if (docP.length) acc.push('<li class="fa-acc"><span class="fa-acc-ic">' + I('file-text', 18) + '</span><div><b>' + docP.length + (docP.length === 1 ? ' documento para firmar' : ' documentos para firmar') + '</b><span>' + esc(docP[0].titulo) + '</span></div><a class="pb pb-sec pb-peq" href="#/documentos">Ver</a></li>');
    var confirmadas = hijos(ctx).filter(function (h) { var r = AQD.renovacion(h); return r && r.estado === 'confirmada'; });
    if (!rp.length && confirmadas.length) filaRes = '<p class="fa-ok fa-reserva">' + I('circle-check', 16) + '<span>Plaza 2027–2028 confirmada para ' + confirmadas.map(nombre).join(' y ') + '.</span><a href="#/reserva">Ver detalle</a></p>';
    var pAcc = acc.length ? AQP.panel('Otras gestiones pendientes', '<ul class="pp-lista fa-accs">' + acc.join('') + '</ul>', { sinPadding: true }) : '';

    // Resumen del hijo
    var ult = sims[sims.length - 1], pri = sims[0];
    var kpis = '<div class="fa-kpis">' +
      '<div><small>Asistencia</small><b>' + asis.pct + ' %</b><span>' + asis.presentes + ' de ' + asis.total + ' clases</span></div>' +
      '<div><small>Puntualidad</small><b>' + asis.puntualidad + ' %</b><span>' + (asis.retrasos ? asis.retrasos + (asis.retrasos === 1 ? ' retraso' : ' retrasos') : 'sin retrasos') + '</span></div>' +
      '<div><small>Deberes entregados</small><b>' + hechas.length + '/' + tareas.length + '</b><span>' + (pend.length ? pend.length + (pend.length === 1 ? ' pendiente' : ' pendientes') : 'todo al día') + '</span></div>' +
      '<div><small>Media del trimestre</small><b>' + (media != null ? String(media).replace('.', ',') : '–') + '</b><span>sobre 10</span></div></div>';
    var hoyReg = asis.sesiones.filter(function (s) { return s.fecha === hoy && s.registrada; })[0];
    var avisoHoy = hoyReg && hoyReg.estado !== 'presente' ? AQP.msg('<b>Hoy, ' + hoyReg.ini + ':</b> ' + { ausente: 'ausencia', 'ausente-j': 'ausencia justificada', retraso: 'retraso' }[hoyReg.estado] + ' registrada por ' + esc(prof.nombre) + '. <a href="#/asistencia">Ver asistencia</a>', hoyReg.estado === 'ausente' ? 'aviso' : 'info') : '';
    var cambridge = ult ? '<a class="fa-camb" href="#/progreso"><div><small>Preparación para Cambridge ' + esc(g.nivel) + '</small><b>' + F().global(ult) + '<span> en el último simulacro</span></b><span class="gris peq">Orientativo · ' + AQD.fecha(ult.fecha) + (sims.length > 1 ? ' · ' + (F().global(ult) - F().global(pri) >= 0 ? '+' : '') + (F().global(ult) - F().global(pri)) + ' desde ' + AQD.fecha(pri.fecha) : '') + '</span></div>' + mini(sims) + '</a>' :
      (g.examen ? '<a class="fa-camb" href="#/progreso"><div><small>Preparación para ' + esc(g.examen) + '</small><b>' + (AQD.d.inscripciones.some(function (x) { return x.alumno === id && x.estado === 'confirmada'; }) ? 'Inscripción confirmada' : 'Inscripción pendiente') + '</b><span class="gris peq">Simulacro en clase la semana del 22 de marzo</span></div>' + I('chevron-right', 18) + '</a>' : '');
    var pProg = AQP.panel('El progreso de ' + esc(a.corto), avisoHoy + kpis + cambridge, { sub: esc(g.nombre) + ' · ' + esc(prof.nombre), accion: '<a href="#/progreso">Ver progreso</a>', clase: 'fa-prog' });

    // Deberes
    var pDeb = AQP.panel('Deberes', tareas.length ? '<ul class="pp-lista">' + tareas.filter(function (t) { return t.estado !== 'no-entregada'; }).slice(0, 4).map(function (t) { return '<li><div style="min-width:0;flex:1"><b class="neg">' + esc(t.act.titulo) + '</b><div class="meta">' + esc(t.act.tipo) + ' · para el ' + AQD.fecha(t.act.entrega, 'corta') + '</div></div><div class="der">' + F().tagTarea(t) + '</div></li>'; }).join('') + '</ul>' : AQP.vacio('Sin deberes asignados', '', 'clipboard-check'), { sinPadding: true, sub: 'Actividades de AQ Learn' });

    // Comentario y agenda
    var com = F().comentarios(id)[0];
    var pCom = com ? AQP.panel('Comentarios del profesorado', '<figure class="al-coment"><blockquote>' + esc(com.texto) + '</blockquote><figcaption>' + AQP.avatar(AQD.profesor(com.de), 'av-peq') + '<span><b>' + esc(AQD.profesor(com.de).nombre) + '</b> · ' + AQD.relativa(com.fecha) + '</span></figcaption></figure>', { accion: '<a href="#/mensajes">Responder</a>' }) : '';
    var ev = F().eventos(id, hoy, F().mas(hoy, 100)), pc = ev.filter(function (e) { return e.tipo === 'clase'; })[0];
    var prox = (pc ? [pc] : []).concat(ev.filter(function (e) { return e.tipo !== 'clase'; }).slice(0, 4));
    var pAg = AQP.panel('Próximas fechas', '<ul class="pp-lista fa-agenda">' + prox.map(function (e) { var t = F().TIPOS_EV[e.tipo]; return '<li><span class="al-fecha-c"><b>' + F().obj(e.fecha).getDate() + '</b>' + AQD.MESES[F().obj(e.fecha).getMonth()].slice(0, 3) + '</span><div style="min-width:0"><b class="neg">' + esc(e.titulo) + '</b><div class="meta">' + (e.fecha === hoy ? 'Hoy · ' : '') + (e.ini ? e.ini + ' · ' : '') + esc(e.sub) + '</div></div><span class="der fa-ev-tipo fa-ev-' + e.tipo + '">' + I(t[1], 14) + '<span class="sr-only">' + t[0] + '</span></span></li>'; }).join('') + '</ul>', { sinPadding: true, accion: '<a href="#/calendario">Calendario</a>' });
    var avs = AQD.d.avisos;
    var pAv = AQP.panel('Avisos del centro', '<ul class="pp-lista">' + avs.map(function (v) { return '<li class="al-aviso"><span class="al-av-ic ' + (v.tipo === 'aviso' ? 'aviso' : '') + '">' + I(v.tipo === 'aviso' ? 'triangle-alert' : 'megaphone', 16) + '</span><div><b class="neg">' + esc(v.titulo) + '</b><div class="meta">' + esc(v.texto) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true });

    pinta(el, '<header class="fa-cab"><div><p class="al-fecha">' + AQD.fecha(hoy, 'larga') + '</p><h1>Hola, ' + esc(ctx.u.corto) + '</h1></div></header>' + selector(ctx) +
      filaRes + '<div class="pp-rejilla fa-rej"><div class="c-8 pp-pila">' + pProg + pDeb + pCom + '</div><div class="c-4 pp-pila">' + pAcc + pAg + pAv + '</div></div>');
    enlazaSelector(el);
  });

  function mini(sims) {
    if (sims.length < 2) return '';
    var v = sims.map(F().global), min = 150, max = 185, W = 96, H = 36;
    var pts = v.map(function (x, i) { return [(i / (v.length - 1)) * (W - 6) + 3, H - 3 - (x - min) / (max - min) * (H - 6)]; });
    return '<svg class="fa-mini" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true"><polyline fill="none" stroke="#233D60" stroke-width="2" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>' + pts.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 3.5 : 2.5) + '" fill="' + (i === pts.length - 1 ? '#233D60' : '#fff') + '" stroke="#233D60" stroke-width="1.5"/>'; }).join('') + '</svg>';
  }

  /* ================= Progreso ================= */
  AQP.vista('familia', 'progreso', function (el, ctx) {
    iniciaDatos();
    var id = hijoSel(ctx), a = AQD.alumno(id), g = AQD.grupo(a.grupo), prof = AQD.profesor(g.profesor);
    var asis = F().asistencia(id), tareas = F().tareas(id), media = F().mediaNotas(id), sims = F().simulacros(id), notas = AQD.d.notas[id] || [];
    var hechas = tareas.filter(function (t) { return t.estado === 'entregada' || t.estado === 'revision'; });
    var h = '<header class="fa-cab"><div><h1>El progreso de ' + esc(a.corto) + '</h1><p class="gris">' + esc(g.nombre) + ' · ' + esc(prof.nombre) + ' · curso ' + AQD.d.curso + '</p></div></header>' + selector(ctx);
    h += AQP.panel('Resumen académico', '<div class="fa-kpis">' +
      '<div><small>Media del trimestre</small><b>' + (media != null ? String(media).replace('.', ',') : '–') + '</b><span>' + notas.length + ' notas · sobre 10</span></div>' +
      '<div><small>Asistencia</small><b>' + asis.pct + ' %</b><span>' + asis.presentes + ' de ' + asis.total + ' clases</span></div>' +
      '<div><small>Deberes entregados</small><b>' + hechas.length + '/' + tareas.length + '</b><span>en AQ Learn</span></div>' +
      '<div><small>Puntualidad</small><b>' + asis.puntualidad + ' %</b><span>' + asis.retrasos + (asis.retrasos === 1 ? ' retraso' : ' retrasos') + '</span></div></div>' +
      '<ul class="pp-lista al-notas fa-notas">' + notas.slice().reverse().map(function (n) { return '<li><div style="flex:1;min-width:0"><b class="neg">' + esc(n.nombre) + '</b><div class="meta">' + AQD.fecha(n.fecha) + '</div></div><div class="der"><div class="fa-nbar">' + AQP.barra(n.nota * 10) + '</div><span class="al-nota">' + String(n.nota).replace('.', ',') + '</span></div></li>'; }).join('') + '</ul>', { sinPadding: true, sub: '2.º trimestre · notas de ' + esc(prof.nombre) });

    h += '<div class="pp-rejilla mt-24"><div class="c-7 pp-pila">';
    if (sims.length) {
      var ult = sims[sims.length - 1];
      h += AQP.panel('Preparación para Cambridge ' + esc(g.nivel), F().graficoSimulacros(sims) +
        '<div class="fa-partes">' + Object.keys(F().PARTES).filter(function (p) { return ult.partes[p] != null; }).map(function (p) { return '<div><small>' + F().PARTES[p] + '</small><b>' + ult.partes[p] + '</b></div>'; }).join('') + '<div class="glob"><small>Global</small><b>' + F().global(ult) + '</b></div></div>',
        { sub: sims.length + ' simulacros de ' + esc(g.examen) + ' en AQ Learn · Cambridge English Scale', pie: AQP.msg('Puntuaciones orientativas de los simulacros hechos en AQ. No son resultados oficiales de Cambridge ni una previsión de la nota del examen.', 'info') });
    } else if (g.examen) {
      var ins = AQD.d.inscripciones.filter(function (x) { return x.alumno === id; })[0];
      h += AQP.panel('Preparación para ' + esc(g.examen), '<ul class="pp-lista">' + F().examenes(id).map(function (e) { return '<li><span class="al-fecha-c"><b>' + F().obj(e.fecha).getDate() + '</b>' + AQD.MESES[F().obj(e.fecha).getMonth()].slice(0, 3) + '</span><div><b class="neg">' + esc(e.titulo) + '</b><div class="meta">' + esc(e.tipo === 'oficial' ? 'Examen oficial · ' + e.sub : e.sub) + '</div></div><div class="der">' + (e.tipo === 'oficial' ? AQP.tag(e.estado === 'confirmada' ? 'Inscripción confirmada' : 'Inscripción pendiente', e.estado === 'confirmada' ? 'ok' : 'aviso') : AQP.tag('Simulacro en clase', 'info')) + '</div></li>'; }).join('') + '</ul>' +
        '<div class="cuerpo"><p class="gris peq">En Primaria el seguimiento se hace en clase y con las actividades de AQ Play. ' + esc(prof.nombre.split(' ')[0]) + ' comentará el simulacro en el informe del 2.º trimestre.</p></div>', { sinPadding: true, sub: ins ? 'Examen el ' + AQD.fecha(ins.fecha) : '' });
    }
    h += AQP.panel('Deberes y actividades', '<ul class="pp-lista">' + tareas.map(function (t) { return '<li><div style="min-width:0;flex:1"><b class="neg">' + esc(t.act.titulo) + '</b><div class="meta">' + F().compHtml(t.act.competencia) + esc(t.act.tipo) + ' · para el ' + AQD.fecha(t.act.entrega, 'corta') + (t.fecha && (t.estado === 'entregada' || t.estado === 'revision') ? ' · entregada ' + AQD.relativa(t.fecha) : '') + '</div></div><div class="der">' + F().tagTarea(t) + '</div></li>'; }).join('') + '</ul>', { sinPadding: true, sub: hechas.length + (hechas.length === 1 ? ' realizada' : ' realizadas') + ' · ' + (tareas.length - hechas.length) + ' sin entregar' });
    h += '</div><div class="c-5 pp-pila">';
    var coms = F().comentarios(id);
    h += AQP.panel('Comentarios del profesorado', coms.length ? coms.map(function (c) { var p = AQD.profesor(c.de); return '<figure class="al-coment"><blockquote>' + esc(c.texto) + '</blockquote><figcaption>' + AQP.avatar(p, 'av-peq') + '<span><b>' + esc(p.nombre) + '</b> · ' + AQD.fecha(c.fecha) + '</span></figcaption></figure>'; }).join('') : '<p class="gris peq">Sin comentarios todavía.</p>', { accion: '<a href="#/mensajes/tutorias">Pedir tutoría</a>' });
    var infs = F().informes(id);
    h += AQP.panel('Informes trimestrales', infs.length ? '<div class="al-infs">' + infs.map(function (x) { return '<button type="button" class="al-inf" data-inf="' + x.id + '">' + I('file-text', 16) + '<span><b>Informe del ' + esc(x.trimestre) + '</b><small>' + esc(AQD.profesor(x.autor).nombre) + ' · ' + AQD.fecha(x.fecha) + '</small></span>' + I('chevron-right', 15) + '</button>'; }).join('') + '</div>' + (AQD.d.informes.some(function (x) { return x.alumno === id && x.estado !== 'publicado'; }) ? '<p class="gris peq mt-16">El informe del 2.º trimestre se publicará al terminar el trimestre.</p>' : '') : AQP.vacio('Sin informes publicados', '', 'file-text'));
    var tray = F().trayectoria(id);
    h += AQP.panel('Trayectoria en AQ', '<ol class="fa-tray">' + tray.slice().reverse().map(function (t) { return '<li class="' + (t.actual ? 'actual' : '') + '"><small>' + esc(t.curso) + '</small><b>' + esc(t.grupo) + '</b><span class="gris">' + esc(t.nivel) + '</span>' + (t.cert ? '<span class="al-cert">' + I('award', 12) + esc(t.cert) + ' (oficial)</span>' : '') + '</li>'; }).join('') + '</ol>', { sub: 'En AQ desde ' + a.desde });
    h += '</div></div>';
    pinta(el, h);
    enlazaSelector(el);
    el.querySelectorAll('[data-inf]').forEach(function (b) { b.addEventListener('click', function () { F().abreInforme(b.getAttribute('data-inf')); }); });
  });

  /* ================= Asistencia ================= */
  AQP.vista('familia', 'asistencia', function (el, ctx) {
    iniciaDatos();
    var id = hijoSel(ctx), a = AQD.alumno(id), g = AQD.grupo(a.grupo), prof = AQD.profesor(g.profesor), asis = F().asistencia(id), hoy = AQD.hoy();
    var porMes = {}; asis.sesiones.forEach(function (s) { var m = s.fecha.slice(0, 7); (porMes[m] = porMes[m] || []).push(s); });
    var proximas = F().eventos(id, hoy, F().mas(hoy, 21)).filter(function (e) { return e.tipo === 'clase' || e.tipo === 'simulacro'; });
    var avisos = (AQD.d.avisosAusencia || []).filter(function (x) { return x.alumno === id; });
    var hoyReg = asis.sesiones.filter(function (s) { return s.fecha === hoy && s.registrada && s.estado !== 'presente'; })[0];
    var h = '<header class="fa-cab"><div><h1>Asistencia</h1><p class="gris">' + esc(g.nombre) + ' · ' + esc(AQD.horarioTexto(g)) + '</p></div></header>' + selector(ctx) +
      (hoyReg ? AQP.msg('<b>Hoy, ' + hoyReg.ini + ':</b> ' + esc(prof.nombre) + ' ha registrado ' + { ausente: 'una ausencia', 'ausente-j': 'una ausencia justificada', retraso: 'un retraso' }[hoyReg.estado] + ' de ' + esc(a.corto) + '. Si ya lo sabías, no tienes que hacer nada.', hoyReg.estado === 'ausente' ? 'aviso' : 'info') + '<div class="mt-16"></div>' : '') +
      AQP.kpis([{ t: 'Asistencia', v: asis.pct + ' %' }, { t: 'Puntualidad', v: asis.puntualidad + ' %' }, { t: 'Ausencias justificadas', v: asis.ausJ }, { t: 'Ausencias sin justificar', v: asis.ausNJ }, { t: 'Retrasos', v: asis.retrasos }]);
    h += '<div class="pp-rejilla mt-24"><div class="c-7">' + AQP.panel('Clases del 2.º trimestre', Object.keys(porMes).map(function (m) {
      return '<div class="fa-mes-t">' + AQD.MESES[+m.slice(5) - 1].charAt(0).toUpperCase() + AQD.MESES[+m.slice(5) - 1].slice(1) + '</div><ul class="pp-lista">' + porMes[m].map(function (s) { return '<li><div style="flex:1"><b class="neg">' + AQD.fecha(s.fecha, 'larga') + '</b><div class="meta">' + s.ini + '–' + s.fin + (s.nota ? ' · ' + esc(s.nota) : '') + '</div></div><div class="der">' + F().tagAsis(s.estado) + '</div></li>'; }).join('') + '</ul>';
    }).join(''), { sinPadding: true, sub: 'Registrada por ' + esc(prof.nombre) + ' al pasar lista' }) + '</div>';
    h += '<div class="c-5 pp-pila">' + AQP.panel('Avisar de una ausencia', '<form id="fa-aus" class="pp-pila" style="gap:14px" novalidate>' +
      '<div class="pf"><label for="fa-aus-f">Clase</label><select id="fa-aus-f">' + proximas.map(function (e) { return '<option value="' + e.fecha + '">' + AQD.fecha(e.fecha, 'larga') + ', ' + e.ini + (e.tipo === 'simulacro' ? ' (simulacro)' : '') + '</option>'; }).join('') + '</select></div>' +
      '<div class="pf"><label for="fa-aus-m">Motivo</label><select id="fa-aus-m"><option>Cita médica</option><option>Enfermedad</option><option>Asunto familiar</option><option>Actividad del colegio</option><option>Otro</option></select></div>' +
      '<div class="pf"><label for="fa-aus-n">Comentario para ' + esc(prof.nombre.split(' ')[0]) + ' (opcional)</label><textarea id="fa-aus-n" rows="2"></textarea></div>' +
      '<button class="pb pb-pri pb-gr" type="submit">' + I('send', 16) + 'Enviar aviso</button></form>', { sub: 'Lo recibe ' + esc(prof.nombre) + ' y queda como ausencia justificada' }) +
      (avisos.length ? AQP.panel('Avisos enviados', '<ul class="pp-lista">' + avisos.map(function (x) { return '<li><div style="flex:1"><b class="neg">' + AQD.fecha(x.fecha, 'larga') + '</b><div class="meta">' + esc(x.motivo) + ' · enviado ' + AQD.relativa(x.enviado) + '</div></div><div class="der">' + AQP.tag('Recibido', 'ok') + '</div></li>'; }).join('') + '</ul>', { sinPadding: true }) : '') + '</div></div>';
    pinta(el, h);
    enlazaSelector(el);
    el.querySelector('#fa-aus').addEventListener('submit', function (e) {
      e.preventDefault(); var f = el.querySelector('#fa-aus-f').value, m = el.querySelector('#fa-aus-m').value, n = el.querySelector('#fa-aus-n').value.trim();
      AQD.guardar(function (d) { d.avisosAusencia = d.avisosAusencia || []; d.avisosAusencia.push({ id: 'aa-' + Date.now(), familia: ctx.u.familia, alumno: id, grupo: g.id, fecha: f, motivo: m, nota: n, enviado: d.hoy }); }, 'aviso-ausencia');
      AQD.evento('asistencia', ctx.u.nombre + ' avisa de que ' + corto(id) + ' faltará el ' + AQD.fecha(f) + ' (' + m.toLowerCase() + ')', false);
      AQD.simulado('Aviso de ausencia enviado a ' + prof.nombre);
      AQP.render();
    });
  });

  /* ================= Calendario ================= */
  var calEstado = { mes: null, quien: null };
  AQP.vista('familia', 'calendario', function (el, ctx) {
    var hoy = AQD.hoy(); if (!calEstado.mes) calEstado.mes = hoy.slice(0, 7);
    var quien = calEstado.quien || hijoSel(ctx);
    var ids = quien === 'ambos' ? hijos(ctx) : [quien];
    pinta(el, '<header class="fa-cab"><div><h1>Calendario</h1><p class="gris">Clases, entregas, simulacros, exámenes y días sin clase.</p></div></header>' + selector(ctx, { ambos: true, valor: quien }) +
      AQP.panel('Esta semana', F().semana(ids, F().lunesDe(hoy), { compacta: true }), { sub: 'Del ' + AQD.fecha(F().lunesDe(hoy)) + ' al ' + AQD.fecha(F().mas(F().lunesDe(hoy), 6)) }) +
      '<div class="pp-panel mt-24"><div id="fa-mes"></div></div>');
    enlazaSelector(el, function (h) { calEstado.quien = h; if (h !== 'ambos') localStorage.setItem('aqp-hijo', h); AQP.render(); });
    F().mes(el.querySelector('#fa-mes'), ids, calEstado); AQI.pinta(el);
  });

  /* ================= Mensajes y tutorías ================= */
  AQP.vista('familia', 'mensajes', function (el, ctx) {
    iniciaDatos();
    var pest = ctx.partes[1] === 'tutorias' ? 'tutorias' : 'mensajes';
    var lista = mensajes(ctx), id = hijoSel(ctx);
    var tabs = '<div class="pp-tabs" role="tablist"><a role="tab" href="#/mensajes" aria-selected="' + (pest === 'mensajes') + '">Mensajes' + (noLeidos(ctx) ? ' <span class="fa-num">' + noLeidos(ctx) + '</span>' : '') + '</a><a role="tab" href="#/mensajes/tutorias" aria-selected="' + (pest === 'tutorias') + '">Tutorías</a></div>';
    var h = '<header class="fa-cab"><div><h1>Mensajes y tutorías</h1><p class="gris">Comentarios del profesorado, avisos del centro y solicitudes de tutoría.</p></div></header>' + tabs;
    if (pest === 'mensajes') {
      h += AQP.panel('', lista.length ? '<ul class="pp-lista fa-msjs">' + lista.map(function (m) {
        var t = TIPO_MSG[m.tipo] || ['Mensaje', 'mail', 'neutro'], p = AQD.profesor(m.de);
        return '<li><button type="button" class="fa-msj' + (m.leida ? '' : ' nueva') + '" data-msj="' + m.id + '">' + (p ? AQP.avatar(p) : '<span class="av fa-av-centro" aria-hidden="true"><img src="img/logo.png" alt=""></span>') +
          '<span class="fa-msj-txt"><span class="fila-e"><b>' + esc(p ? p.nombre : 'AQ Centro de Inglés') + '</b><small>' + AQD.relativa(m.fecha) + '</small></span><span class="asunto">' + (m.leida ? '' : '<i class="fa-punto" aria-label="Sin leer"></i>') + esc(m.asunto) + '</span><span class="prev">' + esc(m.texto) + '</span><span class="fa-msj-tag fa-t-' + t[2] + '">' + I(t[1], 12) + t[0] + (m.alumno ? ' · ' + esc(nombre(m.alumno)) : '') + '</span></span></button></li>';
      }).join('') + '</ul>' : AQP.vacio('No tienes mensajes', '', 'inbox'), { sinPadding: true });
    } else {
      var tut = (AQD.d.tutorias || []).filter(function (t) { return t.familia === ctx.u.familia; }).slice().reverse();
      var a = AQD.alumno(id), prof = F().profesorDe(id);
      h += '<div class="pp-rejilla"><div class="c-6">' + AQP.panel('Solicitar una tutoría', '<form id="fa-tut" class="pp-pila" style="gap:14px" novalidate>' +
        '<div class="pf"><span class="et">Sobre</span>' + selector(ctx) + '</div>' +
        '<div class="pf"><span class="et">Con</span><div class="fila">' + AQP.avatar(prof) + '<div><b>' + esc(prof.nombre) + '</b><div class="gris peq">Profesora de ' + esc(a.corto) + ' · ' + esc(AQD.grupo(a.grupo).nombre) + '</div></div></div></div>' +
        '<div class="pf"><label for="fa-tut-m">Modalidad</label><select id="fa-tut-m"><option>En el centro</option><option>Llamada de teléfono</option><option>Videollamada</option></select></div>' +
        '<div class="pf"><label for="fa-tut-p">Cuándo te viene mejor</label><select id="fa-tut-p"><option>Lunes o miércoles por la tarde</option><option>Martes o jueves por la tarde</option><option>Viernes por la mañana</option><option>Me adapto</option></select></div>' +
        '<div class="pf"><label for="fa-tut-t">Motivo</label><textarea id="fa-tut-t" rows="3" placeholder="Por ejemplo: quiero hablar de la preparación del examen de junio"></textarea><span class="err" id="fa-tut-e" role="alert" hidden>' + I('circle-alert', 13) + 'Cuéntale brevemente el motivo a la profesora.</span></div>' +
        '<button class="pb pb-pri pb-gr" type="submit">' + I('send', 16) + 'Solicitar tutoría</button></form>', { sub: 'La profesora te propone día y hora' }) + '</div>' +
        '<div class="c-6">' + AQP.panel('Tus solicitudes', tut.length ? '<ul class="pp-lista">' + tut.map(function (t) { var p = AQD.profesor(t.profesor); return '<li class="al-aviso"><div style="flex:1;min-width:0"><b class="neg">Tutoría sobre ' + esc(nombre(t.alumno)) + ' con ' + esc(p.nombre) + '</b><div class="meta">' + esc(t.modalidad) + ' · ' + esc(t.preferencia) + ' · pedida ' + AQD.relativa(t.fecha) + '</div><p class="peq mt-8">' + esc(t.motivo) + '</p>' + (t.propuesta ? '<p class="peq mt-8"><b>Propuesta:</b> ' + esc(t.propuesta) + '</p>' : '') + '</div><div class="der">' + (t.estado === 'confirmada' ? AQP.tag('Confirmada', 'ok') : AQP.tag('Solicitada', 'aviso')) + '</div></li>'; }).join('') + '</ul>' : AQP.vacio('No has pedido tutorías este curso', 'Cuando pidas una, verás aquí su estado.', 'users'), { sinPadding: true }) + '</div></div>';
    }
    pinta(el, h);
    el.querySelectorAll('[data-msj]').forEach(function (b) { b.addEventListener('click', function () { abreMsj(ctx, b.getAttribute('data-msj')); }); });
    var f = el.querySelector('#fa-tut');
    if (f) {
      enlazaSelector(el);
      f.addEventListener('submit', function (e) {
        e.preventDefault(); var t = el.querySelector('#fa-tut-t').value.trim(); var er = el.querySelector('#fa-tut-e');
        if (!t) { er.hidden = false; el.querySelector('#fa-tut-t').focus(); return; }
        var prof = F().profesorDe(id);
        AQD.guardar(function (d) { d.tutorias = d.tutorias || []; d.tutorias.push({ id: 'tut-' + Date.now(), familia: ctx.u.familia, alumno: id, profesor: prof.id, modalidad: el.querySelector('#fa-tut-m').value, preferencia: el.querySelector('#fa-tut-p').value, motivo: t, fecha: d.hoy, estado: 'solicitada' }); }, 'tutoria');
        AQD.evento('informes', ctx.u.nombre + ' solicita una tutoría con ' + prof.nombre + ' sobre ' + corto(id), false);
        AQD.simulado('Aviso de tutoría enviado a ' + prof.nombre + ' y copia por correo a ' + ctx.u.nombre);
        AQP.render();
      });
    }
  });
  function abreMsj(ctx, mid) {
    var m = mensajes(ctx).filter(function (x) { return x.id === mid; })[0]; if (!m) return;
    if (!m.leida) AQD.guardar(function (d) { if (m.sintetica) { d.leidasFamilia = d.leidasFamilia || {}; d.leidasFamilia[mid] = true; } else d.comunicaciones.forEach(function (c) { if (c.id === mid) c.leida = true; }); }, 'leido');
    var p = AQD.profesor(m.de), t = TIPO_MSG[m.tipo] || ['Mensaje', 'mail', 'neutro'];
    var bot = [];
    if (m.tipo === 'renovacion' && renovPend(ctx).length) bot.push({ t: 'Ir a Reserva de plaza', clase: 'pb-pri', accion: function () { AQP.ir('reserva'); } });
    if (m.tipo === 'comentario' && p) bot.push({ t: 'Pedir tutoría', clase: 'pb-sec', accion: function () { if (m.alumno) localStorage.setItem('aqp-hijo', m.alumno); AQP.ir('mensajes/tutorias'); } });
    bot.push({ t: 'Cerrar', clase: bot.length ? 'pb-fant' : 'pb-pri' });
    AQP.dialogo(esc(m.asunto), '<div class="fila">' + (p ? AQP.avatar(p) : '<span class="av fa-av-centro"><img src="img/logo.png" alt=""></span>') + '<div><b>' + esc(p ? p.nombre : 'AQ Centro de Inglés') + '</b><div class="gris peq">' + AQD.fecha(m.fecha, 'larga') + ' · ' + t[0] + (m.canal === 'correo' ? ' · enviado también por correo' : '') + '</div></div></div><p style="line-height:1.65">' + esc(m.texto) + '</p>', bot);
    AQP.render();
  }

  /* ================= Reserva de plaza ================= */
  AQP.vista('familia', 'reserva', function (el, ctx) {
    var h = '<header class="fa-cab"><div><h1>Reserva de plaza ' + AQD.d.cursoSiguiente + '</h1><p class="gris">Propuesta del centro para el curso que viene. Confirmar la plaza no supone ningún pago ahora.</p></div></header>';
    h += '<div class="fa-reservas">' + hijos(ctx).map(function (id) {
      var a = AQD.alumno(id), g = AQD.grupo(a.grupo), r = AQD.renovacion(id); if (!r) return '';
      var estado = { confirmada: AQP.tag('Plaza confirmada', 'ok'), pendiente: AQP.tag('Pendiente de confirmar', 'aviso'), info: AQP.tag('Información solicitada', 'info'), baja: AQP.tag('No continúa', 'neutro') }[r.estado];
      var confirmo = r.historial.filter(function (x) { return /confirmada/i.test(x.texto); }).slice(-1)[0];
      return '<section class="pp-panel fa-res' + (r.estado === 'confirmada' ? ' ok' : '') + '"><header><div class="fila">' + AQP.avatar(a, 'fa-av-' + id) + '<div><h2>' + esc(a.corto) + '</h2><p>Ahora en ' + esc(g.nombre) + ' · ' + esc(g.nivel) + '</p></div></div>' + estado + '</header>' +
        '<div class="cuerpo"><dl class="fa-prop"><div><dt>Grupo recomendado</dt><dd>' + esc(r.grupoRecomendado) + '</dd></div><div><dt>Horario recomendado</dt><dd>' + esc(r.horarioRecomendado || 'Por confirmar') + '</dd></div><div><dt>Curso</dt><dd>' + AQD.d.cursoSiguiente + ' · de septiembre a junio</dd></div></dl>' +
        (r.estado === 'confirmada' ? AQP.msg('Plaza confirmada' + (confirmo ? ' el ' + AQD.fecha(confirmo.fecha) : '') + '. Te hemos enviado la confirmación por correo.', 'ok') :
          r.estado === 'info' ? AQP.msg('Has pedido información' + (r.nota ? ': “' + esc(r.nota) + '”' : '') + '. Secretaría te contestará en AQ Portal. Mientras, la plaza sigue reservada para ' + esc(a.corto) + '.', 'info') : '') +
        '<details class="fa-hist"><summary>Historial de la reserva</summary><ol>' + r.historial.slice().reverse().map(function (x) { return '<li><small>' + AQD.fecha(x.fecha) + ' · ' + esc(x.canal) + '</small>' + esc(x.texto) + '</li>'; }).join('') + '</ol></details></div>' +
        (r.estado === 'pendiente' || r.estado === 'info' ? '<div class="pie fa-res-acc"><button type="button" class="pb pb-pri pb-gr" data-conf="' + id + '">' + I('check', 16) + 'Confirmar plaza</button>' + (r.estado === 'pendiente' ? '<button type="button" class="pb pb-sec pb-gr" data-info="' + id + '">Solicitar información</button>' : '') + '</div>' : '') + '</section>';
    }).join('') + '</div>';
    h += '<p class="gris peq mt-16">' + I('info', 14) + ' Si necesitas otro horario o tienes dudas sobre el grupo, usa “Solicitar información” y secretaría te contesta. La confirmación se envía por correo a ' + esc(fam(ctx).correo) + ' ' + AQP.sim('Correo simulado') + '</p>';
    pinta(el, h);
    el.querySelectorAll('[data-conf]').forEach(function (b) { b.addEventListener('click', function () { confirmar(ctx, b.getAttribute('data-conf')); }); });
    el.querySelectorAll('[data-info]').forEach(function (b) { b.addEventListener('click', function () { pedirInfo(ctx, b.getAttribute('data-info')); }); });
  });
  function confirmar(ctx, id) {
    var a = AQD.alumno(id), r = AQD.renovacion(id);
    AQP.dialogo('Confirmar la plaza de ' + esc(a.corto), '<p>Vas a reservar la plaza de <b>' + esc(a.nombre) + '</b> para el curso ' + AQD.d.cursoSiguiente + '.</p><dl class="fa-prop fa-prop-dlg"><div><dt>Grupo</dt><dd>' + esc(r.grupoRecomendado) + '</dd></div><div><dt>Horario</dt><dd>' + esc(r.horarioRecomendado) + '</dd></div></dl><p class="gris peq">La reserva no supone ningún pago ahora. Si más adelante necesitas cambiar algo, puedes hablarlo con secretaría.</p>',
      [{ t: 'Cancelar', clase: 'pb-fant' }, { t: I('check', 16) + 'Confirmar plaza', clase: 'pb-pri', accion: function () {
        AQD.guardar(function (d) { var x = d.renovaciones.filter(function (y) { return y.alumno === id; })[0]; x.estado = 'confirmada'; x.historial.push({ fecha: d.hoy, texto: 'Plaza confirmada desde AQ Portal', canal: 'portal' }); }, 'renovacion');
        AQD.evento('renovaciones', 'Renovación confirmada: ' + corto(id) + ' (' + r.grupoRecomendado + ')', false);
        AQD.simulado('Correo de confirmación enviado a ' + ctx.u.nombre);
        AQP.render();
      } }]);
  }
  function pedirInfo(ctx, id) {
    var a = AQD.alumno(id);
    AQP.dialogo('Solicitar información', '<p>Cuéntanos qué necesitas saber sobre la plaza de ' + esc(a.corto) + ' y secretaría te contestará.</p><div class="pf"><label for="fa-info-t">Tu consulta</label><textarea id="fa-info-t" rows="3" placeholder="Por ejemplo: ¿hay otro horario los lunes y miércoles?"></textarea><span class="err" id="fa-info-e" role="alert" hidden>' + I('circle-alert', 13) + 'Escribe tu consulta.</span></div>',
      [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Enviar consulta', clase: 'pb-pri', accion: function (c, dlg) {
        var t = dlg.querySelector('#fa-info-t').value.trim(); if (!t) { dlg.querySelector('#fa-info-e').hidden = false; return false; }
        AQD.guardar(function (d) { var x = d.renovaciones.filter(function (y) { return y.alumno === id; })[0]; x.estado = 'info'; x.nota = t; x.historial.push({ fecha: d.hoy, texto: 'La familia pide información: ' + t, canal: 'portal' }); }, 'renovacion');
        AQD.evento('renovaciones', 'Solicitud de información sobre la reserva: ' + corto(id), false);
        AQD.simulado('Aviso a secretaría con la consulta de ' + ctx.u.nombre);
        AQP.render();
      } }]);
  }

  /* ================= Recibos y pagos ================= */
  AQP.vista('familia', 'pagos', function (el, ctx) {
    var rs = AQD.d.recibos.filter(function (r) { return r.familia === ctx.u.familia; }).slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var pend = rs.filter(function (r) { return r.estado === 'pendiente'; });
    var h = '<header class="fa-cab"><div><h1>Recibos y pagos</h1><p class="gris">Mensualidades, material y derechos de examen de Lucía y Pablo.</p></div></header>' +
      (pend.length ? AQP.msg(pend.length + (pend.length === 1 ? ' recibo pendiente' : ' recibos pendientes') + '. Puedes pagarlo con tarjeta desde aquí o en secretaría.', 'aviso') : AQP.msg('Estás al día con los recibos.', 'ok'));
    h += '<div class="mt-16">' + AQP.panel('Recibos del curso ' + AQD.d.curso, '<ul class="pp-lista fa-recibos">' + rs.map(function (r) {
      return '<li><span class="al-t-ic">' + I('receipt', 18) + '</span><div style="flex:1;min-width:0"><b class="neg">' + esc(r.concepto) + '</b><div class="meta">Emitido el ' + AQD.fecha(r.fecha) + (r.estado === 'pendiente' && r.vence ? ' · vence el ' + AQD.fecha(r.vence) : r.pagado ? ' · pagado el ' + AQD.fecha(r.pagado) : '') + '</div></div><div class="der">' + (r.estado === 'pagado' ? AQP.tag('Pagado', 'ok') : AQP.tag('Pendiente', 'aviso')) +
        '<button type="button" class="pb pb-sec pb-peq" data-ver="' + r.id + '">Ver recibo</button>' + (r.estado === 'pendiente' ? '<button type="button" class="pb pb-pri pb-peq" data-pagar="' + r.id + '">Pagar</button>' : '') + '</div></li>';
    }).join('') + '</ul>', { sinPadding: true, accion: AQP.sim('Pagos simulados') }) + '</div>';
    h += '<div class="pp-rejilla mt-24"><div class="c-6">' + AQP.panel('Forma de pago', '<div class="fila">' + I('wallet', 18) + '<div><b>Domiciliación bancaria</b><div class="gris peq">Cuenta terminada en 4821 · titular Laura Soler</div></div></div><p class="gris peq mt-16">Las mensualidades se cargan el día 1 de cada mes. Para cambiar la cuenta, habla con secretaría.</p>') + '</div>' +
      '<div class="c-6">' + AQP.panel('Datos de facturación', '<div class="gris peq" style="line-height:1.7">Laura Soler<br>' + esc(fam(ctx).correo) + '<br>Los recibos se envían también por correo.</div>') + '</div></div>';
    pinta(el, h);
    el.querySelectorAll('[data-ver]').forEach(function (b) { b.addEventListener('click', function () { verRecibo(ctx, b.getAttribute('data-ver')); }); });
    el.querySelectorAll('[data-pagar]').forEach(function (b) { b.addEventListener('click', function () { pagar(ctx, b.getAttribute('data-pagar')); }); });
  });
  function verRecibo(ctx, rid) {
    var r = AQD.d.recibos.filter(function (x) { return x.id === rid; })[0];
    AQP.dialogo('Recibo ' + rid.toUpperCase().replace('RC-', 'AQ-2027-00'), '<dl class="fa-prop fa-prop-dlg"><div><dt>Concepto</dt><dd>' + esc(r.concepto) + '</dd></div><div><dt>Emitido</dt><dd>' + AQD.fecha(r.fecha) + '</dd></div><div><dt>Estado</dt><dd>' + (r.estado === 'pagado' ? AQP.tag('Pagado', 'ok') : AQP.tag('Pendiente', 'aviso')) + '</dd></div><div><dt>Forma de pago</dt><dd>' + (r.estado === 'pagado' ? (r.metodo || 'Domiciliación bancaria') : 'Tarjeta o secretaría') + '</dd></div><div><dt>Titular</dt><dd>Laura Soler</dd></div></dl>',
      [{ t: I('file-text', 15) + 'Descargar PDF', clase: 'pb-sec', accion: function () { AQD.simulado('Descarga del recibo en PDF'); return false; } }, { t: 'Cerrar', clase: 'pb-pri' }]);
  }
  function pagar(ctx, rid) {
    var r = AQD.d.recibos.filter(function (x) { return x.id === rid; })[0];
    AQP.dialogo('Pagar recibo', '<p><b>' + esc(r.concepto) + '</b></p><p class="gris peq">En la versión final se abre la pasarela de pago del banco de AQ. En esta demo el pago es simulado y no se pide ningún dato de tarjeta.</p>' + AQP.sim('Pago simulado'),
      [{ t: 'Cancelar', clase: 'pb-fant' }, { t: I('credit-card', 16) + 'Pagar con tarjeta', clase: 'pb-pri', accion: function () {
        AQD.guardar(function (d) { var x = d.recibos.filter(function (y) { return y.id === rid; })[0]; x.estado = 'pagado'; x.pagado = d.hoy; x.metodo = 'Tarjeta (AQ Portal)'; if (/examen/i.test(x.concepto)) d.inscripciones.forEach(function (i) { if (x.concepto.indexOf(i.examen) > -1) i.pago = 'pagado'; }); }, 'pago');
        AQD.evento('facturacion', ctx.u.nombre + ' paga desde AQ Portal: ' + r.concepto, true);
        AQD.simulado('Pago con tarjeta aceptado y justificante enviado por correo');
        AQP.render();
      } }]);
  }

  /* ================= Exámenes oficiales ================= */
  AQP.vista('familia', 'examenes', function (el, ctx) {
    iniciaDatos();
    var ins = AQD.d.inscripciones.filter(function (x) { return hijos(ctx).indexOf(x.alumno) > -1; });
    var h = '<header class="fa-cab"><div><h1>Exámenes oficiales</h1><p class="gris">Inscripciones a los exámenes de Cambridge de junio. El plazo termina el 26 de marzo.</p></div></header>';
    h += '<div class="fa-reservas">' + ins.map(function (x) {
      var a = AQD.alumno(x.alumno), docOk = x.documentacion === 'Completa', pagoOk = x.pago === 'pagado';
      var pasos = [['Plaza en la convocatoria', true, 'Reservada por el centro'], ['Documentación', docOk, docOk ? 'Completa' : x.documentacion], ['Derechos de examen', pagoOk, pagoOk ? 'Pagados' : 'Recibo pendiente'], ['Inscripción confirmada', x.estado === 'confirmada', x.estado === 'confirmada' ? 'Confirmada' : 'Falta tu confirmación']];
      return '<section class="pp-panel fa-res' + (x.estado === 'confirmada' ? ' ok' : '') + '"><header><div class="fila">' + AQP.avatar(a, 'fa-av-' + a.id) + '<div><h2>' + esc(x.examen) + '</h2><p>' + esc(a.corto) + ' · ' + AQD.fecha(x.fecha, 'larga') + '</p></div></div>' + (x.estado === 'confirmada' ? AQP.tag('Confirmada', 'ok') : AQP.tag('Pendiente', 'aviso')) + '</header><div class="cuerpo">' +
        '<ol class="fa-pasos">' + pasos.map(function (p) { return '<li class="' + (p[1] ? 'hecho' : '') + '">' + (p[1] ? I('circle-check', 18) : VACIO) + '<div><b>' + p[0] + '</b><small>' + esc(p[2]) + '</small></div></li>'; }).join('') + '</ol>' +
        '<p class="gris peq mt-16">' + esc(x.centro) + '. El horario de cada parte lo confirma Cambridge unas semanas antes.</p></div>' +
        (x.estado !== 'confirmada' ? '<div class="pie fa-res-acc">' + (!docOk ? '<label class="pb pb-sec pb-gr fa-subir">' + I('file-check', 16) + 'Subir copia del DNI<input type="file" data-subir="' + x.id + '" accept="image/*,.pdf" class="sr-only"></label>' : '') + (!pagoOk ? '<a class="pb pb-sec pb-gr" href="#/pagos">' + I('receipt', 16) + 'Ver recibo</a>' : '') + '<button type="button" class="pb pb-pri pb-gr" data-confins="' + x.id + '">Confirmar inscripción</button></div>' : '') + '</section>';
    }).join('') + '</div><p class="err peq mt-16" id="fa-ins-e" role="alert" hidden></p>';
    var sim = hijos(ctx).map(function (id) { return F().examenes(id).filter(function (e) { return e.tipo === 'simulacro'; }).map(function (e) { e.al = id; return e; }); }).reduce(function (t, x) { return t.concat(x); }, []);
    h += '<div class="mt-24">' + AQP.panel('Simulacros en clase', '<ul class="pp-lista">' + sim.map(function (e) { return '<li><span class="al-fecha-c"><b>' + F().obj(e.fecha).getDate() + '</b>' + AQD.MESES[F().obj(e.fecha).getMonth()].slice(0, 3) + '</span><div><b class="neg">' + esc(e.titulo) + ' · ' + esc(nombre(e.al)) + '</b><div class="meta">' + esc(e.sub) + ' · ' + esc(e.estado) + '</div></div></li>'; }).join('') + '</ul>', { sinPadding: true, sub: 'Semana del 22 de marzo. No hace falta inscribirse.' }) + '</div>';
    pinta(el, h);
    el.querySelectorAll('[data-subir]').forEach(function (inp) { inp.addEventListener('change', function () { if (!inp.files.length) return; subirDNI(inp.getAttribute('data-subir'), inp.files[0].name); }); });
    el.querySelectorAll('[data-confins]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = AQD.d.inscripciones.filter(function (i) { return i.id === b.getAttribute('data-confins'); })[0], e = el.querySelector('#fa-ins-e');
        if (x.documentacion !== 'Completa') { e.hidden = false; e.innerHTML = I('circle-alert', 13) + ' Antes de confirmar, sube la copia del DNI de ' + esc(nombre(x.alumno)) + '.'; AQI.pinta(e); return; }
        AQP.dialogo('Confirmar inscripción', '<p>Confirmas que <b>' + esc(AQD.alumno(x.alumno).nombre) + '</b> se presenta a <b>' + esc(x.examen) + '</b> el ' + AQD.fecha(x.fecha) + '.</p>' + (x.pago !== 'pagado' ? AQP.msg('El recibo de los derechos de examen sigue pendiente. Puedes pagarlo hasta el 26 de marzo.', 'aviso') : ''), [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Confirmar inscripción', clase: 'pb-pri', accion: function () {
          AQD.guardar(function (d) { d.inscripciones.forEach(function (i) { if (i.id === x.id) i.estado = 'confirmada'; }); }, 'inscripcion');
          AQD.evento('examenes', ctx.u.nombre + ' confirma la inscripción de ' + corto(x.alumno) + ' en ' + x.examen, false);
          AQD.simulado('Confirmación de inscripción enviada por correo a ' + ctx.u.nombre);
          AQP.render();
        } }]);
      });
    });
  });
  function subirDNI(insId, archivo) {
    AQD.guardar(function (d) {
      d.inscripciones.forEach(function (i) { if (i.id === insId) i.documentacion = 'Completa'; });
      (d.documentosFamilia || []).forEach(function (x) { if (x.ligado === insId) { x.estado = 'entregado'; x.fecha = d.hoy; x.archivo = archivo; } });
    }, 'documento');
    AQD.simulado('Archivo “' + archivo + '” recibido. En la versión final se guarda cifrado en el expediente.');
    AQP.render();
  }

  /* ================= Cursos en Inglaterra ================= */
  var FOTOS = { bedford: 'img/verano-1.jpg', moreton: 'img/verano-2.jpg', obs: 'img/verano-3.jpg' };
  var DOCS_ING = { pasaporte: 'Pasaporte o DNI en vigor', autorizacion: 'Autorización para viajar firmada', seguro: 'Tarjeta sanitaria europea' };
  var EST_ING = { informacion: ['Información solicitada', 'info'], solicitada: ['Plaza solicitada', 'aviso'], documentacion: ['Falta documentación', 'aviso'], confirmada: ['Plaza confirmada', 'ok'] };
  function edadOk(p, edad) { var m = p.edad.match(/(\d+)–(\d+)/); return m && edad >= +m[1] && edad <= +m[2]; }
  AQP.vista('familia', 'inglaterra', function (el, ctx) {
    var ing = AQD.d.inglaterra, sols = ing.solicitudes.filter(function (s) { return hijos(ctx).indexOf(s.alumno) > -1; });
    var h = '<header class="fa-cab"><div><h1>Cursos de verano en Inglaterra</h1><p class="gris">Programas de verano 2027 con monitores de AQ. Grupos reducidos y alojamiento en el propio colegio.</p></div></header>';
    if (sols.length) h += sols.map(function (s) {
      var p = ing.programas.filter(function (x) { return x.id === s.programa; })[0], a = AQD.alumno(s.alumno), e = EST_ING[s.estado] || [s.estado, 'neutro'];
      var faltan = Object.keys(DOCS_ING).filter(function (k) { return !s.documentos[k]; }).length;
      return AQP.panel('Solicitud de ' + esc(a.corto) + ' · ' + esc(p.nombre), '<div class="fa-ing-sol"><div><dl class="fa-prop"><div><dt>Fechas</dt><dd>' + esc(p.fechas) + '</dd></div><div><dt>Estado</dt><dd>' + AQP.tag(e[0], e[1]) + '</dd></div><div><dt>Reserva</dt><dd>' + esc(s.pago === 'no iniciado' ? 'Sin iniciar' : s.pago) + '</dd></div></dl>' +
        (s.estado === 'informacion' ? '<p class="gris peq mt-16">Pediste información sobre este programa. Cuando lo tengas claro, solicita la plaza y el centro te confirma la disponibilidad.</p><div class="fila mt-16" style="flex-wrap:wrap"><button type="button" class="pb pb-pri pb-gr" data-solicitar="' + s.id + '">Solicitar plaza</button><a class="pb pb-sec pb-gr" href="#/mensajes/tutorias">Solicitar información</a></div>' : '') + '</div>' +
        '<div><h3 class="mt-8">Documentación</h3><ul class="pp-lista fa-docs-ing">' + Object.keys(DOCS_ING).map(function (k) { return '<li>' + (s.documentos[k] ? I('circle-check', 18) : VACIO) + '<span style="flex:1">' + DOCS_ING[k] + '</span>' + (s.documentos[k] ? AQP.tag('Entregado', 'ok') : '<label class="pb pb-sec pb-peq fa-subir">Subir<input type="file" class="sr-only" data-ingdoc="' + s.id + '|' + k + '"></label>') + '</li>'; }).join('') + '</ul>' + (faltan ? '<p class="gris peq mt-8">' + faltan + ' de 3 pendientes · los archivos se guardan de forma simulada.</p>' : '') + '</div></div>');
    }).join('') + '<div class="mt-24"></div>';
    h += '<h2 class="fa-h2">Programas 2027</h2><div class="fa-progs">' + ing.programas.map(function (p) {
      var libres = p.plazas - p.ocupadas, aptos = hijos(ctx).filter(function (id) { return edadOk(p, AQD.alumno(id).edad); });
      var ya = sols.filter(function (s) { return s.programa === p.id; }).map(function (s) { return s.alumno; });
      var puede = aptos.filter(function (id) { return ya.indexOf(id) === -1; });
      return '<article class="pp-panel fa-prog-c"><img src="' + FOTOS[p.id] + '" alt="" loading="lazy"><div class="cuerpo"><h3>' + esc(p.nombre) + '</h3><p class="gris peq">' + esc(p.edad) + ' · ' + esc(p.fechas) + '</p><div class="fila-e mt-16"><span class="peq">' + libres + ' plazas libres de ' + p.plazas + '</span>' + (libres <= 5 ? AQP.tag('Últimas plazas', 'aviso') : '') + '</div><div class="mt-8">' + AQP.barra(p.ocupadas / p.plazas * 100) + '</div>' +
        (puede.length ? '<div class="fila mt-16" style="flex-wrap:wrap">' + puede.map(function (id) { return '<button type="button" class="pb pb-sec" data-info-prog="' + p.id + '|' + id + '">Solicitar información para ' + esc(nombre(id)) + '</button>'; }).join('') + '</div>' : ya.length ? '<p class="peq mt-16">' + I('circle-check', 14) + ' Ya tienes una solicitud para ' + ya.map(nombre).join(' y ') + '</p>' : '<p class="gris peq mt-16">Por edad, este programa no es para Lucía ni para Pablo.</p>') + '</div></article>';
    }).join('') + '</div>';
    pinta(el, h);
    el.querySelectorAll('[data-solicitar]').forEach(function (b) { b.addEventListener('click', function () {
      var sid = b.getAttribute('data-solicitar'), s = AQD.d.inglaterra.solicitudes.filter(function (x) { return x.id === sid; })[0], p = AQD.d.inglaterra.programas.filter(function (x) { return x.id === s.programa; })[0];
      AQP.dialogo('Solicitar plaza en ' + esc(p.nombre), '<p>Solicitas plaza para <b>' + esc(AQD.alumno(s.alumno).nombre) + '</b> del ' + esc(p.fechas) + '.</p><p class="gris peq">El centro revisa la disponibilidad y te contesta en AQ Portal. La reserva se paga cuando la plaza esté confirmada.</p>', [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Solicitar plaza', clase: 'pb-pri', accion: function () {
        AQD.guardar(function (d) { d.inglaterra.solicitudes.forEach(function (x) { if (x.id === sid) x.estado = 'solicitada'; }); }, 'inglaterra');
        AQD.evento('inglaterra', ctx.u.nombre + ' solicita plaza para ' + corto(s.alumno) + ' en ' + p.nombre, false);
        AQD.simulado('Aviso de la solicitud a secretaría y copia por correo a ' + ctx.u.nombre);
        AQP.render();
      } }]);
    }); });
    el.querySelectorAll('[data-info-prog]').forEach(function (b) { b.addEventListener('click', function () {
      var x = b.getAttribute('data-info-prog').split('|'), p = AQD.d.inglaterra.programas.filter(function (y) { return y.id === x[0]; })[0];
      AQD.guardar(function (d) { d.inglaterra.solicitudes.push({ id: 'in-' + Date.now(), alumno: x[1], programa: x[0], estado: 'informacion', documentos: { pasaporte: false, autorizacion: false, seguro: false }, pago: 'no iniciado' }); }, 'inglaterra');
      AQD.evento('inglaterra', ctx.u.nombre + ' pide información de ' + p.nombre + ' para ' + corto(x[1]), false);
      AQD.simulado('Información de ' + p.nombre + ' enviada por correo a ' + ctx.u.nombre);
      AQP.render();
    }); });
    el.querySelectorAll('[data-ingdoc]').forEach(function (inp) { inp.addEventListener('change', function () {
      if (!inp.files.length) return; var x = inp.getAttribute('data-ingdoc').split('|'), nom = inp.files[0].name;
      AQD.guardar(function (d) { d.inglaterra.solicitudes.forEach(function (s) { if (s.id === x[0]) s.documentos[x[1]] = true; }); }, 'inglaterra');
      AQD.simulado('Archivo “' + nom + '” recibido (almacenamiento simulado)');
      AQP.render();
    }); });
  });

  /* ================= Documentación ================= */
  AQP.vista('familia', 'documentos', function (el, ctx) {
    iniciaDatos();
    var docs = AQD.d.documentosFamilia.filter(function (d) { return d.familia === ctx.u.familia; });
    var pend = docs.filter(function (d) { return d.estado === 'pendiente'; });
    var est = function (d) { return d.estado === 'firmado' ? AQP.tag('Firmado', 'ok') : d.estado === 'aceptado' ? AQP.tag('Aceptado', 'ok') : d.estado === 'entregado' ? AQP.tag('Entregado', 'ok') : AQP.tag(d.tipo === 'firma' ? 'Pendiente de firma' : 'Pendiente de subir', 'aviso'); };
    var fila = function (d) {
      return '<li><span class="al-t-ic">' + I(d.tipo === 'subida' ? 'file-check' : d.tipo === 'firma' ? 'pen-line' : 'file-text', 18) + '</span><div style="flex:1;min-width:0"><b class="neg">' + esc(d.titulo) + '</b><div class="meta">' + (d.estado === 'pendiente' ? 'Desde el ' + AQD.fecha(d.fecha) : (d.tipo === 'firma' ? 'Firmado' : d.tipo === 'subida' ? 'Subido' : 'Aceptado') + ' el ' + AQD.fecha(d.fecha)) + (d.archivo ? ' · ' + esc(d.archivo) : '') + '</div></div><div class="der">' + est(d) +
        (d.estado === 'pendiente' && d.tipo === 'firma' ? '<button type="button" class="pb pb-pri pb-peq" data-firmar="' + d.id + '">Revisar y firmar</button>' : d.estado === 'pendiente' && d.tipo === 'subida' ? '<label class="pb pb-pri pb-peq fa-subir">Subir<input type="file" class="sr-only" data-subdoc="' + d.id + '"></label>' : '<button type="button" class="pb pb-fant pb-peq" data-verdoc="' + d.id + '">Ver</button>') + '</div></li>';
    };
    var infs = AQD.d.informes.filter(function (x) { return hijos(ctx).indexOf(x.alumno) > -1 && x.estado === 'publicado'; });
    var h = '<header class="fa-cab"><div><h1>Documentación</h1><p class="gris">Matrículas, autorizaciones, informes y documentos para exámenes.</p></div></header>' +
      (pend.length ? AQP.msg(pend.length + (pend.length === 1 ? ' documento pendiente.' : ' documentos pendientes.'), 'aviso') + '<div class="mt-16"></div>' : '') +
      AQP.panel('Documentos de la familia', '<ul class="pp-lista">' + docs.map(fila).join('') + '</ul>', { sinPadding: true, accion: AQP.sim('Firma y archivos simulados') }) +
      '<div class="mt-24">' + AQP.panel('Informes publicados', '<ul class="pp-lista">' + infs.map(function (x) { return '<li><span class="al-t-ic">' + I('file-text', 18) + '</span><div style="flex:1"><b class="neg">Informe del ' + esc(x.trimestre) + ' · ' + esc(nombre(x.alumno)) + '</b><div class="meta">' + esc(AQD.profesor(x.autor).nombre) + ' · ' + AQD.fecha(x.fecha) + '</div></div><div class="der"><button type="button" class="pb pb-sec pb-peq" data-inf="' + x.id + '">Leer</button></div></li>'; }).join('') + '</ul>', { sinPadding: true }) + '</div>' +
      '<p class="gris peq mt-16">' + I('lock', 14) + ' Cada familia solo ve sus documentos. En la versión final los archivos se guardan cifrados y con copias de seguridad, según el RGPD.</p>';
    pinta(el, h);
    el.querySelectorAll('[data-inf]').forEach(function (b) { b.addEventListener('click', function () { F().abreInforme(b.getAttribute('data-inf')); }); });
    el.querySelectorAll('[data-verdoc]').forEach(function (b) { b.addEventListener('click', function () { AQD.simulado('Abrir el documento en PDF'); }); });
    el.querySelectorAll('[data-subdoc]').forEach(function (inp) { inp.addEventListener('change', function () {
      if (!inp.files.length) return; var d = AQD.d.documentosFamilia.filter(function (x) { return x.id === inp.getAttribute('data-subdoc'); })[0];
      if (d.ligado) return subirDNI(d.ligado, inp.files[0].name);
      var nom = inp.files[0].name; AQD.guardar(function (dd) { dd.documentosFamilia.forEach(function (x) { if (x.id === d.id) { x.estado = 'entregado'; x.fecha = dd.hoy; x.archivo = nom; } }); }, 'documento');
      AQD.simulado('Archivo recibido (almacenamiento simulado)'); AQP.render();
    }); });
    el.querySelectorAll('[data-firmar]').forEach(function (b) { b.addEventListener('click', function () {
      var d = AQD.d.documentosFamilia.filter(function (x) { return x.id === b.getAttribute('data-firmar'); })[0];
      AQP.dialogo(esc(d.titulo), '<p style="line-height:1.65">' + esc(d.texto || '') + '</p><label class="fila"><input type="checkbox" id="fa-acepto" style="width:20px;height:20px"> <span>He leído el documento y lo firmo como ' + esc(ctx.u.nombre) + '</span></label><span class="err" id="fa-firma-e" role="alert" hidden>' + I('circle-alert', 13) + 'Marca la casilla para firmar.</span>', [{ t: 'Cancelar', clase: 'pb-fant' }, { t: 'Firmar', clase: 'pb-pri', accion: function (c, dlg) {
        if (!dlg.querySelector('#fa-acepto').checked) { dlg.querySelector('#fa-firma-e').hidden = false; return false; }
        AQD.guardar(function (dd) { dd.documentosFamilia.forEach(function (x) { if (x.id === d.id) { x.estado = 'firmado'; x.fecha = dd.hoy; } }); }, 'documento');
        AQD.simulado('Firma electrónica registrada y copia enviada por correo');
        AQP.render();
      } }]);
    }); });
  });
})();
