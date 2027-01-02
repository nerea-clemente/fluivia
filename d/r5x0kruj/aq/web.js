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
  // Reading: un texto del nivel alcanzado con 3 preguntas. Con 2 o 3 aciertos se confirma el nivel; con 0 o 1, se baja uno.
  var READING = {
    A1: { tit: "My weekend", txt: "Hi! I'm Lucía and I'm nine. On Saturdays I go to the beach in Sagunto with my family. My dad swims in the sea and my little brother plays with his ball. I don't swim. I read a book under the umbrella. On Sundays we have lunch at my grandma's house. She makes paella. It's my favourite food!", p: [
      { t: "Where does Lucía go on Saturdays?", o: ["To the beach", "To school", "To her grandma's house", "To the park"], b: 0 },
      { t: "What does Lucía do at the beach?", o: ["She swims", "She reads", "She plays with a ball", "She makes paella"], b: 1 },
      { t: "What is Lucía's favourite food?", o: ["Pizza", "Sandwiches", "Paella", "Ice cream"], b: 2 }
    ] },
    A2: { tit: "A note from Tom", txt: "Hi Sara, I'm sorry, but I can't come to the cinema tonight. My mum is ill and I have to look after my little sister. Are you free on Saturday afternoon? There's a new film at the shopping centre and it starts at 5 o'clock. We could have a pizza before it. Send me a message when you get this. Tom", p: [
      { t: "Why can't Tom go to the cinema tonight?", o: ["He is ill", "He has to look after his sister", "He has a lot of homework", "The cinema is closed"], b: 1 },
      { t: "When does Tom want to meet?", o: ["Tonight", "On Saturday morning", "On Saturday afternoon", "On Sunday"], b: 2 },
      { t: "What does Tom want to do before the film?", o: ["Go shopping", "Have a pizza", "Go to Sara's house", "Call his mum"], b: 1 }
    ] },
    B1: { tit: "A summer in Brighton", txt: "Last July, Marcos spent three weeks in Brighton on a language course. He stayed with a host family, which he found a bit strange at first because they had dinner at six o'clock. However, he soon got used to it. In the mornings he had classes with students from all over the world, and in the afternoons there were trips to London and Oxford. What he enjoyed most was speaking English all day, even when he was tired. He says his listening improved more in those three weeks than in a whole year at school.", p: [
      { t: "What did Marcos find strange at first?", o: ["The classes", "The early dinner time", "The weather", "The other students"], b: 1 },
      { t: "What did he do in the afternoons?", o: ["He had more classes", "He stayed at home", "He went on trips", "He worked"], b: 2 },
      { t: "What does Marcos say about his listening?", o: ["It didn't change", "It improved a lot", "It was already very good", "It improved more at school"], b: 1 }
    ] },
    B2: { tit: "Screens in the classroom", txt: "Many schools have replaced textbooks with tablets, arguing that digital materials are cheaper, lighter and easier to update. However, a growing number of teachers are having second thoughts. Some research suggests that students remember less when they read on a screen, particularly when the text is long and complex. Notifications and the temptation to open other apps also make it harder to concentrate. Rather than abandoning technology altogether, several schools are now trying a mixed approach: paper for extended reading and tablets for interactive exercises and research.", p: [
      { t: "According to the text, why did schools introduce tablets?", o: ["Students asked for them", "They are cheaper and easier to update", "Teachers preferred them", "Research proved they were better"], b: 1 },
      { t: "What problem with screens does the text mention?", o: ["They break easily", "Students remember less from long texts", "They are too expensive", "Teachers can't use them"], b: 1 },
      { t: "What are some schools doing now?", o: ["Banning tablets completely", "Using only textbooks", "Combining paper and tablets", "Buying new apps"], b: 2 }
    ] },
    C1: { tit: "The value of boredom", txt: "We tend to treat boredom as a problem to be solved, reaching for our phones the moment we have nothing to do. Yet psychologists increasingly argue that this restless state serves a purpose. Boredom, they claim, is a signal that our current activity is no longer meaningful, prompting us to seek something more rewarding. In one often-cited study, participants who had first completed a tedious task went on to produce more creative ideas than those who had not. The implication is not that we should deliberately seek out tedium, but that constantly filling every idle moment may deprive us of the mental space in which original thinking takes shape.", p: [
      { t: "How does the writer say we usually react to boredom?", o: ["We accept it calmly", "We try to escape it immediately", "We use it to be creative", "We ignore it"], b: 1 },
      { t: "What did the study mentioned in the text suggest?", o: ["Bored people are less productive", "A dull task can lead to more creative ideas", "Phones improve creativity", "Tedious tasks should be avoided"], b: 1 },
      { t: "What is the writer's main point?", o: ["We should look for boring activities", "Boredom is always harmful", "Always keeping busy may limit original thinking", "Psychologists disagree about boredom"], b: 2 }
    ] }
  };
  var NIVELES = ["A1 inicial", "A1", "A2", "B1", "B2", "C1"];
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
  var bloque = 0, k = 0, hechas = 0, puntos = [], nivelGram = "", rd = 0, rk = 0;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function inicio() {
    test.innerHTML = '<div class="resultado"><div class="nivel-grande" style="font-size:34px;white-space:nowrap;width:auto;min-width:120px;padding:0 18px">A1–C1</div>' +
      '<h3>Dos partes, unos 15 minutos</h3><p>Primero, hasta 30 preguntas de gramática y vocabulario que van de A1 a C1 y se vuelven más difíciles poco a poco. Después, un texto corto de tu nivel con 3 preguntas de comprensión (Reading). Si un bloque te cuesta, la prueba termina ahí y no tienes que seguir. Si no sabes una respuesta, marca “No lo sé” en lugar de adivinar.</p>' +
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
    nivelGram = "A1 inicial";
    for (var j = 0; j < BLOQUES.length; j++) { if (puntos[j] >= 4) nivelGram = BLOQUES[j].n; else break; }
    rd = 0; rk = 0; lectura();
  }

  function lectura() {
    var R = READING[nivelGram === "A1 inicial" ? "A1" : nivelGram], p = R.p[rk];
    test.innerHTML = '<div class="test-cab"><span>Parte 2 · Reading</span><span>Pregunta ' + (rk + 1) + ' de 3</span></div>' +
      '<div class="test-barra"><i style="width:' + ((rk + 1) / 3 * 100) + '%"></i></div>' +
      '<div class="lectura" lang="en"><b>' + esc(R.tit) + '</b><p>' + esc(R.txt) + '</p></div>' +
      '<h3 lang="en" style="font-size:20px">' + esc(p.t) + '</h3>' +
      '<div class="opciones" lang="en">' + p.o.map(function (o, j) { return '<button type="button" data-k="' + j + '">' + esc(o) + "</button>"; }).join("") + "</div>" +
      '<button type="button" class="no-se" data-k="-1" style="margin-top:12px;align-self:flex-start;background:none;border:0;color:var(--gris);text-decoration:underline;font-size:14px;padding:6px 0">No lo sé</button>';
    if (rk === 0) test.scrollIntoView({ block: "start", behavior: "smooth" });
    var hecho = false;
    test.addEventListener("click", function manejador(e) {
      var btn = e.target.closest("button[data-k]"); if (!btn || hecho) return;
      hecho = true; test.removeEventListener("click", manejador);
      var j = +btn.dataset.k, ops = test.querySelector(".opciones");
      if (j === p.b) { rd++; btn.classList.add("bien"); }
      else { if (j >= 0) btn.classList.add("mal"); ops.children[p.b].classList.add("bien"); }
      setTimeout(function () { rk++; if (rk < 3) lectura(); else resultado(); }, 800);
    });
  }

  function resultado() {
    var nivel = nivelGram;
    if (rd <= 1 && nivel !== "A1 inicial") nivel = NIVELES[NIVELES.indexOf(nivel) - 1];
    var aciertos = puntos.reduce(function (a, b) { return a + b; }, 0);
    var g = GRUPOS[nivel];
    var detalle = BLOQUES.slice(0, bloque + 1).map(function (B, j) { return B.n + ": " + puntos[j] + "/6"; }).join(" · ");
    test.innerHTML = '<div class="resultado"><small style="font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--gris);font-size:12.5px">Tu nivel aproximado</small>' +
      '<div class="nivel-grande"' + (nivel.length > 2 ? ' style="font-size:26px;line-height:1.05;text-align:center;padding:10px"' : "") + ">" + nivel + "</div><h3>Prueba terminada</h3>" +
      "<p>Gramática y vocabulario: " + aciertos + " de " + hechas + " (" + detalle + "). Reading: " + rd + " de 3" + (nivel !== nivelGram ? ", así que te situamos un nivel por debajo" : "") + ". Este es el grupo que mejor encaja contigo:</p>" +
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
