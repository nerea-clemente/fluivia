/* AQ Learn · AQ Play: biblioteca de juegos dentro de AQ Learn (ruta #/play).
   Las ilustraciones y el catálogo vienen de play-ilustraciones.js, que se carga aquí bajo demanda.
   Los juegos se abren a pantalla completa en play.html#/<juego>. */
(function () {
  var esc = AQD.esc;
  function I(n, s) { return AQI.svg(n, s); }
  var cargando = false;
  var filtro = { cat: 'todas', etapa: 'todas', modo: 'todos', estado: 'todos' };
  var CATS = ['Vocabulary', 'Listening', 'Spelling', 'Grammar', 'Reading', 'Speaking', 'Pronunciation', 'Mixto', 'Cultura'];

  function asegurar() {
    if (window.AQPI || cargando) return; cargando = true;
    var s = document.createElement('script'); s.src = 'play-ilustraciones.js?v=8';
    s.onload = function () {
      if (!document.getElementById('ln-contenido')) return; // el armazón aún no está montado: ya pintará con las ilustraciones
      var base = AQL.ruta().split('/')[0], u = AQD.usuario();
      if (base === 'play' || (base === 'inicio' && u.infantil)) AQL.render();
    };
    document.head.appendChild(s);
  }
  /* Pip para otras vistas de AQ Learn (portada de Infantil y Primaria). Devuelve '' mientras se cargan las ilustraciones. */
  window.AQPLAY = {
    mascota: function (px, expr) {
      if (!window.AQPI) { asegurar(); return ''; }
      return '<span class="lp-mascota" style="display:inline-block;width:' + (px || 120) + 'px">' + AQPI.zorro(expr || 'hola', 'Pip, la mascota de AQ Play') + '</span>';
    },
    listo: function () { return !!window.AQPI; }
  };
  asegurar();
  function estadoTag(j) {
    if (j.estado === 'disponible') return AQL.tag('Disponible', 'ok');
    if (j.estado === 'proximamente') return AQL.tag('Próximamente', 'aviso', 'clock');
    return AQL.tag('Concepto', 'info', 'lightbulb');
  }
  function modoTxt(j) { return j.modo.length > 1 ? 'Clase o individual' : j.modo[0] === 'grupo' ? 'Toda la clase' : 'Individual'; }
  function favs(u) { var f = AQD.d.playFavoritos || {}; return f[u.profesor || u.id] || []; }

  function tarjeta(j, u, prof) {
    var disp = j.estado === 'disponible', fav = favs(u).indexOf(j.id) > -1;
    return '<article class="lp-card' + (disp ? '' : ' lp-card-off') + '">' +
      '<a class="lp-card-arte" href="play.html#/' + j.id + '" tabindex="-1" aria-hidden="true">' + AQPI.arte(j.id) + '</a>' +
      '<div class="lp-card-c">' +
        '<div class="lp-card-t"><h3><a href="play.html#/' + j.id + '">' + esc(j.n) + '</a></h3>' +
        (prof ? '<button type="button" class="lp-fav" data-fav="' + j.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? 'Quitar de favoritas' : 'Añadir a favoritas') + ': ' + esc(j.n) + '">' + I('star', 18) + '</button>' : '') + '</div>' +
        '<p class="lp-card-d">' + esc(j.d) + '</p>' +
        '<ul class="lp-card-m"><li>' + AQL.comp(j.comp) + '</li><li>' + I('graduation-cap', 14) + esc(j.nivel) + '</li><li>' + I('clock', 14) + j.min + ' min</li><li>' + I(j.modo.indexOf('grupo') > -1 ? 'users' : 'user', 14) + modoTxt(j) + '</li></ul>' +
        '<div class="lp-card-p">' + estadoTag(j) +
          (disp ? '<a class="lb lb-peq ' + (prof ? 'lb-osc' : 'lb-pri') + '" href="play.html#/' + j.id + '">' + I('play', 15) + (prof ? 'Preparar' : 'Jugar') + '</a>' : '<a class="lb lb-peq lb-sec" href="play.html#/' + j.id + '">Ver ficha</a>') +
        '</div></div></article>';
  }
  function filtros() {
    function grupo(nombre, etiqueta, ops) {
      return '<div class="lp-filtro" role="group" aria-label="' + etiqueta + '"><span class="lp-filtro-et" aria-hidden="true">' + etiqueta + '</span>' + ops.map(function (o) {
        return '<button type="button" data-f="' + nombre + '" data-v="' + o[0] + '" aria-pressed="' + (filtro[nombre] === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    }
    return '<div class="lp-filtros">' +
      grupo('estado', 'Estado', [['todos', 'Todos'], ['disponible', 'Disponibles'], ['proximamente', 'Próximamente'], ['concepto', 'Concepto']]) +
      grupo('etapa', 'Etapa', [['todas', 'Todas'], ['Infantil', 'Infantil'], ['Primaria', 'Primaria']]) +
      grupo('modo', 'Modalidad', [['todos', 'Todas'], ['grupo', 'Classroom Mode'], ['individual', 'Individual']]) +
      '<div class="lp-filtro"><label class="lp-filtro-et" for="lp-cat">Categoría</label><select id="lp-cat" class="lin" data-f="cat"><option value="todas">Todas</option>' + CATS.map(function (c) { return '<option' + (filtro.cat === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div></div>';
  }
  function filtrados() {
    return AQPI.JUEGOS.filter(function (j) {
      if (filtro.estado !== 'todos' && j.estado !== filtro.estado) return false;
      if (filtro.etapa !== 'todas' && j.etapa.indexOf(filtro.etapa) < 0 && !(filtro.etapa === 'Primaria' && /Infantil a ESO/.test(j.etapa))) return false;
      if (filtro.modo !== 'todos' && j.modo.indexOf(filtro.modo) < 0) return false;
      if (filtro.cat !== 'todas' && j.cat !== filtro.cat) return false;
      return true;
    });
  }
  function rejilla(u, prof) {
    var l = filtrados();
    return l.length ? l.map(function (j) { return tarjeta(j, u, prof); }).join('') : '<div class="lp-vacio">' + I('search', 22) + '<p>Ningún juego cumple estos filtros.</p><button type="button" class="lb lb-sec lb-peq" data-limpiar="1">Quitar filtros</button></div>';
  }

  /* ---------- Profesorado y dirección ---------- */
  function vistaProfe(el, u) {
    var gs = (u.rol === 'direccion' ? AQD.d.grupos : AQD.gruposDe(u.profesor)).filter(function (g) { return g.etapa === 'Infantil' || g.etapa === 'Primaria'; });
    var todosGs = u.rol === 'direccion' ? AQD.d.grupos : AQD.gruposDe(u.profesor);
    var ids = todosGs.map(function (g) { return g.id; });
    var disp = AQPI.JUEGOS.filter(function (j) { return j.estado === 'disponible'; });
    var grElegido = sessionStorage.getItem('aq-play-grupo') || (gs[0] && (gs.filter(function (g) { return g.id === 'pri-mo'; })[0] || gs[0]).id) || '';
    var nombre = u.corto;
    var h = '<div class="lp">';
    h += '<section class="lp-hero"><div class="lp-hero-t">' +
      '<div class="lp-hero-pip">' + AQPI.zorro('hola', 'Pip, la mascota de AQ Play, saluda') + '</div>' +
      '<div><p class="lp-kicker">AQ Learn · AQ Play</p><h1>Juegos para jugar en clase y en casa</h1>' +
      '<p>Actividades para Infantil y Primaria. En clase se proyectan en la pizarra digital y se juega por equipos; en casa, cada alumno juega a su ritmo y tú ves el resultado en Seguimiento.</p>' +
      '<p class="lp-pip-nota">Te acompaña Pip, el zorro de AQ Play. Solo aparece en los juegos de Infantil y Primaria.</p></div></div>' +
      '<form class="lp-classroom" id="lp-classroom" aria-labelledby="lp-cm-t"><div class="lp-cm-cab"><span class="lp-cm-ic">' + I('school', 22) + '</span><div><h2 id="lp-cm-t">Classroom Mode</h2><p>Pantalla completa, equipos rojo y azul, marcador y audio en inglés británico.</p></div></div>' +
        '<div class="lf"><label for="lp-cm-grupo">Grupo</label><select id="lp-cm-grupo">' + (gs.length ? gs : todosGs).map(function (g) { return '<option value="' + g.id + '"' + (g.id === grElegido ? ' selected' : '') + '>' + esc(g.nombre) + ' · ' + esc(g.edad) + '</option>'; }).join('') + '</select></div>' +
        '<div class="lf"><label for="lp-cm-juego">Juego</label><select id="lp-cm-juego">' + disp.map(function (j) { return '<option value="' + j.id + '">' + esc(j.n) + '</option>'; }).join('') + '</select></div>' +
        '<button type="submit" class="lb lb-pri lb-gr">' + I('maximize', 18) + 'Preparar en la pizarra</button>' +
        '<p class="lp-cm-pie">' + I('info', 14) + 'Antes de empezar eliges temática, vocabulario, equipos y tiempo.</p></form></section>';

    // Favoritas
    var fv = favs(u).map(function (id) { return AQPI.juego(id); }).filter(Boolean);
    h += '<section class="ls"><div class="ls-cab"><div><h2>Favoritas de ' + esc(nombre) + '</h2><p>Marca con la estrella los juegos que más usas.</p></div></div>' +
      (fv.length ? '<div class="lp-favs">' + fv.map(function (j) {
        return '<a class="lp-fav-c" href="play.html#/' + j.id + '"><span class="lp-fav-a">' + AQPI.arte(j.id) + '</span><span><b>' + esc(j.n) + '</b><small>' + esc(j.cat) + ' · ' + j.min + ' min</small></span>' + (j.estado === 'disponible' ? '' : '<span class="lp-fav-e">' + (j.estado === 'concepto' ? 'Concepto' : 'Próximamente') + '</span>') + '</a>';
      }).join('') + '</div>' : '<div class="lp-vacio lp-vacio-peq">' + I('star', 20) + '<p>Todavía no tienes favoritas. Usa la estrella de cada juego.</p></div>') + '</section>';

    // Asignadas y recientes
    var asign = AQD.d.actividades.concat(AQD.d.actividadesPropias || []).filter(function (a) { return a.tipo === 'AQ Play' && ids.indexOf(a.grupo) > -1 && a.estado !== 'borrador'; });
    var hist = (AQD.d.playHistorial || []).filter(function (x) { return u.rol === 'direccion' || ids.indexOf(x.grupo) > -1; }).slice(0, 5);
    var rp = AQD.d.resultadosPlay || [];
    h += '<section class="ls lr lr-2 lp-dos"><div><div class="ls-cab"><div><h2>Asignadas para casa</h2><p>Lo que tus alumnos tienen que jugar en Individual Mode.</p></div></div>' +
      (asign.length ? '<ul class="lp-lista lc">' + asign.map(function (a) {
        var g = AQD.grupo(a.grupo), j = AQPI.juego(a.juego) || { n: 'AQ Play' };
        var hechos = {}; rp.forEach(function (r) { if (r.actividad === a.id) hechos[r.alumno] = r; });
        var n = Object.keys(hechos).length, tot = g ? g.alumnos : 0;
        return '<li><span class="lp-li-a">' + (a.juego ? AQPI.arte(a.juego) : '') + '</span><div class="lp-li-t"><b lang="en">' + esc(a.titulo) + '</b><small>' + esc(j.n) + ' · ' + esc(g ? g.nombre : '') + ' · entrega ' + AQD.fecha(a.entrega, 'corta') + '</small>' +
          '<div class="lp-li-p">' + AQL.barra(tot ? Math.round(n / tot * 100) : 0, 'vocabulary') + '<span>' + n + ' de ' + tot + ' lo han hecho</span></div></div>' +
          '<a class="lb lb-sec lb-peq" href="play.html#/' + (a.juego || 'listen-touch') + '">Jugar en clase</a></li>';
      }).join('') + '</ul>' : '<div class="lp-vacio lp-vacio-peq">' + I('inbox', 20) + '<p>No hay juegos asignados a tus grupos. Puedes asignarlos desde Teacher Studio.</p></div>') + '</div>' +
      '<div><div class="ls-cab"><div><h2>Actividades recientes</h2><p>Partidas en clase con tus grupos.</p></div></div>' +
      (hist.length ? '<ul class="lp-lista lc">' + hist.map(function (x) {
        var g = AQD.grupo(x.grupo), j = AQPI.juego(x.juego) || { n: x.juego };
        var tema = AQPI.TEMAS[x.tema] ? AQPI.TEMAS[x.tema].t : x.tema === 'quiz' ? 'Concurso' : x.tema === 'scene' ? 'The living room' : '';
        return '<li><span class="lp-li-a">' + AQPI.arte(x.juego) + '</span><div class="lp-li-t"><b>' + esc(j.n) + (tema ? ' · ' + esc(tema) : '') + '</b><small>' + esc(g ? g.nombre : 'Sin grupo') + ' · ' + AQD.relativa(x.fecha) + ' · Classroom Mode</small><small class="lp-res">' + I('trophy', 13) + esc(x.resumen) + '</small></div></li>';
      }).join('') + '</ul>' : '<div class="lp-vacio lp-vacio-peq">' + I('history', 20) + '<p>Aún no has jugado con tus grupos.</p></div>') + '</div></section>';

    // Biblioteca
    h += '<section class="ls" aria-labelledby="lp-bib"><div class="ls-cab"><div><h2 id="lp-bib">Biblioteca de juegos</h2><p>' + AQPI.JUEGOS.length + ' juegos. ' + disp.length + ' se pueden jugar en esta demo; el resto se muestran como propuesta.</p></div></div>' + filtros() +
      '<p class="sr-only" aria-live="polite" id="lp-n"></p><div class="lp-grid" id="lp-grid">' + rejilla(u, true) + '</div></section>';
    h += '</div>';
    el.innerHTML = h;
    enlazar(el, u, true);
    el.querySelector('#lp-classroom').addEventListener('submit', function (e) {
      e.preventDefault(); sessionStorage.setItem('aq-play-grupo', el.querySelector('#lp-cm-grupo').value);
      location.href = 'play.html#/' + el.querySelector('#lp-cm-juego').value;
    });
    el.querySelector('#lp-cm-grupo').addEventListener('change', function () { sessionStorage.setItem('aq-play-grupo', this.value); });
  }

  /* ---------- Alumnado ---------- */
  var MESES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DIAS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function enFecha(f) { var d = new Date(f + 'T12:00:00'); return DIAS_EN[d.getDay()] + ', ' + d.getDate() + ' ' + MESES_EN[d.getMonth()]; }
  function enRel(f) { var n = Math.round((new Date(AQD.hoy() + 'T12:00:00') - new Date(f + 'T12:00:00')) / 864e5); return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n + ' days ago'; }
  function vistaAlumno(el, u) {
    var peque = !!u.infantil;
    var al = AQD.alumno(u.alumno);
    var mias = (AQD.d.resultadosPlay || []).filter(function (r) { return r.alumno === u.alumno; });
    var asign = AQD.actividadesDeAlumno(u.alumno).filter(function (a) { return a.tipo === 'AQ Play'; });
    var indiv = AQPI.JUEGOS.filter(function (j) { return j.estado === 'disponible' && j.modo.indexOf('individual') > -1; });
    var h = '<div class="lp lp-alumno' + (peque ? ' lp-peque' : '') + '">';
    if (peque) {
      h += '<section class="lp-hola"><div class="lp-hola-pip">' + AQPI.zorro('hola', 'Pip says hello') + '</div><div><h1 lang="en">Hi, ' + esc(u.corto) + '!</h1><p lang="en">What do you want to play today?</p></div></section>';
    } else {
      h += '<section class="lp-cab-t"><p class="lp-kicker">AQ Learn · AQ Play</p><h1>AQ Play</h1><p class="gris">Juegos pensados sobre todo para Infantil y Primaria. Puedes usarlos para repasar vocabulario a tu ritmo.</p></section>';
    }
    if (asign.length) {
      h += '<section class="ls"><div class="ls-cab"><div><h2' + (peque ? ' lang="en">Homework from ' + esc(asign[0] && AQD.profesor(asign[0].autor) ? AQD.profesor(asign[0].autor).nombre.split(' ')[0] : 'your teacher') : '>Asignado por tu profesora') + '</h2></div></div><div class="lp-asig">' + asign.map(function (a) {
        var prof = AQD.profesor(a.autor), hecho = mias.filter(function (r) { return r.actividad === a.id; }).pop(), j = AQPI.juego(a.juego) || AQPI.JUEGOS[0];
        return '<a class="lp-asig-c" href="play.html#/' + j.id + '/' + a.id + '"><span class="lp-asig-a">' + AQPI.arte(j.id) + '</span><span class="lp-asig-t"><small>' + I('bookmark', 14) + (peque ? 'Due ' + enFecha(a.entrega) : esc(prof ? prof.nombre.split(' ')[0] : '') + ' · para el ' + AQD.fecha(a.entrega, 'corta')) + '</small><b lang="en">' + esc(a.titulo) + '</b><span>' + esc(j.n) + ' · ' + (a.preguntas || 10) + ' preguntas · ' + a.minutos + ' min</span>' +
          (hecho ? AQL.tag((peque ? 'Done: ' + hecho.aciertos + '/' : 'Hecho: ' + hecho.aciertos + ' de ') + hecho.total, 'ok') : AQL.tag(peque ? 'To do' : 'Pendiente', 'aviso', 'clock')) + '</span><span class="lb lb-pri lb-gr">' + I('play', 20) + (hecho ? (peque ? 'Play again' : 'Otra vez') : 'Play') + '</span></a>';
      }).join('') + '</div></section>';
    }
    h += '<section class="ls"><div class="ls-cab"><div><h2' + (peque ? ' lang="en">Play on your own' : '>Juegos disponibles') + '</h2></div></div><div class="lp-juegos-g">' + indiv.map(function (j) {
      return '<a class="lp-jg" href="play.html#/' + j.id + '"><span class="lp-jg-a">' + AQPI.arte(j.id) + '</span><b>' + esc(j.n) + '</b>' + (peque ? '' : '<small>' + esc(j.cat) + ' · ' + j.min + ' min</small>') + '</a>';
    }).join('') + '</div></section>';
    if (peque && window.AQLA_practicaCasa) h += window.AQLA_practicaCasa();
    var estrellas = mias.reduce(function (s, r) { return s + (r.juego === 'memory-match' ? r.aciertos : r.aciertos); }, 0);
    h += '<section class="ls lr lr-2 lp-dos"><div><div class="ls-cab"><div>' + (peque ? '<h2 lang="en">Your progress</h2><p lang="en">Only you, your family and your teacher can see this.</p>' : '<h2>Tu progreso en AQ Play</h2><p>Solo lo ves tú, tu familia y tu profesora.</p>') + '</div></div>' +
      '<div class="lc lc-pad lp-prog"' + (peque ? ' lang="en"' : '') + '><div><b>' + mias.length + '</b><span>' + (peque ? 'games' : 'partidas') + '</span></div><div><b class="lp-estr">' + I('star', 22) + estrellas + '</b><span>' + (peque ? 'stars' : 'aciertos') + '</span></div><div><b>' + (al ? esc(AQD.grupo(al.grupo).nombre) : '') + '</b><span>' + (peque ? 'your group' : 'tu grupo') + '</span></div></div>' +
      (mias.length ? '<ul class="lp-lista lc">' + mias.slice(-4).reverse().map(function (r) { var j = AQPI.juego(r.juego) || { n: r.juego }; return '<li><span class="lp-li-a">' + AQPI.arte(r.juego) + '</span><div class="lp-li-t"><b>' + esc(j.n) + '</b><small>' + (peque ? enRel(r.fecha) + ' · ' + (r.juego === 'memory-match' ? r.aciertos + ' pairs in ' + (r.intentos || r.total) + ' turns' : r.aciertos + '/' + r.total + ' correct') : AQD.relativa(r.fecha) + ' · ' + (r.juego === 'memory-match' ? r.aciertos + ' parejas en ' + (r.intentos || r.total) + ' intentos' : r.aciertos + ' de ' + r.total)) + '</small></div></li>'; }).join('') + '</ul>' : '<div class="lp-vacio lp-vacio-peq">' + I('sparkles', 20) + (peque ? '<p lang="en">Play a game and your results will appear here.</p>' : '<p>Cuando juegues, aquí verás tus resultados.</p>') + '</div>') + '</div>' +
      '<div><div class="ls-cab"><div>' + (peque ? '<h2 lang="en">Coming soon</h2><p lang="en">More games are on their way to AQ Play.</p>' : '<h2>Muy pronto</h2><p>Más juegos que llegarán a AQ Play.</p>') + '</div></div><div class="lp-pronto">' + AQPI.JUEGOS.filter(function (j) { return j.estado === 'proximamente'; }).slice(0, 4).map(function (j) {
        return '<a class="lp-pronto-c" href="play.html#/' + j.id + '"><span>' + AQPI.arte(j.id) + '</span><b>' + esc(j.n) + '</b></a>';
      }).join('') + '</div></div></section>';
    h += '</div>';
    el.innerHTML = h;
  }

  function enlazar(el, u, prof) {
    el.querySelector('.lp').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.f) { filtro[b.dataset.f] = b.dataset.v; pintaRejilla(el, u, prof); }
      if (b.dataset.limpiar) { filtro = { cat: 'todas', etapa: 'todas', modo: 'todos', estado: 'todos' }; AQL.render(); }
      if (b.dataset.fav) {
        var id = b.dataset.fav, clave = u.profesor || u.id;
        AQD.guardar(function (d) { if (!d.playFavoritos) d.playFavoritos = {}; var l = d.playFavoritos[clave] || (d.playFavoritos[clave] = []); var i = l.indexOf(id); if (i > -1) l.splice(i, 1); else l.push(id); }, 'play');
        var y = window.scrollY; AQL.render(); window.scrollTo(0, y);
        var nb = document.querySelector('[data-fav="' + id + '"]'); if (nb) nb.focus({ preventScroll: true });
      }
    });
    var sel = el.querySelector('#lp-cat'); if (sel) sel.addEventListener('change', function () { filtro.cat = this.value; pintaRejilla(el, u, prof); });
  }
  function pintaRejilla(el, u, prof) {
    el.querySelectorAll('.lp-filtro button').forEach(function (x) { x.setAttribute('aria-pressed', filtro[x.dataset.f] === x.dataset.v); });
    var g = el.querySelector('#lp-grid'); g.innerHTML = rejilla(u, prof); AQI.pinta(g);
    el.querySelector('#lp-n').textContent = filtrados().length + ' juegos';
  }

  AQL.vista('play', function (el, ctx) {
    if (!window.AQPI) { el.innerHTML = '<div class="lp-cargando" role="status">Cargando AQ Play…</div>'; asegurar(); return; }
    AQPI.iniciar();
    document.title = 'AQ Play · AQ Learn';
    var u = ctx.u || AQD.usuario();
    // AQ Play es para Infantil, Primaria y la clase: el alumnado de Secundaria no lo tiene
    if (u.rol === 'alumno' && !u.infantil) {
      el.innerHTML = '<section class="ls lp-no" style="max-width:640px;margin:48px auto"><h1 style="margin-bottom:12px">AQ Play es para Infantil, Primaria y la clase</h1>' +
        '<p class="gris">' + u.corto + ' está en Secundaria, así que en su AQ Learn tiene Practice y Exam Preparation en lugar de juegos.</p>' +
        '<p style="margin-top:24px"><a class="lb lb-pri lb-gr" href="learn.html?como=pablo#/play">Ver AQ Play como Pablo (Primaria)</a></p></section>';
      return;
    }
    if (AQL.esProfesor()) vistaProfe(el, u); else vistaAlumno(el, u);
  });
})();
