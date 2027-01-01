/* Maqueta AQ · prueba de nivel online, preinscripción y animaciones */
(function () {
  "use strict";

  // Preguntas de ejemplo, de A2 a C1. Cada acierto suma según su nivel.
  var PREGUNTAS = [
    { n: "A2", t: "My sister ___ to school by bus every day.", o: ["go", "goes", "is go", "going"], b: 1 },
    { n: "A2", t: "There isn't ___ milk in the fridge.", o: ["some", "many", "any", "a"], b: 2 },
    { n: "B1", t: "If it ___ tomorrow, we'll stay at home.", o: ["rains", "will rain", "rained", "would rain"], b: 0 },
    { n: "B1", t: "I've lived in Sagunto ___ 2015.", o: ["for", "since", "from", "during"], b: 1 },
    { n: "B2", t: "She suggested ___ to the beach after class.", o: ["to go", "go", "going", "we going"], b: 2 },
    { n: "B2", t: "By the time we arrived, the film ___.", o: ["already started", "has already started", "had already started", "was already start"], b: 2 },
    { n: "C1", t: "___ had I sat down than the phone rang.", o: ["Hardly", "No sooner", "Barely", "Scarcely ever"], b: 1 },
    { n: "C1", t: "The proposal was turned ___ because of the cost.", o: ["off", "out", "down", "over"], b: 2 }
  ];
  var GRUPOS = {
    A2: ["A2 Key for Schools", "Lunes y miércoles, 17:30", "4 plazas libres"],
    B1: ["B1 Preliminary for Schools", "Martes y jueves, 18:00", "3 plazas libres"],
    B2: ["B2 First for Schools", "Lunes y miércoles, 19:00", "2 plazas libres"],
    C1: ["C1 Advanced", "Martes y jueves, 19:30", "5 plazas libres"]
  };

  var test = document.getElementById("test");
  var i = 0, aciertos = { A2: 0, B1: 0, B2: 0, C1: 0 };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function inicio() {
    test.innerHTML = '<div class="resultado"><div class="nivel-grande" style="font-size:40px">A2–C1</div>' +
      '<h3>8 preguntas cortas</h3><p>Elige la respuesta correcta. Al terminar verás tu nivel aproximado y el grupo que te recomendamos.</p>' +
      '<button class="btn btn-rojo" type="button" id="empezar" style="margin-top:26px">Realizar prueba de nivel</button></div>';
    document.getElementById("empezar").addEventListener("click", function () { i = 0; aciertos = { A2: 0, B1: 0, B2: 0, C1: 0 }; pregunta(); });
  }

  function pregunta() {
    var p = PREGUNTAS[i];
    test.innerHTML = '<div class="test-cab"><span>Pregunta ' + (i + 1) + " de " + PREGUNTAS.length + "</span><span>Grammar &amp; vocabulary</span></div>" +
      '<div class="test-barra"><i style="width:' + (i / PREGUNTAS.length * 100) + '%"></i></div>' +
      "<h3>" + esc(p.t).replace("___", "<u>&nbsp;</u>") + "</h3>" +
      '<div class="opciones">' + p.o.map(function (o, k) { return '<button type="button" data-k="' + k + '">' + esc(o) + "</button>"; }).join("") + "</div>" +
      '<p class="test-pie">Prueba orientativa. La prueba oral en AQ confirma el nivel y el grupo.</p>';
    requestAnimationFrame(function () { test.querySelector(".test-barra i").style.width = ((i + 1) / PREGUNTAS.length * 100) + "%"; });
    test.querySelector(".opciones").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || this.dataset.hecho) return;
      this.dataset.hecho = "1";
      var k = +b.dataset.k;
      if (k === p.b) { aciertos[p.n]++; b.classList.add("bien"); } else { b.classList.add("mal"); this.children[p.b].classList.add("bien"); }
      setTimeout(function () { i++; if (i < PREGUNTAS.length) pregunta(); else resultado(); }, 650);
    });
  }

  function resultado() {
    // Nivel: el más alto en el que acierta al menos una de dos, con los anteriores superados.
    var nivel = "A2";
    ["B1", "B2", "C1"].forEach(function (n, j) {
      var previo = ["A2", "B1", "B2"][j];
      if (aciertos[n] >= 1 && aciertos[previo] >= 1 && nivel === previo) nivel = n;
    });
    var g = GRUPOS[nivel];
    test.innerHTML = '<div class="resultado"><small style="font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gris);font-size:12.5px">Tu nivel aproximado</small>' +
      '<div class="nivel-grande">' + nivel + "</div><h3>¡Buen trabajo!</h3>" +
      "<p>Has acertado " + (aciertos.A2 + aciertos.B1 + aciertos.B2 + aciertos.C1) + " de " + PREGUNTAS.length + ". Este es el grupo que mejor encaja contigo:</p>" +
      '<div class="grupo-rec"><div><b>' + g[0] + "</b><span>" + g[1] + '</span></div><span class="plazas">' + g[2] + "</span></div>" +
      '<a class="btn btn-rojo" href="#reserva">Pedir la prueba oral</a>' +
      '<button type="button" class="btn-texto" id="otra" style="margin-top:14px;background:none;border:0;color:var(--gris);text-decoration:underline;font-size:14px">Repetir la prueba</button></div>';
    document.getElementById("otra").addEventListener("click", inicio);
  }

  if (test) inicio();

  // Preinscripción (maqueta: no envía nada)
  var form = document.getElementById("form-reserva");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nombre = (form.elements.nombre.value || "").trim();
    form.innerHTML = '<div class="form-ok"><b>✓</b><h3>Plaza reservada' + (nombre ? " para " + esc(nombre) : "") + "</h3>" +
      '<p style="color:var(--gris);margin-top:8px">Te llamamos esta semana para la prueba de nivel. También te hemos enviado un correo con los siguientes pasos.</p></div>';
  });

  // Aparecer al hacer scroll
  var els = document.querySelectorAll(".aparece");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visto"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("visto"); });
})();
