/* Maqueta AQ · prueba de nivel online, preinscripción y animaciones */
(function () {
  "use strict";

  // Prueba por bloques de nivel (A1 a C1), 6 preguntas por bloque y hasta 30 en total.
  // Se supera un bloque con 4 aciertos de 6. Si en un bloque se aciertan 2 o menos, la prueba termina ahí.
  var BLOQUES = [
    { n: "A1", p: [
      { t: "I ___ from Sagunto.", o: ["am", "is", "are", "be"], b: 0 },
      { t: "___ you like football?", o: ["Do", "Does", "Are", "Is"], b: 0 },
      { t: "There are three ___ on the table.", o: ["book", "books", "bookes", "a book"], b: 1 },
      { t: "My brother ___ a new bike.", o: ["have", "has", "haves", "having"], b: 1 },
      { t: "We go to school ___ Monday to Friday.", o: ["from", "in", "at", "on"], b: 0 },
      { t: "The opposite of “hot” is ___.", o: ["cold", "warm", "wet", "dark"], b: 0 }
    ] },
    { n: "A2", p: [
      { t: "My sister ___ to school by bus every day.", o: ["go", "goes", "is go", "going"], b: 1 },
      { t: "There isn't ___ milk in the fridge.", o: ["some", "many", "any", "a"], b: 2 },
      { t: "She ___ TV when I phoned her.", o: ["watched", "was watching", "is watching", "watches"], b: 1 },
      { t: "This is the ___ film I've ever seen.", o: ["more boring", "most boring", "boringest", "much boring"], b: 1 },
      { t: "How ___ sugar do you take in your tea?", o: ["many", "much", "lot", "few"], b: 1 },
      { t: "You ___ wear a uniform at my school. It's a rule.", o: ["have to", "can", "might", "would"], b: 0 }
    ] },
    { n: "B1", p: [
      { t: "If it ___ tomorrow, we'll stay at home.", o: ["rains", "will rain", "rained", "would rain"], b: 0 },
      { t: "I've lived in Sagunto ___ 2015.", o: ["for", "since", "from", "during"], b: 1 },
      { t: "I'm not used to ___ up so early.", o: ["get", "getting", "got", "have got"], b: 1 },
      { t: "The museum ___ in 1890.", o: ["built", "was built", "has built", "is building"], b: 1 },
      { t: "He asked me where I ___.", o: ["live", "lived", "do live", "living"], b: 1 },
      { t: "I'm really looking forward ___ you next week.", o: ["to see", "seeing", "to seeing", "see"], b: 2 }
    ] },
    { n: "B2", p: [
      { t: "She suggested ___ to the beach after class.", o: ["to go", "go", "going", "we going"], b: 2 },
      { t: "By the time we arrived, the film ___.", o: ["already started", "has already started", "had already started", "was already start"], b: 2 },
      { t: "I wish I ___ harder for the exam last month.", o: ["studied", "had studied", "would study", "have studied"], b: 1 },
      { t: "It's high time we ___ a decision.", o: ["make", "made", "will make", "are making"], b: 1 },
      { t: "She's very good ___ dealing with difficult customers.", o: ["in", "on", "at", "with"], b: 2 },
      { t: "You'd better not tell anyone, ___?", o: ["had you", "would you", "hadn't you", "did you"], b: 0 }
    ] },
    { n: "C1", p: [
      { t: "___ had I sat down than the phone rang.", o: ["Hardly", "No sooner", "Barely", "Scarcely ever"], b: 1 },
      { t: "The proposal was turned ___ because of the cost.", o: ["off", "out", "down", "over"], b: 2 },
      { t: "Not until the results came out ___ how well she had done.", o: ["she realised", "did she realise", "she did realise", "realised she"], b: 1 },
      { t: "The manager insisted that every employee ___ the training.", o: ["attends", "attend", "attended", "will attend"], b: 1 },
      { t: "His explanation was so ___ that nobody could follow it.", o: ["convoluted", "concise", "lucid", "candid"], b: 0 },
      { t: "Had I known about the strike, I ___ a different route.", o: ["would take", "would have taken", "took", "had taken"], b: 1 }
    ] }
  ];
  var TOTAL = 30;
  var GRUPOS = {
    "A1 inicial": ["Grupo de iniciación", "Te proponemos horario según tu edad", ""],
    A1: ["Grupo A1 (según edad)", "Te proponemos horario tras la prueba oral", ""],
    A2: ["A2 Key for Schools", "Martes y jueves, 18:00", "1 plaza libre"],
    B1: ["B1 Preliminary for Schools", "Martes y jueves, 18:30", "3 plazas libres"],
    B2: ["B2 First for Schools", "Martes y jueves, 17:30", "1 plaza libre"],
    C1: ["C1 Advanced", "Martes y jueves, 19:15", "3 plazas libres"]
  };

  var test = document.getElementById("test");
  var bloque = 0, k = 0, hechas = 0, puntos = [];
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function inicio() {
    test.innerHTML = '<div class="resultado"><div class="nivel-grande" style="font-size:40px">A1–C1</div>' +
      '<h3>Hasta 30 preguntas, unos 10 minutos</h3><p>Las preguntas van de A1 a C1 y se vuelven más difíciles poco a poco. Si un bloque te cuesta, la prueba termina ahí y no tienes que seguir. Si no sabes una respuesta, marca “No lo sé” en lugar de adivinar.</p>' +
      '<button class="btn btn-rojo" type="button" id="empezar" style="margin-top:26px">Realizar prueba de nivel</button></div>';
    document.getElementById("empezar").addEventListener("click", function () { bloque = 0; k = 0; hechas = 0; puntos = [0, 0, 0, 0, 0]; pregunta(); });
  }

  function pregunta() {
    var B = BLOQUES[bloque], p = B.p[k];
    test.innerHTML = '<div class="test-cab"><span>Pregunta ' + (hechas + 1) + " de " + TOTAL + " como máximo</span><span>Bloque " + B.n + " · " + (k + 1) + " de 6</span></div>" +
      '<div class="test-barra"><i style="width:' + (hechas / TOTAL * 100) + '%"></i></div>' +
      "<h3>" + esc(p.t).replace("___", "<u>&nbsp;</u>") + "</h3>" +
      '<div class="opciones">' + p.o.map(function (o, j) { return '<button type="button" data-k="' + j + '">' + esc(o) + "</button>"; }).join("") + "</div>" +
      '<button type="button" class="no-se" data-k="-1" style="margin-top:12px;align-self:flex-start;background:none;border:0;color:var(--gris);text-decoration:underline;font-size:14px;padding:6px 0">No lo sé</button>' +
      '<p class="test-pie">Prueba orientativa. La prueba oral en AQ confirma el nivel y el grupo.</p>';
    requestAnimationFrame(function () { test.querySelector(".test-barra i").style.width = ((hechas + 1) / TOTAL * 100) + "%"; });
    var hecho = false;
    test.addEventListener("click", function manejador(e) {
      var btn = e.target.closest("button[data-k]"); if (!btn || hecho) return;
      hecho = true; test.removeEventListener("click", manejador);
      var j = +btn.dataset.k, ops = test.querySelector(".opciones");
      if (j === p.b) { puntos[bloque]++; btn.classList.add("bien"); }
      else { if (j >= 0) btn.classList.add("mal"); ops.children[p.b].classList.add("bien"); }
      setTimeout(siguiente, 650);
    });
  }

  function siguiente() {
    hechas++; k++;
    if (k < 6) return pregunta();
    // Fin de bloque: se sigue si se supera; si no, se termina
    if (puntos[bloque] >= 4 && bloque < BLOQUES.length - 1) { bloque++; k = 0; return pregunta(); }
    resultado();
  }

  function resultado() {
    var nivel = "A1 inicial";
    for (var j = 0; j < BLOQUES.length; j++) { if (puntos[j] >= 4) nivel = BLOQUES[j].n; else break; }
    var aciertos = puntos.reduce(function (a, b) { return a + b; }, 0);
    var g = GRUPOS[nivel];
    var detalle = BLOQUES.slice(0, bloque + 1).map(function (B, j) { return B.n + ": " + puntos[j] + "/6"; }).join(" · ");
    test.innerHTML = '<div class="resultado"><small style="font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gris);font-size:12.5px">Tu nivel aproximado</small>' +
      '<div class="nivel-grande"' + (nivel.length > 2 ? ' style="font-size:30px"' : "") + ">" + nivel + "</div><h3>Prueba terminada</h3>" +
      "<p>Has acertado " + aciertos + " de " + hechas + " preguntas (" + detalle + "). Este es el grupo que mejor encaja contigo:</p>" +
      '<div class="grupo-rec"><div><b>' + g[0] + "</b><span>" + g[1] + "</span></div>" + (g[2] ? '<span class="plazas">' + g[2] + "</span>" : "") + "</div>" +
      '<a class="btn btn-rojo" href="#reserva" id="pedir-oral">Pedir la prueba oral</a>' +
      '<button type="button" class="btn-texto" id="otra" style="margin-top:14px;background:none;border:0;color:var(--gris);text-decoration:underline;font-size:14px">Repetir la prueba</button></div>';
    document.getElementById("otra").addEventListener("click", inicio);
    // El resultado acompaña a la preinscripción y llega al CRM de AQ Portal
    ultimoNivel = nivel;
    var form = document.getElementById("form-reserva");
    if (form && !form.querySelector(".nivel-prueba")) form.insertAdjacentHTML("afterbegin", '<p class="nivel-prueba" style="font-size:14px;color:var(--gris);margin-bottom:14px">Se adjuntará tu resultado de la prueba online: <b style="color:var(--tinta)">' + nivel + '</b>.</p>');
    else if (form) form.querySelector(".nivel-prueba b").textContent = nivel;
  }
  var ultimoNivel = null;

  if (test) inicio();

  // Preinscripción: crea la solicitud en el CRM de AQ Portal (datos de la demo)
  var form = document.getElementById("form-reserva");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var el = form.elements;
    var nombre = (el.nombre.value || "").trim();
    var contacto = (el.telefono.value || el.correo.value || "").trim();
    var viejo = form.querySelector(".form-error"); if (viejo) viejo.remove();
    var falta = [];
    if (!nombre) falta.push("el nombre del alumno");
    if (!contacto) falta.push("un teléfono o un correo");
    if (!el.privacidad.checked) falta.push("aceptar la política de privacidad");
    if (falta.length) {
      var f = falta.length > 1 ? falta.slice(0, -1).join(", ") + " y " + falta[falta.length - 1] : falta[0];
      form.querySelector("button[type=submit]").insertAdjacentHTML("beforebegin", '<p class="form-error" role="alert" style="color:#B42318;font-size:14px;margin:0 0 12px">Falta ' + f + '.</p>');
      return;
    }
    var edad = (el.edad.value || "").trim();
    var tutor = (el.tutor.value || "").trim();
    var lead = {
      id: "ld-web-" + Date.now(), nombre: tutor || nombre,
      para: tutor ? nombre + (edad ? ", " + edad + " años" : "") : "Él o ella misma",
      interes: el.curso.value, contacto: contacto,
      origen: ultimoNivel ? "Web · prueba de nivel" : "Web · preinscripción",
      fecha: window.AQD ? AQD.hoy() : "", estado: "nuevo",
      notas: (el.observaciones.value || "").trim(), nivelPrueba: ultimoNivel || undefined
    };
    if (window.AQD) {
      AQD.guardar(function (d) { d.leads.unshift(lead); }, "lead");
      AQD.evento("captacion", "Nueva solicitud web de " + lead.nombre + " (" + lead.interes + "). Aviso a recepción.", true);
      AQD.simulado("Aviso a recepción y correo de confirmación a " + (el.correo.value || lead.nombre));
    }
    form.innerHTML = '<div class="form-ok"><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></b><h3>Solicitud recibida' + (nombre ? " para " + esc(nombre) : "") + "</h3>" +
      '<p style="color:var(--gris);margin-top:8px">Recepción te llamará esta semana para la prueba de nivel y para proponerte un grupo.</p>' +
      '<p style="margin-top:18px;font-size:14px"><a href="portal.html?como=piti#/captacion" style="color:var(--azul);font-weight:600">Ver la solicitud en el CRM de AQ Portal</a> <span class="sim">Enlace de la demo</span></p></div>';
  });

  // Aparecer al hacer scroll
  var els = document.querySelectorAll(".aparece");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("visto"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("visto"); });
})();
