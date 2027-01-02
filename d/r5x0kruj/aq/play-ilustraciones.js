/* AQ Play: ilustraciones vectoriales propias (vocabulario, Pip el zorro, escena de Picture Detective y portadas
   de los juegos) y catálogo compartido de juegos. Lo cargan play.html y, bajo demanda, learn-play.js.
   Estilo: planos de la paleta AQ con un mismo trazo tinta-azul de 3 px (sobre 120), ojos de punto con brillo,
   sombra suave en el suelo y sin texto dentro de los dibujos (las palabras se pueden ocultar en los juegos). */
(function () {
  var K = '#1F2B40';
  var C = {
    rojo: '#C91F25', coral: '#E4574B', rojoOsc: '#9E171C', oxford: '#233D60', oxford2: '#3A5A86', oro: '#F3C952', oro2: '#F9E3A0', oroOsc: '#D9A93A',
    salvia: '#8EB7A1', salviaOsc: '#5E9478', cielo: '#AFC9E5', cielo2: '#D7E5F3', marfil: '#F8F5EF', blanco: '#FFFFFF', crema: '#F6E7CF',
    marron: '#C08A5E', marronOsc: '#8A5A3B', rosa: '#F4B3A8', rosaOsc: '#E58F88', naranja: '#EE8A3C', gris: '#CFCAC1', grisOsc: '#5B6272',
    azul: '#3B6FD8', verde: '#4FA36B', morado: '#7B62C9', fucsia: '#EF8DB2', negro: '#2E2E33'
  };
  function T(sw) { return 'stroke="' + K + '" stroke-width="' + (sw || 3) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function g(inner, sw, extra) { return '<g ' + T(sw) + (extra ? ' ' + extra : '') + '>' + inner + '</g>'; }
  function sombra(rx, cy) { return '<ellipse cx="60" cy="' + (cy || 110) + '" rx="' + (rx || 32) + '" ry="4.5" fill="' + K + '" opacity=".1" stroke="none"/>'; }
  function ojo(x, y, r) { r = r || 4.2; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + K + '" stroke="none"/><circle cx="' + (x + r * .35).toFixed(1) + '" cy="' + (y - r * .38).toFixed(1) + '" r="' + (r * .36).toFixed(1) + '" fill="#fff" stroke="none"/>'; }
  function mejilla(x, y, rx) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (rx || 5.5) + '" ry="' + ((rx || 5.5) * .62).toFixed(1) + '" fill="#EF7F76" opacity=".45" stroke="none"/>'; }
  function brillo(x, y, rx, ry, rot) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')" fill="#fff" opacity=".5" stroke="none"/>'; }
  function linea(d, sw, col) { return '<path d="' + d + '" fill="none" stroke="' + (col || K) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  /* Extremidad con contorno: dos trazos superpuestos */
  function miembro(d, grosor, col) { return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (grosor + 6) + '" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + grosor + '" stroke-linecap="round"/>'; }
  /* Nube de círculos con contorno solo exterior */
  function nube(cs, col, sw) {
    var a = cs.map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + col + '" stroke="' + K + '" stroke-width="' + ((sw || 3) * 2) + '"/>'; }).join('');
    var b = cs.map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + col + '" stroke="none"/>'; }).join('');
    return a + b;
  }

  /* ---------- Cabezas de animales (vista frontal, caja 120) ---------- */
  var cab = {
    cat: function () {
      return '<path d="M29 50 L33 15 L57 33 Z" fill="' + C.oro + '"/><path d="M91 50 L87 15 L63 33 Z" fill="' + C.oro + '"/>' +
        '<path d="M35 38 L37 23 L48 32 Z" fill="' + C.rosa + '" stroke="none"/><path d="M85 38 L83 23 L72 32 Z" fill="' + C.rosa + '" stroke="none"/>' +
        '<ellipse cx="60" cy="63" rx="35" ry="30" fill="' + C.oro + '"/>' +
        linea('M60 35 v8 M51 37 l2 6 M69 37 l-2 6', 3, C.oroOsc) +
        ojo(47, 60) + ojo(73, 60) + mejilla(40, 72) + mejilla(80, 72) +
        '<path d="M55.5 68.5 h9 l-4.5 4.5 z" fill="' + C.rosaOsc + '" stroke-width="2"/>' +
        linea('M60 73 q-3.5 5 -8 2.5 M60 73 q3.5 5 8 2.5', 2.5) +
        linea('M27 66 h-12 M28 73 l-11 3.5 M93 66 h12 M92 73 l11 3.5', 2.2);
    },
    dog: function () {
      return '<ellipse cx="60" cy="61" rx="31" ry="30" fill="' + C.marron + '"/>' +
        '<path d="M34 36 C20 36 12 60 18 80 C26 86 36 74 40 56 Z" fill="' + C.marronOsc + '"/><path d="M86 36 C100 36 108 60 102 80 C94 86 84 74 80 56 Z" fill="' + C.marronOsc + '"/>' +
        '<ellipse cx="71" cy="55" rx="9" ry="10" fill="' + C.marronOsc + '" stroke="none" opacity=".6"/>' +
        '<ellipse cx="60" cy="76" rx="17" ry="13" fill="' + C.crema + '"/>' +
        ojo(48, 56) + ojo(72, 56) + mejilla(40, 70) + mejilla(80, 70) +
        '<ellipse cx="60" cy="70" rx="6.5" ry="4.8" fill="' + K + '" stroke="none"/>' + brillo(58, 68.5, 2, 1.1) +
        linea('M60 74.5 v3.5 M60 78 q-5 4.5 -9 1 M60 78 q5 4.5 9 1', 2.5) +
        '<path d="M56 81 q4 7 8 0 z" fill="' + C.rosaOsc + '" stroke-width="2"/>';
    },
    cow: function () {
      return '<path d="M43 35 C37 28 37 20 42 15 C46 22 50 26 53 31 Z" fill="' + C.crema + '"/><path d="M77 35 C83 28 83 20 78 15 C74 22 70 26 67 31 Z" fill="' + C.crema + '"/>' +
        '<ellipse cx="25" cy="50" rx="13" ry="7" transform="rotate(-18 25 50)" fill="' + C.blanco + '"/><ellipse cx="95" cy="50" rx="13" ry="7" transform="rotate(18 95 50)" fill="' + C.blanco + '"/>' +
        '<ellipse cx="25" cy="50.5" rx="7" ry="3.4" transform="rotate(-18 25 50)" fill="' + C.rosa + '" stroke="none"/><ellipse cx="95" cy="50.5" rx="7" ry="3.4" transform="rotate(18 95 50)" fill="' + C.rosa + '" stroke="none"/>' +
        '<ellipse cx="60" cy="57" rx="29" ry="29" fill="' + C.blanco + '"/>' +
        '<path d="M40 40 C46 30 60 32 60 42 C60 52 48 56 42 52 C37 49 37 44 40 40 Z" fill="' + C.oxford + '" stroke="none"/>' +
        '<path d="M78 34 C84 36 88 44 86 50 C80 50 74 44 74 38 Z" fill="' + C.oxford + '" stroke="none"/>' +
        '<ellipse cx="60" cy="57" rx="29" ry="29" fill="none"/>' +
        ojo(48, 59) + ojo(72, 59) +
        '<ellipse cx="60" cy="81" rx="23" ry="15" fill="' + C.rosa + '"/>' +
        '<ellipse cx="51" cy="80" rx="3" ry="4" fill="' + C.rosaOsc + '" stroke="none"/><ellipse cx="69" cy="80" rx="3" ry="4" fill="' + C.rosaOsc + '" stroke="none"/>' +
        linea('M53 88 q7 4 14 0', 2.5);
    },
    pig: function () {
      return '<path d="M32 44 L29 17 L54 31 Z" fill="' + C.rosa + '"/><path d="M88 44 L91 17 L66 31 Z" fill="' + C.rosa + '"/>' +
        '<path d="M34 34 L33 24 L44 30 Z" fill="' + C.rosaOsc + '" stroke="none"/><path d="M86 34 L87 24 L76 30 Z" fill="' + C.rosaOsc + '" stroke="none"/>' +
        '<ellipse cx="60" cy="62" rx="35" ry="31" fill="' + C.rosa + '"/>' +
        ojo(46, 55) + ojo(74, 55) + mejilla(36, 70, 6) + mejilla(84, 70, 6) +
        '<ellipse cx="60" cy="72" rx="15" ry="11" fill="' + C.rosaOsc + '"/>' +
        '<ellipse cx="55" cy="72" rx="2.6" ry="4" fill="' + K + '" stroke="none"/><ellipse cx="65" cy="72" rx="2.6" ry="4" fill="' + K + '" stroke="none"/>' +
        linea('M53 87 q7 4 14 0', 2.5);
    },
    sheep: function () {
      return '<ellipse cx="29" cy="60" rx="11" ry="6.5" transform="rotate(-25 29 60)" fill="' + C.grisOsc + '"/><ellipse cx="91" cy="60" rx="11" ry="6.5" transform="rotate(25 91 60)" fill="' + C.grisOsc + '"/>' +
        nube([[40, 38, 13], [54, 29, 13], [68, 29, 13], [81, 38, 13], [37, 51, 10], [84, 51, 10], [60, 38, 14]], C.blanco) +
        '<ellipse cx="60" cy="66" rx="21" ry="26" fill="' + C.grisOsc + '"/>' +
        nube([[50, 44, 8], [60, 40, 9], [70, 44, 8]], C.blanco, 2.5) +
        '<ellipse cx="52" cy="62" rx="5.2" ry="5.6" fill="#fff" stroke="none"/><ellipse cx="68" cy="62" rx="5.2" ry="5.6" fill="#fff" stroke="none"/>' + ojo(52.5, 63, 3) + ojo(68.5, 63, 3) +
        '<ellipse cx="60" cy="78" rx="5" ry="3.2" fill="' + C.rosa + '" stroke="none"/>' +
        linea('M60 81 v3 M60 84 q-4 3 -7 0 M60 84 q4 3 7 0', 2.2, '#fff');
    },
    frog: function () {
      return '<circle cx="39" cy="38" r="15" fill="' + C.salvia + '"/><circle cx="81" cy="38" r="15" fill="' + C.salvia + '"/>' +
        '<ellipse cx="60" cy="66" rx="40" ry="27" fill="' + C.salvia + '"/>' +
        '<path d="M26 56 C30 44 48 44 52 52 M68 52 C72 44 90 44 94 56" fill="none" stroke="' + C.salvia + '" stroke-width="10"/>' +
        '<circle cx="39" cy="38" r="9.5" fill="#fff" stroke-width="2.5"/><circle cx="81" cy="38" r="9.5" fill="#fff" stroke-width="2.5"/>' + ojo(40, 39, 4.6) + ojo(82, 39, 4.6) +
        '<circle cx="54" cy="59" r="1.8" fill="' + K + '" stroke="none"/><circle cx="66" cy="59" r="1.8" fill="' + K + '" stroke="none"/>' +
        linea('M36 68 q24 20 48 0', 3) + mejilla(30, 74, 6.5) + mejilla(90, 74, 6.5) +
        '<ellipse cx="60" cy="84" rx="16" ry="4" fill="' + C.salviaOsc + '" stroke="none" opacity=".35"/>';
    },
    lion: function () {
      var cs = []; for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; cs.push([+(60 + Math.cos(a) * 33).toFixed(1), +(60 + Math.sin(a) * 33).toFixed(1), 13]); }
      return nube(cs, C.naranja) +
        '<circle cx="39" cy="37" r="8" fill="' + C.oro + '"/><circle cx="81" cy="37" r="8" fill="' + C.oro + '"/>' +
        '<circle cx="39" cy="37" r="3.6" fill="' + C.oroOsc + '" stroke="none"/><circle cx="81" cy="37" r="3.6" fill="' + C.oroOsc + '" stroke="none"/>' +
        '<circle cx="60" cy="62" r="27" fill="' + C.oro + '"/>' +
        ojo(49, 57) + ojo(71, 57) + mejilla(42, 70) + mejilla(78, 70) +
        '<ellipse cx="60" cy="75" rx="13" ry="9.5" fill="' + C.oro2 + '"/>' +
        '<path d="M55 68.5 h10 l-5 5 z" fill="' + C.marronOsc + '" stroke-width="2"/>' +
        linea('M60 73.5 v3 M60 76.5 q-4 4 -7.5 1.2 M60 76.5 q4 4 7.5 1.2', 2.3);
    },
    elephant: function () {
      return '<path d="M38 38 C18 24 2 40 6 62 C9 80 26 86 40 76 Z" fill="#A9BCD2"/><path d="M82 38 C102 24 118 40 114 62 C111 80 94 86 80 76 Z" fill="#A9BCD2"/>' +
        '<path d="M34 46 C22 38 14 48 16 62 C18 72 28 74 35 68 Z" fill="' + C.rosa + '" stroke="none" opacity=".75"/><path d="M86 46 C98 38 106 48 104 62 C102 72 92 74 85 68 Z" fill="' + C.rosa + '" stroke="none" opacity=".75"/>' +
        '<path d="M53 70 C52 88 52 100 62 104 C70 107 76 100 71 95 C66 92 66 84 68 70 Z" fill="#A9BCD2"/>' +
        '<ellipse cx="60" cy="54" rx="27" ry="27" fill="#A9BCD2"/>' +
        '<path d="M52.6 72 C54 78 66 78 67.6 72" fill="#A9BCD2" stroke="none"/>' +
        linea('M57 86 q4 1.5 8.5 0 M57.5 94 q4 1.5 8.5 0', 2, '#7E93AD') +
        ojo(49, 53) + ojo(71, 53) + mejilla(42, 64) + mejilla(78, 64);
    },
    horse: function () {
      return '<path d="M44 30 L40 9 L55 22 Z" fill="' + C.marron + '"/><path d="M76 30 L80 9 L65 22 Z" fill="' + C.marron + '"/>' +
        '<path d="M60 20 C80 20 86 38 84 60 C83 72 80 80 78 86 L42 86 C40 80 37 72 36 60 C34 38 40 20 60 20 Z" fill="' + C.marron + '"/>' +
        '<ellipse cx="60" cy="88" rx="21" ry="16" fill="#E0B58E"/>' +
        '<path d="M50 24 C54 16 66 16 70 24 C66 27 64 32 60 35 C56 32 54 27 50 24 Z" fill="#5B3A26"/>' +
        ojo(48, 55) + ojo(72, 55) + mejilla(42, 68) + mejilla(78, 68) +
        '<ellipse cx="52" cy="88" rx="2.8" ry="3.8" fill="' + C.marronOsc + '" stroke="none"/><ellipse cx="68" cy="88" rx="2.8" ry="3.8" fill="' + C.marronOsc + '" stroke="none"/>' +
        linea('M53 96 q7 4 14 0', 2.5);
    },
    duck: function () {
      return '<path d="M22 66 C22 56 30 52 40 56 C48 60 58 62 70 60 L96 58 C106 58 108 70 104 80 C98 96 82 102 62 102 C38 102 22 88 22 66 Z" fill="' + C.oro + '"/>' +
        '<path d="M50 74 C58 70 74 70 80 76 C76 86 62 90 52 86 C48 84 46 78 50 74 Z" fill="' + C.oroOsc + '" stroke-width="2.5"/>' +
        '<circle cx="84" cy="42" r="21" fill="' + C.oro + '"/>' +
        '<path d="M86 60 C92 62 98 60 100 58" fill="none" stroke="' + C.oro + '" stroke-width="6"/>' +
        '<path d="M102 44 C110 42 118 44 118 48 C118 53 110 55 102 54 Z" fill="' + C.naranja + '"/>' + linea('M103 49 h12', 2.2) +
        ojo(90, 38, 4.2) + mejilla(92, 50, 4.5) +
        '<path d="M82 22 C80 14 86 12 88 17" fill="none" stroke-width="2.5"/>';
    }
  };

  /* ---------- Vocabulario ---------- */
  var V = {};
  Object.keys(cab).forEach(function (k) { V[k] = function () { return sombra(30, 110) + g(cab[k]()); }; });
  V.apple = function () {
    return sombra(30) + g('<path d="M60 35 C48 26 24 30 24 57 C24 84 43 104 60 98 C77 104 96 84 96 57 C96 30 72 26 60 35 Z" fill="' + C.rojo + '"/>' +
      linea('M60 35 C60 26 63 20 68 16', 4, K) +
      '<path d="M63 27 C69 15 85 14 90 19 C84 30 71 33 63 27 Z" fill="' + C.salvia + '"/>' + linea('M66 26 C73 22 80 21 86 20', 2) +
      brillo(40, 52, 5, 10, -18));
  };
  V.banana = function () {
    return sombra(36) + g('<path d="M22 40 C26 82 70 100 100 72 C103 67 100 62 95 65 C70 80 42 68 34 37 C32 30 21 31 22 40 Z" fill="' + C.oro + '"/>' +
      '<path d="M22 40 C21 34 25 30 29 31 L32 36 Z" fill="' + C.marronOsc + '"/>' + '<path d="M99 66 l5 -2 l-1 5 z" fill="' + C.marronOsc + '"/>' +
      linea('M36 52 C44 70 62 80 84 78', 2.5, C.oroOsc) + brillo(40, 64, 3, 9, -40));
  };
  V.bread = function () {
    return sombra(34) + g('<path d="M28 56 C16 54 16 30 38 28 C46 17 74 17 82 28 C104 30 104 54 92 56 L92 92 Q92 99 85 99 L35 99 Q28 99 28 92 Z" fill="#D49A5E"/>' +
      '<path d="M37 58 C29 56 29 39 42 37 C49 29 71 29 78 37 C91 39 91 56 83 58 L83 88 Q83 91 80 91 L40 91 Q37 91 37 88 Z" fill="#F6DCA8" stroke="none"/>' +
      '<circle cx="50" cy="60" r="2" fill="#E2B77A" stroke="none"/><circle cx="66" cy="70" r="2.2" fill="#E2B77A" stroke="none"/><circle cx="58" cy="80" r="1.8" fill="#E2B77A" stroke="none"/><circle cx="72" cy="52" r="1.8" fill="#E2B77A" stroke="none"/>');
  };
  V.cheese = function () {
    return sombra(40) + g('<path d="M18 70 L84 38 L104 66 Z" fill="' + C.oro2 + '"/><path d="M18 70 L104 66 L104 94 L18 96 Z" fill="' + C.oro + '"/>' +
      '<ellipse cx="38" cy="82" rx="6" ry="5" fill="' + C.oroOsc + '" stroke="none"/><ellipse cx="62" cy="86" rx="4" ry="3.5" fill="' + C.oroOsc + '" stroke="none"/><ellipse cx="84" cy="78" rx="7" ry="5.5" fill="' + C.oroOsc + '" stroke="none"/>' +
      '<ellipse cx="70" cy="58" rx="5" ry="2.5" fill="' + C.oroOsc + '" stroke="none" opacity=".7"/><ellipse cx="52" cy="64" rx="3.5" ry="1.8" fill="' + C.oroOsc + '" stroke="none" opacity=".7"/>');
  };
  V.egg = function () {
    return sombra(28) + g('<path d="M60 18 C80 18 92 54 92 72 C92 92 78 103 60 103 C42 103 28 92 28 72 C28 54 40 18 60 18 Z" fill="' + C.crema + '"/>' + brillo(46, 50, 5, 11, 18) +
      '<ellipse cx="72" cy="86" rx="9" ry="6" fill="#EAD3B0" stroke="none"/>');
  };
  V.milk = function () {
    return sombra(28) + g('<path d="M36 40 L46 22 L74 22 L84 40 Z" fill="' + C.cielo + '"/><rect x="46" y="14" width="28" height="9" rx="2" fill="' + C.blanco + '"/>' +
      '<rect x="36" y="40" width="48" height="64" rx="4" fill="' + C.blanco + '"/>' +
      '<rect x="36" y="56" width="48" height="30" fill="' + C.cielo + '"/>' +
      '<path d="M60 61 C66 69 68 73 68 76 C68 80.5 64.5 83 60 83 C55.5 83 52 80.5 52 76 C52 73 54 69 60 61 Z" fill="' + C.blanco + '" stroke-width="2.5"/>' +
      linea('M36 40 h48', 3));
  };
  V.orange = function () {
    return sombra(32) + g('<circle cx="60" cy="64" r="35" fill="' + C.naranja + '"/>' +
      '<path d="M60 29 C58 22 60 18 64 16" fill="none" stroke-width="3.5"/>' +
      '<path d="M63 27 C67 16 82 14 88 20 C82 29 70 32 63 27 Z" fill="' + C.salvia + '"/>' +
      '<circle cx="46" cy="70" r="1.6" fill="#C96A24" stroke="none"/><circle cx="70" cy="80" r="1.6" fill="#C96A24" stroke="none"/><circle cx="76" cy="58" r="1.6" fill="#C96A24" stroke="none"/><circle cx="56" cy="86" r="1.6" fill="#C96A24" stroke="none"/>' +
      brillo(44, 50, 5, 9, -30));
  };
  V.carrot = function () {
    return sombra(34) + g('<g transform="rotate(38 60 60)"><path d="M48 36 C48 30 72 30 72 36 C72 58 66 88 60 104 C54 88 48 58 48 36 Z" fill="' + C.naranja + '"/>' +
      linea('M50 50 l7 0 M66 62 l4 0 M53 74 l5 0', 2.5, '#C96A24') +
      '<path d="M60 33 C54 22 46 16 44 8 C54 10 60 20 60 33 Z" fill="' + C.salvia + '"/><path d="M60 33 C62 20 70 12 78 10 C76 20 68 28 60 33 Z" fill="' + C.salviaOsc + '"/>' +
      '<path d="M60 33 C60 20 60 12 62 4 C66 14 64 24 60 33 Z" fill="' + C.salvia + '"/></g>');
  };
  V.balloon = function () {
    return sombra(18, 112) + g(linea('M60 84 C54 92 66 98 58 110', 2.5) +
      '<path d="M60 14 C80 14 92 30 92 48 C92 68 76 84 60 84 C44 84 28 68 28 48 C28 30 40 14 60 14 Z" fill="' + C.rojo + '"/>' +
      '<path d="M55 90 L60 83 L65 90 Z" fill="' + C.rojo + '" stroke-width="2.5"/>' + brillo(44, 38, 5, 11, 22) + brillo(48, 58, 2, 3, 0));
  };
  V.ball = function () {
    return sombra(32) + g('<circle cx="60" cy="64" r="34" fill="' + C.rojo + '"/>' +
      '<path d="M27 55 Q60 68 93 55 L93.8 70 Q60 84 26.2 70 Z" fill="' + C.oro + '" stroke="none"/>' +
      linea('M27 55 Q60 68 93 55 M26.2 70 Q60 84 93.8 70', 3) +
      '<circle cx="60" cy="64" r="34" fill="none"/>' + brillo(44, 44, 5, 8, -35));
  };
  V.car = function () {
    return sombra(46, 104) + g('<path d="M14 80 L17 64 Q19 56 28 56 L38 56 L48 40 Q51 35 58 35 L80 35 Q87 35 91 41 L100 56 Q108 57 108 66 L108 80 Q108 86 102 86 L20 86 Q14 86 14 80 Z" fill="' + C.rojo + '"/>' +
      '<path d="M44 56 L52 43 Q54 41 57 41 L66 41 L66 56 Z" fill="' + C.cielo + '" stroke-width="2.5"/><path d="M72 56 L72 41 L79 41 Q83 41 85 44 L92 56 Z" fill="' + C.cielo + '" stroke-width="2.5"/>' +
      '<rect x="100" y="62" width="8" height="6" rx="2" fill="' + C.oro + '" stroke-width="2"/>' + linea('M66 62 h6', 2.5) +
      '<circle cx="36" cy="86" r="11" fill="' + C.negro + '"/><circle cx="36" cy="86" r="4.5" fill="' + C.gris + '" stroke="none"/>' +
      '<circle cx="88" cy="86" r="11" fill="' + C.negro + '"/><circle cx="88" cy="86" r="4.5" fill="' + C.gris + '" stroke="none"/>' + brillo(34, 64, 8, 2, 0));
  };
  V.hat = function () {
    return sombra(42, 104) + g('<ellipse cx="60" cy="88" rx="46" ry="12" fill="' + C.oxford + '"/>' +
      '<path d="M32 88 C30 56 38 34 60 34 C82 34 90 56 88 88 C76 94 44 94 32 88 Z" fill="' + C.oxford + '"/>' +
      '<path d="M31.6 74 C44 79 76 79 88.4 74 L88.2 84 C76 89 44 89 31.8 84 Z" fill="' + C.rojo + '"/>' +
      brillo(44, 52, 3, 9, 12));
  };
  V.book = function () {
    return sombra(32) + g('<rect x="38" y="20" width="52" height="78" rx="4" fill="' + C.blanco + '"/>' +
      linea('M86 26 v66', 2, C.gris) +
      '<rect x="30" y="16" width="52" height="80" rx="5" fill="' + C.oxford + '"/>' + linea('M40 17 v78', 2.5, C.oxford2) +
      '<rect x="48" y="32" width="26" height="14" rx="3" fill="' + C.oro + '" stroke-width="2.5"/>' +
      '<path d="M62 96 L62 108 L67 104 L72 108 L72 96" fill="' + C.rojo + '" stroke-width="2.5"/>');
  };
  V.pencil = function () {
    return sombra(38) + g('<g transform="rotate(-38 60 60)"><path d="M22 50 L88 50 L88 70 L22 70 Z" fill="' + C.oro + '"/>' +
      linea('M22 60 h66', 2, C.oroOsc) +
      '<path d="M22 50 L6 60 L22 70 Z" fill="#F1D3A5"/><path d="M11 57 L6 60 L11 63 Z" fill="' + K + '"/>' +
      '<rect x="88" y="49" width="10" height="22" fill="' + C.gris + '"/>' + '<path d="M98 49 h6 q6 0 6 6 v10 q0 6 -6 6 h-6 Z" fill="' + C.rosaOsc + '"/></g>');
  };
  V.bag = function () {
    return sombra(34) + g('<path d="M46 30 C46 16 74 16 74 30" fill="none" stroke-width="7" stroke="' + K + '"/><path d="M46 30 C46 16 74 16 74 30" fill="none" stroke-width="2.5" stroke="' + C.oxford2 + '"/>' +
      '<path d="M28 44 Q28 30 42 30 L78 30 Q92 30 92 44 L92 96 Q92 102 86 102 L34 102 Q28 102 28 96 Z" fill="' + C.rojo + '"/>' +
      '<path d="M28 50 Q60 60 92 50" fill="none"/>' +
      '<path d="M40 66 L80 66 L80 90 Q80 94 76 94 L44 94 Q40 94 40 90 Z" fill="' + C.rojoOsc + '"/>' +
      '<rect x="54" y="60" width="12" height="10" rx="2" fill="' + C.oro + '" stroke-width="2.5"/>');
  };
  V.chair = function () {
    return sombra(34, 108) + g('<rect x="38" y="60" width="9" height="46" rx="3" fill="' + C.marronOsc + '"/><rect x="73" y="60" width="9" height="46" rx="3" fill="' + C.marronOsc + '"/>' +
      '<rect x="36" y="14" width="48" height="46" rx="8" fill="' + C.marron + '"/><rect x="46" y="24" width="28" height="26" rx="4" fill="' + C.salvia + '" stroke-width="2.5"/>' +
      '<rect x="28" y="60" width="64" height="13" rx="4" fill="' + C.marron + '"/>' +
      '<rect x="30" y="73" width="9" height="33" rx="3" fill="' + C.marronOsc + '"/><rect x="81" y="73" width="9" height="33" rx="3" fill="' + C.marronOsc + '"/>');
  };
  V.table = function () {
    return sombra(48, 106) + g('<rect x="26" y="52" width="9" height="52" rx="3" fill="' + C.marronOsc + '"/><rect x="85" y="52" width="9" height="52" rx="3" fill="' + C.marronOsc + '"/>' +
      '<rect x="12" y="40" width="96" height="14" rx="5" fill="' + C.marron + '"/>' + linea('M22 54 h76', 3) +
      '<rect x="40" y="26" width="16" height="14" rx="3" fill="' + C.cielo + '" stroke-width="2.5"/><circle cx="76" cy="32" r="8" fill="' + C.rojo + '" stroke-width="2.5"/>');
  };
  /* Colores: mancha de pintura con gota */
  var COLORES = { red: C.rojo, blue: C.azul, yellow: C.oro, green: C.verde, orange: C.naranja, purple: C.morado, pink: C.fucsia, brown: C.marronOsc, black: C.negro, white: C.blanco };
  Object.keys(COLORES).forEach(function (k) {
    V['col-' + k] = function () {
      return sombra(34) + g('<path d="M58 20 C74 16 92 26 96 44 C100 60 94 70 98 82 C101 92 92 102 78 98 C70 96 66 102 56 102 C40 102 22 92 22 70 C22 58 28 52 26 42 C24 28 42 22 58 20 Z" fill="' + COLORES[k] + '"/>' +
        '<path d="M86 98 C86 104 90 108 93 108 C96 108 98 104 96 100" fill="' + COLORES[k] + '" stroke-width="2.5"/>' +
        (k === 'black' ? brillo(42, 44, 5, 9, -30).replace('opacity=".5"', 'opacity=".25"') : brillo(42, 44, 5, 9, -30)));
    };
  });

  /* Cuerpos completos para la escena */
  var cuerpo = {
    cat: function () {
      return g(miembro('M84 98 C106 98 110 74 100 64', 7, C.oro) +
        '<path d="M34 104 C30 82 38 62 60 60 C82 62 90 82 86 104 Z" fill="' + C.oro + '"/>' +
        '<ellipse cx="60" cy="90" rx="11" ry="12" fill="' + C.oro2 + '" stroke="none"/>' +
        '<ellipse cx="48" cy="104" rx="9" ry="5" fill="' + C.oro + '"/><ellipse cx="72" cy="104" rx="9" ry="5" fill="' + C.oro + '"/>') +
        '<g transform="translate(19 -2) scale(.68)">' + g(cab.cat(), 4.4) + '</g>';
    },
    dog: function () {
      return g(miembro('M84 96 C98 92 102 80 100 70', 7, C.marron) +
        '<path d="M32 106 C28 84 38 64 60 62 C82 64 92 84 88 106 Z" fill="' + C.marron + '"/>' +
        '<ellipse cx="60" cy="92" rx="12" ry="13" fill="' + C.crema + '" stroke="none"/>' +
        '<ellipse cx="46" cy="106" rx="10" ry="5.5" fill="' + C.marron + '"/><ellipse cx="74" cy="106" rx="10" ry="5.5" fill="' + C.marron + '"/>') +
        '<g transform="translate(19 -4) scale(.68)">' + g(cab.dog(), 4.4) + '</g>';
    }
  };

  var TEMAS = {
    animals: { t: 'Animals', u: 'Unit 5', w: ['cat', 'dog', 'cow', 'duck', 'horse', 'pig', 'sheep', 'frog', 'lion', 'elephant'] },
    food: { t: 'Food', u: 'Unit 6', w: ['apple', 'banana', 'bread', 'cheese', 'egg', 'milk', 'orange', 'carrot'] },
    colours: { t: 'Colours', u: 'Unit 1', w: ['col-red', 'col-blue', 'col-yellow', 'col-green', 'col-orange', 'col-purple', 'col-pink', 'col-brown', 'col-black', 'col-white'] },
    toys: { t: 'Toys', u: 'Unit 3', w: ['balloon', 'ball', 'car', 'hat', 'book', 'bag'] },
    classroom: { t: 'My classroom', u: 'Unit 2', w: ['book', 'pencil', 'bag', 'chair', 'table'] }
  };
  var DEF = {
    cat: 'It says “miaow”.', dog: 'It says “woof”.', cow: 'It gives us milk.', duck: 'It says “quack”.', horse: 'You can ride it.', pig: 'It is pink and says “oink”.',
    sheep: 'It gives us wool.', frog: 'It is green and it jumps.', lion: 'It has got a big mane.', elephant: 'It has got a long trunk.',
    apple: 'A round red or green fruit.', banana: 'A long yellow fruit.', bread: 'You make sandwiches with it.', cheese: 'It is yellow and mice love it.',
    egg: 'A hen lays it.', milk: 'A white drink.', orange: 'A round fruit. It is also a colour.', carrot: 'An orange vegetable. Rabbits love it.',
    'col-red': 'The colour of strawberries.', 'col-blue': 'The colour of the sky.', 'col-yellow': 'The colour of the sun.', 'col-green': 'The colour of grass.', 'col-purple': 'The colour of grapes.',
    'col-orange': 'The colour of a carrot.', 'col-pink': 'The colour of a pig.', 'col-brown': 'The colour of chocolate.', 'col-black': 'The colour of the night.', 'col-white': 'The colour of snow.',
    balloon: 'You play with it at parties.', ball: 'You kick it or throw it.', car: 'It has got four wheels.', hat: 'You wear it on your head.',
    book: 'You read it.', pencil: 'You write and draw with it.', bag: 'You carry your books in it.', chair: 'You sit on it.', table: 'You eat your lunch at it.'
  };

  function svg(inner, vb, etiqueta, clase) {
    return '<svg class="' + (clase || 'pi') + '" viewBox="' + (vb || '0 0 120 120') + '" ' + (etiqueta ? 'role="img" aria-label="' + etiqueta + '"' : 'aria-hidden="true" focusable="false"') + '>' + inner + '</svg>';
  }

  /* ---------- Pip, el zorro de AQ Play ---------- */
  function zorro(expr) {
    expr = expr || 'hola';
    var R = C.rojo, P = '#2B2F3F', out = '';
    // cola
    out += '<path d="M104 160 C140 162 158 128 150 96 C146 80 132 76 126 88 C134 110 126 130 100 136 Z" fill="' + R + '"/>';
    out += '<path d="M150 96 C146 80 132 76 126 88 C128 96 136 102 148 100 Z" fill="' + C.marfil + '"/>';
    // brazo trasero (según expresión) antes del cuerpo
    var brazoI = 'M62 114 C54 124 52 134 56 144', brazoD = 'M98 114 C106 124 108 134 104 144';
    if (expr === 'hola') brazoD = 'M100 112 C114 104 122 92 126 76';
    if (expr === 'celebra') { brazoI = 'M60 112 C46 102 40 88 38 72'; brazoD = 'M100 112 C114 102 120 88 122 72'; }
    if (expr === 'explica') brazoD = 'M100 114 C114 114 126 108 136 100';
    if (expr === 'piensa') brazoD = 'M98 116 C104 106 100 96 92 92';
    // cuerpo
    out += '<path d="M50 164 C42 132 52 100 80 98 C108 100 118 132 110 164 Z" fill="' + R + '"/>';
    out += '<path d="M66 160 C62 138 68 120 80 118 C92 120 98 138 94 160 Z" fill="' + C.marfil + '" stroke="none"/>';
    // pies
    out += '<ellipse cx="64" cy="165" rx="15" ry="8" fill="' + P + '"/><ellipse cx="96" cy="165" rx="15" ry="8" fill="' + P + '"/>';
    // brazos
    var fin = function (d) { var p = d.split(' '); return [p[p.length - 2], p[p.length - 1]]; };
    [brazoI, brazoD].forEach(function (d, i) {
      if (expr === 'piensa' && i === 1) return;
      var f = fin(d); out += miembro(d, 12, R) + '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="7.5" fill="' + P + '" stroke="' + K + '" stroke-width="3"/>';
    });
    if (expr === 'hola') out += linea('M134 64 q6 4 6 12 M140 56 q9 7 9 20', 3, C.oroOsc);
    // bufanda Oxford con rayas doradas
    out += '<path d="M54 100 C68 110 92 110 106 100 L108 112 C92 122 68 122 52 112 Z" fill="' + C.oxford + '"/>';
    out += '<path d="M64 106.5 L63 117 M71 108.4 L70.6 119.4 M89 108.4 L89.4 119.4 M96 106.5 L97 117" stroke="' + C.oro + '" stroke-width="3.2" fill="none" stroke-linecap="butt"/>';
    out += '<path d="M86 114 L98 114 L101 144 L87 142 Z" fill="' + C.oxford + '"/>';
    out += '<path d="M87.6 124 L99.4 124.6 M88.3 131 L100 131.8" stroke="' + C.oro + '" stroke-width="3.2" fill="none"/>';
    out += linea('M89 143 v5 M94 143.6 v5 M99 144 v5', 2.4);
    // cabeza
    out += '<path d="M46 52 L40 12 L72 36 Z" fill="' + R + '"/><path d="M114 52 L120 12 L88 36 Z" fill="' + R + '"/>';
    out += '<path d="M49 40 L46 22 L62 35 Z" fill="' + P + '" stroke="none"/><path d="M111 40 L114 22 L98 35 Z" fill="' + P + '" stroke="none"/>';
    out += '<path d="M80 30 C104 30 126 44 132 66 C122 84 102 96 80 96 C58 96 38 84 28 66 C34 44 56 30 80 30 Z" fill="' + R + '"/>';
    out += '<path d="M34 68 C50 68 66 76 80 90 C94 76 110 68 126 68 C116 84 100 95 80 96 C60 95 44 84 34 68 Z" fill="' + C.marfil + '" stroke="none"/>';
    out += '<path d="M80 30 C104 30 126 44 132 66 C122 84 102 96 80 96 C58 96 38 84 28 66 C34 44 56 30 80 30 Z" fill="none"/>';
    // ojos
    if (expr === 'celebra') out += linea('M58 63 q7 -8 14 0 M88 63 q7 -8 14 0', 3.6);
    else if (expr === 'piensa') out += ojo(66, 62, 5) + ojo(94, 60, 5) + linea('M86 48 q8 -5 15 -1', 3);
    else out += ojo(65, 61, 5.2) + ojo(95, 61, 5.2);
    out += mejilla(52, 76, 6) + mejilla(108, 76, 6);
    // hocico
    out += '<ellipse cx="80" cy="81" rx="6" ry="4.4" fill="' + K + '"/>' + brillo(78, 79.6, 2, 1.1);
    if (expr === 'celebra' || expr === 'explica') out += '<path d="M72 87 Q80 97 88 87 Z" fill="#8E1B20" ' + T(2.6) + '/><path d="M75.5 90.5 Q80 95 84.5 90.5 Q80 88.5 75.5 90.5 Z" fill="' + C.rosaOsc + '" stroke="none"/>';
    else out += linea('M80 85.5 q-4 4.5 -8 1.5 M80 85.5 q4 4.5 8 1.5', 2.6);
    // brazo pensativo delante
    if (expr === 'piensa') out += miembro('M100 116 C108 106 104 96 94 94', 12, R) + '<circle cx="94" cy="94" r="7.5" fill="' + P + '" stroke="' + K + '" stroke-width="3"/>';
    return g(out, 3);
  }
  var EXPR = { hola: 'Pip te saluda', explica: 'Pip te explica el juego', celebra: 'Pip lo celebra', piensa: 'Pip está pensando' };

  /* ---------- Escena de Picture Detective: el salón ---------- */
  var ESCENA = {
    t: 'The living room',
    objetivos: [
      { id: 'cat-table', w: 'cat', p: 'under the table', x: 752, y: 452, s: 104, cuerpo: 1 },
      { id: 'cat-sofa', w: 'cat', p: 'on the sofa', x: 340, y: 236, s: 118, cuerpo: 1 },
      { id: 'dog-sofa', w: 'dog', p: 'in front of the sofa', x: 398, y: 420, s: 132, cuerpo: 1 },
      { id: 'ball-chair', w: 'ball', p: 'under the chair', x: 64, y: 494, s: 66 },
      { id: 'ball-box', w: 'ball', p: 'in the box', x: 576, y: 408, s: 68 },
      { id: 'book-table', w: 'book', p: 'on the table', x: 702, y: 292, s: 92 },
      { id: 'book-shelf', w: 'book', p: 'on the shelf', x: 676, y: 86, s: 80 },
      { id: 'hat-chair', w: 'hat', p: 'on the chair', x: 48, y: 352, s: 92 },
      { id: 'apple-table', w: 'apple', p: 'on the table', x: 820, y: 300, s: 80 },
      { id: 'bag-chair', w: 'bag', p: 'next to the chair', x: 180, y: 444, s: 100 },
      { id: 'balloon-sofa', w: 'balloon', p: 'behind the sofa', x: 520, y: 150, s: 128 }
    ]
  };
  function colocar(o) {
    var inner = o.cuerpo ? cuerpo[o.w]() : V[o.w]();
    return '<svg x="' + o.x + '" y="' + o.y + '" width="' + o.s + '" height="' + o.s + '" viewBox="0 0 120 120" overflow="visible">' + inner + '</svg>';
  }
  function escena() {
    var o = {}; ESCENA.objetivos.forEach(function (x) { o[x.id] = colocar(x); });
    var s = '';
    // pared y suelo
    s += '<rect x="0" y="0" width="960" height="600" fill="#F4EADB"/>';
    s += '<g opacity=".5">'; for (var i = 0; i < 960; i += 48) s += '<rect x="' + i + '" y="0" width="24" height="420" fill="#EFE2CF"/>'; s += '</g>';
    s += '<rect x="0" y="420" width="960" height="180" fill="#E3C8A2"/>';
    s += g('<path d="M0 470 H960 M0 530 H960 M180 420 V470 M520 420 V470 M860 420 V470 M90 470 V530 M400 470 V530 M720 470 V530 M260 530 V600 M600 530 V600 M900 530 V600" fill="none" stroke="#D2B48A" stroke-width="3"/>', 3);
    s += '<rect x="0" y="412" width="960" height="12" fill="#FFFFFF" stroke="' + K + '" stroke-width="3"/>';
    // ventana
    s += g('<rect x="70" y="58" width="190" height="200" rx="8" fill="' + C.cielo + '"/>' +
      '<path d="M120 120 C120 104 140 100 148 110 C152 96 176 96 178 112 C192 110 198 124 188 130 L124 130 C116 130 114 122 120 120 Z" fill="#fff" stroke-width="2.5"/>' +
      '<path d="M70 210 C110 190 150 200 180 214 C210 200 240 196 260 206 L260 250 Q260 258 252 258 L78 258 Q70 258 70 250 Z" fill="' + C.salvia + '" stroke-width="2.5"/>' +
      '<path d="M165 58 V258 M70 158 H260" stroke-width="6" stroke="#fff"/><path d="M165 58 V258 M70 158 H260" stroke-width="1.5"/>' +
      '<rect x="70" y="58" width="190" height="200" rx="8" fill="none" stroke-width="3"/>' +
      '<rect x="58" y="256" width="214" height="12" rx="4" fill="#fff"/>');
    // cuadro
    s += g('<rect x="330" y="80" width="130" height="96" rx="6" fill="' + C.oro2 + '" stroke-width="3"/><rect x="342" y="92" width="106" height="72" rx="3" fill="' + C.cielo2 + '" stroke-width="2.5"/>' +
      '<path d="M342 150 C360 130 380 132 396 146 C410 134 430 132 448 146 L448 161 Q448 164 445 164 L345 164 Q342 164 342 161 Z" fill="' + C.salvia + '" stroke-width="2.5"/><circle cx="420" cy="112" r="10" fill="' + C.oro + '" stroke-width="2.5"/>');
    // balda
    s += g('<rect x="640" y="164" width="250" height="14" rx="4" fill="' + C.marron + '"/><path d="M668 178 v18 l14 -18 M862 178 v18 l-14 -18" fill="' + C.marronOsc + '" stroke-width="2.5"/>' +
      '<path d="M790 164 L796 128 L836 128 L842 164 Z" fill="' + C.rojo + '"/><path d="M816 128 C806 110 796 104 790 96 C806 96 814 110 816 128 C818 106 830 96 846 96 C840 106 828 114 816 128 Z" fill="' + C.salvia + '"/>');
    s += o['book-shelf'];
    // globo detrás del sofá
    s += o['balloon-sofa'];
    // sofá
    s += g('<rect x="300" y="268" width="330" height="110" rx="26" fill="' + C.oxford + '"/>' +
      '<rect x="318" y="348" width="294" height="60" rx="14" fill="' + C.oxford2 + '"/>' + '<path d="M465 350 V406" stroke="' + K + '" stroke-width="2.5"/>' +
      '<rect x="280" y="318" width="50" height="112" rx="20" fill="' + C.oxford + '"/><rect x="600" y="318" width="50" height="112" rx="20" fill="' + C.oxford + '"/>' +
      '<rect x="300" y="406" width="330" height="26" rx="10" fill="' + C.oxford + '"/>' +
      '<rect x="312" y="430" width="16" height="22" rx="4" fill="' + C.marronOsc + '"/><rect x="602" y="430" width="16" height="22" rx="4" fill="' + C.marronOsc + '"/>' +
      '<rect x="520" y="300" width="68" height="56" rx="14" fill="' + C.oro + '" transform="rotate(8 554 328)"/>');
    s += o['cat-sofa'];
    // silla a la izquierda
    s += g('<rect x="36" y="300" width="112" height="128" rx="14" fill="' + C.marron + '"/><rect x="54" y="318" width="76" height="62" rx="8" fill="' + C.salvia + '" stroke-width="2.5"/>' +
      '<rect x="40" y="476" width="14" height="94" rx="4" fill="' + C.marronOsc + '"/><rect x="134" y="476" width="14" height="94" rx="4" fill="' + C.marronOsc + '"/>');
    s += o['ball-chair'];
    s += g('<rect x="24" y="420" width="140" height="22" rx="6" fill="' + C.marron + '"/>' +
      '<rect x="26" y="442" width="16" height="132" rx="4" fill="' + C.marronOsc + '"/><rect x="146" y="442" width="16" height="132" rx="4" fill="' + C.marronOsc + '"/>');
    s += o['hat-chair'];
    s += o['bag-chair'];
    // caja de juguetes con pelota
    s += o['ball-box'];
    s += g('<rect x="548" y="462" width="124" height="96" rx="8" fill="' + C.oro + '"/><rect x="540" y="452" width="140" height="22" rx="6" fill="' + C.oroOsc + '"/>' +
      '<circle cx="584" cy="514" r="11" fill="' + C.rojo + '" stroke-width="2.5"/><rect x="616" y="504" width="22" height="22" rx="4" fill="' + C.cielo + '" stroke-width="2.5"/>');
    // perro delante del sofá
    s += o['dog-sofa'];
    // mesa
    s += g('<rect x="712" y="392" width="16" height="170" rx="5" fill="' + C.marronOsc + '"/><rect x="890" y="392" width="16" height="170" rx="5" fill="' + C.marronOsc + '"/>');
    s += o['cat-table'];
    s += g('<rect x="690" y="372" width="240" height="24" rx="7" fill="' + C.marron + '"/>' +
      '<rect x="700" y="396" width="16" height="170" rx="5" fill="' + C.marronOsc + '"/><rect x="904" y="396" width="16" height="170" rx="5" fill="' + C.marronOsc + '"/>');
    s += o['book-table'] + o['apple-table'];
    // alfombra
    return s;
  }

  /* ---------- Portadas de los juegos (caja 320 × 200) ---------- */
  function en(w, x, y, s, extra) { return '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" viewBox="0 0 120 120" overflow="visible"' + (extra || '') + '>' + V[w]() + '</svg>'; }
  function ficha(x, y, w, h, fill, rot, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 14) + '" fill="' + (fill || '#fff') + '" ' + T(3) + (rot ? ' transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')"' : '') + '/>'; }
  function letra(l, x, y, fill, rot, col) { return '<g transform="rotate(' + (rot || 0) + ' ' + (x + 24) + ' ' + (y + 24) + ')">' + ficha(x, y, 48, 52, fill || '#fff', 0, 10) + '<rect x="' + x + '" y="' + (y + 44) + '" width="48" height="8" rx="4" fill="' + K + '" opacity=".1"/><text x="' + (x + 24) + '" y="' + (y + 37) + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="30" fill="' + (col || K) + '">' + l + '</text></g>'; }
  var ARTE = {
    'listen-touch': function () {
      return ficha(154, 44, 66, 74, '#fff', -6) + en('cat', 156, 50, 62) + ficha(230, 56, 66, 74, '#fff', 5) + en('apple', 232, 64, 60) +
        ficha(188, 112, 66, 74, '#fff', 3) + en('ball', 191, 119, 60) + '<rect x="186" y="110" width="70" height="78" rx="16" fill="none" stroke="' + C.oro + '" stroke-width="6" transform="rotate(3 221 149)"/>' +
        g('<circle cx="80" cy="100" r="46" fill="' + C.oxford + '"/><path d="M58 88 h12 l16 -14 v52 l-16 -14 h-12 Z" fill="#fff"/>') +
        linea('M98 84 q10 16 0 32 M108 74 q18 26 0 52', 4.5, '#fff');
    },
    'memory-match': function () {
      var dorso = function (x, y, rot) { return '<g transform="rotate(' + rot + ' ' + (x + 40) + ' ' + (y + 52) + ')">' + ficha(x, y, 80, 104, C.oxford, 0, 14) + '<rect x="' + (x + 10) + '" y="' + (y + 10) + '" width="60" height="84" rx="9" fill="none" stroke="' + C.oro + '" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M' + (x + 30) + ' ' + (y + 60) + ' l10 -20 l10 20 z" fill="' + C.oro + '"/></g>'; };
      return dorso(34, 52, -10) + '<g transform="rotate(4 160 104)">' + ficha(120, 48, 80, 104) + en('apple', 126, 64, 68) + '</g>' +
        '<g transform="rotate(12 246 104)">' + ficha(206, 52, 80, 104) + en('apple', 212, 68, 68) + '</g>' + g('<circle cx="212" cy="50" r="16" fill="' + C.salviaOsc + '"/>') + linea('M204 50 l6 6 l10 -11', 4, '#fff');
    },
    'word-builder': function () {
      return en('cat', 18, 46, 110) + letra('C', 134, 104, '#fff', -8) + letra('A', 190, 96, C.oro2, 4) + letra('T', 246, 108, '#fff', 10) +
        '<rect x="136" y="58" width="44" height="6" rx="3" fill="' + K + '" opacity=".25"/><rect x="192" y="58" width="44" height="6" rx="3" fill="' + K + '" opacity=".25"/><rect x="248" y="58" width="44" height="6" rx="3" fill="' + K + '" opacity=".25"/>';
    },
    'whats-missing': function () {
      return ficha(22, 60, 80, 90) + en('duck', 28, 66, 68) + ficha(120, 60, 80, 90) + en('pig', 126, 66, 68) +
        '<rect x="218" y="60" width="80" height="90" rx="14" fill="' + C.marfil + '" stroke="' + K + '" stroke-width="3" stroke-dasharray="8 7"/><text x="258" y="122" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="48" fill="' + C.oxford + '">?</text>';
    },
    'colour-challenge': function () {
      return en('col-red', 20, 70, 86) + en('col-yellow', 92, 40, 90) + en('col-blue', 170, 74, 84) + en('col-green', 236, 38, 78) +
        g('<g transform="rotate(-35 250 150)"><rect x="200" y="142" width="80" height="14" rx="5" fill="' + C.marron + '"/><rect x="180" y="140" width="24" height="18" fill="' + C.gris + '"/><path d="M180 140 C166 140 156 148 152 149 C156 150 166 158 180 158 Z" fill="' + C.morado + '"/></g>');
    },
    'sentence-builder': function () {
      var bloque = function (t, x, y, w, fill) { return ficha(x, y, w, 46, fill, 0, 12) + '<text x="' + (x + w / 2) + '" y="' + (y + 31) + '" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="21" fill="' + K + '">' + t + '</text>'; };
      return bloque('The', 30, 48, 74, '#fff') + bloque('cat', 112, 48, 66, C.oro2) + bloque('is', 186, 48, 50, '#fff') + bloque('happy', 92, 112, 100, C.cielo2) +
        '<g transform="rotate(-6 250 132)">' + bloque('.', 228, 112, 46, '#fff') + '</g>' + linea('M196 134 h22 M210 126 l8 8 l-8 8', 3.5, C.oxford);
    },
    'picture-detective': function () {
      return ficha(36, 38, 150, 124, C.cielo2, -4, 18) + en('dog', 52, 56, 80) + en('ball', 118, 100, 50) +
        g('<circle cx="206" cy="92" r="46" fill="#fff" fill-opacity=".55" stroke-width="8" stroke="' + C.oxford + '"/><circle cx="206" cy="92" r="46" fill="none"/><circle cx="206" cy="92" r="38" fill="none" stroke-width="2"/>' +
          '<path d="M240 126 L280 166" stroke="' + K + '" stroke-width="22"/><path d="M240 126 L280 166" stroke="' + C.oxford + '" stroke-width="14"/>') +
        '<svg x="172" y="58" width="68" height="68" viewBox="0 0 120 120">' + V.cat() + '</svg>';
    },
    'english-bingo': function () {
      var s = ficha(60, 20, 200, 164, '#fff', 0, 16); var ws = ['cow', 'egg', 'car', 'frog', 'hat', 'milk'];
      for (var i = 0; i < 6; i++) { var x = 74 + (i % 3) * 62, y = 34 + Math.floor(i / 3) * 74; s += '<rect x="' + x + '" y="' + y + '" width="54" height="66" rx="10" fill="' + C.marfil + '" stroke="' + C.gris + '" stroke-width="2"/>' + en(ws[i], x + 3, y + 8, 48); }
      s += g('<circle cx="163" cy="67" r="20" fill="' + C.oro + '" fill-opacity=".9"/><circle cx="101" cy="141" r="20" fill="' + C.oro + '" fill-opacity=".9"/>');
      return s;
    },
    'sound-safari': function () {
      return en('lion', 40, 40, 124) + linea('M176 80 q14 20 0 40 M192 66 q24 34 0 68 M208 52 q34 48 0 96', 5, C.salviaOsc) +
        g('<path d="M258 150 C246 120 262 96 280 86 C286 110 284 134 258 150 Z" fill="' + C.salvia + '"/><path d="M250 158 C240 136 240 120 246 106 C262 118 264 140 250 158 Z" fill="' + C.salviaOsc + '"/>');
    },
    'story-time': function () {
      return g('<path d="M160 60 C130 44 80 44 46 56 L46 168 C80 156 130 156 160 172 Z" fill="#fff"/><path d="M160 60 C190 44 240 44 274 56 L274 168 C240 156 190 156 160 172 Z" fill="#fff"/>' +
        '<path d="M160 60 V172" fill="none"/>' + linea('M66 80 q40 -8 76 0 M66 98 q40 -8 76 0 M66 116 q40 -8 60 0', 3, C.gris)) +
        g('<path d="M196 124 L196 96 L222 76 L248 96 L248 124 Z" fill="' + C.oro + '"/><path d="M190 100 L222 72 L254 100" fill="none" stroke-width="5" stroke="' + C.rojo + '"/><rect x="214" y="104" width="16" height="20" rx="3" fill="' + C.oxford + '" stroke-width="2.5"/>') +
        g('<circle cx="180" cy="36" r="10" fill="' + C.oro + '"/>');
    },
    'grammar-quest': function () {
      return linea('M30 170 C80 170 70 120 130 120 C190 120 180 70 240 70', 8, '#fff') + linea('M30 170 C80 170 70 120 130 120 C190 120 180 70 240 70', 3, C.oxford).replace('fill="none"', 'fill="none" stroke-dasharray="3 12"') +
        g('<circle cx="40" cy="168" r="14" fill="' + C.oro + '"/><circle cx="130" cy="120" r="14" fill="' + C.cielo + '"/><circle cx="200" cy="86" r="14" fill="' + C.salvia + '"/>' +
          '<path d="M244 74 V20" fill="none"/><path d="M244 22 L284 32 L244 44 Z" fill="' + C.rojo + '"/><ellipse cx="244" cy="76" rx="18" ry="6" fill="' + C.marron + '"/>');
    },
    'english-challenge': function () {
      return g('<path d="M120 40 H200 V80 C200 112 184 128 160 128 C136 128 120 112 120 80 Z" fill="' + C.oro + '"/>' +
        '<path d="M120 52 C92 52 92 90 124 94 M200 52 C228 52 228 90 196 94" fill="none" stroke-width="7" stroke="' + K + '"/><path d="M120 52 C92 52 92 90 124 94 M200 52 C228 52 228 90 196 94" fill="none" stroke-width="3" stroke="' + C.oro + '"/>' +
        '<rect x="150" y="128" width="20" height="22" fill="' + C.oroOsc + '"/><rect x="124" y="150" width="72" height="22" rx="6" fill="' + C.oxford + '"/>') + brillo(140, 70, 5, 16, 0) +
        g('<path d="M60 60 l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1 Z" fill="' + C.rojo + '"/><path d="M262 104 l4 8 l9 1 l-7 6 l2 9 l-8 -5 l-8 5 l2 -9 l-7 -6 l9 -1 Z" fill="' + C.cielo + '"/>');
    },
    'odd-one-out': function () {
      return en('banana', 14, 70, 76) + en('apple', 86, 64, 76) + en('orange', 158, 70, 72) + en('car', 222, 62, 86) +
        '<ellipse cx="265" cy="108" rx="52" ry="48" fill="none" stroke="' + C.rojo + '" stroke-width="5" stroke-dasharray="1 0"/>';
    },
    'quick-draw': function () {
      return ficha(40, 36, 190, 136, '#fff', -3, 16) + linea('M70 136 C80 90 110 80 120 110 C130 140 150 130 160 100 C168 76 190 78 196 96', 5, C.oxford) +
        en('pencil', 176, 40, 110) + g('<circle cx="270" cy="56" r="28" fill="' + C.salvia + '"/><path d="M270 38 V56 L282 64" fill="none" stroke-width="4"/>');
    },
    'speak-up': function () {
      return g('<rect x="70" y="40" width="50" height="84" rx="25" fill="' + C.oxford + '"/><path d="M56 96 C56 130 134 130 134 96" fill="none" stroke-width="7" stroke="' + K + '"/><path d="M56 96 C56 130 134 130 134 96" fill="none" stroke-width="3" stroke="' + C.oxford2 + '"/>' +
        '<path d="M95 124 V150 M76 154 H114" fill="none" stroke-width="5"/>') + linea('M86 60 h18 M86 74 h18 M86 88 h18', 3, C.oxford2) +
        g('<path d="M160 40 H280 Q292 40 292 52 V110 Q292 122 280 122 H200 L178 142 L184 122 H160 Q148 122 148 110 V52 Q148 40 160 40 Z" fill="#fff"/>') +
        linea('M172 66 h92 M172 84 h70 M172 102 h82', 5, C.oro);
    },
    'word-race': function () {
      return g('<rect x="0" y="92" width="320" height="80" fill="' + C.grisOsc + '" stroke="none"/>') + linea('M0 132 H320', 4, '#fff').replace('fill="none"', 'fill="none" stroke-dasharray="18 14"') +
        en('car', 40, 56, 110) + '<svg x="170" y="84" width="110" height="110" viewBox="0 0 120 120">' + V.car().split(C.rojo).join(C.oxford2) + '</svg>' +
        g('<path d="M292 20 V84" fill="none"/><rect x="292" y="20" width="24" height="24" fill="#fff"/><rect x="292" y="20" width="12" height="12" fill="' + K + '" stroke="none"/><rect x="304" y="32" width="12" height="12" fill="' + K + '" stroke="none"/>');
    },
    'treasure-hunt': function () {
      return g('<path d="M40 40 L130 30 L150 160 L54 172 Z" fill="' + C.oro2 + '"/>') + linea('M60 140 C70 110 100 120 104 90 C106 70 90 64 100 52', 3.5, C.rojo).replace('fill="none"', 'fill="none" stroke-dasharray="6 8"') +
        linea('M92 44 l16 16 M108 44 l-16 16', 5, C.rojo) +
        g('<rect x="170" y="96" width="120" height="72" rx="8" fill="' + C.marron + '"/><path d="M170 100 C170 70 290 70 290 100 Z" fill="' + C.marronOsc + '"/>' +
          '<rect x="170" y="98" width="120" height="14" fill="' + C.oro + '"/><rect x="220" y="104" width="20" height="26" rx="4" fill="' + C.oro + '"/>' +
          '<circle cx="190" cy="82" r="8" fill="' + C.oro + '"/><circle cx="208" cy="76" r="8" fill="' + C.oro + '"/><circle cx="262" cy="80" r="8" fill="' + C.oro + '"/>');
    },
    'shopkeeper': function () {
      var s = g('<rect x="50" y="90" width="220" height="84" rx="8" fill="#fff"/>');
      for (var i = 0; i < 6; i++) s += '<path d="M' + (40 + i * 40) + ' 60 h40 v26 q-20 14 -40 0 z" fill="' + (i % 2 ? '#fff' : C.rojo) + '" ' + T(3) + '/>';
      s += g('<rect x="36" y="40" width="248" height="22" rx="6" fill="' + C.oxford + '"/>');
      return s + en('apple', 62, 104, 60) + en('carrot', 128, 100, 64) + en('bread', 196, 102, 62) +
        g('<circle cx="268" cy="168" r="16" fill="' + C.oro + '"/><circle cx="286" cy="152" r="16" fill="' + C.oro + '"/>') + linea('M262 168 h12 M280 152 h12', 3, C.oroOsc);
    },
    'london-adventure': function () {
      return g('<rect x="40" y="30" width="48" height="140" fill="' + C.oro2 + '"/><path d="M36 30 L64 4 L92 30 Z" fill="' + C.oxford + '"/><circle cx="64" cy="62" r="17" fill="#fff"/><path d="M64 52 V62 L72 66" fill="none" stroke-width="2.5"/>' +
        '<path d="M52 100 h24 M52 124 h24 M52 148 h24" fill="none" stroke-width="2.5"/>') +
        g('<rect x="118" y="74" width="180" height="96" rx="14" fill="' + C.rojo + '"/><rect x="132" y="86" width="152" height="26" rx="5" fill="' + C.cielo + '" stroke-width="2.5"/><rect x="132" y="124" width="100" height="24" rx="5" fill="' + C.cielo + '" stroke-width="2.5"/>' +
          '<path d="M118 118 H298" fill="none"/><rect x="244" y="124" width="36" height="42" rx="4" fill="' + C.rojoOsc + '" stroke-width="2.5"/>' +
          '<circle cx="156" cy="170" r="14" fill="' + C.negro + '"/><circle cx="262" cy="170" r="14" fill="' + C.negro + '"/>');
    },
    'classroom-quiz': function () {
      var f = [[C.cielo, 'M0 -12 L12 10 L-12 10 Z'], [C.oro, 'M-11 -11 H11 V11 H-11 Z'], [C.salvia, 'circle'], ['#fff', 'M0 -13 L13 0 L0 13 L-13 0 Z']];
      var s = '';
      f.forEach(function (x, i) {
        var cx = 30 + (i % 2) * 134, cy = 34 + Math.floor(i / 2) * 70;
        s += ficha(cx, cy, 124, 58, x[0], 0, 14) + '<g transform="translate(' + (cx + 30) + ' ' + (cy + 29) + ')">' + (x[1] === 'circle' ? '<circle r="12" fill="' + K + '"/>' : '<path d="' + x[1] + '" fill="' + K + '"/>') + '</g>' + linea('M' + (cx + 54) + ' ' + (cy + 29) + ' h48', 5, K).replace('stroke="' + K + '"', 'stroke="' + K + '" opacity=".2"');
      });
      return s + g('<rect x="274" y="40" width="34" height="120" rx="8" fill="' + C.rojo + '"/><rect x="274" y="100" width="34" height="60" rx="8" fill="' + C.oxford + '"/>');
    }
  };

  /* ---------- Catálogo de juegos ---------- */
  var JUEGOS = [
    { id: 'listen-touch', n: 'Listen & Touch', estado: 'disponible', cat: 'Listening', comp: 'listening', nivel: 'Pre A1–A1', etapa: 'Infantil y Primaria', min: 10, modo: ['grupo', 'individual'], fondo: '#E4EDF7', d: 'Una voz en inglés británico dice la palabra y el alumno toca el dibujo correcto. Por equipos en la pizarra o a solas en la tablet.' },
    { id: 'memory-match', n: 'Memory Match', estado: 'disponible', cat: 'Vocabulary', comp: 'vocabulary', nivel: 'Pre A1–A2', etapa: 'Infantil y Primaria', min: 10, modo: ['grupo', 'individual'], fondo: '#E3EFE8', d: 'Parejas de cartas: dibujo con dibujo, dibujo con palabra, palabra con definición o palabra con audio.' },
    { id: 'word-builder', n: 'Word Builder', estado: 'disponible', cat: 'Spelling', comp: 'vocabulary', nivel: 'A1–A2', etapa: 'Primaria', min: 12, modo: ['grupo', 'individual'], fondo: '#FBF0D2', d: 'Letras desordenadas para formar la palabra con ayuda del dibujo, del audio o de una pista.' },
    { id: 'whats-missing', n: 'What’s Missing?', estado: 'proximamente', cat: 'Vocabulary', comp: 'vocabulary', nivel: 'Pre A1', etapa: 'Infantil', min: 8, modo: ['grupo'], fondo: '#F3EEE6', d: 'Se ven varios dibujos, uno desaparece y la clase tiene que decir cuál falta.' },
    { id: 'colour-challenge', n: 'Colour Challenge', estado: 'proximamente', cat: 'Vocabulary', comp: 'vocabulary', nivel: 'Pre A1', etapa: 'Infantil', min: 8, modo: ['grupo', 'individual'], fondo: '#F6ECE4', d: 'Colorear según lo que se escucha: “Colour the balloon red”.' },
    { id: 'sentence-builder', n: 'Sentence Builder', estado: 'proximamente', cat: 'Grammar', comp: 'grammar', nivel: 'A1–A2', etapa: 'Primaria', min: 12, modo: ['grupo', 'individual'], fondo: '#E6EEF8', d: 'Ordenar bloques de palabras para construir frases correctas.' },
    { id: 'picture-detective', n: 'Picture Detective', estado: 'disponible', cat: 'Listening', comp: 'listening', nivel: 'A1', etapa: 'Primaria', min: 10, modo: ['grupo', 'individual'], fondo: '#E4EDF7', d: 'Una escena ilustrada llena de objetos. Se escucha la instrucción (“Find the cat under the table”) y se toca el objeto correcto.' },
    { id: 'english-bingo', n: 'English Bingo', estado: 'proximamente', cat: 'Listening', comp: 'listening', nivel: 'Pre A1–A1', etapa: 'Infantil y Primaria', min: 15, modo: ['grupo'], fondo: '#FBF0D2', d: 'Cartones con dibujos en la tablet de cada alumno y la profesora canta las palabras.' },
    { id: 'sound-safari', n: 'Sound Safari', estado: 'concepto', cat: 'Pronunciation', comp: 'pronunciation', nivel: 'Pre A1', etapa: 'Infantil', min: 8, modo: ['grupo'], fondo: '#E3EFE8', d: 'Reconocer sonidos iniciales y rimas a partir de animales y objetos.' },
    { id: 'story-time', n: 'Story Time', estado: 'concepto', cat: 'Reading', comp: 'reading', nivel: 'Pre A1–A1', etapa: 'Infantil y Primaria', min: 15, modo: ['grupo', 'individual'], fondo: '#F6ECE4', d: 'Cuentos ilustrados con audio y preguntas sencillas al final de cada página.' },
    { id: 'grammar-quest', n: 'Grammar Quest', estado: 'concepto', cat: 'Grammar', comp: 'grammar', nivel: 'A1–A2', etapa: 'Primaria', min: 15, modo: ['individual'], fondo: '#E6EEF8', d: 'Un recorrido por etapas con retos de gramática de Movers y Flyers.' },
    { id: 'english-challenge', n: 'English Challenge', estado: 'proximamente', cat: 'Mixto', comp: 'use', nivel: 'A1–A2', etapa: 'Primaria', min: 15, modo: ['grupo'], fondo: '#FBF0D2', d: 'Pruebas variadas por equipos para cerrar una unidad: vocabulario, listening y spelling.' },
    { id: 'odd-one-out', n: 'Odd One Out', estado: 'proximamente', cat: 'Vocabulary', comp: 'vocabulary', nivel: 'Pre A1–A1', etapa: 'Infantil y Primaria', min: 8, modo: ['grupo', 'individual'], fondo: '#F3EEE6', d: 'Cuatro dibujos y uno no encaja. Hay que encontrarlo y decir por qué.' },
    { id: 'quick-draw', n: 'Quick Draw', estado: 'concepto', cat: 'Vocabulary', comp: 'vocabulary', nivel: 'Pre A1–A1', etapa: 'Infantil y Primaria', min: 10, modo: ['grupo'], fondo: '#E3EFE8', d: 'Un alumno dibuja en la pizarra digital la palabra que le toca y su equipo la adivina en inglés.' },
    { id: 'speak-up', n: 'Speak Up!', estado: 'concepto', cat: 'Speaking', comp: 'speaking', nivel: 'A1–A2', etapa: 'Primaria', min: 10, modo: ['individual'], fondo: '#E6EEF8', d: 'Preguntas sencillas para contestar en voz alta. La profesora escucha la grabación después.' },
    { id: 'word-race', n: 'Word Race', estado: 'proximamente', cat: 'Spelling', comp: 'vocabulary', nivel: 'A1–A2', etapa: 'Primaria', min: 10, modo: ['grupo'], fondo: '#F3EEE6', d: 'Carrera por equipos: cada palabra bien escrita hace avanzar el coche de tu equipo.' },
    { id: 'treasure-hunt', n: 'Treasure Hunt', estado: 'concepto', cat: 'Reading', comp: 'reading', nivel: 'A1', etapa: 'Primaria', min: 20, modo: ['grupo'], fondo: '#FBF0D2', d: 'Pistas en inglés escondidas por el aula que llevan a un tesoro final.' },
    { id: 'shopkeeper', n: 'Shopkeeper', estado: 'concepto', cat: 'Speaking', comp: 'speaking', nivel: 'A1–A2', etapa: 'Primaria', min: 15, modo: ['grupo'], fondo: '#F6ECE4', d: 'Juego de rol de tienda con monedas del juego: “Can I have two apples, please?”.' },
    { id: 'london-adventure', n: 'London Adventure', estado: 'concepto', cat: 'Cultura', comp: 'reading', nivel: 'A1–A2', etapa: 'Primaria', min: 20, modo: ['individual', 'grupo'], fondo: '#E4EDF7', d: 'Un viaje por Londres con minijuegos en cada parada: Big Ben, el autobús rojo, el parque.' },
    { id: 'classroom-quiz', n: 'Classroom Quiz', estado: 'disponible', cat: 'Mixto', comp: 'use', nivel: 'Pre A1–B1', etapa: 'Infantil a ESO', min: 15, modo: ['grupo'], fondo: '#F3EEE6', d: 'Concurso por equipos con preguntas escritas por la profesora. Trae uno de ejemplo para Movers.' }
  ];

  /* ---------- Datos propios de AQ Play (idempotente; no toca comun/datos.js) ---------- */
  function iniciar() {
    if (!window.AQD) return;
    var d = AQD.d;
    if (d.playFavoritos && d.playQuizzes && d.playHistorial && d.resultadosPlay && d.semillaPlayPablo) return;
    AQD.guardar(function (d) {
      if (!d.resultadosPlay) d.resultadosPlay = [];
      // Partidas de ejemplo de Pablo para que su progreso no salga vacío (ninguna es la tarea de Ana)
      if (!d.semillaPlayPablo) {
        d.resultadosPlay.unshift(
          { juego: 'picture-detective', alumno: 'pablo', fecha: '2027-03-03', aciertos: 7, total: 8 },
          { juego: 'word-builder', alumno: 'pablo', fecha: '2027-03-05', aciertos: 5, total: 6 },
          { juego: 'memory-match', alumno: 'pablo', fecha: '2027-03-06', aciertos: 8, total: 8, intentos: 13 },
          { juego: 'word-builder', alumno: 'pablo', fecha: '2027-03-08', aciertos: 6, total: 6 }
        );
        d.semillaPlayPablo = true;
      }
      if (!d.playFavoritos) d.playFavoritos = { ana: ['listen-touch', 'picture-detective', 'classroom-quiz'], simona: ['classroom-quiz'], piti: ['listen-touch', 'memory-match'], angela: ['listen-touch', 'memory-match'] };
      if (!d.playHistorial) d.playHistorial = [
        { id: 'ph-1', juego: 'listen-touch', grupo: 'pri-mo', profesor: 'ana', fecha: '2027-03-04', tema: 'animals', modo: 'grupo', resumen: 'Red Team 8 · Blue Team 7' },
        { id: 'ph-2', juego: 'memory-match', grupo: 'pri-st', profesor: 'ana', fecha: '2027-03-03', tema: 'food', modo: 'grupo', resumen: 'Red Team 5 · Blue Team 5' },
        { id: 'ph-3', juego: 'classroom-quiz', grupo: 'pri-mo', profesor: 'ana', fecha: '2027-02-25', tema: 'quiz', modo: 'grupo', resumen: 'Red Team 4 · Blue Team 5' },
        { id: 'ph-4', juego: 'word-builder', grupo: 'pri-st', profesor: 'ana', fecha: '2027-02-24', tema: 'classroom', modo: 'grupo', resumen: 'Red Team 6 · Blue Team 4' }
      ];
      if (!d.playQuizzes) d.playQuizzes = [{
        id: 'qz-movers-5', titulo: 'Movers · Unit 5 · Animals', autor: 'ana', grupo: 'pri-mo', creado: '2027-02-20',
        preguntas: [
          { q: 'Which animal says “moo”?', r: ['a cow', 'a duck', 'a frog', 'a cat'], c: 0 },
          { q: 'How many legs has a duck got?', r: ['two', 'four', 'six'], c: 0 },
          { q: 'A baby cat is a…', r: ['puppy', 'kitten', 'lamb'], c: 1 },
          { q: 'Which animal can jump very high?', r: ['an elephant', 'a cow', 'a frog'], c: 2 },
          { q: 'An elephant is ___ than a mouse.', r: ['bigger', 'smaller', 'biggest'], c: 0 },
          { q: 'Where do fish live?', r: ['in a tree', 'in the water', 'in the sky'], c: 1 },
          { q: 'Which animal has got a long neck?', r: ['a giraffe', 'a pig', 'a sheep', 'a duck'], c: 0 },
          { q: 'Sheep give us…', r: ['milk', 'eggs', 'wool'], c: 2 }
        ]
      }];
    }, 'play');
  }

  /* Ilustraciones de AQ Play a partir de las láminas de AQ (play-img/). Sustituyen a los dibujos vectoriales. */
  var IMG = 'play-img/';
  ['cat', 'dog', 'frog', 'rabbit', 'bear', 'lion', 'monkey', 'penguin', 'elephant', 'giraffe', 'cow', 'sheep', 'chicken', 'fish', 'butterfly', 'bee',
    'owl', 'bird', 'hedgehog', 'badger',
    'apple', 'banana', 'orange', 'sandwich', 'cake', 'milk', 'pizza', 'burger', 'cheese', 'carrot', 'broccoli', 'strawberry',
    'bag', 'pencil', 'book', 'ruler', 'rubber', 'scissors', 'glue', 'notebook', 'desk', 'board', 'chair', 'table', 'clock',
    'house', 'bed', 'tree', 'flower', 'balloon', 'star', 'bus',
    'col-red', 'col-yellow', 'col-blue', 'col-green', 'col-purple', 'col-orange', 'col-pink', 'col-brown', 'col-tema'
  ].forEach(function (w) { V[w] = function () { return '<image href="' + IMG + w + '.webp" x="0" y="0" width="120" height="120"/>'; }; });
  var TEMAS_AQ = {
    colours: { t: 'Colours', u: 'Unit 1', w: ['col-red', 'col-blue', 'col-yellow', 'col-green', 'col-orange', 'col-purple', 'col-pink', 'col-brown'] },
    classroom: { t: 'My classroom', u: 'Unit 2', w: ['book', 'pencil', 'bag', 'ruler', 'rubber', 'scissors', 'glue', 'notebook', 'desk', 'board', 'chair', 'clock'] },
    home: { t: 'My house', u: 'Unit 3', w: ['house', 'bed', 'table', 'chair', 'clock', 'tree', 'flower'] },
    animals: { t: 'Animals', u: 'Unit 5', w: ['cat', 'dog', 'frog', 'rabbit', 'bear', 'lion', 'monkey', 'penguin', 'elephant', 'giraffe', 'cow', 'sheep', 'chicken', 'fish', 'butterfly', 'bee'] },
    food: { t: 'Food', u: 'Unit 6', w: ['apple', 'banana', 'orange', 'sandwich', 'cake', 'milk', 'pizza', 'burger', 'cheese', 'carrot', 'broccoli', 'strawberry'] }
  };
  Object.keys(TEMAS).forEach(function (k) { delete TEMAS[k]; });
  Object.keys(TEMAS_AQ).forEach(function (k) { TEMAS[k] = TEMAS_AQ[k]; });
  var DEF_AQ = {
    rabbit: 'It has got long ears.', bear: 'It is big and brown and loves honey.', monkey: 'It climbs trees and loves bananas.', penguin: 'It is black and white and it can swim.',
    giraffe: 'It has got a very long neck.', chicken: 'It lays eggs.', fish: 'It lives in water.', butterfly: 'It has got beautiful wings.', bee: 'It makes honey.',
    owl: 'It says “twit-twoo” at night.', bird: 'It can fly and sing.', hedgehog: 'It is small and has got spikes.', badger: 'It is black and white and lives in the woods.',
    sandwich: 'Two pieces of bread with food inside.', cake: 'A sweet food for birthdays.', pizza: 'It is round, with tomato and cheese.', burger: 'Meat in a round bread roll.',
    broccoli: 'A green vegetable. It looks like a little tree.', strawberry: 'A small red fruit.',
    ruler: 'You draw straight lines with it.', rubber: 'You use it to rub out mistakes.', scissors: 'You cut paper with them.', glue: 'You stick paper with it.',
    notebook: 'You write your homework in it.', desk: 'You sit at it in class.', board: 'The teacher writes on it.', clock: 'It tells you the time.',
    house: 'You live in it.', bed: 'You sleep in it.', tree: 'It is tall and green, with leaves.', flower: 'It is in the garden and smells nice.', star: 'You see it in the sky at night.', bus: 'A big red one goes round London.'
  };
  Object.keys(DEF_AQ).forEach(function (k) { DEF[k] = DEF_AQ[k]; });
  var PIP = { hola: 'pip-hola', explica: 'pip-explica', celebra: 'pip-trofeo', piensa: 'pip-piensa', escucha: 'pip-escucha', lupa: 'pip-lupa', lee: 'pip-escribe', escribe: 'pip-escribe', salta: 'pip-salta' };
  EXPR.escucha = 'Pip escucha con unos cascos'; EXPR.lupa = 'Pip busca con una lupa'; EXPR.lee = 'Pip escribe en un cuaderno'; EXPR.escribe = 'Pip escribe en un cuaderno'; EXPR.salta = 'Pip salta de alegría';

  /* Escenas de Picture Detective (láminas de AQ). Zonas en % de la imagen: [izquierda, arriba, ancho, alto]. */
  function o(id, w, p, z) { return { id: id, w: w, p: p, z: z }; }
  var ESCENAS_PD = [
    { id: 'salon', t: 'The living room', img: 'escena-pd-salon', W: 1536, H: 1024, objetivos: [
      o('sa-plant', 'plant', 'on the floor', [1, 30, 13, 40]), o('sa-globe', 'globe', 'on the bookcase', [19, 24, 9, 14]), o('sa-books', 'book', 'on the shelf', [18, 44, 8, 6]),
      o('sa-lamp', 'lamp', 'next to the sofa', [28, 30, 9, 40]), o('sa-picture', 'picture', 'on the wall', [44, 25, 14, 15]), o('sa-yellow', 'yellow cushion', 'on the sofa', [39, 46, 9, 11]),
      o('sa-red', 'red cushion', 'on the sofa', [54, 46, 9, 11]), o('sa-dog', 'dog', 'on the rug', [36, 66, 17, 13]), o('sa-ball', 'ball', 'next to the dog', [54, 72, 5, 8]),
      o('sa-cup', 'cup', 'on the table', [69, 59, 7, 9]), o('sa-window', 'window', 'next to the TV', [64, 23, 20, 27]), o('sa-tv', 'TV', 'on the cupboard', [84, 37, 15, 21]),
      o('sa-fox', 'fox', 'next to the bookcase', [8, 50, 16, 30])] },
    { id: 'clase', t: 'The classroom', img: 'escena-pd-clase', W: 1536, H: 1024, objetivos: [
      o('cl-plant', 'plant', 'on the bookcase', [4, 17, 18, 19]), o('cl-bookcase', 'bookcase', 'next to the fox', [1, 36, 19, 41]), o('cl-fox', 'fox', 'next to the bookcase', [20, 34, 20, 43]),
      o('cl-flag', 'flag', 'on the wall', [28, 12, 21, 21]), o('cl-board', 'board', 'next to the flag', [50, 11, 41, 33]), o('cl-book', 'book', 'on the desk', [46, 55, 13, 10]),
      o('cl-globe', 'globe', 'on the teacher’s desk', [70, 35, 11, 21]), o('cl-pot', 'pencil pot', 'on the teacher’s desk', [88, 41, 8, 15]), o('cl-chair', 'chair', 'in front of the desk', [36, 65, 18, 29])] },
    { id: 'dormitorio', t: 'The bedroom', img: 'escena-pd-dormitorio', W: 1536, H: 1024, objetivos: [
      o('do-lamp', 'lamp', 'on the bedside table', [3, 37, 8, 20]), o('do-clock', 'clock', 'on the bedside table', [8.5, 50, 6.5, 10]), o('do-star', 'star', 'on the bed', [26, 50, 10, 14]),
      o('do-window', 'window', 'above the bed', [17.5, 17, 25, 28]), o('do-books', 'book', 'on the shelf', [46.5, 24.5, 5.5, 11]), o('do-plant', 'plant', 'on the shelf', [54, 21, 9, 14]),
      o('do-bag', 'bag', 'next to the fox', [59, 55, 12, 22]), o('do-book', 'book', 'on the floor', [50, 77, 18, 11]), o('do-wardrobe', 'wardrobe', 'next to the bag', [68, 22, 26, 49]),
      o('do-ball', 'ball', 'on the floor', [77, 73, 8.5, 12]), o('do-skate', 'skateboard', 'next to the wardrobe', [87.5, 47, 10, 31])] },
    { id: 'cocina', t: 'The kitchen', img: 'escena-pd-cocina', W: 1536, H: 1024, objetivos: [
      o('co-photo', 'photo', 'on the fridge', [17, 25, 10, 15]), o('co-plant', 'plant', 'on the floor', [0.5, 35, 14, 40]), o('co-plant2', 'plant', 'on the counter', [30, 23, 9, 18]),
      o('co-window', 'window', 'above the sink', [39, 8, 28, 26]), o('co-sink', 'sink', 'under the window', [45.5, 30, 16, 13]), o('co-pot', 'pot', 'on the cooker', [69, 27, 12, 12]),
      o('co-cooker', 'cooker', 'next to the fox', [66.5, 37, 14, 28]), o('co-toaster', 'toaster', 'on the counter', [85, 27, 14, 14]), o('co-bowl', 'fruit bowl', 'on the table', [30, 55, 14, 17]),
      o('co-milk', 'glass of milk', 'on the table', [46, 58, 6.5, 14]), o('co-plate', 'plate', 'on the table', [53.5, 64, 13, 8]), o('co-chair', 'chair', 'next to the fridge', [15, 51, 14, 39]),
      o('co-fox', 'fox', 'at the table', [74.5, 46, 21, 39])] },
    { id: 'granja', t: 'The farm', img: 'escena-pd-granja', W: 1536, H: 1024, objetivos: [
      o('gr-barn', 'barn', 'behind the tractor', [13, 25, 27, 27]), o('gr-tractor', 'tractor', 'next to the barn', [1, 44, 26, 32]), o('gr-hay', 'hay bale', 'in front of the barn', [27, 67, 15, 14]),
      o('gr-cow', 'cow', 'in the field', [33, 40, 21, 26]), o('gr-pig', 'pig', 'next to the cow', [53, 47, 14, 19]), o('gr-sheep', 'sheep', 'next to the pig', [66.5, 43, 13.5, 22]),
      o('gr-hen', 'chicken', 'in front of the pig', [49.5, 61, 11, 22]), o('gr-chick', 'chick', 'next to the chicken', [61.5, 70, 7, 11]), o('gr-tree', 'tree', 'behind the sheep', [66, 8, 32, 34]),
      o('gr-fox', 'fox', 'with a hat', [79, 48, 18, 37])] },
    { id: 'parque', t: 'The park', img: 'escena-pd-parque', W: 1536, H: 1024, objetivos: [
      o('pa-bike', 'bike', 'next to the tree', [0.5, 48, 24, 26]), o('pa-tree', 'tree', 'behind the bench', [5, 3, 40, 44]), o('pa-bench', 'bench', 'next to the lamp post', [25, 50, 21, 22]),
      o('pa-lamp', 'lamp post', 'next to the bench', [44.5, 28, 7, 42]), o('pa-flower', 'flower', 'on the grass', [14, 77, 12, 16]), o('pa-ball', 'ball', 'on the grass', [33, 74, 12, 19]),
      o('pa-kite', 'kite', 'in the sky', [80, 17, 14, 18]), o('pa-cloud', 'cloud', 'in the sky', [57.5, 7, 18, 13]), o('pa-fox', 'fox', 'with the kite', [51, 38, 20, 41]),
      o('pa-duck', 'duck', 'in the pond', [77, 60, 12, 16]), o('pa-duckling', 'duckling', 'next to the duck', [90, 67, 8, 10])] },
    { id: 'zoo', t: 'The zoo', img: 'escena-pd-zoo', W: 1536, H: 1024, objetivos: [
      o('zo-elephant', 'elephant', 'behind the fence', [1.5, 27, 31, 38]), o('zo-giraffe', 'giraffe', 'next to the elephant', [31, 21, 15, 43]), o('zo-lion', 'lion', 'on the rock', [48.5, 28, 19, 31]),
      o('zo-monkey', 'monkey', 'in the tree', [73, 15, 12, 19]), o('zo-zebra', 'zebra', 'next to the monkey', [70.5, 37, 25, 33]), o('zo-fox', 'fox', 'in front of the fence', [21.5, 58, 21, 37])] },
    { id: 'londres', t: 'London', img: 'escena-pd-londres', W: 1536, H: 1024, objetivos: [
      o('lo-phone', 'phone box', 'next to the lamp post', [3.5, 42, 11, 35]), o('lo-lamp', 'lamp post', 'next to the phone box', [14.5, 31, 5, 47]), o('lo-bus', 'bus', 'on the road', [20, 49, 21.5, 23]),
      o('lo-tower', 'clock tower', 'next to the bus', [43, 22, 7, 37]), o('lo-wheel', 'big wheel', 'behind the fence', [55, 28, 17, 25]), o('lo-fox', 'fox', 'with a camera', [60.5, 53, 12, 26]),
      o('lo-shop', 'shop', 'next to the fox', [72.5, 27, 23, 49]), o('lo-plant', 'plant', 'in front of the shop', [74, 62, 7, 15])] },
    { id: 'super', t: 'The supermarket', img: 'escena-pd-super', W: 1536, H: 1024, objetivos: [
      o('su-apple', 'apple', 'on the top shelf', [8, 18, 22, 16]), o('su-banana', 'banana', 'on the top shelf', [31, 17, 13, 17]), o('su-tomato', 'tomato', 'on the middle shelf', [8.5, 40, 20, 14]),
      o('su-orange', 'orange', 'on the middle shelf', [29.5, 39, 15, 15]), o('su-lettuce', 'lettuce', 'on the bottom shelf', [9, 59, 36, 15]), o('su-fox', 'fox', 'next to the trolley', [46, 22, 26, 65]),
      o('su-trolley', 'trolley', 'next to the fox', [71, 56, 26, 32]), o('su-milk', 'milk', 'in the trolley', [78.5, 47, 9, 22]), o('su-bread', 'bread', 'in the trolley', [86, 45, 10, 25])] },
    { id: 'playa', t: 'The beach', img: 'escena-pd-playa', W: 1536, H: 1024, objetivos: [
      o('pl-umbrella', 'umbrella', 'above the deckchair', [0.5, 17, 32, 25]), o('pl-chair', 'deckchair', 'under the umbrella', [2.5, 45, 23, 31]), o('pl-ball', 'beach ball', 'next to the deckchair', [15, 71, 13.5, 21]),
      o('pl-fox', 'fox', 'with sunglasses', [27.5, 35, 22, 45]), o('pl-bucket', 'bucket', 'next to the sandcastle', [51, 63, 9.5, 14]), o('pl-castle', 'sandcastle', 'next to the bucket', [60.5, 44, 19, 31]),
      o('pl-shell', 'shell', 'in front of the sandcastle', [65, 72, 9, 8.5]), o('pl-gull', 'seagull', 'on the rock', [68, 23, 10, 13]), o('pl-star', 'starfish', 'on the sand', [52, 80, 12, 13]),
      o('pl-towel', 'towel', 'on the sand', [67.5, 76, 30, 19]), o('pl-house', 'lighthouse', 'on the island', [79.5, 16, 20, 22])] }
  ];
  function usarEscena(id) {
    var e = ESCENAS_PD.filter(function (x) { return x.id === id; })[0] || ESCENAS_PD[0];
    window.AQPI.ESCENA = e; return e;
  }

  window.AQPI = {
    K: K, C: C, TEMAS: TEMAS, DEF: DEF, JUEGOS: JUEGOS, ESCENA: ESCENAS_PD[0], EXPR: EXPR,
    tiene: function (w) { return !!V[w]; },
    /* Palabra que se dice y se escribe (los colores llevan prefijo interno col-) */
    palabra: function (w) { return String(w).replace(/^col-/, ''); },
    /* Dibujo de una palabra; etiqueta = texto alternativo (vacío: decorativo) */
    item: function (w, etiqueta) { return V[w] ? svg(V[w](), '0 0 120 120', etiqueta, 'pi pi-' + w) : ''; },
    zorro: function (expr, etiqueta) { expr = PIP[expr] ? expr : 'hola'; return svg('<image href="' + IMG + PIP[expr] + '.webp" x="0" y="0" width="160" height="160"/>', '0 0 160 160', etiqueta === undefined ? EXPR[expr] : etiqueta, 'pi-zorro pi-zorro-' + expr); },
    ESCENAS: ESCENAS_PD, usarEscena: usarEscena,
    escena: function (id) { var e = id ? ESCENAS_PD.filter(function (x) { return x.id === id; })[0] : window.AQPI.ESCENA; e = e || ESCENAS_PD[0];
      return svg('<image href="' + IMG + e.img + '.webp" x="0" y="0" width="' + e.W + '" height="' + e.H + '"/>', '0 0 ' + e.W + ' ' + e.H, 'Escena: ' + e.t, 'pi-escena'); },
    arte: function (id) {
      return svg('<rect width="320" height="200" fill="#FDF2E4"/><image href="' + IMG + 'portada-' + id + '.webp" x="0" y="0" width="320" height="200" preserveAspectRatio="xMidYMid meet"/>', '0 0 320 200', '', 'pi-arte');
    },
    juego: function (id) { for (var i = 0; i < JUEGOS.length; i++) if (JUEGOS[i].id === id) return JUEGOS[i]; return null; },
    iniciar: iniciar
  };
  iniciar();
})();
