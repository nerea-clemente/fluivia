/* Oficina de Fluivia · captación: backlog de contactos y academias de inglés */
(function () {
  "use strict";
  var Of = window.Of, esc = Of.esc;
  Of.cabecera("captacion");

  // Las academias de la campaña llevan esta etiqueta (la pone “Importar academias”).
  var ETIQUETA = "Academias inglés";
  var ZONAS = ["Camp de Morvedre", "Plana Baixa", "Valencia norte", "Valencia ciudad", "Horta Oest y Camp de Túria", "Horta Sud"];
  var ENCAJES = [["Encaje alto", "Encaje alto"], ["Encaje medio", "Encaje medio"], ["Encaje bajo", "Encaje bajo"]];
  // Objetivos del plan (estrategia/academias-ingles.md): 50 en la lista y 3 fundadoras.
  var OBJ_LISTA = 50, OBJ_FUNDADORAS = 3;

  var todos = [];
  var estado = { seccion: "backlog", texto: "", grupo: "", etapa: "activos" };
  try { var g = JSON.parse(localStorage.getItem("of-captacion") || "{}"); if (g.seccion) estado.seccion = g.seccion; } catch (e) {}
  if (location.hash === "#academias" || location.hash === "#backlog") estado.seccion = location.hash.slice(1);
  var guardar = function () { try { localStorage.setItem("of-captacion", JSON.stringify({ seccion: estado.seccion })); } catch (e) {} };

  var $ = function (id) { return document.getElementById(id); };
  var tiene = function (c, t) { return (c.etiquetas || []).indexOf(t) >= 0; };
  var esAcademia = function (c) { return tiene(c, ETIQUETA); };
  var cerrado = function (c) { return c.etapa === "cliente" || c.etapa === "perdido"; };
  // De las notas de la importación: “Exámenes: …”, “Público: …”, “Instagram: …”.
  function dato(c, clave) {
    var m = String(c.notas || "").match(new RegExp("^" + clave + ":\\s*(.+)$", "mi"));
    return m ? m[1].trim() : "";
  }
  function zona(c) { return ZONAS.filter(function (z) { return tiene(c, z); })[0] || ""; }

  function base() {
    return todos.filter(function (c) { return Of.enPais(c) && (estado.seccion === "academias" ? esAcademia(c) : !esAcademia(c)); });
  }
  function filtrar(sinEtapa) {
    var q = Of.normal(estado.texto);
    return base().filter(function (c) {
      if (estado.grupo) {
        if (estado.seccion === "academias" ? !tiene(c, estado.grupo) : (c.sector || "otro") !== estado.grupo) return false;
      }
      if (!sinEtapa) {
        if (estado.etapa === "activos" && cerrado(c)) return false;
        if (estado.etapa === "toca" && !(c.proxima && c.proxima.fecha && c.proxima.fecha <= Of.hoy() && !cerrado(c))) return false;
        if (Of.ETAPAS.some(function (e) { return e[0] === estado.etapa; }) && c.etapa !== estado.etapa) return false;
      }
      if (q && Of.normal([c.nombre, c.empresa, c.email, c.telefono, c.ciudad, c.notas, (c.etiquetas || []).join(" ")].join(" ")).indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) {
      var fa = (a.proxima && a.proxima.fecha) || "9999", fb = (b.proxima && b.proxima.fecha) || "9999";
      if (fa !== fb) return fa < fb ? -1 : 1;
      return Of.titulo(a).localeCompare(Of.titulo(b), "es");
    });
  }

  function pintarSecciones() {
    var enPais = todos.filter(Of.enPais);
    $("n-backlog").textContent = enPais.filter(function (c) { return !esAcademia(c); }).length;
    $("n-academias").textContent = enPais.filter(esAcademia).length;
    document.querySelectorAll("[data-seccion]").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-seccion") === estado.seccion)); });
    var ac = estado.seccion === "academias";
    $("importar").hidden = !ac;
    $("intro").textContent = ac
      ? "Academias de inglés que preparan Cambridge, en el Camp de Morvedre, Valencia y alrededores. Objetivo hasta el 15 de marzo: " + OBJ_LISTA + " en la lista y " + OBJ_FUNDADORAS + " academias fundadoras."
      : "Todos los contactos que ya tenemos, fuera de la campaña de academias. Lo que está en marcha, primero por la próxima acción.";
  }

  function pintarKpis() {
    var ac = estado.seccion === "academias";
    $("kpis").hidden = !ac;
    if (!ac) return;
    var l = base(), cuenta = function (etapas) { return l.filter(function (c) { return etapas.indexOf(c.etapa) >= 0; }).length; };
    $("kpis").innerHTML = [
      [l.length + " / " + OBJ_LISTA, "academias en la lista"],
      [String(cuenta(["contactado", "reunion", "propuesta", "cliente"])), "contactadas"],
      [String(cuenta(["reunion", "propuesta", "cliente"])), "con reunión o demo"],
      [cuenta(["cliente"]) + " / " + OBJ_FUNDADORAS, "academias fundadoras"]
    ].map(function (k) { return '<div class="kpi"><strong>' + esc(k[0]) + "</strong><span>" + esc(k[1]) + "</span></div>"; }).join("");
  }

  function pintarGrupos() {
    var l = base(), grupos;
    if (estado.seccion === "academias") {
      grupos = ZONAS.map(function (z) { return [z, z]; }).concat(ENCAJES).map(function (x) {
        return [x[0], x[1], l.filter(function (c) { return tiene(c, x[0]); }).length];
      }).filter(function (x) { return x[2] || estado.grupo === x[0]; });
      $("grupos").setAttribute("aria-label", "Zona y encaje");
    } else {
      var n = {};
      l.forEach(function (c) { var k = c.sector || "otro"; n[k] = (n[k] || 0) + 1; });
      grupos = Of.SECTORES.filter(function (s) { return n[s[0]] || estado.grupo === s[0]; }).map(function (s) { return [s[0], s[1], n[s[0]] || 0]; });
      $("grupos").setAttribute("aria-label", "Sector");
    }
    var todosTxt = estado.seccion === "academias" ? "Todas" : "Todos los sectores";
    $("grupos").innerHTML = '<button type="button" class="pestana" data-grupo="" aria-pressed="' + (!estado.grupo) + '">' + todosTxt + " <span>" + l.length + "</span></button>" +
      grupos.map(function (x) { return '<button type="button" class="pestana" data-grupo="' + esc(x[0]) + '" aria-pressed="' + (estado.grupo === x[0]) + '">' + esc(x[1]) + " <span>" + x[2] + "</span></button>"; }).join("");
  }

  function pintarPestanas() {
    var l = filtrar(true), h = Of.hoy();
    var cuenta = function (f) { return l.filter(f).length; };
    var tabs = [["activos", "En marcha", cuenta(function (c) { return !cerrado(c); })],
      ["toca", "Te toca", cuenta(function (c) { return c.proxima && c.proxima.fecha && c.proxima.fecha <= h && !cerrado(c); })]]
      .concat(Of.ETAPAS.map(function (e) { return [e[0], e[1], cuenta(function (c) { return c.etapa === e[0]; })]; }))
      .concat([["todos", "Todos", l.length]]);
    $("pestanas").innerHTML = tabs.map(function (t) {
      return '<button type="button" class="pestana" data-etapa="' + t[0] + '" aria-pressed="' + (estado.etapa === t[0]) + '">' + esc(t[1]) + " <span>" + t[2] + "</span></button>";
    }).join("");
  }

  var enlace = function (url, texto, titulo) { return url ? ' <a class="chip" href="' + esc(url) + '" target="_blank" rel="noopener" title="' + esc(titulo) + '">' + esc(texto) + "</a>" : ""; };
  var proxima = function (c) { return c.proxima && c.proxima.fecha ? Of.proxima(c) + "<small>" + esc(c.proxima.texto) + "</small>" : '<span class="tenue">—</span>'; };

  function filaAcademia(c) {
    var ig = dato(c, "Instagram"), ex = dato(c, "Exámenes"), pub = dato(c, "Público");
    var encaje = ENCAJES.filter(function (e) { return tiene(c, e[0]); })[0];
    return '<tr data-id="' + esc(c.id) + '"><td><a href="/ficha.html?id=' + encodeURIComponent(c.id) + '">' + esc(Of.titulo(c)) + "</a>" +
        enlace(c.web, "web", "Abrir su web") + enlace(ig && /^https?:\/\//.test(ig) ? ig : "", "ig", "Abrir su Instagram") + enlace(c.linkedin, "in", "Abrir en LinkedIn") +
        (c.borrador ? ' <span class="chip chip-borrador">Correo preparado</span>' : "") +
        "<small>" + esc([c.ciudad, zona(c)].filter(Boolean).join(" · ")) + "</small></td>" +
      '<td class="ocultar-movil">' + (ex ? esc(ex) : '<span class="tenue">—</span>') + (pub ? "<small>" + esc(pub) + "</small>" : "") + "</td>" +
      '<td class="ocultar-movil">' + (c.telefono ? esc(c.telefono) : "") + (c.email ? "<small>" + esc(c.email) + "</small>" : "") + (!c.telefono && !c.email ? '<span class="tenue">—</span>' : "") + "</td>" +
      "<td>" + Of.etapa(c.etapa) + (encaje ? '<small>' + esc(encaje[1]) + "</small>" : "") + "</td>" +
      "<td>" + proxima(c) + "</td></tr>";
  }
  function filaBacklog(c) {
    return '<tr data-id="' + esc(c.id) + '"><td><a href="/ficha.html?id=' + encodeURIComponent(c.id) + '">' + esc(Of.titulo(c)) + "</a>" + enlace(c.linkedin, "in", "Abrir en LinkedIn") + Of.marcas(c) +
        "<small>" + esc([Of.subtitulo(c), c.ciudad].filter(Boolean).join(" · ")) + "</small></td>" +
      "<td>" + Of.etapa(c.etapa) + "</td>" +
      "<td>" + proxima(c) + "</td>" +
      '<td class="ocultar-movil">' + esc(Of.nombre(Of.ORIGENES, c.origen)) + "</td>" +
      '<td class="ocultar-movil">' + esc(Of.nombre(Of.PAISES, c.pais || "ES")) + "</td></tr>";
  }

  function pintarLista() {
    var l = filtrar(), ac = estado.seccion === "academias";
    if (!l.length) {
      $("lista").innerHTML = '<p class="vacio">' + (base().length ? "No hay contactos con estos filtros." : ac
        ? "Todavía no hay academias. Con “Importar academias” cargas la lista (CSV o JSON) y se apuntan solas con la etiqueta “" + ETIQUETA + "”."
        : "Todavía no hay contactos.") + "</p>";
      return;
    }
    var cab = ac ? "<th>Academia</th><th class=\"ocultar-movil\">Exámenes y alumnos</th><th class=\"ocultar-movil\">Contacto</th><th>Etapa</th><th>Próxima acción</th>"
      : "<th>Contacto</th><th>Etapa</th><th>Próxima acción</th><th class=\"ocultar-movil\">Origen</th><th class=\"ocultar-movil\">País</th>";
    $("lista").innerHTML = '<div class="tabla-env"><table class="tabla"><thead><tr>' + cab + "</tr></thead><tbody>" + l.map(ac ? filaAcademia : filaBacklog).join("") + "</tbody></table></div>";
  }

  function pintar() {
    var n = base().length;
    $("total").textContent = n + (estado.seccion === "academias" ? (n === 1 ? " academia" : " academias") : (n === 1 ? " contacto" : " contactos")) + (Of.pais() ? " en " + Of.nombre(Of.PAISES, Of.pais()) : "");
    pintarSecciones(); pintarKpis(); pintarGrupos(); pintarPestanas(); pintarLista();
  }

  document.querySelector(".secciones").addEventListener("click", function (e) {
    var b = e.target.closest("[data-seccion]"); if (!b) return;
    estado.seccion = b.getAttribute("data-seccion"); estado.grupo = ""; guardar();
    history.replaceState(null, "", "#" + estado.seccion); pintar();
  });
  $("buscar").addEventListener("input", function () { estado.texto = this.value; pintar(); });
  $("grupos").addEventListener("click", function (e) { var b = e.target.closest("[data-grupo]"); if (b) { estado.grupo = b.getAttribute("data-grupo"); pintar(); } });
  $("pestanas").addEventListener("click", function (e) { var b = e.target.closest("[data-etapa]"); if (b) { estado.etapa = b.getAttribute("data-etapa"); pintar(); } });
  $("lista").addEventListener("click", function (e) {
    if (e.target.closest("a")) return;
    var tr = e.target.closest("tr[data-id]");
    if (tr) location.href = "/ficha.html?id=" + encodeURIComponent(tr.getAttribute("data-id"));
  });
  document.addEventListener("of-pais", function () { if (todos.length) pintar(); });

  // ---- Importar academias: como “Importar empresas”, pero todas con la etiqueta
  // de la campaña, sector “Academia de idiomas” y en España. Las que ya estaban
  // como contacto no se repiten: se les añade la etiqueta y pasan aquí.
  function importar(lista) {
    lista = (lista || []).filter(function (x) { return x && x.empresa; }).map(function (x) {
      var et = Array.isArray(x.etiquetas) ? x.etiquetas.slice() : String(x.etiquetas || "").split(/[,|]/);
      et = et.map(function (t) { return String(t).trim(); }).filter(Boolean);
      if (et.indexOf(ETIQUETA) < 0) et.unshift(ETIQUETA);
      var o = {}; for (var k in x) o[k] = x[k];
      o.etiquetas = et; o.sector = "idiomas"; o.pais = "ES";
      return o;
    });
    if (!lista.length) { Of.aviso("El archivo no tiene academias.", true); return; }
    var porDia = prompt(lista.length + " academias en el archivo. ¿Cuántas quieres contactar al día? (las repartimos en la próxima acción)", "5");
    if (porDia === null) return;
    Of.api("/api/contactos/importar", { method: "POST", body: { contactos: lista, porDia: Number(porDia) || 5 } }).then(function (r) {
      Of.aviso(r.nuevos + " academias añadidas" + (r.actualizados ? ", " + r.actualizados + " que ya teníamos se han actualizado" : "") + (r.repetidos ? ", " + r.repetidos + " ya estaban" : "") + (r.hasta ? ". Repartidas hasta el " + r.hasta.split("-").reverse().join("/") : ""));
      return Of.api("/api/contactos");
    }).then(function (l) { if (l) { todos = l; pintar(); } }).catch(function (e) { Of.aviso(e.message, true); });
  }
  $("importar").addEventListener("click", function () { $("importar-archivo").click(); });
  $("importar-archivo").addEventListener("change", function () {
    var f = this.files[0]; this.value = "";
    if (!f) return;
    f.text().then(function (t) {
      var lista;
      try { lista = /\.json$/i.test(f.name) || /^\s*[\[{]/.test(t) ? JSON.parse(t) : Of.leerCsv(t); } catch (e) { Of.aviso("No se ha podido leer el archivo.", true); return; }
      if (lista && !Array.isArray(lista)) lista = lista.contactos || [];
      importar(lista);
    });
  });

  Of.api("/api/contactos").then(function (lista) { todos = lista; pintar(); }).catch(function (e) { Of.aviso(e.message, true); });
})();
