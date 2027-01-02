/* Barra de demostración de Fluivia: navega entre productos, cambia de usuario de ejemplo y restablece los datos.
   No forma parte de los productos de AQ. */
(function () {
  // ?como=usuario entra directamente con ese usuario (lo usan los enlaces del recorrido)
  var q = new URLSearchParams(location.search);
  if (q.get('como') && AQD.USUARIOS[q.get('como')]) {
    AQD.entrar(q.get('como'));
    history.replaceState(null, '', location.pathname + location.hash);
  }
  var pagina = location.pathname.split('/').pop() || 'index.html';
  var esPlay = pagina === 'play.html' || (pagina === 'learn.html' && /^#\/play/.test(location.hash));
  var prod = esPlay ? 'play' : pagina === 'portal.html' || pagina === 'acceso.html' ? 'portal' : pagina === 'learn.html' ? 'learn' : 'web';

  var PASOS = [
    ['lucia', 'learn.html#/actividad/act-cond', 'Lucía hace el ejercicio de conditionals', 'AQ Learn · Practice'],
    ['simona', 'learn.html#/studio/resultados/act-cond', 'Simona ve el resultado de Lucía y del grupo', 'AQ Learn · Seguimiento'],
    ['simona', 'learn.html#/studio/nueva', 'Simona crea y asigna una actividad', 'AQ Learn · Teacher Studio'],
    ['lucia', 'learn.html#/examen/b2', 'Lucía hace un simulacro de B2 First', 'AQ Learn · Exam Preparation'],
    ['ana', 'play.html#/listen-touch', 'Una clase juega en modo competición', 'AQ Play · Classroom Mode'],
    ['laura', 'portal.html#/inicio', 'Laura consulta el progreso de Lucía', 'AQ Portal · Familias'],
    ['laura', 'portal.html#/reserva', 'Laura confirma la plaza de Lucía', 'AQ Portal · Familias'],
    ['piti', 'portal.html#/renovaciones', 'Dirección ve la reserva actualizada', 'AQ Portal · Dirección'],
    ['piti', 'portal.html#/captacion', 'Dirección recibe una solicitud de la web', 'AQ Portal · CRM (antes, envía el formulario de la web)'],
    ['simona', 'portal.html#/asistencia', 'Simona pasa lista y se avisa a la familia', 'AQ Portal · Profesorado']
  ];

  var u = AQD.usuario();
  var opciones = Object.keys(AQD.USUARIOS).map(function (id) {
    var x = AQD.USUARIOS[id]; return '<option value="' + id + '"' + (id === u.id ? ' selected' : '') + '>' + x.nombre + ' · ' + x.detalle.split(' · ')[0] + '</option>';
  }).join('');
  var pasos = PASOS.map(function (p, i) {
    return '<a href="' + p[1] + (p[1].indexOf('?') > -1 ? '&' : '?') + 'como=' + p[0] + '"><span>' + (i + 1) + '</span><div>' + p[2] + '<small>' + p[3] + '</small></div></a>';
  }).map(function (h, i) { return h.replace('?como=', PASOS[i][1].indexOf('#') > -1 ? '' : '?como='); }).join('');
  // Los enlaces con hash necesitan el parámetro antes del hash
  pasos = PASOS.map(function (p, i) {
    var partes = p[1].split('#'); var href = partes[0] + '?como=' + p[0] + (partes[1] ? '#' + partes[1] : '');
    return '<a href="' + href + '"><span>' + (i + 1) + '</span><div>' + p[2] + '<small>' + p[3] + '</small></div></a>';
  }).join('');

  var barra = document.createElement('div');
  barra.className = 'fv-demo';
  barra.setAttribute('role', 'region');
  barra.setAttribute('aria-label', 'Barra de demostración de Fluivia');
  barra.innerHTML =
    '<span class="fv-demo-marca"><span class="fv-pill">DEMO</span><span class="fv-txt">Propuesta de <b>Fluivia</b> para AQ</span></span>' +
    '<nav class="fv-demo-prod" aria-label="Productos de la propuesta">' +
      '<a href="index.html"' + (prod === 'web' ? ' aria-current="true"' : '') + '><span class="fv-larga">AQ </span>Website</a>' +
      '<a href="portal.html"' + (prod === 'portal' ? ' aria-current="true"' : '') + '><span class="fv-larga">AQ </span>Portal</a>' +
      '<a href="learn.html#/inicio"' + (prod === 'learn' ? ' aria-current="true"' : '') + '><span class="fv-larga">AQ </span>Learn</a>' +
      '<a href="' + (AQD.usuario().rol === 'alumno' && !AQD.usuario().infantil ? 'learn.html?como=pablo#/play' : 'learn.html#/play') + '"' + (prod === 'play' ? ' aria-current="true"' : '') + '><span class="fv-larga">AQ </span>Play</a>' +
    '</nav>' +
    '<div class="fv-demo-der">' +
      '<label for="fv-como">Ver como</label><select id="fv-como" aria-label="Ver la demo como">' + opciones + '</select>' +
      '<div class="fv-menu"><button type="button" id="fv-rec" aria-expanded="false" aria-controls="fv-panel">Recorrido</button>' +
        '<div class="fv-panel" id="fv-panel"><p>Las 10 experiencias de la demo. Comparten los mismos datos: lo que hace un usuario lo ven los demás.</p>' + pasos + '</div></div>' +
      '<button type="button" id="fv-reset" title="Vuelve a los datos de ejemplo del principio">Restablecer datos</button>' +
    '</div>';
  document.body.insertBefore(barra, document.body.firstChild);

  document.getElementById('fv-como').addEventListener('change', function () {
    var id = this.value; AQD.entrar(id);
    var rol = AQD.USUARIOS[id].rol;
    if (prod === 'web') location.href = 'portal.html#/inicio';
    else if (prod === 'portal') { location.hash = '#/inicio'; location.reload(); }
    else if (pagina === 'play.html') location.reload();
    else { location.hash = '#/inicio'; location.reload(); }
  });
  var rec = document.getElementById('fv-rec'), panel = document.getElementById('fv-panel');
  rec.addEventListener('click', function (e) { e.stopPropagation(); var a = panel.classList.toggle('abierto'); rec.setAttribute('aria-expanded', a); });
  document.addEventListener('click', function (e) { if (!panel.contains(e.target)) { panel.classList.remove('abierto'); rec.setAttribute('aria-expanded', 'false'); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { panel.classList.remove('abierto'); rec.setAttribute('aria-expanded', 'false'); } });
  panel.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href').split('?')[0] === pagina) { setTimeout(function () { location.reload(); }, 0); } });
  document.getElementById('fv-reset').addEventListener('click', function () {
    if (!confirm('¿Restablecer los datos de ejemplo? Se borra todo lo hecho durante la demo.')) return;
    AQD.restablecer(); location.reload();
  });
})();
