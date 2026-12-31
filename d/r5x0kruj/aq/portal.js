/* Portal AQ (maqueta): vistas, ejercicio autocorregido y renovación */
(function () {
  "use strict";
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  // Vistas
  var botones = document.querySelectorAll(".p-roles button");
  function ver(v) {
    botones.forEach(function (b) { b.setAttribute("aria-selected", b.dataset.vista === v ? "true" : "false"); });
    document.querySelectorAll(".p-vista").forEach(function (s) { s.hidden = s.id !== "v-" + v; });
    if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v);
  }
  botones.forEach(function (b) { b.addEventListener("click", function () { ver(b.dataset.vista); }); });
  var inicial = location.hash.slice(1);
  ver(["alumno", "familia", "direccion"].indexOf(inicial) >= 0 ? inicial : "alumno");
  window.addEventListener("hashchange", function () { var h = location.hash.slice(1); if (["alumno", "familia", "direccion"].indexOf(h) >= 0) ver(h); });

  // Ejercicio: Unit 6, reported speech
  var EJ = [
    { d: "“I am tired,” said Marco.", a: "Marco said that he", b: ".", ok: ["was tired"] },
    { d: "“We will call you tomorrow,” they told me.", a: "They told me they", b: "the next day.", ok: ["would call me"] },
    { d: "“I have finished my homework,” Ana said.", a: "Ana said she", b: "her homework.", ok: ["had finished"] },
    { d: "“Don't touch the screen!” the teacher told us.", a: "The teacher told us", b: "the screen.", ok: ["not to touch"] },
    { d: "“Where do you live?” she asked me.", a: "She asked me where", b: ".", ok: ["i lived"] }
  ];
  var lista = document.getElementById("ejercicio");
  var limpia = function (t) { return t.toLowerCase().replace(/[’']/g, "'").replace(/[.,!?]/g, "").replace(/\s+/g, " ").trim(); };
  if (lista) {
    lista.innerHTML = EJ.map(function (e, i) {
      return '<li><span class="directo">' + esc(e.d) + "</span><label>" + esc(e.a) +
        ' <input data-i="' + i + '" autocomplete="off" spellcheck="false" aria-label="Respuesta ' + (i + 1) + '"> ' + esc(e.b) + "</label></li>";
    }).join("");
    var contador = document.getElementById("ej-contador");
    var res = document.getElementById("ej-resultado");
    document.getElementById("ej-comprobar").addEventListener("click", function () {
      var bien = 0;
      lista.querySelectorAll("li").forEach(function (li, i) {
        var input = li.querySelector("input");
        var sol = li.querySelector(".solucion"); if (sol) sol.remove();
        var ok = EJ[i].ok.indexOf(limpia(input.value)) >= 0;
        li.classList.toggle("bien", ok); li.classList.toggle("mal", !ok);
        if (ok) bien++;
        else li.querySelector("label").insertAdjacentHTML("beforeend", '<span class="solucion">Respuesta: ' + esc(EJ[i].ok[0]) + "</span>");
      });
      contador.textContent = bien + " / " + EJ.length;
      res.textContent = bien === EJ.length ? "¡Perfecto! Simona ya lo puede ver." : bien >= 3 ? "Bien. Mira las que tienes en rojo." : "Repasa la regla de los tiempos verbales y vuelve a intentarlo.";
      res.style.color = bien === EJ.length ? "var(--verde)" : "var(--tinta-2)";
    });
  }

  // Familia: reservar plaza
  var renovar = document.getElementById("renovar");
  if (renovar) renovar.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    renovar.innerHTML = b.dataset.r === "si"
      ? '<div class="p-renovado">✓ Plaza de Lucía reservada en C1 Advanced. Te enviamos la confirmación por correo.</div>'
      : '<div class="p-renovado">Perfecto. Recepción te llama esta semana para hablarlo.</div>';
    if (b.dataset.r === "si") sumaReserva();
  });

  // Dirección: contador de reservas
  var reservas = 168, total = 255, sinResponder = 71;
  function pinta() {
    var pct = Math.round(reservas / total * 100);
    document.getElementById("kpi-reservas").textContent = reservas;
    document.getElementById("pct-reservas").textContent = pct;
    document.getElementById("barra-reservas").style.width = pct + "%";
  }
  function sumaReserva() { reservas++; sinResponder = Math.max(0, sinResponder - 1); pinta(); }
  var rec = document.getElementById("recordatorio");
  if (rec) rec.addEventListener("click", function () {
    rec.disabled = true; rec.textContent = "Enviado. Llegan respuestas…";
    var n = 0, t = setInterval(function () {
      sumaReserva(); n++;
      if (n >= 14) { clearInterval(t); rec.textContent = "14 familias han reservado en la última hora"; }
    }, 180);
  });
})();
