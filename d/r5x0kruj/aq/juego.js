/* Listen and touch: juego por equipos para la pantalla de clase (maqueta AQ) */
(function () {
  "use strict";
  var TEMAS = [
    { id: "animals", nombre: "Animals", unidad: "Unit 3", ic: "🐶", items: [
      ["dog", "🐶"], ["cat", "🐱"], ["rabbit", "🐰"], ["horse", "🐴"], ["cow", "🐮"], ["pig", "🐷"], ["duck", "🦆"], ["lion", "🦁"], ["elephant", "🐘"], ["monkey", "🐵"], ["frog", "🐸"], ["fish", "🐟"]] },
    { id: "food", nombre: "Food", unidad: "Unit 5", ic: "🍎", items: [
      ["apple", "🍎"], ["banana", "🍌"], ["bread", "🍞"], ["cheese", "🧀"], ["egg", "🥚"], ["milk", "🥛"], ["pizza", "🍕"], ["carrot", "🥕"], ["ice cream", "🍦"], ["orange", "🍊"], ["grapes", "🍇"], ["biscuit", "🍪"]] },
    { id: "colours", nombre: "Colours", unidad: "Unit 1", ic: "🎨", items: [
      ["red", "#E53935"], ["blue", "#1E88E5"], ["yellow", "#FDD835"], ["green", "#43A047"], ["orange", "#FB8C00"], ["purple", "#8E24AA"], ["pink", "#F06292"], ["black", "#212121"], ["white", "#FFFFFF"], ["brown", "#795548"]] },
    { id: "classroom", nombre: "My classroom", unidad: "Unit 2", ic: "✏️", items: [
      ["pencil", "✏️"], ["book", "📕"], ["scissors", "✂️"], ["backpack", "🎒"], ["ruler", "📏"], ["clock", "🕒"], ["computer", "💻"], ["crayon", "🖍️"], ["paintbrush", "🖌️"], ["chair", "🪑"]] }
  ];
  var RONDAS = 10;
  var FRASES = ["Find the", "Touch the", "Where is the", "Show me the"];
  var $ = function (id) { return document.getElementById(id); };
  var tema = TEMAS[0], ronda = 0, turno = 0, puntos = [0, 0], objetivo = null, bloqueado = false, frase = "";
  var nombres = ["Red Dragons", "Blue Sharks"];

  // Portada
  $("temas").innerHTML = TEMAS.map(function (t, i) {
    return '<button type="button" class="tema" data-i="' + i + '" aria-pressed="' + (i === 0) + '"><span class="ic">' + t.ic + "</span><b>" + t.nombre + "</b><small>" + t.unidad + "</small></button>";
  }).join("");
  $("temas").addEventListener("click", function (e) {
    var b = e.target.closest(".tema"); if (!b) return;
    tema = TEMAS[+b.dataset.i];
    this.querySelectorAll(".tema").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    habla(tema.nombre);
  });
  $("empezar").addEventListener("click", empezar);
  $("otra").addEventListener("click", empezar);
  $("menu").addEventListener("click", function () { muestra("p-inicio"); });
  $("completa").addEventListener("click", function () {
    var el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(function () { document.body.classList.add("sin-barra"); });
    else document.body.classList.add("sin-barra");
  });
  $("oir").addEventListener("click", function () { if (objetivo) habla(frase + " " + objetivo[0] + "!"); });

  function muestra(id) { ["p-inicio", "p-juego", "p-final"].forEach(function (p) { $(p).hidden = p !== id; }); }

  // Voz en inglés británico
  var voz = null;
  function eligeVoz() {
    if (!("speechSynthesis" in window)) return;
    var vs = speechSynthesis.getVoices();
    voz = vs.filter(function (v) { return v.lang === "en-GB"; })[0] || vs.filter(function (v) { return /^en/.test(v.lang); })[0] || null;
  }
  if ("speechSynthesis" in window) { eligeVoz(); speechSynthesis.onvoiceschanged = eligeVoz; }
  function habla(t) {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t);
    u.lang = "en-GB"; u.rate = .85; u.pitch = 1.1; if (voz) u.voice = voz;
    $("oir").classList.add("hablando");
    u.onend = u.onerror = function () { $("oir").classList.remove("hablando"); };
    speechSynthesis.speak(u);
  }

  function empezar() {
    nombres = [$("n1").value.trim() || "Team 1", $("n2").value.trim() || "Team 2"];
    $("m1").querySelector(".nombre").textContent = nombres[0];
    $("m2").querySelector(".nombre").textContent = nombres[1];
    ronda = 0; turno = 0; puntos = [0, 0];
    pintaPuntos();
    muestra("p-juego");
    siguiente();
  }

  function baraja(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function siguiente() {
    if (ronda >= RONDAS) return final();
    ronda++; bloqueado = false;
    var cuatro = baraja(tema.items).slice(0, 4);
    objetivo = cuatro[Math.floor(Math.random() * 4)];
    frase = FRASES[Math.floor(Math.random() * FRASES.length)];
    $("ronda").textContent = tema.unidad + " | " + tema.nombre + " | " + ronda + " de " + RONDAS;
    $("palabra").textContent = $("leer").checked ? frase + " " + objetivo[0] + "!" : frase + "…";
    $("m1").classList.toggle("activo", turno === 0);
    $("m2").classList.toggle("activo", turno === 1);
    $("turno").innerHTML = "Le toca a <b class=\"" + (turno === 0 ? "rojo" : "azul") + "\">" + esc(nombres[turno]) + "</b>";
    var esColor = tema.id === "colours";
    $("tarjetas").innerHTML = cuatro.map(function (it, i) {
      var dibujo = esColor ? '<span class="color" style="background:' + it[1] + (it[0] === "white" ? ";outline:3px solid #eee" : "") + '"></span>' : '<span class="dibujo">' + it[1] + "</span>";
      return '<button type="button" class="tarjeta" data-i="' + i + '" aria-label="' + it[0] + '">' + dibujo + '<span class="texto"></span></button>';
    }).join("");
    $("tarjetas").onclick = function (e) {
      var b = e.target.closest(".tarjeta"); if (!b || bloqueado) return;
      var it = cuatro[+b.dataset.i];
      if (it === objetivo) acierto(b, cuatro); else fallo(b);
    };
    setTimeout(function () { habla(frase + " " + objetivo[0] + "!"); }, 450);
  }

  function acierto(b, cuatro) {
    bloqueado = true;
    b.classList.add("bien");
    b.querySelector(".texto").textContent = objetivo[0];
    $("palabra").textContent = objetivo[0][0].toUpperCase() + objetivo[0].slice(1) + "!";
    $("tarjetas").querySelectorAll(".tarjeta").forEach(function (t) { if (t !== b) t.classList.add("apagada"); });
    puntos[turno]++;
    pintaPuntos(turno);
    habla(["Well done!", "Great job!", "Super!", "Fantastic!"][Math.floor(Math.random() * 4)] + " " + objetivo[0] + "!");
    confeti(70);
    setTimeout(function () { turno = 1 - turno; siguiente(); }, 2200);
  }
  function fallo(b) {
    b.classList.remove("mal"); void b.offsetWidth; b.classList.add("mal");
    b.querySelector(".texto").textContent = b.getAttribute("aria-label");
    habla("Oops! Try again. " + objetivo[0] + "!");
  }
  function pintaPuntos(quien) {
    [$("m1"), $("m2")].forEach(function (m, i) {
      var p = m.querySelector(".puntos"); p.textContent = puntos[i];
      if (quien === i) { p.classList.remove("salta"); void p.offsetWidth; p.classList.add("salta"); }
    });
  }
  function final() {
    muestra("p-final");
    var g = puntos[0] === puntos[1] ? -1 : puntos[0] > puntos[1] ? 0 : 1;
    $("ganador").innerHTML = g < 0 ? "It's a <em>draw!</em>" : esc(nombres[g]) + " <em>win!</em>";
    $("resultado-final").textContent = nombres[0] + " " + puntos[0] + " | " + nombres[1] + " " + puntos[1];
    habla(g < 0 ? "It's a draw! Well done, everybody!" : "Congratulations, " + nombres[g] + "!");
    confeti(260);
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Confeti
  var cv = $("confeti"), cx = cv.getContext("2d"), piezas = [], animando = false;
  var COLORES = ["#FFD34E", "#ffffff", "#1E88E5", "#43A047", "#FF8A80", "#171514"];
  function confeti(n) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var r = cv.getBoundingClientRect(); cv.width = r.width; cv.height = r.height;
    for (var i = 0; i < n; i++) piezas.push({ x: r.width / 2 + (Math.random() - .5) * r.width * .4, y: r.height * .35, vx: (Math.random() - .5) * 18, vy: -Math.random() * 18 - 6, g: .45, s: 8 + Math.random() * 10, rot: Math.random() * 6, vr: (Math.random() - .5) * .4, c: COLORES[i % COLORES.length], vida: 140 });
    if (!animando) { animando = true; requestAnimationFrame(paso); }
  }
  function paso() {
    cx.clearRect(0, 0, cv.width, cv.height);
    piezas = piezas.filter(function (p) { return p.vida-- > 0 && p.y < cv.height + 40; });
    piezas.forEach(function (p) {
      p.vy += p.g; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); cx.restore();
    });
    if (piezas.length) requestAnimationFrame(paso); else { animando = false; cx.clearRect(0, 0, cv.width, cv.height); }
  }
})();
