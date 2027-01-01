/* AQ Portal: armazón, navegación por rol, rutas y componentes compartidos.
   Cada rol registra sus vistas en portal-<rol>.js con AQP.vista(rol, ruta, fn). */
(function () {
  var I = function (n, s) { return AQI.svg(n, s); };
  var esc = AQD.esc;

  /* ---------- Navegación de cada rol ---------- */
  var NAV = {
    alumno: [
      { r: 'inicio', t: 'Inicio', i: 'house' },
      { r: 'learn', t: 'AQ Learn', i: 'book-open', href: 'learn.html#/inicio', ext: true },
      { r: 'calendario', t: 'Calendario', i: 'calendar' },
      { r: 'resultados', t: 'Resultados', i: 'chart-column' },
      { r: 'recursos', t: 'Recursos', i: 'folder' },
      { r: 'mensajes', t: 'Mensajes', i: 'message-square' }
    ],
    familia: [
      { r: 'inicio', t: 'Inicio', i: 'house' },
      { r: 'progreso', t: 'Progreso', i: 'chart-line' },
      { r: 'asistencia', t: 'Asistencia', i: 'user-check' },
      { r: 'calendario', t: 'Calendario', i: 'calendar' },
      { r: 'mensajes', t: 'Mensajes y tutorías', i: 'message-square' },
      { g: 'Gestiones' },
      { r: 'reserva', t: 'Reserva de plaza', i: 'calendar-check' },
      { r: 'pagos', t: 'Recibos y pagos', i: 'receipt' },
      { r: 'examenes', t: 'Exámenes oficiales', i: 'award' },
      { r: 'inglaterra', t: 'Cursos en Inglaterra', i: 'plane' },
      { r: 'documentos', t: 'Documentación', i: 'file-text' }
    ],
    profesor: [
      { r: 'inicio', t: 'Inicio', i: 'house' },
      { r: 'grupos', t: 'Mis grupos', i: 'users' },
      { r: 'asistencia', t: 'Asistencia', i: 'user-check' },
      { r: 'horario', t: 'Horario', i: 'calendar-days' },
      { g: 'Evaluación' },
      { r: 'calificaciones', t: 'Calificaciones', i: 'list-checks' },
      { r: 'correcciones', t: 'Writing y Speaking', i: 'pen-line' },
      { r: 'informes', t: 'Informes trimestrales', i: 'file-text' },
      { r: 'rendimiento', t: 'Rendimiento', i: 'chart-column' },
      { g: 'Comunicación' },
      { r: 'comunicaciones', t: 'Comunicaciones', i: 'send' },
      { r: 'incidencias', t: 'Incidencias', i: 'triangle-alert' },
      { g: 'AQ Learn' },
      { r: 'studio', t: 'Teacher Studio', i: 'square-pen', href: 'learn.html#/studio', ext: true },
      { r: 'play', t: 'AQ Play', i: 'gamepad-2', href: 'learn.html#/play', ext: true }
    ],
    direccion: [
      { r: 'inicio', t: 'Resumen', i: 'layout-dashboard' },
      { g: 'Comunidad' },
      { r: 'alumnos', t: 'Alumnos', i: 'graduation-cap' },
      { r: 'familias', t: 'Familias', i: 'users' },
      { r: 'profesorado', t: 'Profesorado', i: 'school' },
      { g: 'Organización' },
      { r: 'grupos', t: 'Grupos', i: 'layers' },
      { r: 'horarios', t: 'Horarios y aulas', i: 'calendar-days' },
      { r: 'matriculas', t: 'Matrículas', i: 'user-plus' },
      { r: 'captacion', t: 'Nuevos alumnos (CRM)', i: 'inbox' },
      { r: 'renovaciones', t: 'Renovaciones', i: 'refresh-cw' },
      { g: 'Académico' },
      { r: 'cambridge', t: 'Cambridge', i: 'award' },
      { r: 'learn', t: 'AQ Learn', i: 'book-open' },
      { r: 'inglaterra', t: 'Cursos en Inglaterra', i: 'plane' },
      { g: 'Gestión' },
      { r: 'facturacion', t: 'Facturación', i: 'wallet' },
      { r: 'comunicaciones', t: 'Comunicaciones', i: 'send' },
      { r: 'informes', t: 'Informes', i: 'file-text' },
      { r: 'ajustes', t: 'Ajustes', i: 'settings' }
    ]
  };
  // Barra inferior en móvil (familias y alumnos)
  var TABBAR = {
    familia: ['inicio', 'progreso', 'calendario', 'mensajes'],
    alumno: ['inicio', 'learn', 'calendario', 'resultados']
  };

  var vistas = {}; // vistas['familia/inicio'] = fn(el, ctx)
  var contadores = {}; // contadores['direccion/captacion'] = fn() -> número

  var AQP = {
    NAV: NAV,
    vista: function (rol, ruta, fn) { vistas[rol + '/' + ruta] = fn; },
    contador: function (rol, ruta, fn) { contadores[rol + '/' + ruta] = fn; },
    ir: function (ruta) { location.hash = '#/' + ruta; },
    ruta: function () { var h = location.hash.replace(/^#\/?/, ''); return h || 'inicio'; },
    render: function () { pinta(); },

    /* ---------- Componentes ---------- */
    I: I,
    cab: function (titulo, sub, acciones) {
      return '<header class="pp-cab"><div><h1>' + titulo + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (acciones ? '<div class="acciones">' + acciones + '</div>' : '') + '</header>';
    },
    panel: function (titulo, cuerpo, o) {
      o = o || {};
      return '<section class="pp-panel ' + (o.clase || '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + '>' +
        (titulo ? '<header><div><h2>' + titulo + '</h2>' + (o.sub ? '<p>' + o.sub + '</p>' : '') + '</div>' + (o.accion || '') + '</header>' : '') +
        (o.sinPadding ? cuerpo : '<div class="cuerpo">' + cuerpo + '</div>') + (o.pie ? '<div class="pie">' + o.pie + '</div>' : '') + '</section>';
    },
    kpis: function (lista) {
      return '<div class="pp-kpis">' + lista.map(function (k) {
        var v = k.var ? '<span class="var ' + (k.tend || 'neutra') + '">' + (k.tend === 'sube' ? I('trending-up', 13) : k.tend === 'baja' ? I('trending-down', 13) : '') + esc(k.var) + '</span>' : '';
        return '<div class="pp-kpi"><small>' + esc(k.t) + '</small><b>' + k.v + '</b>' + v + '</div>';
      }).join('') + '</div>';
    },
    /* estado: 'ok' | 'aviso' | 'error' | 'info' | 'neutro' */
    tag: function (texto, estado) {
      var ic = { ok: 'circle-check', aviso: 'clock', error: 'circle-alert', info: 'info', neutro: 'circle-dot' }[estado || 'neutro'];
      return '<span class="pt pt-' + (estado || 'neutro') + '">' + I(ic, 13) + esc(texto) + '</span>';
    },
    msg: function (texto, estado) {
      var ic = { ok: 'circle-check', aviso: 'triangle-alert', error: 'circle-alert', info: 'info' }[estado || 'info'];
      return '<div class="pm pm-' + (estado || 'info') + '" role="status">' + I(ic, 16) + '<div>' + texto + '</div></div>';
    },
    avatar: function (p, clase) {
      if (!p) return '';
      if (p.foto) return '<span class="av ' + (clase || '') + '"><img src="' + p.foto + '" alt=""></span>';
      var ini = p.iniciales || (p.nombre || '?').split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('');
      return '<span class="av ' + (clase || '') + '" aria-hidden="true">' + esc(ini) + '</span>';
    },
    vacio: function (titulo, texto, icono) { return '<div class="pp-vacio">' + I(icono || 'inbox', 28) + '<b>' + esc(titulo) + '</b>' + (texto ? '<p>' + esc(texto) + '</p>' : '') + '</div>'; },
    barra: function (pct, clase) { return '<div class="pbar ' + (clase || '') + '" role="img" aria-label="' + pct + ' %"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>'; },
    sim: function (t) { return '<span class="sim">' + I('info', 12) + esc(t || 'Simulado en la demo') + '</span>'; },

    /* Gráfico de barras: datos [{et, v, v2?}] ; o {alto, max, colores:[c1,c2], sufijo} */
    barras: function (datos, o) {
      o = o || {}; var W = 560, H = o.alto || 180, pie = 22, izq = 30, max = o.max || Math.max.apply(null, datos.map(function (d) { return Math.max(d.v, d.v2 || 0); })) * 1.15;
      var n = datos.length, anchoG = (W - izq) / n, dos = datos.some(function (d) { return d.v2 != null; });
      var bw = Math.min(o.ancho || 28, anchoG * (dos ? .34 : .56)); var col = o.colores || ['#233D60', '#AFC9E5'];
      var s = '<svg class="pg" viewBox="0 0 ' + W + ' ' + (H + pie) + '" role="img" aria-label="' + esc(o.etiqueta || 'Gráfico') + '">';
      for (var k = 0; k <= 4; k++) { var y = H - H * k / 4; s += '<line class="eje" x1="' + izq + '" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text x="' + (izq - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(max * k / 4) + (o.sufijo || '') + '</text>'; }
      datos.forEach(function (d, i) {
        var cx = izq + anchoG * i + anchoG / 2;
        var h1 = H * d.v / max; var x1 = dos ? cx - bw - 2 : cx - bw / 2;
        s += '<rect x="' + x1 + '" y="' + (H - h1) + '" width="' + bw + '" height="' + h1 + '" rx="3" fill="' + (d.color || col[0]) + '"><title>' + esc(d.et) + ': ' + d.v + (o.sufijo || '') + '</title></rect>';
        if (dos) { var h2 = H * (d.v2 || 0) / max; s += '<rect x="' + (cx + 2) + '" y="' + (H - h2) + '" width="' + bw + '" height="' + h2 + '" rx="3" fill="' + col[1] + '"><title>' + esc(d.et) + ': ' + d.v2 + '</title></rect>'; }
        s += '<text x="' + cx + '" y="' + (H + 16) + '" text-anchor="middle">' + esc(d.et) + '</text>';
      });
      return s + '</svg>';
    },
    /* Gráfico de líneas: series [{nombre, color, datos:[n...]}], etiquetas [..] */
    lineas: function (series, etiquetas, o) {
      o = o || {}; var W = 560, H = o.alto || 180, pie = 22, izq = 34;
      var todos = []; series.forEach(function (s) { todos = todos.concat(s.datos.filter(function (x) { return x != null; })); });
      var min = o.min != null ? o.min : Math.floor(Math.min.apply(null, todos) * .9), max = o.max != null ? o.max : Math.ceil(Math.max.apply(null, todos) * 1.05);
      var n = etiquetas.length, px = function (i) { return izq + (W - izq - 10) * (n === 1 ? .5 : i / (n - 1)); }, py = function (v) { return H - (v - min) / (max - min) * H; };
      var s = '<svg class="pg" viewBox="0 0 ' + W + ' ' + (H + pie) + '" role="img" aria-label="' + esc(o.etiqueta || 'Gráfico') + '">';
      for (var k = 0; k <= 4; k++) { var v = min + (max - min) * k / 4, y = py(v); s += '<line class="eje" x1="' + izq + '" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text x="' + (izq - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(v) + (o.sufijo || '') + '</text>'; }
      etiquetas.forEach(function (e, i) { s += '<text x="' + px(i) + '" y="' + (H + 16) + '" text-anchor="middle">' + esc(e) + '</text>'; });
      if (o.referencia != null) { var yr = py(o.referencia); s += '<line x1="' + izq + '" x2="' + W + '" y1="' + yr + '" y2="' + yr + '" stroke="#8A5A00" stroke-dasharray="4 4"/><text x="' + W + '" y="' + (yr - 6) + '" text-anchor="end" style="fill:#8A5A00">' + esc(o.refTexto || '') + '</text>'; }
      series.forEach(function (se) {
        var pts = se.datos.map(function (v, i) { return v == null ? null : [px(i), py(v)]; }).filter(Boolean);
        s += '<polyline fill="none" stroke="' + se.color + '" stroke-width="2.2" stroke-linejoin="round" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/>';
        pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff" stroke="' + se.color + '" stroke-width="2"><title>' + esc(se.nombre) + '</title></circle>'; });
      });
      return s + '</svg>';
    },
    leyenda: function (items) { return '<div class="pg-leyenda">' + items.map(function (x) { return '<span><i style="background:' + x[1] + '"></i>' + esc(x[0]) + '</span>'; }).join('') + '</div>'; },

    /* Diálogo modal. botones: [{t, clase, accion(cerrar, dlg)}] */
    dialogo: function (titulo, cuerpoHtml, botones) {
      var d = document.createElement('dialog'); d.className = 'pd';
      d.innerHTML = '<header><h2>' + titulo + '</h2><button type="button" class="pa-icono" data-cerrar aria-label="Cerrar">' + I('x', 18) + '</button></header><div class="cuerpo">' + cuerpoHtml + '</div><footer></footer>';
      var pie = d.querySelector('footer');
      (botones || [{ t: 'Cerrar', clase: 'pb-sec' }]).forEach(function (b) {
        var el = document.createElement('button'); el.type = 'button'; el.className = 'pb ' + (b.clase || 'pb-sec'); el.innerHTML = b.t; pie.appendChild(el);
        el.addEventListener('click', function () { if (b.accion) { if (b.accion(cerrar, d) === false) return; } cerrar(); });
      });
      function cerrar() { d.close(); d.remove(); }
      d.querySelector('[data-cerrar]').addEventListener('click', cerrar);
      d.addEventListener('cancel', function () { setTimeout(function () { d.remove(); }, 0); });
      document.body.appendChild(d); d.showModal(); return d;
    }
  };
  window.AQP = AQP;

  /* ---------- Armazón ---------- */
  var u, rol, raiz;
  function navHtml() {
    var ruta = AQP.ruta().split('/')[0];
    return NAV[rol].map(function (n) {
      if (n.g) return '<div class="pa-grupo">' + n.g + '</div>';
      var href = n.href || '#/' + n.r; var c = contadores[rol + '/' + n.r]; var num = c ? c() : 0;
      return '<a href="' + href + '"' + (!n.href && ruta === n.r ? ' aria-current="page"' : '') + ' title="' + n.t + '">' + I(n.i, 18) + '<span class="txt">' + n.t + '</span>' +
        (num ? '<span class="num">' + num + '</span>' : '') + (n.ext ? '<span class="ext">' + I('external-link', 13) + '</span>' : '') + '</a>';
    }).join('');
  }
  function tabbarHtml() {
    var t = TABBAR[rol]; if (!t) return '';
    var ruta = AQP.ruta().split('/')[0];
    return '<nav class="pa-tabbar" aria-label="Navegación principal">' + t.map(function (r) {
      var n = NAV[rol].filter(function (x) { return x.r === r; })[0];
      return '<a href="' + (n.href || '#/' + n.r) + '"' + (!n.href && ruta === r ? ' aria-current="page"' : '') + '>' + I(n.i, 20) + '<span>' + n.t.split(' ')[0] + '</span></a>';
    }).join('') + '<button type="button" data-abrir-menu>' + I('menu', 20) + '<span>Más</span></button></nav>';
  }

  function notificaciones() {
    var d = AQD.d, lista = [];
    if (rol === 'familia') d.comunicaciones.filter(function (c) { return c.para === u.familia || c.para === 'todas'; }).forEach(function (c) { lista.push({ t: c.asunto, s: AQD.relativa(c.fecha), nueva: !c.leida, href: '#/mensajes' }); });
    else if (rol === 'alumno') { d.avisos.forEach(function (a) { lista.push({ t: a.titulo, s: AQD.relativa(a.fecha), href: '#/inicio' }); }); }
    else if (rol === 'profesor') { d.avisosInternos.forEach(function (a) { lista.push({ t: a.texto, s: AQD.relativa(a.fecha), href: '#/inicio' }); }); AQD.entregasDe('act-cond').filter(function (e) { return e.alumno === 'lucia'; }).forEach(function () { lista.unshift({ t: 'Lucía Martínez ha entregado Conditionals Revision', s: 'hoy', nueva: true, href: 'learn.html#/studio/resultados/act-cond' }); }); }
    else d.registro.slice(0, 8).forEach(function (r) { lista.push({ t: r.texto, s: AQD.relativa(r.t), nueva: r.t.indexOf(d.hoy) === 0, href: r.flujo === 'captacion' ? '#/captacion' : r.flujo === 'renovaciones' ? '#/renovaciones' : '#/inicio' }); });
    return lista;
  }

  function armazon() {
    u = AQD.usuario(); rol = u.rol;
    document.title = 'AQ Portal | ' + u.nombre;
    var contraida = localStorage.getItem('aqp-contraida') === '1';
    raiz.innerHTML =
      '<div class="pa' + (contraida ? ' contraida' : '') + '">' +
        '<aside class="pa-lat" id="pa-lat" aria-label="Navegación del portal">' +
          '<a class="pa-marca" href="#/inicio"><img src="img/logo.png" alt="" width="30" height="30"><div><b>AQ <span>Portal</span></b><small>Curso ' + AQD.d.curso + '</small></div></a>' +
          '<nav class="pa-nav" id="pa-nav">' + navHtml() + '</nav>' +
          '<div class="pa-pie">' +
            (rol !== 'direccion' ? '<nav class="pa-nav"><a href="#/ajustes" title="Ajustes">' + I('settings', 18) + '<span class="txt">Ajustes</span></a></nav>' : '') +
            '<button type="button" class="pa-contraer" id="pa-contraer" aria-label="Contraer la navegación">' + I(contraida ? 'panel-left' : 'panel-left-close', 18) + '<span class="txt">Contraer</span></button>' +
          '</div>' +
        '</aside>' +
        '<div class="pa-main">' +
          '<header class="pa-top">' +
            '<button type="button" class="pa-icono pa-menu-movil" data-abrir-menu aria-label="Abrir la navegación">' + I('menu', 20) + '</button>' +
            '<div class="pa-migas" id="pa-migas"></div>' +
            (rol === 'direccion' || rol === 'profesor' ? '<label class="pa-buscar">' + I('search', 16) + '<input type="search" placeholder="Buscar alumno, grupo o familia" aria-label="Buscar" id="pa-buscar"></label>' : '<span style="margin-left:auto"></span>') +
            '<button type="button" class="pa-icono" id="pa-notif" aria-label="Notificaciones" aria-expanded="false">' + I('bell', 19) + '</button>' +
            '<button type="button" class="pa-perfil" id="pa-perfil" aria-expanded="false">' + AQP.avatar(u, 'av-peq') + '<span class="txt"><b>' + esc(u.nombre) + '</b><small>' + esc(u.detalle.split(' · ').pop()) + '</small></span>' + I('chevron-down', 14) + '</button>' +
            '<div class="pa-pop" id="pa-pop-notif" role="dialog" aria-label="Notificaciones"></div>' +
            '<div class="pa-pop" id="pa-pop-perfil" style="width:260px" role="dialog" aria-label="Perfil"></div>' +
          '</header>' +
          '<main class="pa-contenido" id="pa-contenido" tabindex="-1"></main>' +
        '</div>' +
      '</div>' + tabbarHtml();

    document.getElementById('pa-contraer').addEventListener('click', function () {
      var pa = raiz.querySelector('.pa'); var c = pa.classList.toggle('contraida'); localStorage.setItem('aqp-contraida', c ? '1' : '0');
      this.innerHTML = I(c ? 'panel-left' : 'panel-left-close', 18) + '<span class="txt">' + (c ? 'Expandir' : 'Contraer') + '</span>';
    });
    raiz.addEventListener('click', function (e) {
      if (e.target.closest('[data-abrir-menu]')) { abrirMenu(true); }
      if (e.target.closest('.pa-velo') || (e.target.closest('.pa-lat a') && window.innerWidth <= 720)) abrirMenu(false);
    });
    var bn = document.getElementById('pa-notif'), pn = document.getElementById('pa-pop-notif');
    var bp = document.getElementById('pa-perfil'), pp = document.getElementById('pa-pop-perfil');
    bn.addEventListener('click', function (e) { e.stopPropagation(); pp.classList.remove('abierto'); pintaNotif(); var a = pn.classList.toggle('abierto'); bn.setAttribute('aria-expanded', a); });
    bp.addEventListener('click', function (e) {
      e.stopPropagation(); pn.classList.remove('abierto');
      pp.innerHTML = '<header><div class="fila">' + AQP.avatar(u) + '<div><b>' + esc(u.nombre) + '</b><div class="peq gris">' + esc(u.detalle) + '</div></div></div></header>' +
        '<div class="pa-pop-lista"><a href="#/ajustes">' + I('settings', 16) + '<p>Ajustes y preferencias</p></a><a href="learn.html#/inicio">' + I('book-open', 16) + '<p>Ir a AQ Learn</p></a><a href="acceso.html">' + I('log-out', 16) + '<p>Cerrar sesión</p></a></div>';
      var a = pp.classList.toggle('abierto'); bp.setAttribute('aria-expanded', a);
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.pa-pop')) { pn.classList.remove('abierto'); pp.classList.remove('abierto'); bn.setAttribute('aria-expanded', 'false'); bp.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { pn.classList.remove('abierto'); pp.classList.remove('abierto'); abrirMenu(false); } });
    var bus = document.getElementById('pa-buscar');
    if (bus) bus.addEventListener('keydown', function (e) { if (e.key === 'Enter') { sessionStorage.setItem('aqp-busca', bus.value); AQP.ir(rol === 'direccion' ? 'alumnos' : 'grupos'); } });
  }
  function pintaNotif() {
    var l = notificaciones(); var pn = document.getElementById('pa-pop-notif');
    pn.innerHTML = '<header><h2>Notificaciones</h2><span class="peq gris">' + l.filter(function (x) { return x.nueva; }).length + ' nuevas</span></header><div class="pa-pop-lista">' +
      (l.length ? l.map(function (x) { return '<a href="' + x.href + '">' + (x.nueva ? '<span style="width:8px;height:8px;border-radius:50%;background:var(--aq-rojo);margin-top:6px;flex:none"></span>' : '<span style="width:8px;flex:none"></span>') + '<div><p>' + esc(x.t) + '</p><small>' + esc(x.s) + '</small></div></a>'; }).join('') : AQP.vacio('Sin notificaciones', '', 'bell')) + '</div>';
  }
  function abrirMenu(si) {
    var lat = document.getElementById('pa-lat'); var v = document.querySelector('.pa-velo');
    if (si) { lat.classList.add('abierta'); if (!v) { v = document.createElement('div'); v.className = 'pa-velo'; raiz.appendChild(v); } }
    else { lat.classList.remove('abierta'); if (v) v.remove(); }
  }

  function pinta() {
    var ruta = AQP.ruta(); var base = ruta.split('/')[0];
    var nav = document.getElementById('pa-nav'); if (nav) nav.innerHTML = navHtml();
    var tb = document.querySelector('.pa-tabbar'); if (tb) tb.outerHTML = tabbarHtml();
    var n = NAV[rol].filter(function (x) { return x.r === base; })[0];
    var tit = n ? n.t : base === 'ajustes' ? 'Ajustes' : '';
    document.getElementById('pa-migas').innerHTML = '<span>' + { alumno: 'Alumno', familia: 'Familia', profesor: 'Profesorado', direccion: 'Dirección' }[rol] + '</span>' + I('chevron-right', 13) + '<b>' + esc(tit) + '</b>';
    var nb = notificaciones().filter(function (x) { return x.nueva; }).length; var bn = document.getElementById('pa-notif');
    bn.querySelector('.punto') && bn.querySelector('.punto').remove(); if (nb) bn.insertAdjacentHTML('beforeend', '<span class="punto"></span>');
    var el = document.getElementById('pa-contenido');
    var fn = vistas[rol + '/' + ruta] || vistas[rol + '/' + base] || (base === 'ajustes' ? ajustes : null);
    if (!fn) { el.innerHTML = AQP.cab(esc(tit || 'Sección')) + AQP.panel('', AQP.vacio('Sección en preparación', 'Esta sección forma parte de la propuesta y se desarrollará en la versión final.', 'layers')); return; }
    try { fn(el, { u: u, rol: rol, ruta: ruta, partes: ruta.split('/') }); } catch (err) { console.error(err); el.innerHTML = AQP.msg('No se ha podido cargar esta sección. Vuelve a intentarlo.', 'error'); }
    AQI.pinta(el);
  }

  function ajustes(el) {
    var red = AQD.d.preferencias.reducirAnimaciones;
    el.innerHTML = AQP.cab('Ajustes', 'Preferencias de tu cuenta de AQ. La misma cuenta da acceso a AQ Portal y AQ Learn.') +
      '<div class="pp-rejilla"><div class="c-7 pp-pila">' +
      AQP.panel('Accesibilidad', '<label class="fila" style="justify-content:space-between"><span><b class="neg">Reducir animaciones</b><br><span class="gris peq">Quita transiciones y celebraciones animadas en AQ Portal, AQ Learn y AQ Play.</span></span><input type="checkbox" id="aj-anim" ' + (red ? 'checked' : '') + ' style="width:20px;height:20px"></label>') +
      AQP.panel('Notificaciones', '<div class="pp-pila" style="gap:12px">' +
        ['Avisos del centro', 'Mensajes del profesorado', 'Recordatorios de recibos', 'Resumen semanal'].map(function (t, i) { return '<label class="fila" style="justify-content:space-between"><span>' + t + '</span><select class="pin"><option>Portal y correo</option><option>Solo portal</option><option>Desactivado</option></select></label>'; }).join('') + '</div>', { sub: 'Los envíos por correo están simulados en esta demo.' }) +
      '</div><div class="c-5">' + AQP.panel('Tu cuenta', '<div class="fila">' + AQP.avatar(u, 'av-gr') + '<div><b>' + esc(u.nombre) + '</b><div class="gris peq">' + esc(u.detalle) + '</div></div></div><p class="gris peq mt-16">En la versión final: acceso con correo y contraseña o enlace seguro, verificación en dos pasos para el personal del centro y permisos por rol.</p>') + '</div></div>';
    el.querySelector('#aj-anim').addEventListener('change', function () {
      var v = this.checked; AQD.guardar(function (d) { d.preferencias.reducirAnimaciones = v; });
      document.documentElement.classList.toggle('sin-animaciones', v);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    raiz = document.getElementById('app');
    armazon(); pinta();
    window.addEventListener('hashchange', function () { pinta(); window.scrollTo(0, 0); var c = document.getElementById('pa-contenido'); c && c.focus({ preventScroll: true }); });
    AQD.escuchar(function (motivo) { if (motivo === 'otra-pestana' || motivo === 'restablecer') pinta(); else { var nav = document.getElementById('pa-nav'); if (nav) nav.innerHTML = navHtml(); } });
  });
})();
