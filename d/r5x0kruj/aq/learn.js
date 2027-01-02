/* AQ Learn: armazón, navegación según el usuario y rutas.
   Las vistas se registran con AQL.vista(prefijo, fn, {inmersivo}) desde learn-alumno.js, learn-studio.js y learn-play.js. */
(function () {
  var I = function (n, s) { return AQI.svg(n, s); };
  var esc = AQD.esc;

  var COMP = {
    grammar: { t: 'Grammar', i: 'spell-check' }, vocabulary: { t: 'Vocabulary', i: 'book-a' }, listening: { t: 'Listening', i: 'headphones' },
    reading: { t: 'Reading', i: 'book-open' }, writing: { t: 'Writing', i: 'pen-line' }, speaking: { t: 'Speaking', i: 'mic' },
    pronunciation: { t: 'Pronunciation', i: 'audio-lines' }, use: { t: 'Use of English', i: 'whole-word' }
  };

  function navDe(u) {
    if (u.rol === 'profesor' || u.rol === 'direccion') return [
      { r: 'inicio', t: 'Inicio', i: 'house' },
      { r: 'studio', t: 'Teacher Studio', i: 'square-pen' },
      { r: 'biblioteca', t: 'Biblioteca', i: 'library' },
      { r: 'seguimiento', t: 'Seguimiento', i: 'chart-column' },
      { r: 'play', t: 'AQ Play', i: 'gamepad-2' }
    ];
    if (u.infantil) return [
      { r: 'play', t: 'AQ Play', i: 'gamepad-2' },
      { r: 'practice', t: 'Practice', i: 'target' }
    ];
    return [
      { r: 'inicio', t: 'Inicio', i: 'house' },
      { r: 'practice', t: 'Practice', i: 'target' },
      { r: 'examen', t: 'Exam Preparation', c: 'Exams', i: 'graduation-cap' },
      { r: 'biblioteca', t: 'Recursos', i: 'library' }
    ];
  }

  var vistas = [];
  var AQL = {
    COMP: COMP,
    I: I,
    vista: function (prefijo, fn, o) { vistas.push({ p: prefijo, fn: fn, o: o || {} }); vistas.sort(function (a, b) { return b.p.length - a.p.length; }); },
    ruta: function () { return location.hash.replace(/^#\/?/, '') || 'inicio'; },
    ir: function (r) { location.hash = '#/' + r; },
    render: function () { pinta(); },
    /* Etiqueta de competencia con icono y nombre */
    comp: function (c) { var x = COMP[c] || { t: c, i: 'circle-dot' }; return '<span class="comp comp-' + c + '">' + I(x.i, 14) + x.t + '</span>'; },
    tag: function (t, estado, icono) { var ic = icono || { ok: 'circle-check', aviso: 'clock', error: 'circle-alert', info: 'info' }[estado] || ''; return '<span class="lt ' + (estado ? 'lt-' + estado : '') + '">' + (ic ? I(ic, 13) : '') + esc(t) + '</span>'; },
    barra: function (pct, comp) { return '<div class="lbar ' + (comp ? 'franja-' + comp : '') + '" role="img" aria-label="' + pct + ' %"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>'; },
    sim: function (t) { return '<span class="sim">' + I('info', 12) + esc(t || 'Simulado en la demo') + '</span>'; },
    esProfesor: function () { var u = AQD.usuario(); return u.rol === 'profesor' || u.rol === 'direccion'; }
  };
  window.AQL = AQL;

  var raiz, u;
  function armazon() {
    u = AQD.usuario();
    if (u.rol === 'familia') { raiz.innerHTML = '<div class="ln-contenido"><div class="lc lc-pad" style="max-width:560px;margin:40px auto;text-align:center"><h2>AQ Learn es para alumnos y profesorado</h2><p class="gris" style="margin:8px 0 18px">Como familia, el progreso de Lucía y Pablo lo tienes en AQ Portal.</p><a class="lb lb-pri" href="portal.html#/progreso">Ir a AQ Portal</a></div></div>'; return false; }
    raiz.innerHTML =
      '<header class="ln-top"><div class="ln-env">' +
        '<a class="ln-marca" href="#/inicio"><img src="img/logo.png" alt="" width="30" height="30"><b>AQ <span>Learn</span></b></a>' +
        '<nav class="ln-nav" id="ln-nav" aria-label="AQ Learn"></nav>' +
        '<div class="ln-der"><a class="ln-portal" href="portal.html#/inicio">' + I('layout-dashboard', 16) + '<span>AQ Portal</span></a>' +
        '<span class="ln-yo"><span class="ln-av">' + (u.foto ? '<img src="' + u.foto + '" alt="">' : esc(u.iniciales)) + '</span><span>' + esc(u.corto) + '</span></span></div>' +
      '</div></header>' +
      '<main class="ln-contenido" id="ln-contenido" tabindex="-1"></main>';
    return true;
  }
  function pinta() {
    var ruta = AQL.ruta(); var base = ruta.split('/')[0];
    var nav = document.getElementById('ln-nav');
    if (nav) nav.innerHTML = navDe(u).map(function (n) { return '<a href="#/' + n.r + '"' + (base === n.r ? ' aria-current="page"' : '') + '>' + I(n.i, 17) + (n.c ? '<span class="ln-l">' + n.t + '</span><span class="ln-c">' + n.c + '</span>' : n.t) + '</a>'; }).join('');
    if (nav) { var act = nav.querySelector('[aria-current]'); if (act && act.offsetLeft + act.offsetWidth > nav.clientWidth) nav.scrollLeft = act.offsetLeft - 8; }
    var v = null; for (var i = 0; i < vistas.length; i++) if (ruta === vistas[i].p || ruta.indexOf(vistas[i].p + '/') === 0) { v = vistas[i]; break; }
    document.body.classList.toggle('inmersivo', !!(v && v.o.inmersivo && (typeof v.o.inmersivo !== 'function' || v.o.inmersivo(ruta))));
    document.body.classList.toggle('ln-play', base === 'play');
    var el = document.getElementById('ln-contenido');
    document.title = 'AQ Learn';
    if (!v) { el.innerHTML = '<div class="lc lc-pad" style="text-align:center;max-width:520px;margin:40px auto"><h2>Sección en preparación</h2><p class="gris">Forma parte de la propuesta y se desarrollará en la versión final.</p></div>'; return; }
    try { v.fn(el, { u: u, ruta: ruta, partes: ruta.split('/') }); } catch (err) { console.error(err); el.innerHTML = '<p role="alert">No se ha podido cargar esta sección.</p>'; }
    AQI.pinta(el);
  }

  document.addEventListener('DOMContentLoaded', function () {
    raiz = document.getElementById('app');
    if (!armazon()) return;
    pinta();
    window.addEventListener('hashchange', function () { pinta(); window.scrollTo(0, 0); });
    AQD.escuchar(function (m) { if (m === 'otra-pestana' || m === 'restablecer') pinta(); });
  });
})();
