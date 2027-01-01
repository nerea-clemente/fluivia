/* Datos de demostración adicionales (alumnos de relleno, notas y sesiones pasadas).
   Se cargan en AQ Portal, AQ Learn y AQ Play para que todas las vistas vean los mismos grupos completos. */
(function () {
  if (!window.AQD) return;
  /* ================= Datos propios del profesorado (inicialización idempotente) ================= */
  function sem(i) { var x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); }
  var RELLENO = {
    'eso-pet': { edad: [13, 14], nombres: ['Ainhoa Bosch Ferri', 'Jorge Lledó Miralles', 'Candela Sempere Roca', 'Óscar Peiró Alcañiz', 'Martina Vicent Sorlí', 'Nil Garcés Benet', 'Elsa Tortosa Mollá', 'Rayan Belda Climent'] },
    'c1a': { edad: [17, 18], nombres: ['Marina Fuster Calvo', 'Tomás Escrig Alcaide', 'Lucas Domingo Ribes', 'Clara Monzó Juan', 'Rocío Latorre Peña'] },
    'pri-st': { edad: [7, 8], nombres: ['Nora Aparisi Gil', 'Biel Campos Mira', 'Valeria Simó Bort', 'Eric Fabra Valls', 'Lía Company Gual', 'Dylan Chust Rovira', 'Olivia Marqués Pons', 'Jan Sabater Ros', 'Abril Moltó Giner'] },
    'eso-pet-b': { edad: [14, 15], nombres: ['Sara Carbonell Nadal', 'Pol Signes Frau', 'Laia Cortés Insa', 'Unai Guillem Senent', 'Mía Catalá Ballester', 'Gonzalo Roig Esteve', 'Judith Palau Medina'] }
  };
  var EVAL = {
    'b2a': [['Unit 5 test', '2027-01-28'], ['Writing: review', '2027-02-11'], ['Unit 6 test', '2027-02-25'], ['Speaking Part 2', '2027-03-04']],
    'pri-mo': [['Unit 4 · vocabulary', '2027-02-10'], ['Reading · The zoo', '2027-02-24']],
    'eso-pet': [['Unit 5 test', '2027-01-27'], ['Writing: email', '2027-02-10'], ['Unit 6 test', '2027-02-24']],
    'c1a': [['Unit 4 test', '2027-01-28'], ['Essay: technology', '2027-02-18'], ['Speaking Part 3', '2027-03-04']],
    'pri-st': [['Unit 4 · colours', '2027-02-08'], ['Listening · My family', '2027-02-22']],
    'eso-pet-b': [['Unit 5 test', '2027-01-28'], ['Writing: story', '2027-02-11'], ['Unit 6 test', '2027-02-25']]
  };
  var SESIONES_PASADAS = { 'pri-mo': ['2027-03-02', '2027-03-04'], 'c1a': ['2027-03-02', '2027-03-04'], 'eso-pet': ['2027-03-01', '2027-03-03', '2027-03-08'], 'pri-st': ['2027-03-01', '2027-03-03', '2027-03-08'], 'eso-pet-b': ['2027-03-02', '2027-03-04'] };

  function iniciar() {
    if (AQD.d.prVersion === 1) return;
    AQD.guardar(function (d) {
      // Completa las listas de los grupos que en el modelo base solo tienen algunas fichas (alumnos ficticios)
      Object.keys(RELLENO).forEach(function (gid) {
        var g = d.grupos.filter(function (x) { return x.id === gid; })[0]; if (!g) return;
        var ya = d.alumnos.filter(function (a) { return a.grupo === gid; }).length;
        RELLENO[gid].nombres.slice(0, Math.max(0, g.alumnos - ya)).forEach(function (n, k) {
          var id = 'pr-' + gid + '-' + k, p = n.split(' ');
          d.alumnos.push({ id: id, nombre: n, corto: p[0], grupo: gid, edad: RELLENO[gid].edad[k % 2], familia: 'fam-' + id, desde: 2020 + (k % 6), iniciales: p[0][0] + p[1][0], relleno: true });
          d.familias.push({ id: 'fam-' + id, tutor: 'Familia de ' + p[0], corto: 'Familia de ' + p[0], hijos: [id] });
        });
      });
      // Calificaciones del 2.º trimestre para el resto de alumnos (Lucía y Pablo ya las tienen)
      d.alumnos.forEach(function (a, k) {
        if (d.notas[a.id] || !EVAL[a.grupo]) return;
        var base = 5.6 + sem(k * 7 + 3) * 3.4;
        d.notas[a.id] = EVAL[a.grupo].map(function (e, i) { return { nombre: e[0], fecha: e[1], nota: Math.max(4, Math.min(10, Math.round((base + (sem(k * 11 + i) - .5) * 1.6) * 10) / 10)) }; });
      });
      // Sesiones pasadas del resto de grupos
      Object.keys(SESIONES_PASADAS).forEach(function (gid) {
        SESIONES_PASADAS[gid].forEach(function (f, fi) {
          var clave = gid + '|' + f; if (d.asistencia[clave]) return; var reg = {};
          d.alumnos.filter(function (a) { return a.grupo === gid; }).forEach(function (a, k) { var r = sem(k * 5 + fi * 17 + gid.length); reg[a.id] = r > .93 ? 'ausente-j' : r > .86 ? 'retraso' : 'presente'; });
          d.asistencia[clave] = reg;
        });
      });
      d.speaking = d.speaking || [{ id: 'sp-1', alumno: 'lucia', grupo: 'b2a', parte: 'Part 2 · Long turn', fecha: '2027-03-04', de: 'simona', criterios: { gv: 4, dm: 4, pr: 4, ic: 5, ga: 4 }, notas: 'Buena fluidez. Compara las fotos con soltura; le falta especular más (might, could).' }];
      d.prNotas = d.prNotas || [];
      d.prEvaluaciones = d.prEvaluaciones || {};
      d.prVersion = 1;
    }, 'profesor-datos');
  }
  iniciar();
  AQD.escuchar(function (m) { if (m === 'restablecer' || m === 'otra-pestana') iniciar(); });
})();
