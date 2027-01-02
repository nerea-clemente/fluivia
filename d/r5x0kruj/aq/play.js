/* AQ Play a pantalla completa: configuración, Classroom Mode (pizarra, por equipos) e Individual Mode.
   Juegos que funcionan: Listen & Touch, Memory Match, Word Builder, Picture Detective y Classroom Quiz.
   Ruta: play.html#/<juego> o play.html#/<juego>/<actividad> (actividad asignada, p. ej. act-animals). */
(function () {
  'use strict';
  var esc = AQD.esc, P = window.AQPI;
  function I(n, s) { return AQI.svg(n, s); }
  var u = AQD.usuario();
  var esProfe = u.rol === 'profesor' || u.rol === 'direccion';
  var esAlumno = u.rol === 'alumno';
  var conZorro = !(esAlumno && !u.infantil); // Pip no aparece en interfaces de adolescentes
  var FUNCIONAN = ['listen-touch', 'memory-match', 'word-builder', 'picture-detective', 'classroom-quiz'];
  var UI = 'play-img/';
  var EQ = [{ c: 'rojo', n: 'Red Team' }, { c: 'azul', n: 'Blue Team' }, { c: 'oro', n: 'Yellow Team' }, { c: 'salvia', n: 'Green Team' }];
  var UNIDADES = [['Unit 1', 'colours'], ['Unit 2', 'classroom'], ['Unit 3', 'home'], ['Unit 5', 'animals'], ['Unit 6', 'food']];
  var VEL = { lenta: .68, normal: .88, rapida: 1.05 };
  var FRASES = ['Find the', 'Touch the', 'Where is the', 'Show me the'];
  var BIEN = ['Well done!', 'Great job!', 'Brilliant!', 'Fantastic!', 'Super!'];
  var INSTR = {
    'listen-touch': { en: 'Listen and touch the right picture!', es: ['Escucha la palabra en inglés (puedes repetirla las veces que quieras).', 'Toca el dibujo correcto.', 'En Classroom Mode cada equipo juega por turnos y suma un punto si acierta a la primera.'] },
    'memory-match': { en: 'Find the pairs. Remember where they are!', es: ['Da la vuelta a dos cartas.', 'Si son pareja, se quedan boca arriba y el equipo repite turno.', 'Si no lo son, se vuelven a tapar y juega el siguiente equipo.'] },
    'word-builder': { en: 'Put the letters in order to make the word!', es: ['Mira el dibujo o escucha la palabra.', 'Toca las letras en orden o escríbelas con el teclado.', 'Puedes quitar una letra tocándola otra vez.'] },
    'picture-detective': { en: 'Be a detective! Listen and find it in the picture.', es: ['Escucha la instrucción en inglés.', 'Busca en la escena el objeto exacto: fíjate en dónde está (on, under, next to, behind…).', 'Si tocas otro, te decimos qué es y lo vuelves a intentar.'] },
    'classroom-quiz': { en: 'Answer the questions with your team!', es: ['Sale una pregunta y le toca contestar a un equipo.', 'Si acierta suma un punto. Si falla, se muestra la respuesta correcta.', 'La profesora pasa a la siguiente pregunta cuando quiera.'] }
  };

  var raiz = document.getElementById('py');
  var J = null, idJuego = '', act = null, cfg = null, G = null, quizEdit = null;

  /* ---------------- Utilidades ---------------- */
  function baraja(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mayus(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function animar() { return !(window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('sin-animaciones')); }
  function item(id) { if (id.indexOf('txt:') === 0) return { id: id, w: id.slice(4), img: false }; return { id: id, w: P.palabra(id), img: P.tiene(id) }; }
  function propias() { return (cfg.propias || '').split(/[\n,;]+/).map(function (x) { return x.trim().toLowerCase().replace(/[^a-z' \-]/g, ''); }).filter(function (x) { return x.length > 1; }).slice(0, 24).map(function (x) { return 'txt:' + x; }); }
  function pool() { var ids = cfg.vocab.concat(propias()); var vistos = {}; return ids.filter(function (x) { if (vistos[x]) return false; vistos[x] = 1; return true; }).map(item); }
  function articulo(w) { return /^[aeiou]/.test(w) ? 'an' : 'a'; }
  function $(s) { return raiz.querySelector(s); }
  function vivo(t) { var el = document.getElementById('py-vivo'); if (el) { el.textContent = ''; setTimeout(function () { el.textContent = t; }, 30); } }

  /* ---------------- Voz (speechSynthesis, inglés británico) ---------------- */
  var Voz = {
    ok: true, tts: 'speechSynthesis' in window, voz: null, vol: 1, mudo: false,
    elegir: function () {
      if (!this.tts) return; var vs = speechSynthesis.getVoices();
      this.voz = vs.filter(function (v) { return /^en[-_]GB$/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    },
    nombre: function () { return this.voz ? this.voz.name + ' (' + this.voz.lang + ')' : 'voz inglesa del navegador (en-GB)'; },
    decir: function (t, forzar) {
      if (!forzar && (!cfg || !cfg.audio || this.mudo)) return;
      var cl = clipsDe(t);
      if (cl) { grabado(cl); return; }
      if (!this.tts) return;
      try {
        speechSynthesis.cancel();
        var x = new SpeechSynthesisUtterance(t); x.lang = 'en-GB'; if (this.voz) x.voice = this.voz;
        x.rate = VEL[(cfg && cfg.velocidad) || 'normal']; x.pitch = 1.05; x.volume = this.vol;
        document.body.classList.add('py-hablando');
        x.onend = x.onerror = function () { document.body.classList.remove('py-hablando'); };
        speechSynthesis.speak(x);
      } catch (e) {}
    },
    callar: function () { paraGrabado(); if (this.tts) try { speechSynthesis.cancel(); } catch (e) {} document.body.classList.remove('py-hablando'); }
  };
  if (Voz.tts) { Voz.elegir(); speechSynthesis.onvoiceschanged = function () { Voz.elegir(); }; }

  /* ---------------- Audios grabados (ElevenLabs, inglés británico) ----------------
     play-audio/lucy y play-audio/julian: instrucciones y palabras (se alternan por pregunta).
     play-audio/pip: ánimos y finales (Pip). Lo que no está grabado (palabras propias,
     quizzes de las profes) lo dice la voz del navegador. */
  var AUD = 'play-audio/', profe = 'lucy', ultimaPregunta = '';
  var CLIP_PIP = { 'well done!': 'ok-well-done', 'great job!': 'ok-great-job', 'brilliant!': 'ok-brilliant', 'fantastic!': 'ok-fantastic', 'super!': 'ok-super',
    'time’s up!': 'tiempo', 'hello!': 'hola', 'amazing!': 'fin-3', 'good try!': 'fin-1', 'you found all the pairs!': 'fin-parejas',
    'it’s a draw! well done, everybody!': 'fin-empate', 'congratulations, red team!': 'gana-red-team', 'congratulations, blue team!': 'gana-blue-team',
    'congratulations, yellow team!': 'gana-yellow-team', 'congratulations, green team!': 'gana-green-team', 'oops! try again.': 'mal-oops' };
  var FRASE = { 'find the': 'f-find-the', 'touch the': 'f-touch-the', 'where is the': 'f-where-is-the', 'show me the': 'f-show-me-the' };
  var PALABRAS = null, TITULOS = null, ORDENES = null;
  // Una sola voz para enunciados y palabras en cada partida: depende del tema (o de la escena en Picture Detective)
  var VOZ_TEMA = { colours: 'lucy', classroom: 'julian', home: 'lucy', animals: 'julian', food: 'lucy' };
  function vozProfe() {
    if (idJuego === 'picture-detective' && P.ESCENAS && P.ESCENA) return P.ESCENAS.indexOf(P.ESCENA) % 2 ? 'julian' : 'lucy';
    return (cfg && VOZ_TEMA[cfg.tema]) || 'lucy';
  }
  function slugA(t) { return t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function indices() {
    if (PALABRAS) return; PALABRAS = {}; TITULOS = {}; ORDENES = {};
    Object.keys(P.TEMAS).forEach(function (k) { TITULOS[P.TEMAS[k].t.toLowerCase()] = 't-' + k; P.TEMAS[k].w.forEach(function (w) { PALABRAS[P.palabra(w).toLowerCase()] = 'w-' + slugA(P.palabra(w)); }); });
    (P.ESCENAS || []).forEach(function (e) { TITULOS[e.t.toLowerCase()] = 'pd-' + e.id; e.objetivos.forEach(function (o) { ORDENES[('Find the ' + o.w + ' ' + o.p + '.').toLowerCase()] = 'pd-' + o.id; }); });
  }
  function clipsDe(texto) {
    indices();
    var t = String(texto).trim(), l = t.toLowerCase(), m, out = [];
    function pip(f) { out.push(AUD + 'pip/' + f + '.mp3'); }
    function voz(f) { out.push(AUD + profe + '/' + f + '.mp3'); }
    function pregunta() {}
    profe = vozProfe();
    function resto(x) { // una parte de la frase: devuelve true si tiene audio
      x = x.trim(); var xl = x.toLowerCase(), mm;
      if (!x) return true;
      if (CLIP_PIP[xl]) { pip(CLIP_PIP[xl]); return true; }
      if (/^round (\d)!$/.test(xl)) { pip('ronda-' + xl.match(/\d/)[0]); return true; }
      if (ORDENES[xl]) { pregunta(xl); voz(ORDENES[xl]); return true; }
      if ((mm = xl.match(/^(find the|touch the|where is the|show me the) (.+?)[!?.]$/)) && PALABRAS[mm[2]]) { pregunta(xl); voz(FRASE[mm[1]]); voz(PALABRAS[mm[2]]); return true; }
      var w = xl.replace(/[.!?“”"]/g, '').trim();
      if (PALABRAS[w]) { voz(PALABRAS[w]); return true; }
      if (TITULOS[w]) { voz(TITULOS[w]); return true; }
      return false;
    }
    // Ánimo + frase de Picture Detective (“Brilliant! The cat is under the table.”): solo el ánimo
    if ((m = t.match(/^(Well done!|Great job!|Brilliant!|Fantastic!|Super!) The .+\.$/))) { pip(CLIP_PIP[m[1].toLowerCase()]); return out; }
    // Fallo: “Oops! That’s a cat. Try again. Find the dog!” / “That’s the cat on the sofa. Try again!”
    if ((m = t.match(/^Oops! .*?Try again\.\s*(.*)$/)) ) { pip('mal-oops'); return resto(m[1]) ? out : null; }
    if (/^That’s the .+ Try again!$/.test(t)) { pip('mal-oops'); return out; }
    // “Time’s up! It was cat.”
    if ((m = t.match(/^Time’s up!(?: It was (.+)\.)?$/))) { pip('tiempo'); return !m[1] || resto(m[1]) ? out : null; }
    // “Hello! Find the cat!”
    if ((m = t.match(/^Hello! (.+)$/))) { pip('hola'); return resto(m[1]) ? out : null; }
    return resto(t) ? out : null;
  }
  var reproductor = null, colaA = [], idA = 0;
  function grabado(lista) {
    if (!reproductor) { reproductor = new Audio(); reproductor.preload = 'auto'; }
    paraGrabado(); if (Voz.tts) try { speechSynthesis.cancel(); } catch (e) {}
    var mio = ++idA; colaA = lista.slice();
    document.body.classList.add('py-hablando');
    var sig = function () {
      if (mio !== idA) return;
      var src = colaA.shift();
      if (!src) { document.body.classList.remove('py-hablando'); return; }
      reproductor.src = src; reproductor.volume = Voz.vol;
      reproductor.playbackRate = Math.max(.7, Math.min(1.3, VEL[(cfg && cfg.velocidad) || 'normal'] / VEL.normal));
      reproductor.onended = sig; reproductor.onerror = sig;
      var pr = reproductor.play(); if (pr && pr.catch) pr.catch(function () { if (mio === idA) document.body.classList.remove('py-hablando'); });
    };
    sig();
  }
  function paraGrabado() { idA++; colaA = []; if (reproductor) try { reproductor.pause(); } catch (e) {} }
  // iOS: el audio solo suena si el primer play() sale de un toque
  document.addEventListener('pointerdown', function desbloquea() {
    document.removeEventListener('pointerdown', desbloquea, true);
    if (reproductor) return;
    reproductor = new Audio(); reproductor.preload = 'auto';
    try { reproductor.src = AUD + 'silencio.mp3'; var pr = reproductor.play(); if (pr && pr.then) pr.then(function () { reproductor.pause(); }).catch(function () {}); } catch (e) {}
  }, true);

  /* ---------------- Configuración ---------------- */
  function gruposDisponibles() {
    var gs = esProfe ? (u.rol === 'direccion' ? AQD.d.grupos : AQD.gruposDe(u.profesor)) : [];
    gs = gs.slice().sort(function (a, b) { var o = { Infantil: 0, Primaria: 1 }; return (o[a.etapa] == null ? 5 : o[a.etapa]) - (o[b.etapa] == null ? 5 : o[b.etapa]); });
    return gs;
  }
  function cfgInicial() {
    var gs = gruposDisponibles();
    var pref = null; try { pref = sessionStorage.getItem('aq-play-grupo'); } catch (e) {}
    var gr = gs.filter(function (g) { return g.id === pref; })[0] || gs.filter(function (g) { return g.id === 'pri-mo'; })[0] || gs[0] || null;
    var c = {
      grupo: gr ? gr.id : '', nivel: gr && /Pre A1|A1|A2/.test(gr.nivel) ? gr.nivel : 'A1', unidad: 'Unit 5', tema: 'animals', escena: 'salon', vocab: P.TEMAS.animals.w.slice(), propias: '',
      preguntas: 8, rondas: 1, equipos: 2, nombres: EQ.map(function (e) { return e.n; }),
      dificultad: 'normal', tiempo: 0, palabras: false, audio: Voz.ok, velocidad: 'normal', modo: esProfe ? 'grupo' : 'individual',
      variante: 'img-img', pistas: { dibujo: true, audio: true, letra: false }, quiz: (AQD.d.playQuizzes && AQD.d.playQuizzes[0] ? AQD.d.playQuizzes[0].id : '')
    };
    if (idJuego === 'word-builder') { c.tema = 'animals'; c.vocab = ['cat', 'dog', 'frog', 'lion', 'sheep', 'cow', 'bear', 'fish']; c.preguntas = 6; }
    if (idJuego === 'memory-match') { c.tema = 'food'; c.unidad = 'Unit 6'; c.vocab = P.TEMAS.food.w.slice(); }
    if (act) {
      c.modo = 'individual'; c.preguntas = act.preguntas || 10; c.rondas = 1;
      if (/animal/i.test(act.titulo)) { c.tema = 'animals'; c.unidad = 'Unit 5'; c.vocab = P.TEMAS.animals.w.slice(); }
    }
    if (idJuego === 'classroom-quiz') c.modo = 'grupo';
    return c;
  }
  function pasoMemoria() { return { facil: 4, normal: 6, dificil: 8 }[cfg.dificultad]; }
  function opcionesLT() { return { facil: 3, normal: 4, dificil: 6 }[cfg.dificultad]; }

  /* ---------------- Barra de producto ---------------- */
  function barra(enJuego) {
    var h = '<header class="py-top"><div class="py-top-i">' +
      '<a class="py-volver" href="learn.html#/play" aria-label="Volver a la biblioteca de AQ Play">' + I('chevron-left', 20) + '<span>Biblioteca</span></a>' +
      '<span class="py-marca"><img src="img/logo.png" alt="" width="28" height="28"><b>AQ <span>Play</span></b></span>' +
      (J ? '<span class="py-top-juego">' + esc(J.n) + '</span>' : '');
    if (enJuego) {
      h += '<div class="py-ctrl" role="toolbar" aria-label="Controles de la partida">' +
        (G && G.tieneAudio ? '<button type="button" class="py-cb" data-acc="repetir" aria-label="Repetir audio" title="Repetir audio (barra espaciadora)">' + I('rotate-ccw', 20) + '<span>Repetir</span></button>' : '') +
        (Voz.ok && cfg.audio ? '<div class="py-vol"><button type="button" class="py-cb py-cb-ic" data-acc="mudo" aria-pressed="' + Voz.mudo + '" aria-label="Silenciar">' + I(Voz.mudo ? 'volume-x' : 'volume-2', 20) + '</button>' +
          '<label class="sr-only" for="py-volumen">Volumen de la voz</label><input type="range" id="py-volumen" min="0" max="1" step="0.1" value="' + Voz.vol + '"></div>' : '') +
        '<button type="button" class="py-cb" data-acc="pausa" aria-label="Pausa">' + I('pause', 20) + '<span>Pausa</span></button>' +
        '<button type="button" class="py-cb py-cb-ic" data-acc="completa" aria-label="' + (document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa') + '" title="Pantalla completa">' + I('maximize', 20) + '</button>' +
        '<button type="button" class="py-cb py-cb-ic" data-acc="salir" aria-label="Terminar la partida">' + I('x', 20) + '</button>' +
        '</div>';
    } else {
      h += '<span class="py-yo">' + (u.foto ? '<img src="' + u.foto + '" alt="">' : '<i>' + esc(u.iniciales) + '</i>') + '<span>' + esc(u.corto) + '</span></span>';
    }
    return h + '</div></header>';
  }

  /* ---------------- Pantalla de inicio / configuración ---------------- */
  function tags(j) {
    return '<ul class="py-tags">' +
      '<li>' + I('graduation-cap', 16) + esc(j.nivel) + '</li>' +
      '<li>' + I('clock', 16) + j.min + ' min</li>' +
      '<li>' + I(j.modo.indexOf('grupo') > -1 ? 'users' : 'user', 16) + (j.modo.length > 1 ? 'Clase o individual' : j.modo[0] === 'grupo' ? 'Toda la clase' : 'Individual') + '</li>' +
      '<li>' + I('target', 16) + esc(j.cat) + '</li></ul>';
  }
  function seg(nombre, valor, ops, etiqueta) {
    return '<div class="py-campo"><span class="py-et" id="et-' + nombre + '">' + etiqueta + '</span><div class="py-seg" role="group" aria-labelledby="et-' + nombre + '">' +
      ops.map(function (o) { return '<button type="button" data-seg="' + nombre + '" data-v="' + o[0] + '" aria-pressed="' + (String(valor) === String(o[0])) + '">' + (o[2] ? I(o[2], 17) : '') + o[1] + '</button>'; }).join('') + '</div></div>';
  }
  function interruptor(nombre, valor, etiqueta, ayuda) {
    return '<label class="py-sw"><input type="checkbox" data-sw="' + nombre + '"' + (valor ? ' checked' : '') + '><span class="py-sw-t" aria-hidden="true"></span><span><b>' + etiqueta + '</b>' + (ayuda ? '<small>' + ayuda + '</small>' : '') + '</span></label>';
  }
  function zorroBocadillo(expr, texto, grande) {
    if (!conZorro) return '';
    return '<div class="py-pip' + (grande ? ' py-pip-g' : '') + '"><div class="py-pip-fig">' + P.zorro(expr, '') + '</div><p class="py-bocadillo" lang="en">' + texto + '</p></div>';
  }

  function pantallaInicio() {
    Voz.callar(); G = null;
    if (!J || FUNCIONAN.indexOf(idJuego) < 0) return pantallaNoDisponible();
    var ins = INSTR[idJuego];
    var h = barra(false) + '<main class="py-inicio" id="py-main" tabindex="-1">';
    h += '<section class="py-ficha" aria-labelledby="py-tit">' +
      '<div class="py-ficha-arte">' + P.arte(idJuego) + '</div>' +
      '<div class="py-ficha-txt"><p class="py-kicker">AQ Play · ' + esc(J.cat) + '</p><h1 id="py-tit">' + esc(J.n) + '</h1><p class="py-desc">' + esc(J.d) + '</p>' + tags(J) + '</div>' +
      zorroBocadillo(({ 'listen-touch': 'escucha', 'picture-detective': 'lupa', 'word-builder': 'escribe' })[idJuego] || 'explica', ins.en) +
      '<div class="py-como"><h2>Cómo se juega</h2><ol>' + ins.es.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
      '</section>';
    h += '<section class="py-config" aria-label="Configuración de la partida">' + (esProfe ? formProfe() : formAlumno()) + '</section>';
    h += '</main>';
    raiz.innerHTML = h;
    AQI.pinta(raiz);
    enlazarInicio();
  }

  function pantallaNoDisponible() {
    var j = J;
    raiz.innerHTML = barra(false) + '<main class="py-inicio py-nodisp" id="py-main" tabindex="-1"><section class="py-ficha">' +
      (j ? '<div class="py-ficha-arte">' + P.arte(j.id) + '</div><div class="py-ficha-txt"><p class="py-kicker">' + (j.estado === 'concepto' ? 'Concepto' : 'Próximamente') + '</p><h1>' + esc(j.n) + '</h1><p class="py-desc">' + esc(j.d) + '</p>' + tags(j) +
        '<p class="py-nota">' + I('info', 16) + 'Este juego forma parte de la propuesta y todavía no se puede jugar en la demo.</p></div>'
        : '<div class="py-ficha-txt"><h1>Juego no encontrado</h1></div>') +
      '<a class="py-b py-b-sec" href="learn.html#/play">' + I('arrow-left', 18) + 'Volver a AQ Play</a></section></main>';
    AQI.pinta(raiz);
  }

  function selGrupo() {
    var gs = gruposDisponibles();
    return '<div class="py-campo"><label class="py-et" for="c-grupo">Grupo</label><select id="c-grupo" data-c="grupo">' +
      gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === cfg.grupo ? ' selected' : '') + '>' + esc(g.nombre) + ' · ' + esc(g.etapa) + ' · ' + esc(g.nivel) + '</option>'; }).join('') +
      '<option value=""' + (!cfg.grupo ? ' selected' : '') + '>Sin grupo (prueba)</option></select></div>';
  }
  function palabrasEscena() { var v = []; P.ESCENA.objetivos.forEach(function (o) { if (v.indexOf(o.w) < 0) v.push(o.w); }); return v.join(', '); }
  function selectorEscenas() {
    P.usarEscena(cfg.escena);
    return '<div class="py-escenas" role="group" aria-label="Escena">' + P.ESCENAS.map(function (e) {
      return '<button type="button" class="py-esc-b" data-escena="' + e.id + '" aria-pressed="' + (e.id === P.ESCENA.id) + '"><img src="play-img/' + e.img + '.webp" alt=""><b lang="en">' + esc(e.t) + '</b></button>';
    }).join('') + '</div>';
  }
  function bloqueTema() {
    if (idJuego === 'picture-detective') {
      return '<div class="py-campo"><span class="py-et">Escena</span>' + selectorEscenas() + '<p class="py-ayuda">' + esc(P.ESCENA.t) + ': ' + P.ESCENA.objetivos.length + ' cosas que buscar (' + esc(palabrasEscena()) + ').</p></div>';
    }
    if (idJuego === 'classroom-quiz') return bloqueQuiz();
    var temas = Object.keys(P.TEMAS);
    var h = '<div class="py-fila2"><div class="py-campo"><label class="py-et" for="c-unidad">Unidad</label><select id="c-unidad" data-c="unidad">' +
      UNIDADES.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cfg.unidad ? ' selected' : '') + '>' + x[0] + ' · ' + P.TEMAS[x[1]].t + '</option>'; }).join('') + '</select></div>' +
      '<div class="py-campo"><label class="py-et" for="c-nivel">Nivel</label><select id="c-nivel" data-c="nivel">' + ['Pre A1', 'A1', 'A2'].map(function (n) { return '<option' + (n === cfg.nivel ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>';
    h += '<div class="py-campo"><span class="py-et" id="et-tema">Temática</span><div class="py-temas" role="group" aria-labelledby="et-tema">' +
      temas.map(function (t) { var x = P.TEMAS[t]; return '<button type="button" class="py-tema" data-tema="' + t + '" aria-pressed="' + (t === cfg.tema) + '">' + P.item(x.w[0] === 'col-red' ? 'col-tema' : x.w[0], '') + '<b>' + esc(x.t) + '</b><small>' + x.u + '</small></button>'; }).join('') + '</div></div>';
    var ws = P.TEMAS[cfg.tema].w;
    h += '<div class="py-campo"><div class="py-et-fila"><span class="py-et" id="et-vocab">Vocabulario</span><span class="py-mini"><span id="py-nvocab">' + cfg.vocab.length + '</span> de ' + ws.length + ' · <button type="button" class="py-link" data-vocab="todo">Todas</button> · <button type="button" class="py-link" data-vocab="nada">Ninguna</button></span></div>' +
      '<div class="py-vocab" role="group" aria-labelledby="et-vocab">' + ws.map(function (w) { return '<button type="button" class="py-voc" data-w="' + w + '" aria-pressed="' + (cfg.vocab.indexOf(w) > -1) + '">' + P.item(w, '') + '<span>' + P.palabra(w) + '</span></button>'; }).join('') + '</div></div>';
    h += '<div class="py-campo"><label class="py-et" for="c-propias">Palabras propias <small>(opcional)</small></label><textarea id="c-propias" data-c="propias" rows="2" placeholder="rabbit, monkey, giraffe" lang="en">' + esc(cfg.propias) + '</textarea>' +
      '<span class="py-ayuda">Separadas por comas. Se juegan con la palabra escrita y el audio, aunque no tengan dibujo.</span></div>';
    return h;
  }
  function bloqueQuiz() {
    var qs = AQD.d.playQuizzes || [];
    var q = qs.filter(function (x) { return x.id === cfg.quiz; })[0] || qs[0];
    return '<div class="py-campo"><label class="py-et" for="c-quiz">Concurso</label><div class="py-quiz-sel"><select id="c-quiz" data-c="quiz">' +
      qs.map(function (x) { return '<option value="' + x.id + '"' + (q && x.id === q.id ? ' selected' : '') + '>' + esc(x.titulo) + ' · ' + x.preguntas.length + ' preguntas</option>'; }).join('') + '</select>' +
      '<button type="button" class="py-b py-b-sec py-b-peq" data-acc="editar-quiz">' + I('pencil', 16) + 'Editar</button>' +
      '<button type="button" class="py-b py-b-sec py-b-peq" data-acc="nuevo-quiz">' + I('plus', 16) + 'Nuevo</button></div>' +
      (q ? '<ol class="py-quiz-prev">' + q.preguntas.slice(0, 4).map(function (p) { return '<li lang="en">' + esc(p.q) + '</li>'; }).join('') + (q.preguntas.length > 4 ? '<li class="py-mas">y ' + (q.preguntas.length - 4) + ' más</li>' : '') + '</ol>' : '<p class="py-ayuda">Todavía no hay concursos. Crea el primero.</p>') + '</div>';
  }
  function formProfe() {
    var h = '<div class="py-cfg-cab"><h2>Preparar la partida</h2><p>Elige el grupo y el contenido. Todo se puede cambiar antes de empezar.</p></div>';
    h += '<fieldset class="py-bloque"><legend>Clase y contenido</legend>' + selGrupo() + bloqueTema() + '</fieldset>';
    h += '<fieldset class="py-bloque"><legend>Partida</legend>';
    if (idJuego !== 'classroom-quiz') h += seg('modo', cfg.modo, [['grupo', 'Classroom Mode', 'users'], ['individual', 'Individual', 'user']], 'Modalidad');
    h += '<div class="py-equipos"' + (cfg.modo === 'grupo' ? '' : ' hidden') + '>' + seg('equipos', cfg.equipos, [[2, '2 equipos'], [3, '3'], [4, '4']], 'Equipos') +
      '<div class="py-nombres">' + cfg.nombres.slice(0, cfg.equipos).map(function (n, i) { return '<label class="py-nom py-eq-' + EQ[i].c + '"><span class="sr-only">Nombre del equipo ' + (i + 1) + '</span><i aria-hidden="true"></i><input data-nombre="' + i + '" value="' + esc(n) + '" maxlength="18"></label>'; }).join('') + '</div></div>';
    if (idJuego === 'memory-match') {
      h += seg('variante', cfg.variante, [['img-img', 'Dibujo y dibujo'], ['img-word', 'Dibujo y palabra'], ['word-def', 'Palabra y definición'], ['word-audio', 'Palabra y audio']], 'Tipo de parejas');
      h += seg('dificultad', cfg.dificultad, [['facil', '4 parejas'], ['normal', '6 parejas'], ['dificil', '8 parejas']], 'Dificultad');
    } else if (idJuego !== 'classroom-quiz') {
      h += '<div class="py-fila2">' + seg('rondas', cfg.rondas, [[1, '1'], [2, '2'], [3, '3']], 'Rondas') + seg('preguntas', cfg.preguntas, [[4, '4'], [6, '6'], [8, '8'], [10, '10']], 'Preguntas por ronda') + '</div>';
      if (idJuego === 'listen-touch') h += seg('dificultad', cfg.dificultad, [['facil', 'Fácil · 3 dibujos'], ['normal', 'Normal · 4'], ['dificil', 'Difícil · 6']], 'Dificultad');
      if (idJuego === 'word-builder') h += seg('dificultad', cfg.dificultad, [['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil · letras de más']], 'Dificultad');
      if (idJuego === 'picture-detective') h += seg('dificultad', cfg.dificultad, [['facil', 'Fácil · con texto'], ['normal', 'Normal'], ['dificil', 'Difícil · sin repetir']], 'Dificultad');
    }
    if (idJuego !== 'memory-match') h += seg('tiempo', cfg.tiempo, [[0, 'Sin límite'], [10, '10 s'], [20, '20 s'], [30, '30 s']], 'Tiempo de respuesta');
    h += '</fieldset>';
    h += bloquePantalla();
    h += botonesEmpezar();
    return h;
  }
  function bloquePantalla() {
    var h = '<fieldset class="py-bloque"><legend>Pantalla y audio</legend>';
    if (idJuego === 'word-builder') h += '<div class="py-campo"><span class="py-et">Pistas</span><div class="py-checks">' +
      [['dibujo', 'Dibujo'], ['audio', 'Audio'], ['letra', 'Primera letra']].map(function (x) { return '<label class="py-check"><input type="checkbox" data-pista="' + x[0] + '"' + (cfg.pistas[x[0]] ? ' checked' : '') + '>' + x[1] + '</label>'; }).join('') + '</div></div>';
    if (idJuego === 'listen-touch' || idJuego === 'memory-match') h += seg('palabras', cfg.palabras, [[false, 'Solo imágenes', 'image'], [true, 'Imágenes y palabras', 'whole-word']], 'Mostrar');
    if (idJuego === 'picture-detective') h += interruptor('palabras', cfg.palabras, 'Mostrar la instrucción escrita', 'Si lo desactivas, solo se escucha.');
    h += interruptor('audio', cfg.audio, 'Audio en inglés británico', 'Voces grabadas en inglés británico: una profesora, un profesor y Pip.');
    h += '<div class="py-audio-extra"' + (cfg.audio ? '' : ' hidden') + '>' + seg('velocidad', cfg.velocidad, [['lenta', 'Lenta'], ['normal', 'Normal'], ['rapida', 'Rápida']], 'Velocidad de la voz') +
      '<button type="button" class="py-b py-b-sec py-b-peq" data-acc="probar">' + I('volume-2', 16) + 'Probar la voz</button></div>';
    return h + '</fieldset>';
  }
  function botonesEmpezar() {
    return '<div class="py-empezar"><p class="py-error" id="py-error" role="alert"></p>' +
      '<button type="button" class="py-b py-b-pri py-b-gr" data-acc="empezar">' + I('play', 20) + (cfg.modo === 'grupo' ? 'Empezar en Classroom Mode' : 'Empezar') + '</button>' +
      (cfg.modo === 'grupo' ? '<label class="py-check"><input type="checkbox" id="c-completa" checked> Abrir en pantalla completa</label>' : '') + '</div>';
  }
  function formAlumno() {
    var h = '';
    if (act) {
      var prof = AQD.profesor(act.autor);
      var hecho = (AQD.d.resultadosPlay || []).filter(function (r) { return r.alumno === u.alumno && r.actividad === act.id; });
      h += '<div class="py-asignada">' + '<p class="py-kicker">' + I('bookmark', 15) + 'Te lo ha mandado ' + esc(prof ? prof.nombre.split(' ')[0] : 'tu profesora') + '</p>' +
        '<h2 lang="en">' + esc(act.titulo) + '</h2><p>' + esc(act.unidad) + ' · ' + (act.preguntas || 10) + ' preguntas · para el ' + AQD.fecha(act.entrega, 'larga').toLowerCase() + '</p>' +
        (hecho.length ? '<p class="py-hecho">' + I('circle-check', 16) + 'Ya lo has hecho: ' + hecho[hecho.length - 1].aciertos + ' de ' + hecho[hecho.length - 1].total + '. Puedes repetirlo.</p>' : '') + '</div>';
    } else {
      h += '<div class="py-cfg-cab"><h2>' + (conZorro ? 'Choose a topic' : 'Elige el tema') + '</h2></div>';
      if (idJuego === 'picture-detective') h += selectorEscenas();
      else if (idJuego === 'classroom-quiz') h += '<p class="py-ayuda">Classroom Quiz se juega en clase, por equipos.</p>';
      else h += '<div class="py-temas py-temas-g" role="group" aria-label="Tema">' + Object.keys(P.TEMAS).map(function (t) { var x = P.TEMAS[t]; return '<button type="button" class="py-tema" data-tema="' + t + '" aria-pressed="' + (t === cfg.tema) + '">' + P.item(x.w[0] === 'col-red' ? 'col-tema' : x.w[0], '') + '<b>' + esc(x.t) + '</b></button>'; }).join('') + '</div>';
      h += seg('dificultad', cfg.dificultad, [['facil', 'Easy', 'star'], ['normal', 'Normal', 'star'], ['dificil', 'Hard', 'star']], conZorro ? 'Level' : 'Dificultad');
    }
    if (idJuego === 'listen-touch' || idJuego === 'memory-match') h += interruptor('palabras', cfg.palabras, 'Ver las palabras', '');
    h += '<div class="py-empezar"><p class="py-error" id="py-error" role="alert"></p><button type="button" class="py-b py-b-pri py-b-gr" data-acc="empezar"' + (idJuego === 'classroom-quiz' ? ' disabled' : '') + '>' + I('play', 22) + (conZorro ? 'Play' : 'Empezar') + '</button></div>';
    if (!conZorro) return h;
    return zorroBocadillo('hola', 'Hi, ' + esc(u.corto) + '! Ready to play?', true) + h;
  }

  function enlazarInicio() {
    raiz.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.seg) {
        var n = b.dataset.seg, v = b.dataset.v;
        cfg[n] = v === 'true' ? true : v === 'false' ? false : isNaN(+v) ? v : +v;
        b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        if (n === 'modo' || n === 'equipos') refrescaForm();
        return;
      }
      if (b.dataset.escena) { cfg.escena = b.dataset.escena; P.usarEscena(cfg.escena); Voz.decir(P.ESCENA.t, true); refrescaForm(); return; }
      if (b.dataset.tema) {
        cfg.tema = b.dataset.tema; cfg.vocab = P.TEMAS[cfg.tema].w.slice();
        UNIDADES.forEach(function (x) { if (x[1] === cfg.tema) cfg.unidad = x[0]; });
        Voz.decir(P.TEMAS[cfg.tema].t, true);
        refrescaForm(); return;
      }
      if (b.dataset.w) { var w = b.dataset.w, i = cfg.vocab.indexOf(w); if (i > -1) cfg.vocab.splice(i, 1); else cfg.vocab.push(w); b.setAttribute('aria-pressed', i < 0); $('#py-nvocab').textContent = cfg.vocab.length; if (i < 0) Voz.decir(P.palabra(w), true); return; }
      if (b.dataset.vocab) { cfg.vocab = b.dataset.vocab === 'todo' ? P.TEMAS[cfg.tema].w.slice() : []; refrescaForm(); return; }
      var a = b.dataset.acc;
      if (a === 'probar') Voz.decir('Hello! Find the ' + P.palabra(cfg.vocab[0] || 'cat') + '!', true);
      if (a === 'empezar') empezar();
      if (a === 'editar-quiz') abrirEditor(cfg.quiz);
      if (a === 'nuevo-quiz') abrirEditor(null);
    };
    raiz.onchange = function (e) {
      var t = e.target;
      if (t.dataset.c) {
        cfg[t.dataset.c] = t.value;
        if (t.dataset.c === 'unidad') { UNIDADES.forEach(function (x) { if (x[0] === t.value) { cfg.tema = x[1]; cfg.vocab = P.TEMAS[x[1]].w.slice(); } }); refrescaForm(); }
        if (t.dataset.c === 'grupo') { var g = AQD.grupo(t.value); if (g && /^(Pre A1|A1|A2)$/.test(g.nivel)) { cfg.nivel = g.nivel; var s = $('#c-nivel'); if (s) s.value = g.nivel; } }
        if (t.dataset.c === 'quiz') refrescaForm();
      }
      if (t.dataset.sw) { cfg[t.dataset.sw] = t.checked; if (t.dataset.sw === 'audio') { var x = $('.py-audio-extra'); if (x) x.hidden = !t.checked; } }
      if (t.dataset.pista) cfg.pistas[t.dataset.pista] = t.checked;
    };
    raiz.oninput = function (e) {
      var t = e.target;
      if (t.dataset.nombre) cfg.nombres[+t.dataset.nombre] = t.value;
      if (t.dataset.c === 'propias') cfg.propias = t.value;
    };
  }
  function refrescaForm() {
    var y = window.scrollY, foco = document.activeElement && document.activeElement.dataset ? JSON.stringify(document.activeElement.dataset) : '';
    var c = $('.py-config'); c.innerHTML = esProfe ? formProfe() : formAlumno(); AQI.pinta(c);
    window.scrollTo(0, y);
    if (foco) { var sel = Object.keys(JSON.parse(foco)).map(function (k) { return '[data-' + k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }) + '="' + JSON.parse(foco)[k] + '"]'; }).join(''); try { var el = sel && c.querySelector(sel); if (el) el.focus(); } catch (e) {} }
  }

  /* ---------------- Editor de concursos (Classroom Quiz) ---------------- */
  function abrirEditor(id) {
    var q = (AQD.d.playQuizzes || []).filter(function (x) { return x.id === id; })[0];
    quizEdit = q ? JSON.parse(JSON.stringify(q)) : { id: '', titulo: '', autor: u.profesor || u.id, grupo: cfg.grupo, creado: AQD.hoy(), preguntas: [{ q: '', r: ['', '', '', ''], c: 0 }] };
    quizEdit.preguntas.forEach(function (p) { while (p.r.length < 4) p.r.push(''); });
    pintaEditor();
  }
  function pintaEditor() {
    var q = quizEdit;
    var h = barra(false) + '<main class="py-editor" id="py-main" tabindex="-1"><div class="py-ed-cab"><div><p class="py-kicker">Classroom Quiz</p><h1>' + (q.id ? 'Editar concurso' : 'Nuevo concurso') + '</h1></div>' +
      '<div class="py-ed-acc"><button type="button" class="py-b py-b-sec" data-ed="cancelar">Cancelar</button><button type="button" class="py-b py-b-osc" data-ed="guardar">' + I('save', 18) + 'Guardar concurso</button></div></div>' +
      '<p class="py-error" id="py-ed-error" role="alert"></p>' +
      '<div class="py-campo py-ed-titulo"><label class="py-et" for="ed-titulo">Título</label><input id="ed-titulo" data-ed-f="titulo" value="' + esc(q.titulo) + '" placeholder="Movers · Unit 6 · Food" maxlength="60"></div>' +
      '<ol class="py-ed-lista">' + q.preguntas.map(function (p, i) {
        return '<li class="py-ed-p"><div class="py-ed-p-cab"><b>Pregunta ' + (i + 1) + '</b>' + (q.preguntas.length > 1 ? '<button type="button" class="py-b py-b-fant py-b-peq" data-ed="borrar" data-i="' + i + '" aria-label="Borrar la pregunta ' + (i + 1) + '">' + I('trash-2', 16) + 'Borrar</button>' : '') + '</div>' +
          '<label class="sr-only" for="ed-q-' + i + '">Texto de la pregunta ' + (i + 1) + '</label><input id="ed-q-' + i + '" class="py-ed-q" data-ed-q="' + i + '" value="' + esc(p.q) + '" placeholder="Which animal says “moo”?" lang="en" maxlength="120">' +
          '<fieldset class="py-ed-r"><legend class="sr-only">Respuestas de la pregunta ' + (i + 1) + '. Marca la correcta.</legend>' + p.r.map(function (r, k) {
            return '<div class="py-ed-op"><input type="radio" name="ed-c-' + i + '" id="ed-c-' + i + '-' + k + '" data-ed-c="' + i + '" value="' + k + '"' + (p.c === k ? ' checked' : '') + '><label for="ed-c-' + i + '-' + k + '" class="sr-only">Respuesta ' + 'ABCD'[k] + ' correcta</label>' +
              '<span class="py-ed-letra" aria-hidden="true">' + 'ABCD'[k] + '</span><input data-ed-r="' + i + '-' + k + '" value="' + esc(r) + '" placeholder="' + (k < 2 ? 'Respuesta' : 'Opcional') + '" aria-label="Respuesta ' + 'ABCD'[k] + ' de la pregunta ' + (i + 1) + '" lang="en" maxlength="60"></div>';
          }).join('') + '</fieldset><p class="py-ayuda">Marca con el círculo la respuesta correcta.</p></li>';
      }).join('') + '</ol>' +
      '<button type="button" class="py-b py-b-sec" data-ed="anadir">' + I('plus', 18) + 'Añadir pregunta</button></main>';
    raiz.innerHTML = h; AQI.pinta(raiz);
    raiz.oninput = function (e) {
      var t = e.target;
      if (t.dataset.edF) q.titulo = t.value;
      if (t.dataset.edQ) q.preguntas[+t.dataset.edQ].q = t.value;
      if (t.dataset.edR) { var p = t.dataset.edR.split('-'); q.preguntas[+p[0]].r[+p[1]] = t.value; }
    };
    raiz.onchange = function (e) { var t = e.target; if (t.dataset.edC) q.preguntas[+t.dataset.edC].c = +t.value; };
    raiz.onclick = function (e) {
      var b = e.target.closest('[data-ed]'); if (!b) return; var a = b.dataset.ed;
      if (a === 'anadir') { q.preguntas.push({ q: '', r: ['', '', '', ''], c: 0 }); pintaEditor(); var l = raiz.querySelectorAll('.py-ed-q'); l[l.length - 1].focus(); }
      if (a === 'borrar') { if (confirm('¿Borrar la pregunta ' + (+b.dataset.i + 1) + '?')) { q.preguntas.splice(+b.dataset.i, 1); pintaEditor(); } }
      if (a === 'cancelar') { quizEdit = null; pantallaInicio(); }
      if (a === 'guardar') guardarQuiz();
    };
    document.getElementById('py-main').focus();
  }
  function guardarQuiz() {
    var q = quizEdit, err = '';
    if (!q.titulo.trim()) err = 'Ponle un título al concurso.';
    q.preguntas.forEach(function (p, i) {
      if (err) return;
      var llenas = p.r.filter(function (r) { return r.trim(); }).length;
      if (!p.q.trim()) err = 'Falta el texto de la pregunta ' + (i + 1) + '.';
      else if (llenas < 2) err = 'La pregunta ' + (i + 1) + ' necesita al menos dos respuestas.';
      else if (!p.r[p.c] || !p.r[p.c].trim()) err = 'En la pregunta ' + (i + 1) + ' la respuesta marcada como correcta está vacía.';
    });
    if (err) { document.getElementById('py-ed-error').textContent = err; return; }
    var limpio = { id: q.id || 'qz-' + Date.now().toString(36), titulo: q.titulo.trim(), autor: q.autor, grupo: q.grupo, creado: q.creado, preguntas: q.preguntas.map(function (p) {
      var rs = [], c = 0; p.r.forEach(function (r, k) { if (r.trim()) { if (k === p.c) c = rs.length; rs.push(r.trim()); } }); return { q: p.q.trim(), r: rs, c: c };
    }) };
    AQD.guardar(function (d) { var i = -1; d.playQuizzes.forEach(function (x, k) { if (x.id === limpio.id) i = k; }); if (i > -1) d.playQuizzes[i] = limpio; else d.playQuizzes.unshift(limpio); }, 'play');
    cfg.quiz = limpio.id; quizEdit = null; pantallaInicio();
    vivo('Concurso guardado');
  }

  /* ---------------- Partida ---------------- */
  function empezar() {
    var err = '';
    var pl = pool();
    if (idJuego === 'listen-touch' && pl.length < 2) err = 'Elige al menos dos palabras del vocabulario.';
    if (idJuego === 'memory-match') {
      var necesita = pasoMemoria();
      var validas = pl.filter(function (x) { return cfg.variante === 'word-def' ? !!P.DEF[x.id] : true; });
      if (validas.length < necesita) err = 'Para ' + necesita + ' parejas necesitas al menos ' + necesita + ' palabras' + (cfg.variante === 'word-def' ? ' con definición (las propias no la tienen)' : '') + '.';
    }
    if (idJuego === 'word-builder' && pl.length < 1) err = 'Elige al menos una palabra.';
    if (idJuego === 'classroom-quiz' && !(AQD.d.playQuizzes || []).some(function (x) { return x.id === cfg.quiz; })) err = 'Elige o crea un concurso.';
    if (cfg.modo === 'grupo' && cfg.nombres.slice(0, cfg.equipos).some(function (n) { return !n.trim(); })) err = 'Todos los equipos necesitan nombre.';
    var e = document.getElementById('py-error'); if (e) e.textContent = err;
    if (err) return;
    var fc = document.getElementById('c-completa');
    if (fc && fc.checked) pantallaCompleta(true);
    nuevaPartida();
  }
  function nuevaPartida() {
    if (G) { paraTiempo(); clearTimeout(G.tAvance); }
    if (idJuego === 'classroom-quiz') cfg.modo = 'grupo';
    var grupal = cfg.modo === 'grupo';
    G = {
      grupal: grupal, i: -1, turno: 0, aciertos: 0, total: 0, pausa: false, bloqueado: false, intentos: 0, fallosQ: 0,
      equipos: grupal ? cfg.nombres.slice(0, cfg.equipos).map(function (n, k) { return { n: n.trim(), c: EQ[k].c, p: 0 }; }) : [],
      tieneAudio: Voz.ok && cfg.audio && idJuego !== 'memory-match' || (Voz.ok && cfg.audio && cfg.variante === 'word-audio')
    };
    if (!Voz.ok || !cfg.audio) cfg._textoForzado = true; else cfg._textoForzado = false;
    if (idJuego === 'listen-touch') prepLT();
    if (idJuego === 'memory-match') prepMM();
    if (idJuego === 'word-builder') prepWB();
    if (idJuego === 'picture-detective') prepPD();
    if (idJuego === 'classroom-quiz') prepQZ();
    pintaJuego();
    siguiente();
  }
  function pintaJuego() {
    raiz.innerHTML = barra(true) + '<main class="py-juego py-j-' + idJuego + (G.grupal ? ' py-grupal' : ' py-indiv') + '" id="py-main" tabindex="-1">' +
      '<div class="py-marcador" id="py-marcador"></div>' +
      '<div class="py-consigna" id="py-consigna"></div>' +
      '<div class="py-tiempo" id="py-tiempo" hidden><i></i></div>' +
      '<div class="py-tablero" id="py-tablero"></div>' +
      '<p class="sr-only" id="py-vivo" aria-live="assertive"></p>' +
      '<div class="py-capa" id="py-capa" hidden></div></main>';
    AQI.pinta(raiz);
    enlazarJuego();
    document.getElementById('py-main').focus({ preventScroll: true });
  }
  function marcador() {
    var el = document.getElementById('py-marcador'); if (!el) return;
    if (G.grupal) {
      el.innerHTML = '<ol class="py-eqs" data-n="' + G.equipos.length + '">' + G.equipos.map(function (e, k) {
        var activo = k === G.turno && !G.fin;
        return '<li class="py-eq py-eq-' + e.c + (activo ? ' activo' : '') + '"' + (activo ? ' aria-current="true"' : '') + '><span class="py-eq-cinta"><span class="py-eq-n">' + esc(e.n) + '</span></span>' +
          '<span class="py-eq-turno">' + (activo ? '<img src="' + UI + (e.c === 'azul' ? 'ui-bandera-azul' : e.c === 'rojo' ? 'ui-bandera-roja' : 'ui-estrella') + '.webp" alt="">Your turn' : '') + '</span><b class="py-eq-p" id="py-p-' + k + '">' + e.p + '</b></li>';
      }).join('') + '</ol>' + pasos();
    } else {
      var hechas = Math.max(0, G.i + (G.resuelta ? 1 : 0)), tot = G.total || 1;
      el.innerHTML = '<div class="py-prog"><span class="py-prog-t">' + rondaTexto() + '</span><div class="py-prog-b" role="progressbar" aria-valuemin="0" aria-valuemax="' + tot + '" aria-valuenow="' + hechas + '" aria-label="Progreso"><i style="width:' + Math.round(hechas / tot * 100) + '%"></i></div>' +
        '<span class="py-prog-s"><img src="' + UI + 'ui-estrella.webp" alt=""><b>' + G.aciertos + '</b><span class="sr-only"> aciertos</span></span></div>';
    }
  }
  /* Progreso en pasos, como en la lámina de AQ Play: hechos en rojo con check y el actual marcado */
  function pasos() {
    var n, hechos, actual;
    if (idJuego === 'memory-match') { n = G.pares.length; hechos = G.encontradas; actual = -1; }
    else { n = G.total; hechos = Math.max(0, G.i + (G.resuelta ? 1 : 0)); actual = G.resuelta ? -1 : G.i; }
    var h = '<div class="py-pasos"><p class="py-ronda">' + rondaTexto() + '</p>';
    if (n <= 16) h += '<ol class="py-pasos-l" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (x, k) { return '<li class="' + (k < hechos ? 'hecho' : k === actual ? 'actual' : '') + '"></li>'; }).join('') + '</ol>';
    else h += '<div class="py-prog-b" aria-hidden="true"><i style="width:' + Math.round(hechos / n * 100) + '%"></i></div>';
    return h + '</div>';
  }
  function rondaTexto() {
    if (idJuego === 'memory-match') return G.pares.length + ' pairs · ' + G.encontradas + ' found';
    var r = cfg.rondas > 1 && idJuego !== 'classroom-quiz' ? 'Round ' + (Math.floor(Math.max(G.i, 0) / cfg.preguntas) + 1) + ' of ' + cfg.rondas + ' · ' : '';
    return r + 'Question ' + (Math.max(G.i, 0) + 1) + ' of ' + G.total;
  }
  function puntua(acierto) {
    G.resuelta = true;
    if (!acierto) return;
    if (G.grupal) { G.equipos[G.turno].p++; } else G.aciertos++;
    marcador();
    if (G.grupal) { var p = document.getElementById('py-p-' + G.turno); if (p && animar()) { p.classList.remove('salta'); void p.offsetWidth; p.classList.add('salta'); } }
  }
  function siguiente() {
    paraTiempo(); G.resuelta = false; G.fallosQ = 0; G.bloqueado = false;
    if (idJuego === 'memory-match') { marcador(); pintaMM(); return; }
    G.i++;
    if (G.i >= G.total) return final();
    if (G.grupal) G.turno = G.i % G.equipos.length;
    if (G.i > 0 && idJuego !== 'classroom-quiz' && cfg.rondas > 1 && G.i % cfg.preguntas === 0 && !G.rondaVista) { G.rondaVista = true; G.i--; return interRonda(); }
    G.rondaVista = false;
    marcador();
    ({ 'listen-touch': pintaLT, 'word-builder': pintaWB, 'picture-detective': pintaPD, 'classroom-quiz': pintaQZ })[idJuego]();
    arrancaTiempo();
  }
  function avanza(ms) { G.bloqueado = true; clearTimeout(G.tAvance); G.tAvance = setTimeout(function () { if (G && !G.pausa) siguiente(); else if (G) G.pendiente = true; }, ms); }

  /* Tiempo de respuesta */
  function arrancaTiempo() {
    var bar = document.getElementById('py-tiempo'); if (!bar) return;
    if (!cfg.tiempo || idJuego === 'memory-match') { bar.hidden = true; return; }
    bar.hidden = false; G.restante = cfg.tiempo * 1000; var fill = bar.firstChild; var ult = Date.now();
    bar.setAttribute('aria-hidden', 'true');
    G.tTiempo = setInterval(function () {
      var ahora = Date.now(); if (!G.pausa) G.restante -= ahora - ult; ult = ahora;
      fill.style.width = Math.max(0, G.restante / (cfg.tiempo * 1000) * 100) + '%';
      bar.classList.toggle('poco', G.restante < 4000);
      if (G.restante <= 0) { paraTiempo(); tiempoAgotado(); }
    }, 100);
  }
  function paraTiempo() { if (G && G.tTiempo) { clearInterval(G.tTiempo); G.tTiempo = null; } }
  function tiempoAgotado() {
    if (G.bloqueado || G.resuelta) return;
    puntua(false); G.bloqueado = true;
    var sol = G.solucion ? G.solucion() : '';
    feedback('aviso', 'Time’s up!' + (sol ? ' It was ' + sol + '.' : ''));
    Voz.decir('Time’s up!' + (sol ? ' It was ' + sol + '.' : ''));
    if (G.revelar) G.revelar();
    if (idJuego === 'classroom-quiz') return;
    avanza(2600);
  }
  function feedback(tipo, texto, lang) {
    var c = document.getElementById('py-consigna'); if (!c) return;
    var f = c.querySelector('.py-fb'); if (!f) { f = document.createElement('p'); f.className = 'py-fb'; c.appendChild(f); }
    f.className = 'py-fb py-fb-' + tipo; f.setAttribute('lang', lang || 'en');
    f.innerHTML = (tipo === 'aviso' ? '<img src="' + UI + 'ui-cronometro.webp" alt="">' : '<i class="py-fb-ic" aria-hidden="true"></i>') + '<span>' + esc(texto) + '</span>';
    vivo(texto);
    if (lang !== 'es') pipDice(tipo, texto);
  }
  // Pip sale en la esquina cada vez que dice algo (ánimos, “Oops!”, “Time’s up!”)
  var pipT = null;
  function pipDice(tipo, texto) {
    if (!conZorro) return;
    var frase = tipo === 'ok' ? (String(texto).match(/^[^!]*!/) || [texto])[0] : tipo === 'mal' ? 'Oops! Try again.' : tipo === 'aviso' ? 'Time’s up!' : '';
    if (!frase) return;
    var d = document.getElementById('py-pip-pop');
    if (!d) { d = document.createElement('div'); d.id = 'py-pip-pop'; d.className = 'py-pip-pop'; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d); }
    d.innerHTML = '<div class="py-pip-pop-fig">' + P.zorro(tipo === 'ok' ? 'salta' : 'piensa', '') + '</div><p class="py-pip-pop-t" lang="en">' + esc(frase) + '</p>';
    d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
    clearTimeout(pipT); pipT = setTimeout(pipFuera, 1900);
  }
  function pipFuera() { clearTimeout(pipT); var d = document.getElementById('py-pip-pop'); if (d) d.classList.remove('on'); }
  function consigna(texto, conAudio, oculto) {
    var c = document.getElementById('py-consigna');
    c.innerHTML = (conAudio && G.tieneAudio ? '<button type="button" class="py-oir" data-acc="repetir" aria-label="Escuchar otra vez">' + I('volume-2', 30) + '</button>' : '') +
      '<p class="py-frase" lang="en">' + (oculto ? '<span class="py-oculto">' + esc(oculto) + '</span>' : esc(texto)) + '</p>';
  }

  /* Ajuste de rejilla al tamaño del tablero */
  function rejilla(n, W, H, aspecto, gap) {
    var mejor = { c: 1, lado: 0 };
    for (var c = 1; c <= n; c++) {
      var r = Math.ceil(n / c); var w = Math.min((W - gap * (c - 1)) / c, ((H - gap * (r - 1)) / r) * aspecto);
      if (w > mejor.lado + .5) mejor = { c: c, r: r, lado: w };
    }
    return mejor;
  }
  // En pantallas grandes, la instrucción queda centrada en vertical entre el marcador y las tarjetas:
  // el espacio libre se reparte arriba y abajo, y entre la instrucción y las tarjetas queda el hueco del aviso
  var HUECO_AVISO = 64;
  function centraVertical(t, g) {
    var c = document.getElementById('py-consigna'); if (!c) return;
    if (window.innerWidth < 700 || t.classList.contains('py-pd-scroll')) { c.style.marginTop = ''; t.style.paddingTop = ''; t.style.alignItems = ''; return; }
    var libre = t.clientHeight - g.offsetHeight - HUECO_AVISO;
    if (libre <= 0) { c.style.marginTop = ''; t.style.paddingTop = ''; t.style.alignItems = ''; return; }
    c.style.marginTop = Math.floor(libre / 2) + 'px'; t.style.paddingTop = HUECO_AVISO + 'px'; t.style.alignItems = 'flex-start';
  }
  function ajusta() {
    var t = document.getElementById('py-tablero'); if (!t || !G) return;
    var c0 = document.getElementById('py-consigna'); if (c0) c0.style.marginTop = ''; t.style.paddingTop = ''; t.style.alignItems = '';
    var g = t.querySelector('[data-rejilla]');
    if (!g) { var wb = t.querySelector(':scope > .py-wb'); if (wb) centraVertical(t, wb); return; }
    if (g.dataset.rejilla === 'escena') {
      var rz = P.ESCENA.W / P.ESCENA.H, an = Math.min(t.clientWidth, Math.max(t.clientHeight - HUECO_AVISO, 160) * rz), corta = an / rz < 200;
      if (corta) an = Math.min(Math.max(t.clientHeight - 90, 210), 300) * rz;
      t.classList.toggle('py-pd-scroll', corta); g.style.width = an + 'px'; centraVertical(t, g); return; }
    var n = g.children.length, asp = +g.dataset.aspecto || 1, gap = window.innerWidth < 700 ? 10 : Math.round(Math.min(window.innerWidth, window.innerHeight) * .022);
    var W = t.clientWidth, H = t.clientHeight - (window.innerWidth < 700 ? 0 : HUECO_AVISO + 50);
    if (window.innerWidth < 700) H = Math.max(240, window.innerHeight - t.getBoundingClientRect().top - 16);
    var m = rejilla(n, W, H, asp, gap);
    g.style.gridTemplateColumns = 'repeat(' + m.c + ', ' + Math.floor(m.lado) + 'px)';
    g.style.gap = gap + 'px';
    g.style.setProperty('--lado', Math.floor(m.lado) + 'px');
    centraVertical(t, g);
  }
  window.addEventListener('resize', ajusta);
  document.addEventListener('fullscreenchange', function () { document.body.classList.toggle('py-fs', !!document.fullscreenElement); setTimeout(ajusta, 60); var b = raiz.querySelector('[data-acc="completa"]'); if (b) b.setAttribute('aria-label', document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'); });

  /* ===== 1. Listen & Touch ===== */
  function prepLT() {
    var pl = pool(); G.total = cfg.rondas * cfg.preguntas; G.preguntas = [];
    var orden = []; while (orden.length < G.total) orden = orden.concat(baraja(pl));
    var todos = []; Object.keys(P.TEMAS).forEach(function (t) { if (t === cfg.tema) todos = P.TEMAS[t].w.map(item); });
    for (var k = 0; k < G.total; k++) {
      var obj = orden[k]; var n = Math.min(opcionesLT(), Math.max(2, pl.length));
      var otros = baraja(pl.filter(function (x) { return x.w !== obj.w; }));
      if (otros.length < n - 1) otros = otros.concat(baraja(todos.filter(function (x) { return x.w !== obj.w && !otros.some(function (o) { return o.w === x.w; }); })));
      G.preguntas.push({ obj: obj, ops: baraja([obj].concat(otros.slice(0, n - 1))), frase: azar(FRASES) });
    }
  }
  function textoLT(q) { return q.frase + ' ' + q.obj.w + '!'; }
  function pintaLT() {
    var q = G.preguntas[G.i]; var ver = cfg.palabras || cfg._textoForzado;
    consigna(textoLT(q), true, ver ? null : q.frase + '…');
    var t = document.getElementById('py-tablero');
    t.innerHTML = '<div class="py-rej" data-rejilla="lt" data-aspecto="1">' + q.ops.map(function (o, k) {
      return '<button type="button" class="py-carta py-lt" data-k="' + k + '" aria-label="' + esc(o.w) + '">' + (o.img ? P.item(o.id, '') : '<span class="py-solo" lang="en">' + esc(o.w) + '</span>') +
        (o.img ? '<span class="py-pal" lang="en"' + (ver ? '' : ' hidden') + '>' + esc(o.w) + '</span>' : '') + '<span class="py-marca-r" aria-hidden="true"></span></button>';
    }).join('') + '</div>';
    ajusta();
    G.solucion = function () { return 'the ' + q.obj.w; };
    G.revelar = function () { var b = t.querySelector('[data-k="' + q.ops.indexOf(q.obj) + '"]'); if (b) { b.classList.add('bien'); var p = b.querySelector('.py-pal'); if (p) p.hidden = false; } t.querySelectorAll('.py-lt:not(.bien)').forEach(function (x) { x.classList.add('apagada'); }); };
    G.audio = function () { Voz.decir(textoLT(q)); };
    setTimeout(function () { if (G && G.preguntas[G.i] === q && !G.pausa) G.audio(); }, 380);
    t.onclick = function (e) {
      var b = e.target.closest('.py-lt'); if (!b || G.bloqueado || G.pausa) return;
      var o = q.ops[+b.dataset.k];
      if (o === q.obj) {
        paraTiempo(); puntua(G.fallosQ === 0); G.revelar(); celebraCarta(b);
        var bien = azar(BIEN); feedback('ok', bien); Voz.decir(bien); avanza(1900);
      } else {
        G.fallosQ++; b.classList.remove('mal'); void b.offsetWidth; b.classList.add('mal'); b.disabled = true; var p = b.querySelector('.py-pal'); if (p) p.hidden = false;
        feedback('mal', 'That’s ' + articulo(o.w) + ' ' + o.w + '. Try again!'); Voz.decir('Oops! That’s ' + articulo(o.w) + ' ' + o.w + '. Try again. ' + textoLT(q));
      }
    };
  }
  function celebraCarta(b) {
    if (!animar()) return;
    var r = b.getBoundingClientRect(); confeti(36, r.left + r.width / 2, r.top + r.height / 3);
  }

  /* ===== 2. Memory Match ===== */
  function prepMM() {
    var n = pasoMemoria();
    var pl = baraja(pool().filter(function (x) { return cfg.variante === 'word-def' ? !!P.DEF[x.id] : true; })).slice(0, n);
    G.pares = pl; G.encontradas = 0; G.intentos = 0; G.total = n; G.abiertas = [];
    var cartas = [];
    pl.forEach(function (x, k) {
      var a = { par: k, x: x, tipo: x.img ? 'img' : 'word' }, b;
      if (cfg.variante === 'img-img') b = { par: k, x: x, tipo: x.img ? 'img' : 'word' };
      if (cfg.variante === 'img-word') { a.tipo = x.img ? 'img' : 'word'; b = { par: k, x: x, tipo: 'word' }; if (!x.img) a.tipo = 'audio'; }
      if (cfg.variante === 'word-def') { a.tipo = 'word'; b = { par: k, x: x, tipo: 'def' }; }
      if (cfg.variante === 'word-audio') { a.tipo = 'word'; b = { par: k, x: x, tipo: 'audio' }; }
      cartas.push(a, b);
    });
    G.cartas = baraja(cartas);
  }
  function caraMM(c) {
    if (c.tipo === 'img') return P.item(c.x.id, '') + '<span class="py-pal" lang="en"' + (cfg.palabras ? '' : ' hidden') + '>' + esc(c.x.w) + '</span>';
    if (c.tipo === 'word') return '<span class="py-solo" lang="en">' + esc(c.x.w) + '</span>';
    if (c.tipo === 'def') return '<span class="py-def" lang="en">' + esc(P.DEF[c.x.id]) + '</span>';
    return '<span class="py-audio-c">' + I('volume-2', 40) + '<small>Listen</small></span>';
  }
  function nombreCarta(c, k) {
    if (!c.vista) return 'Carta ' + (k + 1) + ', boca abajo';
    return 'Carta ' + (k + 1) + ': ' + (c.tipo === 'def' ? P.DEF[c.x.id] : c.tipo === 'audio' ? 'audio' : c.x.w) + (c.hecha ? ', pareja encontrada' : '');
  }
  function pintaMM() {
    consigna('', false); var c0 = document.getElementById('py-consigna');
    c0.innerHTML = '<p class="py-frase py-frase-peq" lang="en">' + (G.grupal ? esc(G.equipos[G.turno].n) + ', find a pair!' : 'Find the pairs!') + '</p>';
    var t = document.getElementById('py-tablero');
    t.innerHTML = '<div class="py-rej py-mem" data-rejilla="mm" data-aspecto=".8">' + G.cartas.map(function (c, k) {
      return '<button type="button" class="py-mm' + (c.vista ? ' vista' : '') + (c.hecha ? ' hecha' : '') + '" data-k="' + k + '" aria-label="' + esc(nombreCarta(c, k)) + '"' + (c.hecha ? ' aria-disabled="true"' : '') + '>' +
        '<span class="py-mm-in"><span class="py-mm-dorso" aria-hidden="true"><img src="' + UI + 'ui-pip-cara.webp" alt=""></span>' +
        '<span class="py-mm-cara">' + caraMM(c) + '</span></span></button>';
    }).join('') + '</div>';
    ajusta();
    t.onclick = function (e) {
      var b = e.target.closest('.py-mm'); if (!b || G.bloqueado || G.pausa) return;
      var k = +b.dataset.k, c = G.cartas[k]; if (c.vista || c.hecha) return;
      c.vista = true; b.classList.add('vista'); b.setAttribute('aria-label', nombreCarta(c, k));
      if (c.tipo === 'img' || c.tipo === 'audio') Voz.decir(c.x.w);
      G.abiertas.push(k);
      if (G.abiertas.length < 2) return;
      G.intentos++; G.bloqueado = true;
      var a1 = G.cartas[G.abiertas[0]], a2 = G.cartas[G.abiertas[1]];
      if (a1.par === a2.par) {
        var partida = G;
        setTimeout(function () {
          if (G !== partida) return;
          a1.hecha = a2.hecha = true; G.encontradas++; puntua(true);
          G.abiertas.forEach(function (i) { var x = t.querySelector('[data-k="' + i + '"]'); x.classList.add('hecha'); x.setAttribute('aria-label', nombreCarta(G.cartas[i], i)); x.setAttribute('aria-disabled', 'true'); });
          celebraCarta(t.querySelector('[data-k="' + G.abiertas[1] + '"]'));
          var bien = azar(BIEN); feedback('ok', bien); Voz.decir(bien);
          G.abiertas = []; G.bloqueado = false; marcador();
          if (G.encontradas === G.pares.length) setTimeout(final, 1400);
        }, 650);
      } else {
        feedback('mal', 'Not a pair. ' + (G.grupal ? 'Next team!' : 'Try again!'));
        var partida2 = G;
        setTimeout(function () {
          if (G !== partida2) return;
          G.abiertas.forEach(function (i) { G.cartas[i].vista = false; var x = t.querySelector('[data-k="' + i + '"]'); x.classList.remove('vista'); x.setAttribute('aria-label', nombreCarta(G.cartas[i], i)); });
          G.abiertas = []; G.bloqueado = false;
          if (G.grupal) { G.turno = (G.turno + 1) % G.equipos.length; marcador(); document.querySelector('.py-frase').textContent = G.equipos[G.turno].n + ', find a pair!'; }
        }, cfg.dificultad === 'facil' ? 1700 : 1300);
      }
    };
  }

  /* ===== 3. Word Builder ===== */
  function prepWB() {
    var pl = pool(); G.total = cfg.rondas * cfg.preguntas; G.preguntas = [];
    var orden = []; while (orden.length < G.total) orden = orden.concat(baraja(pl));
    orden.slice(0, G.total).forEach(function (x) {
      var letras = x.w.replace(/[^a-z]/g, '').split('');
      var extra = cfg.dificultad === 'dificil' ? baraja('abcdefghilmnoprstu'.split('').filter(function (l) { return letras.indexOf(l) < 0; })).slice(0, 2) : [];
      var fichas = letras.concat(extra), mezcla = baraja(fichas), vueltas = 0;
      while (mezcla.join('') === fichas.join('') && letras.length > 1 && vueltas++ < 10) mezcla = baraja(fichas);
      G.preguntas.push({ x: x, letras: letras, fichas: mezcla });
    });
  }
  function pintaWB() {
    var q = G.preguntas[G.i]; q.hueco = q.letras.map(function () { return null; }); q.usadas = q.fichas.map(function () { return false; }); q.intentos = 0;
    var fija = cfg.pistas.letra || cfg.dificultad === 'facil';
    if (fija) { q.hueco[0] = q.fichas.indexOf(q.letras[0]); q.usadas[q.hueco[0]] = true; q.fija = true; } else q.fija = false;
    var verDibujo = cfg.pistas.dibujo && q.x.img;
    var c = document.getElementById('py-consigna');
    c.innerHTML = (G.tieneAudio && cfg.pistas.audio ? '<button type="button" class="py-oir" data-acc="repetir" aria-label="Escuchar la palabra">' + I('volume-2', 30) + '</button>' : '') +
      '<p class="py-frase py-frase-peq" lang="en">' + (G.grupal ? esc(G.equipos[G.turno].n) + ', spell the word!' : 'Spell the word!') + '</p>';
    var t = document.getElementById('py-tablero');
    t.innerHTML = '<div class="py-wb">' +
      '<div class="py-wb-pista">' + (verDibujo ? '<div class="py-wb-img">' + P.item(q.x.id, 'Pista: dibujo') + '</div>' : !cfg.pistas.audio || !G.tieneAudio ? '<div class="py-wb-img py-wb-txt"><span lang="en">' + esc(P.DEF[q.x.id] || 'It has got ' + q.letras.length + ' letters.') + '</span></div>' : '<div class="py-wb-img py-wb-audio">' + I('ear', 64) + '<span>Listen</span></div>') +
      (q.fija ? '<p class="py-wb-nota" lang="en">It starts with “' + q.letras[0].toUpperCase() + '”.</p>' : '') + '</div>' +
      '<div class="py-wb-huecos" id="py-huecos" aria-label="Palabra"></div>' +
      '<div class="py-wb-fichas" id="py-fichas" role="group" aria-label="Letras"></div>' +
      '<div class="py-wb-acc"><button type="button" class="py-b py-b-sec" data-wb="borrar">' + I('arrow-left', 18) + 'Borrar</button>' + (esProfe ? '<button type="button" class="py-b py-b-fant" data-wb="solucion">' + I('eye', 18) + 'Ver la solución</button>' : '') + '</div></div>';
    pintaFichas(); ajusta();
    G.solucion = function () { return '“' + q.x.w + '”'; };
    G.revelar = function () { q.hueco = q.letras.map(function (l) { var i = -1; q.fichas.forEach(function (f, k) { if (i < 0 && f === l) i = k; }); return i; }); q.resuelto = true; pintaFichas(); document.getElementById('py-huecos').classList.add('bien'); };
    G.audio = function () { Voz.decir(q.x.w); };
    setTimeout(function () { if (G && G.preguntas[G.i] === q && !G.pausa && cfg.pistas.audio) G.audio(); }, 380);
    t.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || G.bloqueado || G.pausa) return;
      if (b.dataset.f != null) ponLetra(q, +b.dataset.f);
      else if (b.dataset.h != null) quitaLetra(q, +b.dataset.h);
      else if (b.dataset.wb === 'borrar') { for (var k = q.hueco.length - 1; k >= (q.fija ? 1 : 0); k--) if (q.hueco[k] != null) { quitaLetra(q, k); break; } }
      else if (b.dataset.wb === 'solucion') { paraTiempo(); puntua(false); G.revelar(); feedback('aviso', 'The word is “' + q.x.w + '”.'); Voz.decir(q.x.w); avanza(2400); }
    };
    G.tecla = function (ev) {
      if (G.bloqueado || G.pausa) return;
      var l = ev.key.toLowerCase();
      if (/^[a-z]$/.test(l)) { var i = -1; q.fichas.forEach(function (f, k) { if (i < 0 && f === l && !q.usadas[k]) i = k; }); if (i > -1) { ponLetra(q, i); ev.preventDefault(); } }
      if (ev.key === 'Backspace') { for (var k = q.hueco.length - 1; k >= (q.fija ? 1 : 0); k--) if (q.hueco[k] != null) { quitaLetra(q, k); break; } ev.preventDefault(); }
    };
  }
  function pintaFichas() {
    var q = G.preguntas[G.i];
    document.getElementById('py-huecos').innerHTML = q.hueco.map(function (h, k) {
      var l = h == null ? '' : q.fichas[h];
      return '<button type="button" class="py-hueco' + (h == null ? '' : ' lleno') + (q.fija && k === 0 ? ' fija' : '') + '" data-h="' + k + '" aria-label="' + (h == null ? 'Hueco ' + (k + 1) + ' vacío' : 'Letra ' + l + ', toca para quitarla') + '"' + (q.fija && k === 0 ? ' disabled' : '') + '><span lang="en">' + l.toUpperCase() + '</span></button>';
    }).join('');
    document.getElementById('py-fichas').innerHTML = q.fichas.map(function (f, k) {
      return '<button type="button" class="py-ficha-l" data-f="' + k + '"' + (q.usadas[k] ? ' disabled aria-hidden="true"' : '') + ' aria-label="Letra ' + f + '"><span lang="en">' + f.toUpperCase() + '</span></button>';
    }).join('');
  }
  function ponLetra(q, f) {
    if (q.usadas[f]) return; var k = q.hueco.indexOf(null); if (k < 0) return;
    q.hueco[k] = f; q.usadas[f] = true; pintaFichas();
    if (q.hueco.indexOf(null) < 0) compruebaWB(q);
  }
  function quitaLetra(q, k) { if (q.hueco[k] == null || (q.fija && k === 0)) return; q.usadas[q.hueco[k]] = false; q.hueco[k] = null; pintaFichas(); }
  function compruebaWB(q) {
    var palabra = q.hueco.map(function (h) { return q.fichas[h]; }).join('');
    var hu = document.getElementById('py-huecos');
    if (palabra === q.letras.join('')) {
      paraTiempo(); puntua(q.intentos === 0); hu.classList.add('bien'); celebraCarta(hu);
      var bien = azar(BIEN); feedback('ok', bien); Voz.decir(bien); avanza(2000);
    } else {
      q.intentos++; G.bloqueado = true; hu.classList.remove('mal'); void hu.offsetWidth; hu.classList.add('mal');
      feedback('mal', 'Not quite. Try again!');
      setTimeout(function () {
        q.hueco.forEach(function (h, k) { if (h != null && q.fichas[h] !== q.letras[k] && !(q.fija && k === 0)) { q.usadas[h] = false; q.hueco[k] = null; } });
        hu.classList.remove('mal'); pintaFichas(); G.bloqueado = false;
      }, 900);
    }
  }

  /* ===== 4. Picture Detective ===== */
  function prepPD() {
    P.usarEscena(cfg.escena); var objs = P.ESCENA.objetivos; G.total = cfg.rondas * cfg.preguntas;
    var orden = []; while (orden.length < G.total) orden = orden.concat(baraja(objs));
    G.preguntas = orden.slice(0, G.total).map(function (o) { return { o: o, frase: 'Find the' }; });
  }
  function textoPD(q) { return q.frase + ' ' + q.o.w + ' ' + q.o.p + (q.frase === 'Where is the' ? '?' : '.'); }
  function pintaPD() {
    var q = G.preguntas[G.i]; var ver = cfg.palabras || cfg._textoForzado || cfg.dificultad === 'facil';
    consigna(textoPD(q), true, ver ? null : 'Listen…');
    var t = document.getElementById('py-tablero');
    if (!t.querySelector('.py-pd')) {
      t.innerHTML = '<div class="py-pd" data-rejilla="escena"><div class="py-pd-in">' + P.escena() + P.ESCENA.objetivos.map(function (o) {
        var z = o.z;
        return '<button type="button" class="py-zona' + (z[1] < 10 ? (z[1] + z[3] < 80 ? ' et-abajo' : ' et-dentro') : '') + (z[0] + z[2] / 2 < 12 ? ' et-izq' : z[0] + z[2] / 2 > 88 ? ' et-der' : '') + '" data-id="' + o.id + '" style="left:' + z[0] + '%;top:' + z[1] + '%;width:' + z[2] + '%;height:' + z[3] + '%" aria-label="' + esc(articulo(o.w) + ' ' + o.w + ' ' + o.p) + '"><span class="py-zona-et" lang="en"></span></button>';
      }).join('') + '</div></div>';
      // recorrido de teclado en orden de lectura
      var zs = Array.prototype.slice.call(t.querySelectorAll('.py-zona')).sort(function (a, b) { return (parseFloat(a.style.top) - parseFloat(b.style.top)) || (parseFloat(a.style.left) - parseFloat(b.style.left)); });
      var cont = t.querySelector('.py-pd-in'); zs.forEach(function (z) { cont.appendChild(z); });
    }
    t.querySelectorAll('.py-zona').forEach(function (z) { z.classList.remove('bien', 'mal'); z.disabled = false; z.querySelector('.py-zona-et').textContent = ''; });
    ajusta();
    G.solucion = function () { return 'the ' + q.o.w + ' ' + q.o.p; };
    G.revelar = function () { t.querySelectorAll('.py-zona.mal').forEach(function (x) { x.classList.remove('mal'); x.querySelector('.py-zona-et').textContent = ''; }); var z = t.querySelector('[data-id="' + q.o.id + '"]'); z.classList.add('bien'); z.querySelector('.py-zona-et').textContent = q.o.w + ' ' + q.o.p; };
    G.audio = function () { Voz.decir(textoPD(q)); };
    setTimeout(function () { if (G && G.preguntas[G.i] === q && !G.pausa) G.audio(); }, 380);
    t.onclick = function (e) {
      var z = e.target.closest('.py-zona'); if (!z || G.bloqueado || G.pausa) return;
      var o = P.ESCENA.objetivos.filter(function (x) { return x.id === z.dataset.id; })[0];
      if (o === q.o) {
        paraTiempo(); puntua(G.fallosQ === 0); G.revelar(); celebraCarta(z);
        var bien = azar(BIEN); feedback('ok', bien + ' The ' + o.w + ' ' + o.p + '.'); Voz.decir(bien + ' The ' + o.w + ' is ' + o.p + '.'); avanza(2300);
      } else {
        G.fallosQ++; t.querySelectorAll('.py-zona.mal').forEach(function (x) { x.classList.remove('mal'); x.querySelector('.py-zona-et').textContent = ''; }); void z.offsetWidth; z.classList.add('mal'); z.querySelector('.py-zona-et').textContent = o.w + ' ' + o.p;
        var txt = 'That’s the ' + o.w + ' ' + o.p + '. Try again!';
        feedback('mal', txt); Voz.decir(txt);
        setTimeout(function () { if (z.classList.contains('mal')) { z.classList.remove('mal'); z.querySelector('.py-zona-et').textContent = ''; } }, 2200);
      }
    };
  }

  /* ===== 5. Classroom Quiz ===== */
  var FORMAS = ['<path d="M12 3 L22 20 L2 20 Z"/>', '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/>', '<circle cx="12" cy="12" r="9"/>', '<path d="M12 2 L22 12 L12 22 L2 12 Z"/>'];
  function prepQZ() {
    var qz = (AQD.d.playQuizzes || []).filter(function (x) { return x.id === cfg.quiz; })[0];
    G.quiz = qz; G.preguntas = qz.preguntas; G.total = qz.preguntas.length;
  }
  function pintaQZ() {
    var q = G.preguntas[G.i];
    var c = document.getElementById('py-consigna');
    c.innerHTML = (G.tieneAudio ? '<button type="button" class="py-oir" data-acc="repetir" aria-label="Leer la pregunta en voz alta">' + I('volume-2', 30) + '</button>' : '') + '<p class="py-frase py-frase-qz" lang="en">' + esc(q.q) + '</p>';
    var t = document.getElementById('py-tablero');
    t.innerHTML = '<div class="py-qz" data-n="' + q.r.length + '">' + q.r.map(function (r, k) {
      return '<button type="button" class="py-qz-r py-qz-' + k + '" data-k="' + k + '"><span class="py-qz-f" aria-hidden="true"><svg viewBox="0 0 24 24">' + FORMAS[k] + '</svg></span><span class="py-qz-l" aria-hidden="true">' + 'ABCD'[k] + '</span><span class="py-qz-t" lang="en">' + esc(r) + '</span><span class="py-marca-r" aria-hidden="true"></span></button>';
    }).join('') + '</div><div class="py-qz-sig" id="py-qz-sig"></div>';
    G.solucion = function () { return '“' + q.r[q.c] + '”'; };
    G.revelar = function () { t.querySelectorAll('.py-qz-r').forEach(function (b) { b.disabled = true; b.classList.add(+b.dataset.k === q.c ? 'bien' : 'apagada'); }); botonSiguiente(); };
    G.audio = function () { Voz.decir(q.q + ' ' + q.r.map(function (r, k) { return 'ABCD'[k] + ': ' + r + '.'; }).join(' ')); };
    setTimeout(function () { if (G && G.preguntas[G.i] === q && !G.pausa) Voz.decir(q.q); }, 380);
    t.onclick = function (e) {
      if (e.target.closest('[data-acc="sig"]')) { siguiente(); return; }
      var b = e.target.closest('.py-qz-r'); if (!b || G.bloqueado || G.pausa) return;
      G.bloqueado = true; paraTiempo();
      var k = +b.dataset.k;
      if (k === q.c) { puntua(true); celebraCarta(b); var bien = azar(BIEN); feedback('ok', bien + (G.grupal ? ' A point for ' + G.equipos[G.turno].n + '.' : '')); Voz.decir(bien); }
      else { puntua(false); b.classList.add('mal'); feedback('mal', 'Oh no! The answer is “' + q.r[q.c] + '”.'); Voz.decir('Oh no! The answer is ' + q.r[q.c] + '.'); }
      G.revelar();
    };
  }
  function botonSiguiente() {
    var s = document.getElementById('py-qz-sig'); if (!s) return;
    s.innerHTML = '<button type="button" class="py-b py-b-osc py-b-gr" data-acc="sig">' + (G.i + 1 < G.total ? 'Next question' : 'See the results') + I('arrow-right', 20) + '</button>';
    s.querySelector('button').focus({ preventScroll: true });
  }

  /* ---------------- Rondas, pausa y final ---------------- */
  function interRonda() {
    var capa = document.getElementById('py-capa');
    var r = Math.floor((G.i + 1) / cfg.preguntas) + 1;
    capa.innerHTML = '<div class="py-capa-in" role="dialog" aria-modal="true" aria-labelledby="py-capa-t"><p class="py-kicker">Round ' + (r - 1) + ' finished</p><h2 id="py-capa-t" lang="en">Round ' + r + '</h2>' +
      (G.grupal ? '<ol class="py-res-eq">' + G.equipos.map(function (e) { return '<li class="py-eq-' + e.c + '"><span class="py-eq-cinta"><span>' + esc(e.n) + '</span></span><b>' + e.p + '</b></li>'; }).join('') + '</ol>' : '<p class="py-capa-p"><img src="' + UI + 'ui-estrella.webp" alt="" class="py-ic-img">' + G.aciertos + ' stars so far</p>') +
      '<button type="button" class="py-b py-b-pri py-b-gr" data-acc="seguir">' + I('play', 20) + 'Start round ' + r + '</button></div>';
    capa.hidden = false; capa.querySelector('button').focus();
    Voz.decir('Round ' + r + '!');
  }
  function pausa(si) {
    if (!G || G.fin) return;
    G.pausa = si; var capa = document.getElementById('py-capa');
    if (si) {
      Voz.callar();
      capa.innerHTML = '<div class="py-capa-in" role="dialog" aria-modal="true" aria-labelledby="py-capa-t">' + (conZorro ? '<div class="py-capa-pip">' + P.zorro('piensa', '') + '</div>' : '') + '<h2 id="py-capa-t">Pausa</h2><p class="py-capa-p">La partida está parada. El tiempo no corre.</p>' +
        '<div class="py-capa-b"><button type="button" class="py-b py-b-pri py-b-gr" data-acc="reanudar">' + I('play', 20) + 'Continuar</button><button type="button" class="py-b py-b-sec" data-acc="terminar">Terminar y ver resultados</button></div></div>';
      capa.hidden = false; capa.querySelector('button').focus();
    } else {
      capa.hidden = true; capa.innerHTML = '';
      if (G.pendiente) { G.pendiente = false; siguiente(); }
      var f = raiz.querySelector('[data-acc="pausa"]'); if (f) f.focus();
    }
  }
  function enlazarJuego() {
    raiz.onclick = function (e) {
      var b = e.target.closest('[data-acc]'); if (!b) return;
      var a = b.dataset.acc;
      if (a === 'repetir') { if (G && G.audio && !G.pausa) G.audio(); }
      if (a === 'mudo') { Voz.mudo = !Voz.mudo; if (Voz.mudo) Voz.callar(); b.setAttribute('aria-pressed', Voz.mudo); b.innerHTML = I(Voz.mudo ? 'volume-x' : 'volume-2', 20); }
      if (a === 'pausa') pausa(true);
      if (a === 'reanudar') pausa(false);
      if (a === 'terminar') { G.pausa = false; final(true); }
      if (a === 'seguir') { var c = document.getElementById('py-capa'); c.hidden = true; siguiente(); }
      if (a === 'completa') pantallaCompleta(!document.fullscreenElement);
      if (a === 'salir') { if (G && !G.fin && (G.i > 0 || G.encontradas > 0) && !confirm('¿Terminar la partida? Se perderá el marcador.')) return; salir(); }
      if (a === 'otra') { nuevaPartida(); }
      if (a === 'ajustes') { salir(); }
    };
    raiz.oninput = function (e) { if (e.target.id === 'py-volumen') { Voz.vol = +e.target.value; } };
    raiz.onchange = function (e) { if (e.target.id === 'py-volumen') Voz.decir('Hello!', false); };
  }
  function salir() { paraTiempo(); if (G) clearTimeout(G.tAvance); Voz.callar(); pipFuera(); G = null; pantallaInicio(); window.scrollTo(0, 0); var m = document.getElementById('py-main'); if (m) m.focus(); }
  function pantallaCompleta(si) {
    try {
      if (si && !document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
      if (!si && document.fullscreenElement) document.exitFullscreen();
    } catch (e) {}
  }
  document.addEventListener('keydown', function (e) {
    if (!G || G.fin) return;
    var enCampo = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if (e.key === 'Escape' && !document.fullscreenElement && !enCampo) { pausa(!G.pausa); return; }
    if (idJuego === 'word-builder' && G.tecla && !enCampo && !e.ctrlKey && !e.metaKey && !e.altKey) { G.tecla(e); return; }
    if (e.key === ' ' && !enCampo && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (G.audio && !G.pausa) G.audio(); }
  });

  function final(cortada) {
    pipFuera();
    paraTiempo(); if (G.tAvance) clearTimeout(G.tAvance);
    G.fin = true; var capa = document.getElementById('py-capa'); if (capa) { capa.hidden = true; }
    var h = '', titulo = '', fiesta = true; // confeti solo cuando ha ido todo bien (o hay un equipo ganador)
    if (G.grupal) {
      var orden = G.equipos.slice().sort(function (a, b) { return b.p - a.p; });
      var max = orden[0].p, gan = G.equipos.filter(function (e) { return e.p === max; });
      titulo = gan.length > 1 ? 'It’s a draw!' : gan[0].n + ' wins!'; fiesta = gan.length === 1 && max > 0;
      var tope = Math.max(1, max);
      h = (conZorro ? '' : '<img class="py-final-trofeo" src="' + UI + 'ui-trofeo.webp" alt="">') + '<ol class="py-res-barras">' + orden.map(function (e) {
        return '<li class="py-eq-' + e.c + (e.p === max ? ' gana' : '') + '"><span class="py-rb-n">' + (e.p === max ? '<img class="py-rb-corona" src="' + UI + 'ui-corona.webp" alt="">' : '') + '<span class="py-eq-cinta"><span>' + esc(e.n) + '</span></span></span><span class="py-rb-b"><i style="width:' + Math.max(4, e.p / tope * 100) + '%"></i></span><b>' + e.p + '</b></li>';
      }).join('') + '</ol>';
      Voz.decir(gan.length > 1 ? 'It’s a draw! Well done, everybody!' : 'Congratulations, ' + gan[0].n + '!');
      if (esProfe) registrarSesion(orden);
    } else {
      var ac = G.aciertos, tot = idJuego === 'memory-match' ? G.pares.length : G.total;
      if (idJuego === 'memory-match') { titulo = 'You found all the pairs!'; h = '<div class="py-estrellas"><img class="py-medalla" src="' + UI + 'ui-medalla.webp" alt=""></div><p class="py-res-big" lang="en">' + G.pares.length + ' pairs in ' + G.intentos + ' tries</p>'; }
      else {
        var ratio = ac / Math.max(1, tot), est = ratio >= .9 ? 3 : ratio >= .6 ? 2 : 1;
        titulo = est === 3 ? 'Amazing!' : est === 2 ? 'Well done!' : 'Good try!'; fiesta = est === 3;
        h = '<div class="py-estrellas" role="img" aria-label="' + est + ' de 3 estrellas">' + [0, 1, 2].map(function (k) { return '<img class="' + (k < est ? 'on' : '') + '" src="' + UI + (k < est ? 'ui-estrella-brillo' : 'ui-estrella-vacia') + '.webp" alt="">'; }).join('') + (est === 3 ? '<img class="py-medalla" src="' + UI + 'ui-medalla.webp" alt="">' : '') + '</div>' +
          '<p class="py-res-big" lang="en">You got ' + ac + ' out of ' + tot + '</p>';
      }
      Voz.decir(titulo);
      if (esAlumno && !cortada) h += guardarResultado(ac, tot);
    }
    var t = document.getElementById('py-tablero'); if (t) t.onclick = null;
    document.getElementById('py-consigna').innerHTML = ''; document.getElementById('py-marcador').innerHTML = ''; var tb = document.getElementById('py-tiempo'); if (tb) tb.hidden = true;
    document.querySelector('.py-juego').classList.add('py-fin');
    t.innerHTML = '<section class="py-final" aria-labelledby="py-fin-t">' + (conZorro ? '<div class="py-final-pip">' + P.zorro(fiesta ? 'celebra' : 'hola') + '</div>' : '') +
      '<div class="py-final-txt">' + (fiesta ? '<img class="py-final-deco" src="' + UI + 'ui-confeti.webp" alt="">' : '') + '<p class="py-kicker">' + esc(J.n) + (cortada ? ' · partida terminada antes de tiempo' : '') + '</p><h1 id="py-fin-t" lang="en">' + esc(titulo) + '</h1>' + h +
      '<div class="py-final-b"><button type="button" class="py-b py-b-pri py-b-gr" data-acc="otra">' + I('rotate-ccw', 20) + 'Volver a jugar</button>' +
      '<button type="button" class="py-b py-b-sec py-b-gr" data-acc="ajustes">' + I('settings', 20) + 'Cambiar ajustes</button>' +
      '<a class="py-b py-b-fant py-b-gr" href="learn.html#/play">' + I('gamepad-2', 20) + 'Otros juegos</a></div></div></section>';
    var tit = document.getElementById('py-fin-t'); tit.setAttribute('tabindex', '-1'); tit.focus({ preventScroll: true });
    vivo(titulo);
    if (fiesta && animar()) { confeti(G.grupal ? 220 : 140); }
  }
  function guardarResultado(ac, tot) {
    var r = { juego: idJuego, alumno: u.alumno, fecha: AQD.hoy(), aciertos: ac, total: tot };
    if (act) r.actividad = act.id;
    if (idJuego === 'memory-match') r.intentos = G.intentos;
    AQD.guardar(function (d) { if (!d.resultadosPlay) d.resultadosPlay = []; d.resultadosPlay.push(r); }, 'play');
    var al = AQD.alumno(u.alumno);
    AQD.evento('aprendizaje', (al ? al.nombre.split(' ').slice(0, 2).join(' ') : u.nombre) + ' ha completado ' + (act ? '“' + act.titulo + '”' : J.n) + ' en AQ Play (' + ac + '/' + tot + ').', false);
    var prof = act ? AQD.profesor(act.autor) : null;
    return '<p class="py-guardado">' + I('circle-check', 18) + 'Guardado en tu progreso' + (prof ? '. ' + esc(prof.nombre.split(' ')[0]) + ' lo verá en Seguimiento.' : '.') + '</p>';
  }
  function registrarSesion(orden) {
    var g = AQD.grupo(cfg.grupo);
    AQD.guardar(function (d) {
      if (!d.playHistorial) d.playHistorial = [];
      d.playHistorial.unshift({ id: 'ph-' + Date.now().toString(36), juego: idJuego, grupo: cfg.grupo, profesor: u.profesor, fecha: AQD.hoy(), tema: idJuego === 'classroom-quiz' ? 'quiz' : idJuego === 'picture-detective' ? 'scene' : cfg.tema, modo: 'grupo', resumen: G.equipos.map(function (e) { return e.n + ' ' + e.p; }).join(' · ') });
      d.playHistorial = d.playHistorial.slice(0, 30);
    }, 'play');
    if (g) AQD.evento('aprendizaje', 'Partida de ' + J.n + ' en clase con ' + g.nombre + ' (Classroom Mode).', false);
  }

  /* ---------------- Confeti (respeta reducir movimiento) ---------------- */
  var cv = document.getElementById('py-confeti'), cx = cv.getContext('2d'), piezas = [], animando = false;
  var COLS = ['#C91F25', '#233D60', '#F3C952', '#8EB7A1', '#AFC9E5', '#FFFFFF'];
  function confeti(n, x, y) {
    if (!animar()) return;
    var W = window.innerWidth, H = window.innerHeight; if (cv.width !== W) { cv.width = W; cv.height = H; }
    var ox = x == null ? W / 2 : x, oy = y == null ? H * .35 : y, fuerza = x == null ? 1 : .55;
    for (var i = 0; i < n; i++) piezas.push({ x: ox + (Math.random() - .5) * (x == null ? W * .5 : 40), y: oy, vx: (Math.random() - .5) * 16 * fuerza, vy: (-Math.random() * 14 - 5) * fuerza, s: 6 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - .5) * .35, c: COLS[i % COLS.length], circ: i % 3 === 0, vida: 150 });
    if (!animando) { animando = true; requestAnimationFrame(paso); }
  }
  function paso() {
    cx.clearRect(0, 0, cv.width, cv.height);
    piezas = piezas.filter(function (p) { return p.vida-- > 0 && p.y < cv.height + 30; });
    piezas.forEach(function (p) {
      p.vy += .42; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.strokeStyle = 'rgba(31,43,64,.35)'; cx.lineWidth = 1;
      if (p.circ) { cx.beginPath(); cx.arc(0, 0, p.s / 2.4, 0, 6.3); cx.fill(); cx.stroke(); } else { cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.strokeRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      cx.restore();
    });
    if (piezas.length) requestAnimationFrame(paso); else { animando = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ---------------- Rutas ---------------- */
  function ruta() {
    var partes = location.hash.replace(/^#\/?/, '').split('/');
    idJuego = partes[0] || '';
    if (!idJuego || (esAlumno && !u.infantil)) { location.replace('learn.html#/play'); return; }
    J = P.juego(idJuego);
    act = partes[1] ? AQD.actividad(partes[1]) : null;
    if (act && (!esAlumno || act.tipo !== 'AQ Play')) act = esAlumno ? null : act;
    document.title = (J ? J.n + ' · ' : '') + 'AQ Play';
    cfg = cfgInicial();
    if (act && esProfe) cfg.modo = 'grupo';
    pantallaInicio();
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (u.rol === 'familia') {
      raiz.innerHTML = barra(false) + '<main class="py-inicio py-nodisp"><section class="py-ficha"><div class="py-ficha-txt"><h1>AQ Play es para alumnos y profesorado</h1><p class="py-desc">Como familia, el progreso de Lucía y Pablo lo tienes en AQ Portal.</p></div><a class="py-b py-b-pri" href="portal.html#/progreso">Ir a AQ Portal</a></section></main>';
      AQI.pinta(raiz); return;
    }
    ruta();
    window.addEventListener('hashchange', function () { paraTiempo(); Voz.callar(); ruta(); window.scrollTo(0, 0); });
    AQD.escuchar(function (m) { if (m === 'restablecer' || m === 'otra-pestana') { if (!G) { cfg = cfgInicial(); pantallaInicio(); } } });
  });
  // Estado para pruebas automáticas (no afecta a la demo)
  window.AQPlayEstado = function () { return { juego: idJuego, G: G, cfg: cfg }; };
})();
