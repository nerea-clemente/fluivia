/* AQ Learn · Teacher Studio, biblioteca de recursos, seguimiento académico y portada del profesorado.
   Rutas: studio, studio/nueva[/cero|plantilla|duplicar|asistente], studio/editar/<id>, studio/resultados/<id>, seguimiento.
   Expone window.AQL_INICIO_PROFESOR y window.AQL_BIBLIOTECA_PROFESOR. CSS con prefijo .ts- en learn-studio.css. */
(function () {
  if (!window.AQL || !window.AQD) return;
  var esc = AQD.esc;
  var I = function (n, s) { return AQI.svg(n, s || 16); };
  var HOY = function () { return AQD.hoy(); };

  /* ------------------------------------------------------------------ utilidades */
  function clona(o) { return JSON.parse(JSON.stringify(o)); }
  function pct(n) { return n == null ? '–' : Math.round(n) + ' %'; }
  function dec(n) { return (Math.round(n * 10) / 10).toFixed(1).replace('.', ','); }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim(); }
  function profId() { var u = AQD.usuario(); return u.profesor || u.id; }
  function nombreProf(id) { var p = AQD.profesor(id); return p ? p.nombre : id; }
  function cortoProf(id) { var p = AQD.profesor(id); return p ? p.nombre.split(' ')[0] : id; }
  function grupoNom(id) { var g = AQD.grupo(id); return g ? g.nombre : id; }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function misGrupos() {
    var u = AQD.usuario();
    if (u.rol === 'direccion') return AQD.d.grupos.slice();
    return AQD.gruposDe(profId());
  }
  function grupoPorDefecto() { var g = misGrupos(); for (var i = 0; i < g.length; i++) if (g[i].id === 'b2a') return 'b2a'; return g.length ? g[0].id : 'b2a'; }
  function sumaDias(iso, n) { var p = iso.split('-'); var f = new Date(+p[0], +p[1] - 1, +p[2]); f.setDate(f.getDate() + n); return AQD.iso(f); }
  function comprueba(q, r) {
    if (r == null || r === '') return false;
    if (q.tipo === 'multiple' || q.tipo === 'verdadero') return (q.correctas || []).indexOf(r) > -1;
    return (q.correctas || []).some(function (c) { return norm(c) === norm(r); });
  }
  function mezcla(ws, azar) {
    var a = ws.map(function (w, i) { var x = Math.sin((i + 1) * 12.9898 + w.length * 78.233 + (azar ? Math.random() * 100 : 0)) * 43758.5453; return { w: w, k: x - Math.floor(x) }; });
    a.sort(function (x, y) { return x.k - y.k; });
    var r = a.map(function (x) { return x.w; });
    if (r.join(' ') === ws.join(' ') && ws.length > 1) r.reverse();
    return r;
  }
  function yo(s) { s = String(s || '').replace(/(^|\s)i(?=[\s'’])/g, '$1I'); return s; }
  function palabras(s) { return String(s || '').trim().split(/\s+/).filter(Boolean); }
  function sinProfesor(el) {
    el.innerHTML = '<div class="ts-aviso-rol lc"><span class="ts-aviso-ic">' + I('lock', 22) + '</span><div><h2>Teacher Studio es para el profesorado</h2>' +
      '<p class="gris">Aquí el profesorado prepara y asigna las actividades. Las tuyas están en tu inicio de AQ Learn.</p>' +
      '<a class="lb lb-osc" href="#/inicio">' + I('arrow-left', 16) + 'Ir a mi inicio</a></div></div>';
  }

  /* Voz generada por el navegador (solo para la demo) */
  function habla(texto) {
    if (window.AQAUD_suena && window.AQAUD_suena(texto)) return;
    try {
      if (!('speechSynthesis' in window)) { AQD.simulado('Este navegador no tiene voz sintética. En producción se subiría una grabación.'); return; }
      window.speechSynthesis.cancel();
      var m = new SpeechSynthesisUtterance(texto); m.lang = 'en-GB'; m.rate = 0.92;
      var v = window.speechSynthesis.getVoices().filter(function (x) { return /en-GB/i.test(x.lang); })[0]; if (v) m.voice = v;
      window.speechSynthesis.speak(m);
    } catch (e) {}
  }

  /* ------------------------------------------------------------------ ilustraciones de muestra (SVG propios) */
  var ILUS = {
    sol: { alt: 'Un sol', svg: '<rect width="160" height="110" fill="#EEF4FA"/><circle cx="80" cy="55" r="22" fill="#F3C952"/><g stroke="#C99512" stroke-width="4" stroke-linecap="round"><path d="M80 14v10M80 86v10M39 55h10M111 55h10M51 26l7 7M102 77l7 7M51 84l7-7M102 33l7-7"/></g>' },
    lluvia: { alt: 'Una nube con lluvia', svg: '<rect width="160" height="110" fill="#EEF4FA"/><path d="M52 62a16 16 0 0 1 4-31 22 22 0 0 1 42 4 14 14 0 0 1 6 27z" fill="#fff" stroke="#233D60" stroke-width="3"/><g stroke="#3B6FD8" stroke-width="4" stroke-linecap="round"><path d="M60 74l-5 12M80 74l-5 12M100 74l-5 12"/></g>' },
    nieve: { alt: 'Una nube con nieve', svg: '<rect width="160" height="110" fill="#EEF4FA"/><path d="M52 58a16 16 0 0 1 4-31 22 22 0 0 1 42 4 14 14 0 0 1 6 27z" fill="#fff" stroke="#233D60" stroke-width="3"/><g fill="#233D60"><circle cx="60" cy="76" r="4"/><circle cx="80" cy="84" r="4"/><circle cx="100" cy="76" r="4"/><circle cx="70" cy="94" r="3"/><circle cx="92" cy="95" r="3"/></g>' },
    viento: { alt: 'Líneas de viento y una hoja', svg: '<rect width="160" height="110" fill="#E8F1EC"/><g fill="none" stroke="#233D60" stroke-width="4" stroke-linecap="round"><path d="M28 44h70a12 12 0 1 0-12-12"/><path d="M28 60h92a12 12 0 1 1-12 12"/><path d="M28 76h40"/></g><path d="M118 34c10 2 14 10 10 18-9-1-14-8-10-18z" fill="#8EB7A1" stroke="#2F8A5B" stroke-width="2"/>' },
    tren: { alt: 'Un tren en una estación', svg: '<rect width="160" height="110" fill="#F8F5EF"/><rect x="40" y="26" width="80" height="56" rx="10" fill="#233D60"/><rect x="50" y="36" width="26" height="20" rx="3" fill="#AFC9E5"/><rect x="84" y="36" width="26" height="20" rx="3" fill="#AFC9E5"/><circle cx="58" cy="70" r="5" fill="#F3C952"/><circle cx="102" cy="70" r="5" fill="#F3C952"/><path d="M30 92h100" stroke="#6F6B67" stroke-width="4" stroke-linecap="round"/><path d="M54 82l-8 10M106 82l8 10" stroke="#233D60" stroke-width="4" stroke-linecap="round"/>' },
    libro: { alt: 'Un libro abierto', svg: '<rect width="160" height="110" fill="#FDF4DA"/><path d="M80 34c-12-8-28-9-44-6v52c16-3 32-2 44 6 12-8 28-9 44-6V28c-16-3-32-2-44 6z" fill="#fff" stroke="#233D60" stroke-width="3" stroke-linejoin="round"/><path d="M80 34v52" stroke="#233D60" stroke-width="3"/><g stroke="#AFC9E5" stroke-width="3" stroke-linecap="round"><path d="M46 42h22M46 52h22M46 62h16M92 42h22M92 52h22M92 62h16"/></g>' }
  };
  function ilusUri(k) { var x = ILUS[k]; return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110">' + x.svg + '</svg>'); }

  /* ------------------------------------------------------------------ bancos de preguntas (inglés británico) */
  function M(e, o, c, x) { return { tipo: 'multiple', enunciado: e, opciones: o, correctas: [].concat(c), explicacion: x }; }
  function H(e, c, x) { return { tipo: 'hueco', enunciado: e, correctas: [].concat(c), explicacion: x }; }
  function V(e, c, x) { return { tipo: 'verdadero', enunciado: e, opciones: ['True', 'False'], correctas: [c ? 'True' : 'False'], explicacion: x }; }
  function O(frase, x, alt) { var w = palabras(frase); return { tipo: 'ordenar', enunciado: 'Put the words in the correct order.', opciones: mezcla(w), correctas: [frase].concat(alt || []), explicacion: x }; }

  var BANCOS = {
    third: { titulo: 'Third conditional: regrets and past situations', comp: 'grammar', nivel: 'B2', q: [
      M('If we had booked earlier, we ___ better seats.', ['would have got', 'would get', 'had got', 'will get'], 'would have got', 'Third conditional: if + past perfect, would have + past participle. It describes an imaginary past.'),
      H('If she ___ (not / miss) the bus, she wouldn\'t have been late.', ["hadn't missed", 'had not missed'], 'The if-clause of the third conditional uses the past perfect: had (not) + past participle.'),
      V('"If I would have known, I would have told you" is correct in standard British English.', false, 'We do not use "would" in the if-clause. The correct sentence is "If I had known, I would have told you".'),
      O('If they had revised more, they would have passed.', 'If-clause first (past perfect), then the result with would have + past participle.', ['They would have passed if they had revised more.']),
      M('I ___ you if I had known you were in hospital.', ['would have visited', 'would visit', 'had visited', 'will visit'], 'would have visited', 'The result clause refers to the past, so we need would have + past participle.'),
      H('If it hadn\'t rained, we ___ (have) the picnic in the park.', ['would have had', "'d have had"], 'Result clause of the third conditional: would have + past participle (had).'),
      V('In "If you\'d told me, I\'d have helped", the first "\'d" means "had" and the second means "would".', true, 'In the if-clause "\'d" is "had" (past perfect). In the result clause "\'d have" is "would have".'),
      O('She wouldn\'t have got lost if she had taken a map.', 'The result clause can come first. Then we do not need a comma before "if".', ['If she had taken a map, she wouldn\'t have got lost.']),
      M('Which sentence expresses a regret about the past?', ['If only I had listened to her advice.', 'If only I listen to her advice.', 'If only I will listen to her advice.', 'If only I would listened to her advice.'], 'If only I had listened to her advice.', '"If only" + past perfect expresses a regret about something that happened or did not happen in the past.'),
      H('We ___ (not / win) the match if Carla hadn\'t scored in the last minute.', ["wouldn't have won", 'would not have won'], 'Negative result clause: would not (wouldn\'t) have + past participle.')
    ] },
    reported: { titulo: 'Reported speech: statements and questions', comp: 'grammar', nivel: 'B2', q: [
      M('"I am tired," she said. → She said that she ___ tired.', ['was', 'is', 'has been', 'will be'], 'was', 'In reported speech the present simple usually moves back to the past simple.'),
      H('"We will call you tomorrow." → They said they ___ (call) me the next day.', ['would call'], '"Will" becomes "would", and "tomorrow" becomes "the next day".'),
      V('"He asked me where did I live" is a correct reported question.', false, 'Reported questions use statement word order: "He asked me where I lived".'),
      O('She asked me if I had finished my homework.', 'Yes/no questions are reported with "if" or "whether" and statement word order.', ['She asked me whether I had finished my homework.']),
      M('"Don\'t touch the oven!" → Mum told me ___ the oven.', ['not to touch', "don't touch", 'to not touching', 'not touch'], 'not to touch', 'Negative commands: tell someone not to + infinitive.'),
      H('"I saw the film last week." → He said he ___ (see) the film the week before.', ['had seen'], 'The past simple usually moves back to the past perfect.'),
      M('"Can you help me?" → She asked me if I ___ help her.', ['could', 'can', 'will', 'may'], 'could', '"Can" becomes "could" in reported speech.'),
      V('"Said" is followed by an object in "She said me that she was busy".', false, 'We say "She told me" or "She said (that)". "Said" is not followed directly by a person.')
    ] },
    passive: { titulo: 'Passive voice: present and past', comp: 'grammar', nivel: 'B1', q: [
      M('The new library ___ next year.', ['will be opened', 'will open', 'is opening', 'opens'], 'will be opened', 'Future passive: will be + past participle.'),
      H('This bridge ___ (build) in 1890.', ['was built'], 'Past simple passive: was/were + past participle.'),
      V('"The cake was eaten by the children" is in the passive voice.', true, 'The subject (the cake) receives the action, and the agent is introduced with "by".'),
      O('The results will be published on Friday.', 'Subject + will be + past participle + time expression.'),
      M('My bike ___ last night.', ['was stolen', 'stole', 'has stolen', 'is stolen'], 'was stolen', '"Last night" is finished past time, so we use the past simple passive.'),
      H('English ___ (speak) in many countries.', ['is spoken'], 'Present simple passive for general facts: is/are + past participle.')
    ] },
    used: { titulo: 'Used to and would for past habits', comp: 'grammar', nivel: 'B1', q: [
      M('When I was a child, I ___ live in a small village.', ['used to', 'use to', 'was used to', 'would'], 'used to', 'For past states (live, have, be) we use "used to", not "would".'),
      H('Did you ___ play football at school?', ['use to'], 'In questions and negatives with "did" we write "use to", without -d.'),
      V('"We would have a dog when I was little" is correct.', false, '"Have" here is a state, so we need "used to": "We used to have a dog".'),
      O('My grandparents used to live in Sagunto.', 'Subject + used to + infinitive.'),
      M('I\'m not ___ getting up so early.', ['used to', 'use to', 'usual to', 'using to'], 'used to', '"Be used to" + -ing means to be accustomed to something.')
    ] },
    phrasal: { titulo: 'Phrasal verbs for travelling', comp: 'vocabulary', nivel: 'B1', q: [
      M('Could you pick me ___ from the station?', ['up', 'on', 'off', 'in'], 'up', '"Pick somebody up" means to collect them, usually by car.'),
      H('We ___ off early to avoid the traffic.', ['set'], '"Set off" means to start a journey.'),
      V('"Check in" means to arrive and register at a hotel or an airport.', true, 'We check in when we arrive and check out when we leave a hotel.'),
      O('We checked out of the hotel at ten.', '"Check out of" + place.'),
      M('The plane couldn\'t ___ because of the fog.', ['take off', 'get on', 'set up', 'put off'], 'take off', '"Take off" is what a plane does when it leaves the ground.'),
      H('Let\'s ___ (get) on the bus before it leaves.', ['get'], 'We get on and get off buses, trains and planes.')
    ] },
    wf: { titulo: 'Word formation: prefixes and suffixes', comp: 'use', nivel: 'B2', q: [
      H('The film was a complete ___ (DISAPPOINT).', ['disappointment'], 'We need a noun after "a complete". The suffix -ment forms the noun.'),
      H('She answered every question ___ (CORRECT).', ['correctly'], 'We need an adverb to describe how she answered: correct + -ly.'),
      M('Recycling is good for the ___.', ['environment', 'environmental', 'environmentally', 'environ'], 'environment', 'After "the" we need a noun.'),
      V('"Unbelievable" is formed with a negative prefix and an adjective suffix.', true, 'un- (negative prefix) + believe + -able (adjective suffix).'),
      H('There has been a huge ___ (GROW) in online shopping.', ['growth'], 'The noun of "grow" is "growth".'),
      H('It was ___ (RESPONSIBLE) of him to leave the door open.', ['irresponsible'], 'We need a negative adjective. Before "r" the negative prefix is ir-.')
    ] },
    inversion: { titulo: 'Inversion for emphasis', comp: 'grammar', nivel: 'C1', q: [
      M('Never ___ such a beautiful sunset.', ['have I seen', 'I have seen', 'I saw', 'did I saw'], 'have I seen', 'After negative adverbials at the start of a sentence we invert the subject and the auxiliary.'),
      H('Not only ___ (she / speak) French, but she also speaks Italian.', ['does she speak'], '"Not only" at the start needs inversion with the auxiliary "does".'),
      V('"Hardly had we arrived when it started to rain" is correct.', true, '"Hardly ... when" is followed by inversion with the past perfect.'),
      O('Rarely do we see such talented students.', '"Rarely" + auxiliary + subject + main verb.'),
      M('Under no circumstances ___ the door.', ['should you open', 'you should open', 'you open', 'open you'], 'should you open', 'Inversion after "under no circumstances".')
    ] },
    cultura: { titulo: 'Quick quiz: life in the UK', comp: 'reading', nivel: 'B1', q: [
      V('Bonfire Night is celebrated on 5 November.', true, 'It remembers the Gunpowder Plot of 1605.'),
      V('Big Ben is the name of the clock tower, not the bell.', false, 'Big Ben is the great bell. The tower is called the Elizabeth Tower.'),
      V('In the UK, people drive on the left.', true, 'Cars drive on the left and the driver sits on the right.'),
      V('The capital of Scotland is Glasgow.', false, 'The capital is Edinburgh. Glasgow is the largest city.'),
      V('A "fortnight" is a period of two weeks.', true, 'Fortnight comes from "fourteen nights".')
    ] },
    tiempo: { titulo: 'Weather words with pictures', comp: 'vocabulary', nivel: 'A2', q: [
      Object.assign(H('Look at the picture. It\'s ___ today.', ['sunny'], 'We use "sunny" when the sun is shining.'), { imagen: 'sol' }),
      Object.assign(M('Look at the picture. What\'s the weather like?', ["It's raining.", "It's snowing.", "It's windy.", "It's sunny."], "It's raining.", 'We can say "It\'s raining" or "It\'s rainy".'), { imagen: 'lluvia' }),
      Object.assign(V('Look at the picture. It\'s snowing.', true, 'The white dots are snow.'), { imagen: 'nieve' }),
      Object.assign(M('Look at the picture. Hold on to your hat, it\'s very ___!', ['windy', 'wind', 'winding', 'winded'], 'windy', 'The adjective is "windy".'), { imagen: 'viento' })
    ] },
    estacion: { titulo: 'At the train station', comp: 'listening', nivel: 'A2', q: [
      Object.assign(M('Listen. Which platform does the train leave from?', ['Platform 4', 'Platform 14', 'Platform 2', 'Platform 6'], 'Platform 4', 'The announcement says "platform four".'), { audio: { texto: 'The train to Valencia will leave from platform four at twenty past six.' }, imagen: 'tren' }),
      Object.assign(H('Listen again. The train leaves at ___ past six.', ['twenty', '20'], '"Twenty past six" is 6:20.'), { audio: { texto: 'The train to Valencia will leave from platform four at twenty past six.' } }),
      Object.assign(V('Listen. The speaker wants to stay at home tonight.', false, '"I\'d rather go to the cinema than stay in" means she prefers to go out.'), { audio: { texto: "I'd rather go to the cinema tonight than stay in." } }),
      Object.assign(M('Listen. How much is a return ticket?', ['Twelve pounds fifty', 'Twenty pounds fifteen', 'Two pounds fifty', 'Twelve pounds fifteen'], 'Twelve pounds fifty', 'The speaker says "twelve pounds fifty".'), { audio: { texto: 'A return ticket to Oxford is twelve pounds fifty, please.' } })
    ] }
  };
  /* Conditionals Revision (AQD.CONDITIONALS) en el formato del Studio */
  function bancoCond() {
    return AQD.CONDITIONALS.map(function (q) {
      var x = clona(q);
      if (x.tipo === 'transformacion') { x.tipo = 'hueco'; x.enunciado = x.enunciado + ' → ' + x.pista; delete x.pista; }
      return x;
    });
  }
  function conIds(lista) { return lista.map(function (q, i) { var x = clona(q); x.id = 'p' + (i + 1); if (x.puntos == null) x.puntos = 1; if (x.imagen && ILUS[x.imagen]) { x.imagenAlt = ILUS[x.imagen].alt; x.imagen = ilusUri(x.imagen); } return x; }); }

  /* ------------------------------------------------------------------ biblioteca: recursos de ejemplo de AQ */
  var RECURSOS = [
    { id: 'rec-b2-third', titulo: 'Third conditional: regrets', descripcion: 'Regrets and imaginary past situations, with exam-style distractors.', nivel: 'B2', unidad: 'Unit 7', competencia: 'grammar', tipo: 'Practice', autor: 'simona', tematica: 'Decisiones', creada: '2027-03-03', dificultad: 'alta', etiquetas: ['B2 First', 'repaso'], banco: 'third', minutos: 12, historial: [{ v: 1, fecha: '2027-02-10', autor: 'simona', nota: 'Primera versión' }, { v: 2, fecha: '2027-03-03', autor: 'simona', nota: 'Dos preguntas nuevas con “If only”' }] },
    { id: 'rec-b2-reported', titulo: 'Reported questions', descripcion: 'Word order in reported questions and changes of tense.', nivel: 'B2', unidad: 'Unit 6', competencia: 'grammar', tipo: 'Practice', autor: 'simona', tematica: 'Entrevistas', creada: '2027-02-22', dificultad: 'media', etiquetas: ['B2 First'], banco: 'reported', minutos: 10, historial: [{ v: 1, fecha: '2027-02-22', autor: 'simona', nota: 'Primera versión' }] },
    { id: 'rec-b2-wf', titulo: 'Word formation: prefixes and suffixes', descripcion: 'Use of English Part 3 with negative prefixes.', nivel: 'B2', unidad: 'Unit 7', competencia: 'use', tipo: 'Exam Preparation', autor: 'piti', tematica: 'Medio ambiente', creada: '2027-03-01', dificultad: 'alta', etiquetas: ['B2 First', 'Part 3'], banco: 'wf', minutos: 15, historial: [{ v: 1, fecha: '2026-11-15', autor: 'piti', nota: 'Primera versión' }, { v: 2, fecha: '2027-01-18', autor: 'alba', nota: 'Revisadas las explicaciones' }, { v: 3, fecha: '2027-03-01', autor: 'piti', nota: 'Añadida la pregunta de “irresponsible”' }] },
    { id: 'rec-b1-passive', titulo: 'Passive voice: present and past', descripcion: 'Present, past and future passive with inventions and history.', nivel: 'B1', unidad: 'Unit 8', competencia: 'grammar', tipo: 'Practice', autor: 'simona', tematica: 'Inventos', creada: '2027-02-17', dificultad: 'media', etiquetas: ['B1 Preliminary'], banco: 'passive', minutos: 10, historial: [{ v: 1, fecha: '2027-02-17', autor: 'simona', nota: 'Primera versión' }] },
    { id: 'rec-b1-used', titulo: 'Used to and would', descripcion: 'Past habits and states. Good warm-up before a speaking task.', nivel: 'B1', unidad: 'Unit 5', competencia: 'grammar', tipo: 'Practice', autor: 'ana', tematica: 'Infancia', creada: '2027-01-20', dificultad: 'básica', etiquetas: ['B1 Preliminary', 'calentamiento'], banco: 'used', minutos: 8, historial: [{ v: 1, fecha: '2027-01-20', autor: 'ana', nota: 'Primera versión' }] },
    { id: 'rec-b1-travel', titulo: 'Phrasal verbs for travelling', descripcion: 'Set off, check in, pick up and other travel phrasal verbs.', nivel: 'B1', unidad: 'Unit 9', competencia: 'vocabulary', tipo: 'Practice', autor: 'alba', tematica: 'Viajes', creada: '2027-02-03', dificultad: 'media', etiquetas: ['Inglaterra', 'verano'], banco: 'phrasal', minutos: 8, historial: [{ v: 1, fecha: '2027-02-03', autor: 'alba', nota: 'Primera versión' }] },
    { id: 'rec-b1-uk', titulo: 'Quick quiz: life in the UK', descripcion: 'True or false quiz for the first minutes of class.', nivel: 'B1', unidad: 'Unit 9', competencia: 'reading', tipo: 'Practice', autor: 'angela', tematica: 'Cultura británica', creada: '2027-02-25', dificultad: 'básica', etiquetas: ['Inglaterra', 'quiz de clase'], banco: 'cultura', minutos: 5, historial: [{ v: 1, fecha: '2027-02-25', autor: 'angela', nota: 'Primera versión' }] },
    { id: 'rec-a2-weather', titulo: 'Weather words with pictures', descripcion: 'Sunny, raining, snowing and windy with illustrations.', nivel: 'A2', unidad: 'Unit 3', competencia: 'vocabulary', tipo: 'Practice', autor: 'angela', tematica: 'El tiempo', creada: '2027-01-12', dificultad: 'básica', etiquetas: ['imágenes'], banco: 'tiempo', minutos: 6, historial: [{ v: 1, fecha: '2027-01-12', autor: 'angela', nota: 'Primera versión' }] },
    { id: 'rec-a2-station', titulo: 'At the train station', descripcion: 'Short announcements with generated audio.', nivel: 'A2', unidad: 'Unit 4', competencia: 'listening', tipo: 'Practice', autor: 'alba', tematica: 'Viajes', creada: '2027-02-09', dificultad: 'básica', etiquetas: ['audio', 'A2 Key'], banco: 'estacion', minutos: 8, historial: [{ v: 1, fecha: '2027-02-09', autor: 'alba', nota: 'Primera versión' }] },
    { id: 'rec-c1-inversion', titulo: 'Inversion for emphasis', descripcion: 'Negative adverbials and inversion for C1 Advanced.', nivel: 'C1', unidad: 'Unit 4', competencia: 'grammar', tipo: 'Exam Preparation', autor: 'piti', tematica: 'Opiniones', creada: '2027-02-14', dificultad: 'alta', etiquetas: ['C1 Advanced'], banco: 'inversion', minutos: 10, historial: [{ v: 1, fecha: '2027-02-14', autor: 'piti', nota: 'Primera versión' }] }
  ];
  var META_CURSO = {
    'act-cond': { tematica: 'Condicionales', dificultad: 'media', etiquetas: ['B2 First', 'repaso'], tiposEj: ['multiple', 'hueco'], historial: [{ v: 1, fecha: '2027-03-04', autor: 'simona', nota: 'Primera versión con 8 preguntas' }, { v: 2, fecha: '2027-03-05', autor: 'simona', nota: 'Dos preguntas de mixed conditionals y explicación de la 7 revisada' }] },
    'act-reported': { tematica: 'Entrevistas', dificultad: 'media', etiquetas: ['B2 First'], tiposEj: ['hueco'], banco: 'reported' },
    'act-wf': { tematica: 'Medio ambiente', dificultad: 'alta', etiquetas: ['B2 First', 'Part 3'], tiposEj: ['hueco'], banco: 'wf' },
    'act-essay': { tematica: 'Educación', dificultad: 'media', etiquetas: ['B2 First', 'Part 1'], tiposEj: ['writing'], noDuplicable: 'Los writings se corrigen en AQ Portal. En la demo no se duplican desde aquí.' },
    'act-animals': { tematica: 'Animales', dificultad: 'básica', etiquetas: ['Primaria', 'audio'], tiposEj: ['juego'], noDuplicable: 'Es un juego de AQ Play. Se prepara desde AQ Play, no desde el editor de preguntas.' }
  };
  var TIPOS = { multiple: { t: 'Opción múltiple', i: 'list-checks' }, hueco: { t: 'Completar hueco', i: 'whole-word' }, verdadero: { t: 'Verdadero o falso', i: 'circle-check' }, ordenar: { t: 'Ordenar palabras', i: 'list-ordered' }, writing: { t: 'Writing', i: 'pen-line' }, juego: { t: 'Juego de AQ Play', i: 'gamepad-2' } };
  var DIFIC = { 'básica': 'Básica', media: 'Media', alta: 'Alta' };
  var NIVELES = ['Pre A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var UNIDADES = []; for (var un = 1; un <= 12; un++) UNIDADES.push('Unit ' + un);

  /* Estado propio del Studio (favoritos, etiquetas, versiones). Se crea al primer cambio. */
  function st() { return AQD.d.studioAQ || { favoritos: ['act-cond', 'rec-b1-travel'], etiquetas: {}, versiones: {} }; }
  function stGuarda(fn) { AQD.guardar(function (d) { if (!d.studioAQ) d.studioAQ = clona(st()); fn(d.studioAQ, d); }, 'studio'); }
  function propia(id) { var l = AQD.d.actividadesPropias || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function esBase(id) { return AQD.d.actividades.some(function (a) { return a.id === id; }); }

  function tiposDe(preg) { var t = []; (preg || []).forEach(function (q) { if (t.indexOf(q.tipo) === -1) t.push(q.tipo); }); return t; }
  function recursos() {
    var u = AQD.usuario(); var s = st(); var out = [];
    AQD.d.actividades.forEach(function (a) {
      var m = META_CURSO[a.id] || {};
      out.push(Object.assign({}, a, { fuente: 'curso', tematica: m.tematica || '', dificultad: m.dificultad || 'media', etiquetas: m.etiquetas || [], tiposEj: m.tiposEj || [], banco: m.banco, noDuplicable: m.noDuplicable, historial: m.historial || [{ v: 1, fecha: a.creada, autor: a.autor, nota: 'Primera versión' }], npreg: a.preguntas }));
    });
    (AQD.d.actividadesPropias || []).forEach(function (a) {
      if (a.estado === 'borrador' && a.autor !== u.id) return;
      out.push(Object.assign({}, a, { fuente: 'studio', tematica: a.tematica || '', dificultad: a.dificultad || 'media', etiquetas: a.etiquetas || [], tiposEj: tiposDe(a.preguntas), historial: (s.versiones[a.id] || []), npreg: (a.preguntas || []).length }));
    });
    RECURSOS.forEach(function (r) { out.push(Object.assign({}, r, { fuente: 'biblioteca', estado: 'publicada', version: r.historial.length, tiposEj: tiposDe(BANCOS[r.banco].q), npreg: BANCOS[r.banco].q.length })); });
    out.forEach(function (r) { if (s.etiquetas[r.id]) r.etiquetas = s.etiquetas[r.id]; r.fav = s.favoritos.indexOf(r.id) > -1; });
    return out;
  }
  function preguntasDeRecurso(r) {
    if (r.id === 'act-cond') return conIds(bancoCond());
    if (Array.isArray(r.preguntas)) return clona(r.preguntas);
    if (r.banco && BANCOS[r.banco]) return conIds(BANCOS[r.banco].q);
    return null;
  }

  /* ------------------------------------------------------------------ modelo de la actividad en edición */
  var ed = null;          // copia de trabajo
  var edInfo = {};        // { origen, revisado, sucio, guardada, exito }
  function nuevaActividad(base, origen) {
    var g = grupoPorDefecto(); var grp = AQD.grupo(g);
    ed = Object.assign({
      id: 'act-' + Date.now(), titulo: '', descripcion: '', grupo: g, alumnos: null, competencia: 'grammar', tipo: 'Practice',
      nivel: grp ? grp.nivel : 'B2', unidad: 'Unit 7', minutos: 10, entrega: sumaDias(HOY(), 7), estado: 'borrador', autor: AQD.usuario().id,
      creada: HOY(), version: 1, preguntas: []
    }, base || {});
    ed.estado = 'borrador'; ed.version = 1; ed.creada = HOY(); ed.autor = AQD.usuario().id;
    edInfo = { origen: origen || 'cero', revisado: origen !== 'asistente', sucio: true, guardada: false, exito: null };
    if (/^studio\/nueva\/cero/.test(AQL.ruta())) location.replace('#/studio/editar/' + ed.id); else AQL.ir('studio/editar/' + ed.id);
  }
  function preguntaVacia(tipo) {
    var q = { id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 99), tipo: tipo, enunciado: '', correctas: [], explicacion: '', puntos: 1 };
    if (tipo === 'multiple') { q.opciones = ['', '', '', '']; }
    if (tipo === 'verdadero') { q.opciones = ['True', 'False']; q.correctas = ['True']; }
    if (tipo === 'hueco') { q.correctas = ['']; }
    if (tipo === 'ordenar') { q.enunciado = 'Put the words in the correct order.'; q.correctas = ['']; q.opciones = []; }
    return q;
  }
  function cambiaTipo(q, tipo) {
    if (q.tipo === tipo) return q;
    var n = preguntaVacia(tipo); n.id = q.id; n.puntos = q.puntos; n.explicacion = q.explicacion; n.imagen = q.imagen; n.imagenAlt = q.imagenAlt; n.audio = q.audio;
    if (tipo !== 'ordenar' && q.tipo !== 'ordenar') n.enunciado = q.enunciado;
    if (tipo === 'multiple' && q.tipo === 'hueco' && q.correctas[0]) { n.opciones[0] = q.correctas[0]; n.correctas = [q.correctas[0]]; }
    return n;
  }
  function limpia(a) {
    var x = clona(a);
    x.preguntas = x.preguntas.map(function (q) {
      if (q.tipo === 'multiple') { q.opciones = q.opciones.map(function (o) { return o.trim(); }).filter(Boolean); q.correctas = q.correctas.filter(function (c) { return q.opciones.indexOf(c) > -1; }); }
      if (q.tipo === 'hueco' || q.tipo === 'ordenar') q.correctas = q.correctas.map(function (c) { return c.trim(); }).filter(Boolean);
      if (q.tipo === 'ordenar') { var w = palabras(q.correctas[0]); if (!q.opciones || q.opciones.slice().sort().join(' ') !== w.slice().sort().join(' ')) q.opciones = mezcla(w); }
      if (!q.imagen) { delete q.imagen; delete q.imagenAlt; }
      if (!q.audio || !q.audio.texto) delete q.audio;
      q.puntos = Math.max(1, Math.min(10, parseInt(q.puntos, 10) || 1));
      q.enunciado = (q.enunciado || '').trim(); q.explicacion = (q.explicacion || '').trim();
      return q;
    });
    x.titulo = x.titulo.trim(); x.minutos = parseInt(x.minutos, 10) || 10;
    return x;
  }
  function valida(a, publicar) {
    var err = [];
    if (!a.titulo.trim()) err.push({ t: 'Ponle un título a la actividad.', foco: 'ts-titulo' });
    if (!a.preguntas.length) err.push({ t: 'Añade al menos una pregunta.', foco: 'ts-anadir' });
    a.preguntas.forEach(function (q, i) {
      var n = 'Pregunta ' + (i + 1) + ': ';
      if (q.tipo !== 'ordenar' && !q.enunciado.trim()) err.push({ t: n + 'falta el enunciado.', foco: 'ts-q-' + i });
      if (q.tipo === 'multiple') {
        var llenas = q.opciones.filter(function (o) { return o.trim(); });
        if (llenas.length < 2) err.push({ t: n + 'necesita al menos dos opciones.', foco: 'ts-q-' + i });
        else if (!q.correctas.filter(function (c) { return c.trim() && llenas.indexOf(c) > -1; }).length) err.push({ t: n + 'marca cuál es la opción correcta.', foco: 'ts-q-' + i });
      }
      if (q.tipo === 'hueco') {
        if (q.enunciado.indexOf('___') === -1) err.push({ t: n + 'escribe ___ donde va el hueco.', foco: 'ts-q-' + i });
        if (!q.correctas.filter(function (c) { return c.trim(); }).length) err.push({ t: n + 'escribe la respuesta correcta.', foco: 'ts-q-' + i });
      }
      if (q.tipo === 'ordenar' && palabras(q.correctas[0]).length < 3) err.push({ t: n + 'la frase correcta necesita al menos tres palabras.', foco: 'ts-q-' + i });
    });
    if (publicar) {
      if (a.alumnos && !a.alumnos.length) err.push({ t: 'Elige al menos un alumno o asigna la actividad a todo el grupo.', foco: 'ts-dest' });
      if (!a.entrega || a.entrega < HOY()) err.push({ t: 'La fecha de entrega tiene que ser hoy o posterior.', foco: 'ts-entrega' });
      if (edInfo.origen === 'asistente' && !edInfo.revisado) err.push({ t: 'Confirma que has revisado el borrador del asistente antes de publicarlo.', foco: 'ts-revisado' });
    }
    return err;
  }
  function destinatarios(a) { return a.alumnos ? a.alumnos.length : AQD.alumnosDe(a.grupo).length; }
  function textoDest(a) {
    if (!a.alumnos) return grupoNom(a.grupo) + ' (' + plural(AQD.alumnosDe(a.grupo).length, 'alumno', 'alumnos') + ')';
    var n = a.alumnos.map(function (id) { var x = AQD.alumno(id); return x ? x.corto : id; });
    return n.length <= 3 ? n.join(', ') + ' (' + grupoNom(a.grupo) + ')' : plural(n.length, 'alumno', 'alumnos') + ' de ' + grupoNom(a.grupo);
  }
  function registraVersion(id, v, nota) {
    stGuarda(function (s) { if (!s.versiones[id]) s.versiones[id] = []; s.versiones[id].unshift({ v: v, fecha: HOY(), hora: AQD.ahora(), autor: AQD.usuario().id, nota: nota }); });
  }
  function persiste(estado) {
    var a = limpia(ed); var previa = propia(a.id); var nota;
    a.estado = estado;
    if (previa) {
      a.creada = previa.creada; a.version = previa.version || 1;
      if (previa.estado === 'publicada') { a.version++; nota = 'Cambios guardados (' + plural(a.preguntas.length, 'pregunta', 'preguntas') + ')'; }
      else if (estado === 'publicada') nota = 'Publicada y asignada a ' + textoDest(a);
      else nota = 'Borrador actualizado';
    } else {
      nota = { cero: 'Creada desde cero', plantilla: 'Creada desde una plantilla', duplicar: 'Duplicada de “' + (edInfo.desde || 'otra actividad') + '”', asistente: 'Borrador del asistente revisado por ' + AQD.usuario().corto, repaso: 'Repaso creado desde el seguimiento' }[edInfo.origen] || 'Creada';
      if (estado === 'publicada') nota += ' y publicada';
    }
    AQD.guardar(function (d) {
      if (!d.actividadesPropias) d.actividadesPropias = [];
      var i = -1; d.actividadesPropias.forEach(function (x, k) { if (x.id === a.id) i = k; });
      if (i > -1) d.actividadesPropias[i] = a; else d.actividadesPropias.unshift(a);
    }, 'studio');
    registraVersion(a.id, a.version, nota);
    ed = clona(a); edInfo.sucio = false; edInfo.guardada = AQD.ahora();
    return a;
  }
  function publicaYAvisa(a, primera) {
    var u = AQD.usuario();
    if (primera) {
      AQD.evento('aprendizaje', u.corto + ' ha asignado “' + a.titulo + '” a ' + (a.alumnos ? textoDest(a) : grupoNom(a.grupo)), false);
      AQD.simulado('Aviso de nueva actividad enviado a ' + (a.alumnos ? 'los alumnos elegidos de ' : 'los alumnos de ') + grupoNom(a.grupo));
    } else {
      AQD.evento('aprendizaje', u.corto + ' ha actualizado “' + a.titulo + '” (versión ' + a.version + ')', false);
    }
  }

  /* ------------------------------------------------------------------ cabecera común del Studio */
  function subnav(activa) {
    var it = [['studio', 'Mis actividades', 'layout-dashboard'], ['studio/nueva', 'Nueva actividad', 'plus'], ['biblioteca', 'Biblioteca', 'library'], ['seguimiento', 'Seguimiento', 'chart-column']];
    return '<nav class="ts-subnav" aria-label="Teacher Studio">' + it.map(function (x) {
      return '<a href="#/' + x[0] + '"' + (activa === x[0] ? ' aria-current="page"' : '') + '>' + I(x[2], 16) + x[1] + '</a>';
    }).join('') + '</nav>';
  }
  function cab(titulo, texto, acciones, migas) {
    return '<header class="ts-cab">' + (migas ? '<p class="ts-migas">' + migas + '</p>' : '') +
      '<div class="ts-cab-fila"><div><h1>' + titulo + '</h1>' + (texto ? '<p class="gris">' + texto + '</p>' : '') + '</div>' +
      (acciones ? '<div class="ts-cab-acc">' + acciones + '</div>' : '') + '</div></header>';
  }
  function estadoTag(a) {
    if (a.estado === 'borrador') return AQL.tag('Borrador', 'aviso', 'pen-line');
    if (a.estado === 'cerrada') return AQL.tag('Cerrada', null, 'lock');
    if (a.entrega && a.entrega < HOY()) return AQL.tag('Plazo terminado', null, 'clock');
    return AQL.tag('Publicada', 'ok');
  }

  /* ------------------------------------------------------------------ resultados: cálculos */
  function preguntasDeAct(a) {
    if (a.id === 'act-cond') return AQD.CONDITIONALS;
    if (Array.isArray(a.preguntas)) return a.preguntas;
    return null;
  }
  function calcula(a) {
    var qs = preguntasDeAct(a) || [];
    var als = a.alumnos ? a.alumnos.map(AQD.alumno).filter(Boolean) : AQD.alumnosDe(a.grupo);
    var ids = als.map(function (x) { return x.id; });
    var ents = AQD.entregasDe(a.id).filter(function (e) { return ids.indexOf(e.alumno) > -1; });
    if (a.tipo === 'Writing') ents = [];
    var porAl = {}; ents.forEach(function (e) { porAl[e.alumno] = e; });
    var media = null;
    if (ents.length) media = ents.reduce(function (s, e) { return s + e.aciertos / (e.total || 1); }, 0) / ents.length * 100;
    else if (a.media != null) media = a.media;
    var porQ = qs.map(function (q, i) {
      var n = 0, ok = 0, mal = {};
      ents.forEach(function (e) {
        if (!e.resultados || e.resultados[q.id] == null) return; n++;
        if (e.resultados[q.id]) ok++;
        else { var r = e.respuestas && e.respuestas[q.id]; var k = r ? String(r) : '(sin respuesta)'; mal[k] = (mal[k] || 0) + 1; }
      });
      var top = Object.keys(mal).sort(function (x, y) { return mal[y] - mal[x]; });
      return { q: q, i: i, n: n, ok: ok, pct: n ? ok / n * 100 : null, mal: mal, top: top[0] || null, topN: top[0] ? mal[top[0]] : 0, fallos: n - ok };
    });
    var conceptos = null;
    if (qs.some(function (q) { return q.concepto; })) {
      conceptos = [];
      var src = a.id === 'act-cond' && !a.alumnos ? AQD.conceptosCond(a.grupo) : null;
      Object.keys(AQD.CONCEPTOS_COND).forEach(function (c) {
        var tot = 0, ok = 0; var fallan = [];
        ents.forEach(function (e) { var f = false; qs.forEach(function (q) { if (q.concepto !== c || !e.resultados) return; tot++; if (e.resultados[q.id]) ok++; else f = true; }); if (f) fallan.push(e.alumno); });
        if (!tot) return;
        conceptos.push({ c: c, t: AQD.CONCEPTOS_COND[c], pct: src && src[c] != null ? src[c] : Math.round(ok / tot * 100), fallan: fallan });
      });
    }
    var intentos = ents.length ? ents.reduce(function (s, e) { return s + (e.intentos || 1); }, 0) / ents.length : null;
    var minutos = ents.length ? ents.reduce(function (s, e) { return s + (e.minutos || 0); }, 0) / ents.length : null;
    var nuevas = ents.filter(function (e) { return e.fecha === HOY(); });
    var flojo = conceptos && conceptos.length ? conceptos.slice().sort(function (x, y) { return x.pct - y.pct; })[0] : null;
    return { qs: qs, als: als, ents: ents, porAl: porAl, media: media, porQ: porQ, conceptos: conceptos, flojo: flojo, intentos: intentos, minutos: minutos, nuevas: nuevas, total: als.length };
  }
  function entregadasDe(a) {
    if (a.tipo === 'Writing') return AQD.d.writings.filter(function (w) { return w.actividad === a.id; }).length;
    var c = calcula(a); return c.ents.length;
  }
  function actividadesSeguimiento() {
    var u = AQD.usuario(); var gs = misGrupos().map(function (g) { return g.id; });
    return AQD.d.actividades.concat((AQD.d.actividadesPropias || []).filter(function (a) { return a.estado !== 'borrador'; }))
      .filter(function (a) { return gs.indexOf(a.grupo) > -1 || a.autor === u.id; })
      .sort(function (x, y) { return (y.creada || '') < (x.creada || '') ? -1 : 1; });
  }

  /* ================================================================== VISTA: studio (mis actividades) */
  var filtroMias = 'todas';
  function vistaStudio(el) {
    if (!AQL.esProfesor()) return sinProfesor(el);
    var u = AQD.usuario();
    var esDir = (AQD.USUARIOS[u.id] || {}).rol === 'direccion'; // dirección ve las de todo el profesorado
    var mias = (AQD.d.actividadesPropias || []).filter(function (a) { return esDir ? a.estado !== 'borrador' || a.autor === u.id : a.autor === u.id; });
    var curso = AQD.d.actividades.filter(function (a) { return esDir || a.autor === u.id; });
    var todas = mias.concat(curso);
    var cuenta = { todas: todas.length, borrador: 0, publicada: 0, cerrada: 0 };
    todas.forEach(function (a) { if (cuenta[a.estado] != null) cuenta[a.estado]++; });
    var lista = todas.filter(function (a) { return filtroMias === 'todas' || a.estado === filtroMias; });

    var inicio = [
      ['studio/nueva/cero', 'square-pen', 'Desde cero', 'Un editor en blanco con los cuatro tipos de pregunta.'],
      ['studio/nueva/plantilla', 'layers', 'Con una plantilla', 'Estructuras ya preparadas que solo tienes que adaptar.'],
      ['studio/nueva/duplicar', 'copy', 'Duplicar una actividad', 'Parte de una tuya o de la biblioteca de AQ.'],
      ['studio/nueva/asistente', 'sparkles', 'Con el asistente', 'Un borrador para revisar. Simulado en la demo.']
    ];
    el.innerHTML = subnav('studio') +
      cab('Teacher Studio', 'Prepara actividades para tus grupos, reutiliza las de la biblioteca de AQ y consulta cómo les ha ido.', '<a class="lb lb-pri" href="#/studio/nueva">' + I('plus', 17) + 'Nueva actividad</a>') +
      '<section class="ts-empezar" aria-label="Crear una actividad">' + inicio.map(function (x) {
        return '<a class="ts-empezar-it" href="#/' + x[0] + '"><span class="ts-empezar-ic">' + I(x[1], 20) + '</span><span><b>' + x[2] + '</b><small>' + x[3] + '</small></span>' + I('chevron-right', 16) + '</a>';
      }).join('') + '</section>' +
      '<section class="ls ts-ls"><div class="ls-cab"><div><h2>Tus actividades</h2><p>Las que has creado en Teacher Studio y las de la programación de tus grupos.</p></div></div>' +
      '<div class="ts-seg" role="group" aria-label="Filtrar por estado">' + [['todas', 'Todas'], ['borrador', 'Borradores'], ['publicada', 'Publicadas'], ['cerrada', 'Cerradas']].map(function (f) {
        return '<button type="button" data-filtro="' + f[0] + '" aria-pressed="' + (filtroMias === f[0]) + '">' + f[1] + ' <span>' + cuenta[f[0]] + '</span></button>';
      }).join('') + '</div>' +
      (lista.length ? '<div class="ts-tabla lc" role="table" aria-label="Tus actividades"><div class="ts-tr ts-th" role="row"><span role="columnheader">Actividad</span><span role="columnheader">Grupo</span><span role="columnheader">Entrega</span><span role="columnheader">Estado</span><span role="columnheader">Entregadas</span><span role="columnheader"><span class="sr-only">Acciones</span></span></div>' +
        lista.map(function (a) {
          var prop = !esBase(a.id); var n = a.estado === 'borrador' ? null : entregadasDe(a); var tot = destinatarios(a);
          return '<div class="ts-tr" role="row"><span role="cell" class="ts-td-tit"><a href="#/' + (prop ? 'studio/editar/' : 'studio/resultados/') + a.id + '">' + esc(a.titulo || 'Sin título') + '</a><span class="ts-meta">' + AQL.comp(a.competencia) + '<span>' + esc(a.tipo) + ' · ' + esc(a.nivel) + ' · ' + esc(a.unidad || '') + '</span>' + (prop ? '' : '<span class="ts-fuente">' + I('book-open', 13) + 'Programación del curso</span>') + '</span></span>' +
            '<span role="cell"><span class="ts-lbl">Grupo</span>' + esc(grupoNom(a.grupo)) + (a.alumnos ? '<small class="gris"> · ' + plural(a.alumnos.length, 'alumno', 'alumnos') + '</small>' : '') + '</span>' +
            '<span role="cell"><span class="ts-lbl">Entrega</span>' + (a.entrega ? AQD.fecha(a.entrega, 'corta') : '–') + '</span>' +
            '<span role="cell">' + estadoTag(a) + '</span>' +
            '<span role="cell"><span class="ts-lbl">Entregadas</span>' + (n == null ? '<span class="gris">–</span>' : '<span class="ts-mini"><span><b>' + n + '</b>/' + tot + '</span>' + AQL.barra(tot ? n / tot * 100 : 0) + '</span>') + '</span>' +
            '<span role="cell" class="ts-td-acc">' +
              (a.estado !== 'borrador' ? '<a class="lb lb-sec lb-peq" href="#/studio/resultados/' + a.id + '">' + I('chart-column', 15) + 'Resultados</a>' : '') +
              (prop ? '<a class="lb lb-fant lb-peq" href="#/studio/editar/' + a.id + '" aria-label="Editar ' + esc(a.titulo) + '">' + I('pencil', 15) + '<span class="ts-oc">Editar</span></a>' : '') +
              (META_CURSO[a.id] && META_CURSO[a.id].noDuplicable ? '' : '<button type="button" class="lb lb-fant lb-peq" data-dup="' + a.id + '" aria-label="Duplicar ' + esc(a.titulo) + '">' + I('copy', 15) + '<span class="ts-oc">Duplicar</span></button>') +
              (prop && a.estado === 'borrador' ? '<button type="button" class="lb lb-fant lb-peq ts-borrar" data-borrar="' + a.id + '" aria-label="Eliminar borrador ' + esc(a.titulo) + '">' + I('trash-2', 15) + '</button>' : '') +
            '</span></div>';
        }).join('') + '</div>'
      : '<div class="ts-vacio lc">' + I('inbox', 22) + '<p>No hay actividades con este estado.</p><a class="lb lb-sec" href="#/studio/nueva">Crear una actividad</a></div>') +
      '</section>';

    el.querySelectorAll('[data-filtro]').forEach(function (b) { b.addEventListener('click', function () { filtroMias = b.getAttribute('data-filtro'); vistaStudio(el); AQI.pinta(el); }); });
    el.querySelectorAll('[data-dup]').forEach(function (b) { b.addEventListener('click', function () { duplicaRecurso(b.getAttribute('data-dup')); }); });
    el.querySelectorAll('[data-borrar]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-borrar'); var a = propia(id);
        confirma('Eliminar borrador', '¿Seguro que quieres eliminar “' + (a.titulo || 'Sin título') + '”? Los borradores no los ha visto ningún alumno.', 'Eliminar', function () {
          AQD.guardar(function (d) { d.actividadesPropias = d.actividadesPropias.filter(function (x) { return x.id !== id; }); }, 'studio');
          if (ed && ed.id === id) ed = null;
          vistaStudio(el); AQI.pinta(el);
        }, true);
      });
    });
  }
  function duplicaRecurso(id) {
    var r = recursos().filter(function (x) { return x.id === id; })[0]; if (!r) return;
    if (r.noDuplicable) { AQD.simulado(r.noDuplicable); return; }
    var p = preguntasDeRecurso(r) || [];
    edInfo = {};
    nuevaActividad({ titulo: r.titulo + ' (copia)', descripcion: r.descripcion || '', competencia: r.competencia, tipo: r.tipo === 'Exam Preparation' ? 'Exam Preparation' : 'Practice', nivel: r.nivel, unidad: r.unidad || 'Unit 7', minutos: r.minutos || 10, preguntas: p, tematica: r.tematica, dificultad: r.dificultad, etiquetas: (r.etiquetas || []).slice() }, 'duplicar');
    edInfo.desde = r.titulo;
  }

  /* ================================================================== VISTA: studio/nueva */
  var PLANTILLAS = [
    { id: 'pl-third', banco: 'third', nombre: 'Repaso de gramática', desc: 'Diez preguntas mixtas sobre un punto gramatical, con explicación en cada una. Viene con third conditional.', n: 10 },
    { id: 'pl-quiz', banco: 'cultura', nombre: 'Quiz rápido de verdadero o falso', desc: 'Cinco afirmaciones para los primeros minutos de clase o para repasar al final.', n: 5 },
    { id: 'pl-uoe', banco: 'wf', nombre: 'Use of English Part 3', desc: 'Formación de palabras con la palabra base en mayúsculas, como en el examen.', n: 6 },
    { id: 'pl-img', banco: 'tiempo', nombre: 'Vocabulario con imágenes', desc: 'Cada pregunta lleva una ilustración. Pensada para A1 y A2.', n: 4 },
    { id: 'pl-listen', banco: 'estacion', nombre: 'Listening breve', desc: 'Frases cortas con voz generada y una pregunta de comprensión.', n: 4 },
    { id: 'pl-order', banco: null, nombre: 'Ordenar frases', desc: 'Tres frases para ordenar. Sirve para trabajar el orden de la oración en cualquier nivel.', n: 3 }
  ];
  var OBJETIVOS = {
    third: 'Third conditional', reported: 'Reported speech', passive: 'Passive voice', used: 'Used to and would', phrasal: 'Phrasal verbs for travelling', wf: 'Word formation', inversion: 'Inversion for emphasis'
  };
  function vistaNueva(el, ctx) {
    if (!AQL.esProfesor()) return sinProfesor(el);
    var modo = ctx.partes[2] || '';
    if (modo === 'cero') { nuevaActividad({ preguntas: [preguntaVacia('multiple')] }, 'cero'); return; }
    var tabs = [['', 'Cómo empezar', 'layout-dashboard'], ['plantilla', 'Plantillas', 'layers'], ['duplicar', 'Duplicar', 'copy'], ['asistente', 'Asistente', 'sparkles']];
    var html = subnav('studio/nueva') + cab('Nueva actividad', 'Elige cómo quieres empezar. Siempre acabas en el mismo editor, donde puedes cambiarlo todo antes de publicar.', '', '<a href="#/studio">Teacher Studio</a>' + I('chevron-right', 13) + 'Nueva actividad') +
      '<div class="ts-tabs" role="tablist" aria-label="Cómo empezar">' + tabs.map(function (t) {
        return '<a role="tab" href="#/studio/nueva' + (t[0] ? '/' + t[0] : '') + '" aria-selected="' + (modo === t[0]) + '">' + I(t[2], 16) + t[1] + '</a>';
      }).join('') + '</div><div class="ts-nueva" id="ts-nueva"></div>';
    el.innerHTML = html;
    var c = el.querySelector('#ts-nueva');
    if (modo === 'plantilla') return nuevaPlantilla(c);
    if (modo === 'duplicar') return nuevaDuplicar(c);
    if (modo === 'asistente') return nuevaAsistente(c);
    c.innerHTML = '<div class="ts-modos">' + [
      ['cero', 'square-pen', 'Desde cero', 'Empiezas con una pregunta en blanco y añades las que necesites: opción múltiple, completar hueco, verdadero o falso y ordenar palabras.', 'Abrir el editor'],
      ['plantilla', 'layers', 'Con una plantilla', 'Seis estructuras habituales en AQ, con preguntas de ejemplo que puedes sustituir.', 'Ver plantillas'],
      ['duplicar', 'copy', 'Duplicar una actividad', 'Copia una actividad tuya o de un compañero y adáptala a tu grupo. El original no cambia.', 'Elegir actividad'],
      ['asistente', 'sparkles', 'Con el asistente', 'Indicas nivel, objetivo y tipo de ejercicio y recibes un borrador para revisar. En la demo es una simulación con plantillas propias.', 'Abrir el asistente']
    ].map(function (m) {
      return '<a class="ts-modo lc" href="#/studio/nueva/' + m[0] + '"><span class="ts-empezar-ic">' + I(m[1], 22) + '</span><h2>' + m[2] + '</h2><p class="gris">' + m[3] + '</p><span class="ts-modo-cta">' + m[4] + I('arrow-right', 16) + '</span></a>';
    }).join('') + '</div>';
  }
  function plantillaPreguntas(p) {
    if (!p.banco) return conIds([O('I have been learning English since I was six.', 'Present perfect continuous + since + point in time.'), O('Could you tell me where the station is?', 'Indirect questions use statement word order.'), O('We are going to visit our cousins in York.', 'Subject + be going to + infinitive.')]);
    return conIds(BANCOS[p.banco].q.slice(0, p.n));
  }
  function nuevaPlantilla(c) {
    c.innerHTML = '<div class="ts-plantillas">' + PLANTILLAS.map(function (p) {
      var qs = plantillaPreguntas(p); var t = tiposDe(qs);
      return '<article class="ts-plantilla lc"><div class="ts-plantilla-cab"><h2>' + esc(p.nombre) + '</h2><span class="lt">' + plural(qs.length, 'pregunta', 'preguntas') + '</span></div>' +
        '<p class="gris">' + esc(p.desc) + '</p><ul class="ts-tipos-lista">' + t.map(function (x) { return '<li>' + I(TIPOS[x].i, 14) + TIPOS[x].t + '</li>'; }).join('') + (qs.some(function (q) { return q.imagen; }) ? '<li>' + I('image', 14) + 'Imágenes</li>' : '') + (qs.some(function (q) { return q.audio; }) ? '<li>' + I('volume-2', 14) + 'Audio</li>' : '') + '</ul>' +
        '<p class="ts-ejemplo"><span>Ejemplo</span>' + esc(qs[0].tipo === 'ordenar' ? qs[0].correctas[0] : qs[0].enunciado) + '</p>' +
        '<div class="fila"><button type="button" class="lb lb-osc lb-peq" data-pl="' + p.id + '">Usar plantilla</button><button type="button" class="lb lb-fant lb-peq" data-plv="' + p.id + '">' + I('eye', 15) + 'Previsualizar</button></div></article>';
    }).join('') + '</div>';
    c.querySelectorAll('[data-pl]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = PLANTILLAS.filter(function (x) { return x.id === b.getAttribute('data-pl'); })[0]; var bk = p.banco ? BANCOS[p.banco] : null;
        nuevaActividad({ titulo: bk ? bk.titulo : 'Word order practice', descripcion: p.desc, competencia: bk ? bk.comp : 'grammar', nivel: bk ? bk.nivel : AQD.grupo(grupoPorDefecto()).nivel, preguntas: plantillaPreguntas(p) }, 'plantilla');
      });
    });
    c.querySelectorAll('[data-plv]').forEach(function (b) {
      b.addEventListener('click', function () { var p = PLANTILLAS.filter(function (x) { return x.id === b.getAttribute('data-plv'); })[0]; previsualiza({ titulo: p.nombre, preguntas: plantillaPreguntas(p) }, b); });
    });
  }
  function nuevaDuplicar(c) {
    var q = '';
    function pinta() {
      var lista = recursos().filter(function (r) { return !q || norm(r.titulo + ' ' + r.tematica + ' ' + nombreProf(r.autor) + ' ' + r.nivel).indexOf(norm(q)) > -1; });
      c.querySelector('#ts-dup-lista').innerHTML = lista.length ? lista.map(function (r) {
        return '<li><div><b>' + esc(r.titulo) + '</b><span class="ts-meta">' + AQL.comp(r.competencia) + '<span>' + esc(r.nivel) + ' · ' + esc(r.unidad || '') + ' · ' + esc(nombreProf(r.autor)) + ' · ' + plural(r.npreg || 0, 'pregunta', 'preguntas') + '</span></span></div>' +
          (r.noDuplicable ? '<span class="ts-nodup">' + I('info', 14) + esc(r.noDuplicable) + '</span>' : '<button type="button" class="lb lb-sec lb-peq" data-dup="' + r.id + '">' + I('copy', 15) + 'Duplicar y editar</button>') + '</li>';
      }).join('') : '<li class="ts-vacio-l">' + I('search', 18) + 'No hay actividades con “' + esc(q) + '”.</li>';
      AQI.pinta(c);
      c.querySelectorAll('[data-dup]').forEach(function (b) { b.addEventListener('click', function () { duplicaRecurso(b.getAttribute('data-dup')); }); });
    }
    c.innerHTML = '<div class="lc ts-dup"><div class="ts-buscar">' + I('search', 17) + '<input type="search" id="ts-dup-q" placeholder="Busca por título, temática, profesora o nivel" aria-label="Buscar actividad para duplicar"></div><ul class="ts-dup-lista" id="ts-dup-lista"></ul></div>';
    c.querySelector('#ts-dup-q').addEventListener('input', function (e) { q = e.target.value; pinta(); });
    pinta();
  }
  function nuevaAsistente(c) {
    var g = AQD.grupo(grupoPorDefecto());
    c.innerHTML = '<div class="ts-asis">' +
      '<form class="lc lc-pad ts-asis-form" id="ts-asis" novalidate>' +
        '<div class="ts-asis-cab"><h2>Preparar un borrador</h2>' + AQL.sim('Borrador simulado: en la demo no hay conexión con un modelo de IA') + '</div>' +
        '<div class="ts-grid2">' +
          campoSel('ts-a-nivel', 'Nivel', NIVELES.slice(2).map(function (n) { return [n, n]; }), g ? g.nivel : 'B2') +
          campoSel('ts-a-obj', 'Objetivo de aprendizaje', Object.keys(OBJETIVOS).map(function (k) { return [k, OBJETIVOS[k]]; }), 'third') +
          '<div class="lf"><label for="ts-a-tema">Temática</label><input id="ts-a-tema" value="Viajes y decisiones" maxlength="60"><span class="ayuda">Se usa en la descripción. El contenido de la demo sale de plantillas.</span></div>' +
          campoSel('ts-a-tipo', 'Tipo de ejercicio', [['mixto', 'Mixto'], ['multiple', 'Opción múltiple'], ['hueco', 'Completar hueco'], ['verdadero', 'Verdadero o falso'], ['ordenar', 'Ordenar palabras']], 'mixto') +
          '<div class="lf"><label for="ts-a-n">Número de preguntas</label><input id="ts-a-n" type="number" min="3" max="10" value="6"></div>' +
          '<div class="lf"><span class="et" id="ts-a-dif-l">Dificultad</span><div class="ts-seg ts-seg-c" role="group" aria-labelledby="ts-a-dif-l">' + ['básica', 'media', 'alta'].map(function (d) { return '<button type="button" data-dif="' + d + '" aria-pressed="' + (d === 'media') + '">' + DIFIC[d] + '</button>'; }).join('') + '</div></div>' +
        '</div>' +
        '<div class="ts-asis-pie"><button type="submit" class="lb lb-osc" id="ts-a-ir">' + I('sparkles', 17) + 'Preparar borrador</button><p class="peq gris" id="ts-a-estado" aria-live="polite"></p></div>' +
      '</form>' +
      '<aside class="ts-asis-nota"><h3>' + I('info', 16) + 'Cómo funcionaría</h3><ul>' +
        '<li>El asistente propone preguntas, respuestas y explicaciones a partir de lo que indicas.</li>' +
        '<li>El borrador se abre en el editor y no lo ve ningún alumno hasta que lo revisas y lo publicas tú.</li>' +
        '<li>También podría preparar borradores de explicaciones, actividades de refuerzo o comentarios para informes, siempre para que el profesor los revise.</li>' +
        '<li>No sustituye el criterio del profesorado. Lo que llega a los alumnos lo decide quien da la clase.</li>' +
      '</ul><p class="peq gris">En la demo el borrador sale de plantillas escritas por nosotros. En producción se conectaría a un modelo de IA con las garantías de protección de datos que acordemos con AQ.</p></aside>' +
    '</div>';
    var dif = 'media';
    c.querySelectorAll('[data-dif]').forEach(function (b) { b.addEventListener('click', function () { dif = b.getAttribute('data-dif'); c.querySelectorAll('[data-dif]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); });
    c.querySelector('#ts-asis').addEventListener('submit', function (e) {
      e.preventDefault();
      var nivel = c.querySelector('#ts-a-nivel').value, obj = c.querySelector('#ts-a-obj').value, tema = c.querySelector('#ts-a-tema').value.trim();
      var tipo = c.querySelector('#ts-a-tipo').value, n = Math.max(3, Math.min(10, parseInt(c.querySelector('#ts-a-n').value, 10) || 6));
      var btn = c.querySelector('#ts-a-ir'); var est = c.querySelector('#ts-a-estado');
      btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.innerHTML = '<span class="ts-giro" aria-hidden="true"></span>Preparando…';
      est.textContent = 'Preparando ' + n + ' preguntas de ' + OBJETIVOS[obj] + ' para ' + nivel + '…';
      setTimeout(function () {
        var bk = BANCOS[obj]; var base = bk.q.slice();
        if (dif === 'básica') base.reverse();
        var elegidas = tipo === 'mixto' ? base : base.filter(function (q) { return q.tipo === tipo; }).concat(base.filter(function (q) { return q.tipo !== tipo; }));
        elegidas = elegidas.slice(0, n);
        var aviso = elegidas.length < n ? elegidas.length : null;
        edInfo = {};
        nuevaActividad({ titulo: bk.titulo, descripcion: OBJETIVOS[obj] + '. Choose or write the correct answer and read the explanation after each question.', competencia: bk.comp, nivel: nivel, preguntas: conIds(elegidas), tematica: tema, dificultad: dif }, 'asistente');
        edInfo.asisFaltan = aviso;
      }, document.documentElement.classList.contains('sin-animaciones') ? 300 : 1400);
    });
  }
  function campoSel(id, et, ops, val) {
    return '<div class="lf"><label for="' + id + '">' + et + '</label><select id="' + id + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }

  /* ================================================================== VISTA: studio/editar/<id> */
  function vistaEditar(el, ctx) {
    if (!AQL.esProfesor()) return sinProfesor(el);
    var id = ctx.partes[2];
    if (!ed || ed.id !== id) {
      var p = propia(id);
      if (p) { ed = clona(p); edInfo = { origen: 'existente', revisado: true, sucio: false, guardada: null, exito: null }; }
      else if (esBase(id)) {
        var b = AQD.actividad(id);
        el.innerHTML = subnav('studio') + '<div class="ts-vacio lc">' + I('book-open', 22) + '<h2>“' + esc(b.titulo) + '” es de la programación del curso</h2><p class="gris">Para cambiarla, duplícala. Tu copia se guarda en Teacher Studio y el original sigue igual para el resto de grupos.</p><div class="fila"><a class="lb lb-sec" href="#/studio/resultados/' + id + '">Ver resultados</a>' + (META_CURSO[id] && META_CURSO[id].noDuplicable ? '' : '<button class="lb lb-osc" type="button" id="ts-dupb">' + I('copy', 16) + 'Duplicar y editar</button>') + '</div></div>';
        var d = el.querySelector('#ts-dupb'); if (d) d.addEventListener('click', function () { duplicaRecurso(id); });
        return;
      } else {
        el.innerHTML = subnav('studio') + '<div class="ts-vacio lc">' + I('circle-help', 22) + '<h2>No encontramos esta actividad</h2><p class="gris">Puede que no llegaras a guardarla o que se hayan restablecido los datos de la demo.</p><a class="lb lb-osc" href="#/studio">Volver a Teacher Studio</a></div>';
        return;
      }
    }
    if (edInfo.exito) return pintaExito(el);
    pintaEditor(el);
  }

  function pintaEditor(el) {
    var a = ed; var prev = propia(a.id); var publicada = prev && prev.estado === 'publicada';
    var gs = misGrupos(); if (!gs.some(function (g) { return g.id === a.grupo; })) gs = gs.concat([AQD.grupo(a.grupo)]).filter(Boolean);
    var als = AQD.alumnosDe(a.grupo);
    var pts = a.preguntas.reduce(function (s, q) { return s + (parseInt(q.puntos, 10) || 1); }, 0);
    var estadoTxt = publicada ? AQL.tag('Publicada · versión ' + prev.version, 'ok') : prev ? AQL.tag('Borrador guardado', 'aviso', 'save') : AQL.tag('Sin guardar', 'aviso', 'pen-line');
    var historia = st().versiones[a.id] || [];

    el.innerHTML = subnav('studio') +
      '<div class="ts-ed">' +
      '<header class="ts-ed-cab"><p class="ts-migas"><a href="#/studio">Teacher Studio</a>' + I('chevron-right', 13) + (prev ? 'Editar actividad' : 'Nueva actividad') + '</p>' +
        '<div class="ts-ed-tit"><label class="sr-only" for="ts-titulo">Título de la actividad</label><input id="ts-titulo" data-k="titulo" value="' + esc(a.titulo) + '" placeholder="Título de la actividad (en inglés, como lo verán los alumnos)" maxlength="90" autocomplete="off">' +
        '<div class="ts-ed-estado"><span id="ts-estado">' + estadoTxt + '</span><span class="peq gris" id="ts-sucio" aria-live="polite">' + (edInfo.sucio ? 'Cambios sin guardar' : edInfo.guardada ? 'Guardado a las ' + edInfo.guardada : '') + '</span></div></div>' +
      '</header>' +
      (edInfo.origen === 'asistente' ? '<div class="ts-banda ts-banda-asis" role="note">' + I('sparkles', 18) + '<div><b>Borrador del asistente</b><p>Revisa cada pregunta, sus respuestas y las explicaciones. Cambia lo que no encaje con tu grupo: no se publica nada hasta que lo apruebes.' + (edInfo.asisFaltan ? ' Para este tipo de ejercicio solo había ' + edInfo.asisFaltan + ' preguntas de ejemplo.' : '') + '</p></div>' + AQL.sim('Borrador simulado: en la demo no hay conexión con un modelo de IA') + '</div>' : '') +
      (publicada ? '<div class="ts-banda" role="note">' + I('info', 18) + '<div><b>Esta actividad ya está publicada</b><p>Si guardas cambios se crea la versión ' + (prev.version + 1) + '. Los alumnos que ya la han entregado conservan su resultado.</p></div></div>' : '') +
      '<div class="ts-ed-cuerpo">' +
        '<div class="ts-ed-main">' +
          '<section class="ts-bloque lc" aria-labelledby="ts-det-t"><h2 id="ts-det-t">Detalles</h2>' +
            '<div class="lf"><label for="ts-desc">Instrucciones para el alumno</label><textarea id="ts-desc" data-k="descripcion" rows="2" maxlength="240" placeholder="Por ejemplo: Choose the correct option. Read the explanation after each answer.">' + esc(a.descripcion) + '</textarea></div>' +
            '<div class="ts-grid4">' +
              campoSel('ts-comp', 'Competencia', Object.keys(AQL.COMP).map(function (k) { return [k, AQL.COMP[k].t]; }), a.competencia).replace('<select ', '<select data-k="competencia" ') +
              campoSel('ts-tipo', 'Sección', [['Practice', 'Practice'], ['Exam Preparation', 'Exam Preparation']], a.tipo).replace('<select ', '<select data-k="tipo" ') +
              campoSel('ts-nivel', 'Nivel', NIVELES.map(function (n) { return [n, n]; }), a.nivel).replace('<select ', '<select data-k="nivel" ') +
              campoSel('ts-unidad', 'Unidad', UNIDADES.map(function (n) { return [n, n]; }), a.unidad).replace('<select ', '<select data-k="unidad" ') +
            '</div>' +
          '</section>' +
          '<section class="ts-pregs" aria-labelledby="ts-preg-t"><div class="ts-pregs-cab"><h2 id="ts-preg-t">Preguntas <span class="gris">' + a.preguntas.length + '</span></h2><span class="peq gris">' + plural(pts, 'punto', 'puntos') + ' en total</span></div>' +
            '<div id="ts-lista">' + a.preguntas.map(pintaPregunta).join('') + '</div>' +
            '<div class="ts-anadir" id="ts-anadir" tabindex="-1"><span class="peq"><b>Añadir pregunta</b></span><div class="ts-anadir-b">' + ['multiple', 'hueco', 'verdadero', 'ordenar'].map(function (t) { return '<button type="button" class="lb lb-sec lb-peq" data-anadir="' + t + '">' + I(TIPOS[t].i, 15) + TIPOS[t].t + '</button>'; }).join('') + '</div></div>' +
          '</section>' +
        '</div>' +
        '<aside class="ts-ed-lado"><div class="ts-lado-in lc">' +
          '<h2>Asignación</h2>' +
          '<div class="lf"><label for="ts-grupo">Grupo</label><select id="ts-grupo">' + gs.map(function (g) { return '<option value="' + g.id + '"' + (g.id === a.grupo ? ' selected' : '') + '>' + esc(g.nombre) + ' · ' + esc(g.nivel) + '</option>'; }).join('') + '</select></div>' +
          '<fieldset class="ts-dest" id="ts-dest" tabindex="-1"><legend class="et">Para quién</legend>' +
            '<label class="ts-radio"><input type="radio" name="ts-dest" value="todos"' + (!a.alumnos ? ' checked' : '') + '><span>Todo el grupo <small class="gris">(' + als.length + ')</small></span></label>' +
            '<label class="ts-radio"><input type="radio" name="ts-dest" value="algunos"' + (a.alumnos ? ' checked' : '') + '><span>Alumnos concretos</span></label>' +
            (a.alumnos ? '<div class="ts-alumnos">' + als.map(function (x) { return '<label class="ts-check"><input type="checkbox" data-al="' + x.id + '"' + (a.alumnos.indexOf(x.id) > -1 ? ' checked' : '') + '><span>' + esc(x.nombre) + '</span></label>'; }).join('') + '</div>' : '') +
          '</fieldset>' +
          '<div class="ts-grid2 ts-grid2-c"><div class="lf"><label for="ts-entrega">Entrega</label><input type="date" id="ts-entrega" value="' + esc(a.entrega) + '" min="' + HOY() + '"></div>' +
          '<div class="lf"><label for="ts-min">Minutos</label><input type="number" id="ts-min" data-k="minutos" min="2" max="90" value="' + esc(a.minutos) + '"></div></div>' +
          '<p class="ts-resumen peq">' + I('target', 15) + '<span>' + plural(a.preguntas.length, 'pregunta', 'preguntas') + ' · ' + plural(pts, 'punto', 'puntos') + ' · la nota se calcula sobre 10</span></p>' +
          (edInfo.origen === 'asistente' ? '<label class="ts-check ts-revisado"><input type="checkbox" id="ts-revisado"' + (edInfo.revisado ? ' checked' : '') + '><span>He revisado el borrador y lo apruebo para mis alumnos</span></label>' : '') +
          '<div class="ts-errores" id="ts-errores" role="alert" aria-live="assertive"></div>' +
          '<div class="ts-lado-acc">' +
            '<button type="button" class="lb lb-pri" id="ts-publicar">' + I('send', 16) + (publicada ? 'Guardar cambios' : 'Publicar y asignar') + '</button>' +
            (publicada ? '' : '<button type="button" class="lb lb-sec" id="ts-guardar">' + I('save', 16) + 'Guardar borrador</button>') +
            '<button type="button" class="lb lb-fant" id="ts-prev">' + I('eye', 16) + 'Previsualizar como alumno</button>' +
          '</div>' +
          (historia.length ? '<details class="ts-hist"><summary>' + I('history', 15) + 'Historial de versiones</summary><ol>' + historia.map(function (h) { return '<li><b>v' + h.v + '</b> · ' + AQD.fecha(h.fecha, 'corta') + (h.hora ? ', ' + h.hora : '') + ' · ' + esc(cortoProf(h.autor)) + '<br><span class="gris">' + esc(h.nota) + '</span></li>'; }).join('') + '</ol></details>' : '') +
          (prev && prev.estado === 'publicada' ? '<a class="ts-enlace" href="#/studio/resultados/' + a.id + '">' + I('chart-column', 15) + 'Ver resultados</a>' : '') +
        '</div></aside>' +
      '</div></div>';
    AQI.pinta(el);
    conectaEditor(el);
  }

  function pintaPregunta(q, i) {
    var t = q.tipo; var tot = ed.preguntas.length;
    var cuerpo = '';
    if (t !== 'ordenar') cuerpo += '<div class="lf"><label for="ts-e-' + i + '">Enunciado</label>' +
      '<input id="ts-e-' + i + '" data-q="' + i + '" data-f="enunciado" value="' + esc(q.enunciado) + '" placeholder="' + (t === 'hueco' ? 'If I ___ (know), I would have told you.' : t === 'verdadero' ? 'Escribe una afirmación en inglés' : 'Escribe la pregunta en inglés') + '" autocomplete="off">' +
      (t === 'hueco' ? '<span class="ayuda">Escribe tres guiones bajos (___) donde va el hueco. Entre paréntesis puedes dar la palabra base.</span>' : '') + '</div>';
    if (t === 'multiple') {
      cuerpo += '<div class="ts-ops"><span class="et">Opciones <small class="gris">· marca la correcta (puede haber más de una)</small></span>' + q.opciones.map(function (o, k) {
        var ok = o && q.correctas.indexOf(o) > -1;
        return '<div class="ts-op' + (ok ? ' es-ok' : '') + '"><button type="button" class="ts-op-ok" data-q="' + i + '" data-opok="' + k + '" aria-pressed="' + ok + '" aria-label="Opción ' + String.fromCharCode(65 + k) + ' correcta">' + I(ok ? 'circle-check' : 'circle', 18) + '</button>' +
          '<label class="sr-only" for="ts-o-' + i + '-' + k + '">Opción ' + String.fromCharCode(65 + k) + '</label><input id="ts-o-' + i + '-' + k + '" data-q="' + i + '" data-op="' + k + '" value="' + esc(o) + '" placeholder="Opción ' + String.fromCharCode(65 + k) + '" autocomplete="off">' +
          (q.opciones.length > 2 ? '<button type="button" class="ts-ic-b" data-q="' + i + '" data-opdel="' + k + '" aria-label="Quitar opción ' + String.fromCharCode(65 + k) + '">' + I('x', 16) + '</button>' : '') + '</div>';
      }).join('') + (q.opciones.length < 6 ? '<button type="button" class="ts-mas" data-q="' + i + '" data-opadd="1">' + I('plus', 15) + 'Añadir opción</button>' : '') + '</div>';
    }
    if (t === 'hueco') {
      cuerpo += '<div class="ts-ops"><span class="et">Respuestas válidas <small class="gris">· no distingue mayúsculas ni espacios de más</small></span>' + q.correctas.map(function (c, k) {
        return '<div class="ts-op"><span class="ts-op-lbl">' + (k === 0 ? 'Principal' : 'Alternativa') + '</span><label class="sr-only" for="ts-c-' + i + '-' + k + '">' + (k === 0 ? 'Respuesta principal' : 'Respuesta alternativa ' + k) + '</label><input id="ts-c-' + i + '-' + k + '" data-q="' + i + '" data-cor="' + k + '" value="' + esc(c) + '" placeholder="' + (k === 0 ? "wouldn't have got" : 'would not have got') + '" autocomplete="off">' +
          (q.correctas.length > 1 ? '<button type="button" class="ts-ic-b" data-q="' + i + '" data-cordel="' + k + '" aria-label="Quitar respuesta ' + (k + 1) + '">' + I('x', 16) + '</button>' : '') + '</div>';
      }).join('') + '<button type="button" class="ts-mas" data-q="' + i + '" data-coradd="1">' + I('plus', 15) + 'Añadir respuesta alternativa</button></div>';
    }
    if (t === 'verdadero') {
      cuerpo += '<div class="ts-ops"><span class="et" id="ts-vf-' + i + '">La afirmación es</span><div class="ts-seg" role="group" aria-labelledby="ts-vf-' + i + '">' + [['True', 'Verdadera (True)'], ['False', 'Falsa (False)']].map(function (v) {
        return '<button type="button" data-q="' + i + '" data-vf="' + v[0] + '" aria-pressed="' + (q.correctas[0] === v[0]) + '">' + I(v[0] === 'True' ? 'circle-check' : 'circle-x', 15) + v[1] + '</button>';
      }).join('') + '</div></div>';
    }
    if (t === 'ordenar') {
      var w = palabras(q.correctas[0]); var mez = q.opciones && q.opciones.length === w.length ? q.opciones : mezcla(w);
      cuerpo += '<div class="lf"><label for="ts-c-' + i + '-0">Frase correcta</label><input id="ts-c-' + i + '-0" data-q="' + i + '" data-cor="0" value="' + esc(q.correctas[0] || '') + '" placeholder="If they had revised more, they would have passed." autocomplete="off"><span class="ayuda">El alumno recibe las palabras desordenadas y las coloca en orden.</span></div>' +
        (w.length ? '<div class="ts-orden"><span class="et">Así las verá el alumno</span><div class="ts-fichas" id="ts-fichas-' + i + '">' + mez.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div><button type="button" class="ts-mas" data-q="' + i + '" data-remez="1">' + I('shuffle', 15) + 'Volver a mezclar</button></div>' : '') +
        '<div class="ts-ops"><span class="et">Otros órdenes válidos <small class="gris">· opcional</small></span>' + q.correctas.slice(1).map(function (c, k) {
          return '<div class="ts-op"><label class="sr-only" for="ts-c-' + i + '-' + (k + 1) + '">Orden alternativo ' + (k + 1) + '</label><input id="ts-c-' + i + '-' + (k + 1) + '" data-q="' + i + '" data-cor="' + (k + 1) + '" value="' + esc(c) + '" autocomplete="off"><button type="button" class="ts-ic-b" data-q="' + i + '" data-cordel="' + (k + 1) + '" aria-label="Quitar orden alternativo ' + (k + 1) + '">' + I('x', 16) + '</button></div>';
        }).join('') + '<button type="button" class="ts-mas" data-q="' + i + '" data-coradd="1">' + I('plus', 15) + 'Añadir otro orden válido</button></div>';
    }
    // Imagen y audio
    cuerpo += '<div class="ts-media">' +
      (q.imagen ? '<figure class="ts-img"><img src="' + esc(q.imagen) + '" alt="' + esc(q.imagenAlt || '') + '"><figcaption><span class="peq">' + esc(q.imagenAlt || 'Imagen') + '</span><button type="button" class="ts-ic-b" data-q="' + i + '" data-imgdel="1" aria-label="Quitar imagen">' + I('trash-2', 15) + '</button></figcaption></figure>' : '') +
      (q.audio ? '<div class="ts-audio"><button type="button" class="ts-ic-b ts-play" data-q="' + i + '" data-oir="1" aria-label="Escuchar el audio">' + I('volume-2', 17) + '</button><div class="lf"><label for="ts-au-' + i + '">Texto del audio <span class="sim">' + I('info', 11) + 'Voz generada por el navegador</span></label><input id="ts-au-' + i + '" data-q="' + i + '" data-f="audio" value="' + esc(q.audio.texto) + '" autocomplete="off"></div><button type="button" class="ts-ic-b" data-q="' + i + '" data-audel="1" aria-label="Quitar audio">' + I('trash-2', 15) + '</button></div>' : '') +
      '<div class="ts-media-b">' + (q.imagen ? '' : '<button type="button" class="ts-mas" data-q="' + i + '" data-img="1" aria-expanded="false">' + I('image', 15) + 'Añadir imagen</button>') + (q.audio ? '' : '<button type="button" class="ts-mas" data-q="' + i + '" data-au="1">' + I('volume-2', 15) + 'Añadir audio</button>') + '</div>' +
      '<div class="ts-galeria" id="ts-gal-' + i + '" hidden><p class="peq"><b>Imágenes de muestra de la demo</b> ' + AQL.sim('Subida simulada') + '</p><div class="ts-gal-l">' + Object.keys(ILUS).map(function (k) { return '<button type="button" data-q="' + i + '" data-ilus="' + k + '"><img src="' + ilusUri(k) + '" alt=""><span>' + esc(ILUS[k].alt) + '</span></button>'; }).join('') + '</div>' +
        '<label class="ts-subir"><input type="file" accept="image/*" data-q="' + i + '" data-file="1">' + I('folder-open', 15) + 'Subir desde el ordenador</label><span class="ayuda">En la demo la imagen se queda en este navegador. En producción se guardaría en el almacenamiento de AQ.</span></div>' +
    '</div>' +
    '<div class="lf"><label for="ts-x-' + i + '">Explicación <small class="gris">· la ve el alumno al corregir</small></label><textarea id="ts-x-' + i + '" data-q="' + i + '" data-f="explicacion" rows="2" placeholder="Explain the rule in one or two sentences.">' + esc(q.explicacion) + '</textarea></div>';

    return '<article class="ts-q lc" id="ts-q-' + i + '" tabindex="-1" aria-label="Pregunta ' + (i + 1) + '">' +
      '<header class="ts-q-cab"><span class="ts-q-n">' + (i + 1) + '</span>' +
        '<div class="ts-q-tipos" role="group" aria-label="Tipo de la pregunta ' + (i + 1) + '">' + ['multiple', 'hueco', 'verdadero', 'ordenar'].map(function (x) { return '<button type="button" data-q="' + i + '" data-tipo="' + x + '" aria-pressed="' + (x === t) + '" title="' + TIPOS[x].t + '" aria-label="' + TIPOS[x].t + '">' + I(TIPOS[x].i, 15) + '<span>' + TIPOS[x].t + '</span></button>'; }).join('') + '</div>' +
        '<div class="ts-q-herr"><label class="ts-pts"><span>Puntos</span><input type="number" min="1" max="10" data-q="' + i + '" data-f="puntos" value="' + esc(q.puntos || 1) + '" aria-label="Puntos de la pregunta ' + (i + 1) + '"></label>' +
          '<button type="button" class="ts-ic-b" data-q="' + i + '" data-mover="-1" aria-label="Subir pregunta ' + (i + 1) + '"' + (i === 0 ? ' disabled' : '') + '>' + I('chevron-left', 16).replace('<svg', '<svg style="transform:rotate(90deg)"') + '</button>' +
          '<button type="button" class="ts-ic-b" data-q="' + i + '" data-mover="1" aria-label="Bajar pregunta ' + (i + 1) + '"' + (i === tot - 1 ? ' disabled' : '') + '>' + I('chevron-down', 16) + '</button>' +
          '<button type="button" class="ts-ic-b" data-q="' + i + '" data-qdup="1" aria-label="Duplicar pregunta ' + (i + 1) + '">' + I('copy', 15) + '</button>' +
          '<button type="button" class="ts-ic-b" data-q="' + i + '" data-qdel="1" aria-label="Eliminar pregunta ' + (i + 1) + '">' + I('trash-2', 15) + '</button>' +
        '</div></header>' +
      '<div class="ts-q-cuerpo">' + cuerpo + '</div></article>';
  }

  function sucio(el) { edInfo.sucio = true; var s = el.querySelector('#ts-sucio'); if (s) s.textContent = 'Cambios sin guardar'; }
  function conectaEditor(el) {
    var rep = function (foco) { pintaEditor(el); if (foco) { var f = el.querySelector(foco); if (f) f.focus(); } };
    // Campos de la actividad
    el.querySelectorAll('[data-k]').forEach(function (inp) {
      inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', function () { ed[inp.getAttribute('data-k')] = inp.value; sucio(el); });
    });
    el.querySelector('#ts-grupo').addEventListener('change', function (e) { ed.grupo = e.target.value; ed.alumnos = null; var g = AQD.grupo(ed.grupo); if (g) ed.nivel = g.nivel; sucio(el); rep('#ts-grupo'); });
    el.querySelector('#ts-entrega').addEventListener('change', function (e) { ed.entrega = e.target.value; sucio(el); });
    el.querySelectorAll('input[name="ts-dest"]').forEach(function (r) { r.addEventListener('change', function () { ed.alumnos = r.value === 'todos' ? null : []; sucio(el); rep('input[name="ts-dest"][value="' + r.value + '"]'); }); });
    el.querySelectorAll('[data-al]').forEach(function (c) { c.addEventListener('change', function () { var id = c.getAttribute('data-al'); ed.alumnos = (ed.alumnos || []).filter(function (x) { return x !== id; }); if (c.checked) ed.alumnos.push(id); sucio(el); }); });
    var rv = el.querySelector('#ts-revisado'); if (rv) rv.addEventListener('change', function () { edInfo.revisado = rv.checked; });

    // Preguntas (delegación)
    var lista = el.querySelector('#ts-lista');
    lista.addEventListener('input', function (e) {
      var t = e.target; var i = t.getAttribute('data-q'); if (i == null) return; var q = ed.preguntas[+i]; if (!q) return;
      if (t.getAttribute('data-f') === 'audio') q.audio = { texto: t.value };
      else if (t.getAttribute('data-f')) q[t.getAttribute('data-f')] = t.value;
      else if (t.hasAttribute('data-op')) {
        var k = +t.getAttribute('data-op'); var old = q.opciones[k]; q.opciones[k] = t.value;
        var p = q.correctas.indexOf(old); if (p > -1 && old) q.correctas[p] = t.value;
      } else if (t.hasAttribute('data-cor')) {
        q.correctas[+t.getAttribute('data-cor')] = t.value;
        if (q.tipo === 'ordenar' && t.getAttribute('data-cor') === '0') {
          q.opciones = mezcla(palabras(t.value)); var f = el.querySelector('#ts-fichas-' + i);
          if (f) f.innerHTML = q.opciones.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
        }
      }
      sucio(el);
    });
    lista.addEventListener('change', function (e) {
      var t = e.target;
      if (t.getAttribute('data-f') === 'puntos') { rep(); return; }
      if (t.hasAttribute('data-cor') && ed.preguntas[+t.getAttribute('data-q')].tipo === 'ordenar' && t.getAttribute('data-cor') === '0') { rep('#' + t.id); return; }
      if (t.hasAttribute('data-file')) {
        var f = t.files && t.files[0]; var i = +t.getAttribute('data-q'); if (!f) return;
        if (!/^image\//.test(f.type)) { AQD.simulado('Ese archivo no es una imagen.'); return; }
        if (f.size > 400 * 1024) { AQD.simulado('En la demo solo se admiten imágenes de hasta 400 KB.'); return; }
        var fr = new FileReader(); fr.onload = function () { ed.preguntas[i].imagen = fr.result; ed.preguntas[i].imagenAlt = f.name.replace(/\.[a-z0-9]+$/i, ''); sucio(el); rep('#ts-q-' + i); };
        fr.readAsDataURL(f);
      }
    });
    lista.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !lista.contains(b)) return;
      var i = +b.getAttribute('data-q'); var q = ed.preguntas[i]; if (!q) return;
      if (b.hasAttribute('data-tipo')) { ed.preguntas[i] = cambiaTipo(q, b.getAttribute('data-tipo')); sucio(el); rep('#ts-q-' + i + ' [data-tipo="' + b.getAttribute('data-tipo') + '"]'); }
      else if (b.hasAttribute('data-opok')) { var o = q.opciones[+b.getAttribute('data-opok')]; if (!o || !o.trim()) { var inp = el.querySelector('#ts-o-' + i + '-' + b.getAttribute('data-opok')); if (inp) inp.focus(); return; } var p = q.correctas.indexOf(o); if (p > -1) q.correctas.splice(p, 1); else q.correctas.push(o); sucio(el); rep('[data-q="' + i + '"][data-opok="' + b.getAttribute('data-opok') + '"]'); }
      else if (b.hasAttribute('data-opdel')) { var d = q.opciones.splice(+b.getAttribute('data-opdel'), 1)[0]; q.correctas = q.correctas.filter(function (c) { return c !== d; }); sucio(el); rep('#ts-q-' + i); }
      else if (b.hasAttribute('data-opadd')) { q.opciones.push(''); sucio(el); rep('#ts-o-' + i + '-' + (q.opciones.length - 1)); }
      else if (b.hasAttribute('data-coradd')) { q.correctas.push(''); sucio(el); rep('#ts-c-' + i + '-' + (q.correctas.length - 1)); }
      else if (b.hasAttribute('data-cordel')) { q.correctas.splice(+b.getAttribute('data-cordel'), 1); sucio(el); rep('#ts-q-' + i); }
      else if (b.hasAttribute('data-vf')) { q.correctas = [b.getAttribute('data-vf')]; sucio(el); rep('[data-q="' + i + '"][data-vf="' + b.getAttribute('data-vf') + '"]'); }
      else if (b.hasAttribute('data-remez')) { q.opciones = mezcla(palabras(q.correctas[0]), true); sucio(el); rep('[data-q="' + i + '"][data-remez]'); }
      else if (b.hasAttribute('data-mover')) { var dst = i + (+b.getAttribute('data-mover')); if (dst < 0 || dst >= ed.preguntas.length) return; ed.preguntas.splice(dst, 0, ed.preguntas.splice(i, 1)[0]); sucio(el); rep('#ts-q-' + dst); }
      else if (b.hasAttribute('data-qdup')) { var c = clona(q); c.id = 'p' + Date.now().toString(36); ed.preguntas.splice(i + 1, 0, c); sucio(el); rep('#ts-q-' + (i + 1)); }
      else if (b.hasAttribute('data-qdel')) {
        confirma('Eliminar pregunta', '¿Quieres eliminar la pregunta ' + (i + 1) + '? Puedes deshacerlo volviendo a añadirla, pero se perderá lo que hayas escrito.', 'Eliminar', function () { ed.preguntas.splice(i, 1); sucio(el); rep(ed.preguntas.length ? '#ts-q-' + Math.max(0, i - 1) : '#ts-anadir'); }, true);
      }
      else if (b.hasAttribute('data-img')) { var g = el.querySelector('#ts-gal-' + i); g.hidden = !g.hidden; b.setAttribute('aria-expanded', !g.hidden); if (!g.hidden) g.querySelector('button').focus(); }
      else if (b.hasAttribute('data-ilus')) { var k = b.getAttribute('data-ilus'); q.imagen = ilusUri(k); q.imagenAlt = ILUS[k].alt; sucio(el); rep('#ts-q-' + i); }
      else if (b.hasAttribute('data-imgdel')) { delete q.imagen; delete q.imagenAlt; sucio(el); rep('#ts-q-' + i); }
      else if (b.hasAttribute('data-au')) { q.audio = { texto: q.tipo === 'ordenar' ? (q.correctas[0] || '') : (q.enunciado || '').replace(/___/g, '...') }; sucio(el); rep('#ts-au-' + i); }
      else if (b.hasAttribute('data-audel')) { delete q.audio; sucio(el); rep('#ts-q-' + i); }
      else if (b.hasAttribute('data-oir')) { if (q.audio && q.audio.texto) habla(q.audio.texto); }
    });
    el.querySelectorAll('[data-anadir]').forEach(function (b) { b.addEventListener('click', function () { ed.preguntas.push(preguntaVacia(b.getAttribute('data-anadir'))); sucio(el); rep(); var n = ed.preguntas.length - 1; var f = el.querySelector('#ts-e-' + n) || el.querySelector('#ts-c-' + n + '-0'); if (f) { f.focus(); f.scrollIntoView({ block: 'center' }); } }); });

    // Acciones
    var errores = el.querySelector('#ts-errores');
    function muestraErrores(err) {
      if (!err.length) { errores.innerHTML = ''; return; }
      errores.innerHTML = '<p><b>' + I('circle-alert', 15) + 'Antes de continuar:</b></p><ul>' + err.map(function (x) { return '<li><button type="button" data-foco="' + x.foco + '">' + esc(x.t) + '</button></li>'; }).join('') + '</ul>';
      AQI.pinta(errores);
      errores.querySelectorAll('[data-foco]').forEach(function (b) { b.addEventListener('click', function () { var f = document.getElementById(b.getAttribute('data-foco')); if (f) { f.scrollIntoView({ block: 'center' }); f.focus(); } }); });
    }
    var g = el.querySelector('#ts-guardar');
    if (g) g.addEventListener('click', function () {
      var err = valida(ed, false).filter(function (x) { return x.foco === 'ts-titulo'; });
      if (err.length) return muestraErrores(err);
      persiste('borrador'); history.replaceState(null, '', '#/studio/editar/' + ed.id);
      pintaEditor(el); el.querySelector('#ts-guardar').focus();
      el.querySelector('#ts-sucio').textContent = 'Borrador guardado a las ' + edInfo.guardada + '. Los alumnos todavía no lo ven.';
    });
    el.querySelector('#ts-prev').addEventListener('click', function (e) { previsualiza(limpia(ed), e.currentTarget, true); });
    el.querySelector('#ts-publicar').addEventListener('click', function () {
      var err = valida(ed, true); muestraErrores(err); if (err.length) { errores.querySelector('button').focus(); return; }
      var prev = propia(ed.id); var yaPub = prev && prev.estado === 'publicada';
      var n = destinatarios(ed);
      var txt = yaPub ? 'Se guardará como versión ' + ((prev.version || 1) + 1) + '. Los alumnos que aún no la han hecho verán los cambios.' :
        'Se asignará a ' + esc(textoDest(ed)) + ' con entrega el ' + AQD.fecha(ed.entrega, 'larga').toLowerCase() + '. Les llegará un aviso en AQ Learn.';
      confirma(yaPub ? 'Guardar cambios' : 'Publicar y asignar', txt, yaPub ? 'Guardar versión' : 'Publicar para ' + plural(n, 'alumno', 'alumnos'), function () {
        var a = persiste('publicada'); history.replaceState(null, '', '#/studio/editar/' + a.id);
        publicaYAvisa(a, !yaPub);
        edInfo.exito = { primera: !yaPub };
        pintaExito(el);
      });
    });
  }

  function pintaExito(el) {
    var a = ed; var prim = edInfo.exito.primera;
    var als = a.alumnos ? a.alumnos.map(AQD.alumno).filter(Boolean) : AQD.alumnosDe(a.grupo);
    var lucia = als.some(function (x) { return x.id === 'lucia'; });
    el.innerHTML = subnav('studio') +
      '<div class="ts-exito lc" role="status">' +
        '<span class="ts-exito-ic">' + I('circle-check', 26) + '</span>' +
        '<div class="ts-exito-txt"><h1>' + (prim ? 'Actividad publicada' : 'Cambios guardados') + '</h1>' +
        '<p>“' + esc(a.titulo) + '” ' + (prim ? 'ya está asignada a ' + esc(textoDest(a)) + '. La entrega es el ' + AQD.fecha(a.entrega, 'larga').toLowerCase() + '.' : 'está en la versión ' + a.version + '.') + '</p>' +
        '<dl class="ts-exito-dl"><div><dt>Preguntas</dt><dd>' + a.preguntas.length + '</dd></div><div><dt>Alumnos</dt><dd>' + als.length + '</dd></div><div><dt>Minutos</dt><dd>' + a.minutos + '</dd></div><div><dt>Versión</dt><dd>' + a.version + '</dd></div></dl>' +
        (prim ? '<p class="peq gris fila">' + AQL.sim('Aviso simulado') + 'Los alumnos la verán en su inicio de AQ Learn. El aviso por correo o notificación no se envía en la demo.</p>' : '') +
        '<div class="ts-exito-acc"><a class="lb lb-osc" href="#/studio/resultados/' + a.id + '">' + I('chart-column', 16) + 'Ver resultados</a>' +
          (lucia ? '<a class="lb lb-sec" href="learn.html?como=lucia#/inicio">' + I('eye', 16) + 'Verla como Lucía</a>' : '') +
          '<button type="button" class="lb lb-sec" id="ts-seguir">' + I('pencil', 16) + 'Seguir editando</button>' +
          '<a class="lb lb-fant" href="#/studio">Volver a Teacher Studio</a></div></div>' +
      '</div>';
    AQI.pinta(el);
    el.querySelector('#ts-seguir').addEventListener('click', function () { edInfo.exito = null; pintaEditor(el); });
    var h = el.querySelector('h1'); h.setAttribute('tabindex', '-1'); h.focus();
  }

  /* ================================================================== diálogos */
  var ultimoFoco = null;
  function dialogo(html, clase, alCerrar) {
    cierraDialogo();
    ultimoFoco = document.activeElement;
    var fondo = document.createElement('div'); fondo.className = 'ts-modal-fondo'; fondo.id = 'ts-modal';
    fondo.innerHTML = '<div class="ts-modal ' + (clase || '') + '" role="dialog" aria-modal="true" aria-labelledby="ts-modal-t">' + html + '</div>';
    document.body.appendChild(fondo); AQI.pinta(fondo);
    fondo.addEventListener('mousedown', function (e) { if (e.target === fondo) cierraDialogo(); });
    fondo.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); cierraDialogo(); }
      if (e.key === 'Tab') {
        var f = Array.prototype.filter.call(fondo.querySelectorAll('button, [href], input, select, textarea'), function (x) { return !x.disabled && x.offsetParent !== null; });
        if (!f.length) return; var pri = f[0], ult = f[f.length - 1];
        if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); } else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
      }
    });
    fondo._alCerrar = alCerrar;
    document.body.classList.add('ts-con-modal');
    return fondo;
  }
  function cierraDialogo() {
    var m = document.getElementById('ts-modal'); if (!m) return;
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {}
    if (m._alCerrar) m._alCerrar();
    m.remove(); document.body.classList.remove('ts-con-modal');
    if (ultimoFoco && document.contains(ultimoFoco)) ultimoFoco.focus();
    else if (ultimoFoco && ultimoFoco.attributes) {
      var at = ['data-abrir', 'data-pv', 'data-dup', 'id'].filter(function (k) { return ultimoFoco.getAttribute(k); })[0];
      var nuevo = at && document.querySelector('[' + at + '="' + ultimoFoco.getAttribute(at) + '"]'); if (nuevo) nuevo.focus();
    }
  }
  function confirma(titulo, texto, boton, fn, peligro) {
    var m = dialogo('<h2 id="ts-modal-t">' + esc(titulo) + '</h2><p class="ts-modal-txt">' + texto + '</p><div class="ts-modal-acc"><button type="button" class="lb lb-sec" data-x>Cancelar</button><button type="button" class="lb ' + (peligro ? 'lb-osc' : 'lb-pri') + '" data-ok>' + esc(boton) + '</button></div>', 'ts-modal-peq');
    m.querySelector('[data-x]').addEventListener('click', cierraDialogo);
    m.querySelector('[data-ok]').addEventListener('click', function () { ultimoFoco = null; cierraDialogo(); fn(); });
    m.querySelector('[data-ok]').focus();
  }

  /* Mini reproductor: vista del alumno dentro del Studio (no guarda respuestas) */
  function previsualiza(act, origen, desdeEditor) {
    var qs = (act.preguntas || []).filter(function (q) { return q.tipo === 'ordenar' ? q.correctas && q.correctas[0] : q.enunciado; });
    var i = 0, aciertos = 0, puntos = 0, total = 0, corregida = false, resp = null, orden = [];
    qs.forEach(function (q) { total += parseInt(q.puntos, 10) || 1; });
    var m = dialogo('<div class="ts-pv-cab"><div><p class="ts-pv-et">' + I('eye', 14) + 'Vista del alumno · no se guardan respuestas</p><h2 id="ts-modal-t">' + esc(act.titulo || 'Sin título') + '</h2></div><button type="button" class="ts-ic-b" data-x aria-label="Cerrar la vista previa">' + I('x', 20) + '</button></div><div class="ts-pv" id="ts-pv"></div>', 'ts-modal-pv');
    m.querySelector('[data-x]').addEventListener('click', cierraDialogo);
    var c = m.querySelector('#ts-pv');
    function pinta() {
      if (!qs.length) { c.innerHTML = '<div class="ts-vacio">' + I('circle-help', 22) + '<p>Todavía no hay preguntas completas para previsualizar.</p></div>'; AQI.pinta(c); return; }
      if (i >= qs.length) {
        var nota = total ? puntos / total * 10 : 0;
        c.innerHTML = '<div class="ts-pv-fin"><span class="ts-exito-ic">' + I('award', 24) + '</span><h3>Resultado de la prueba</h3><p class="ts-pv-nota"><b>' + aciertos + '</b> de ' + qs.length + ' correctas · nota ' + dec(nota) + '</p><p class="gris peq">Así lo vería el alumno al terminar. Tú recibirías el resultado en Seguimiento.</p><div class="fila"><button type="button" class="lb lb-sec" data-otra>' + I('rotate-ccw', 16) + 'Volver a empezar</button><button type="button" class="lb lb-osc" data-x2>Cerrar</button></div>' + (!desdeEditor || !propia(act.id) || propia(act.id).estado !== 'publicada' ? '' : '<a class="ts-enlace" href="learn.html#/actividad/' + esc(act.id) + '">' + I('external-link', 14) + 'Abrir en el reproductor de AQ Learn</a>') + '</div>';
        AQI.pinta(c);
        c.querySelector('[data-otra]').addEventListener('click', function () { i = 0; aciertos = 0; puntos = 0; corregida = false; resp = null; orden = []; pinta(); });
        c.querySelector('[data-x2]').addEventListener('click', cierraDialogo);
        c.querySelector('[data-otra]').focus();
        return;
      }
      var q = qs[i];
      var cuerpo = '';
      if (q.tipo === 'multiple' || q.tipo === 'verdadero') cuerpo = '<div class="ts-pv-ops" role="group" aria-label="Respuestas">' + q.opciones.filter(Boolean).map(function (o) {
        var cls = corregida ? (q.correctas.indexOf(o) > -1 ? ' es-ok' : o === resp ? ' es-mal' : '') : '';
        return '<button type="button" data-r="' + esc(o) + '" aria-pressed="' + (resp === o) + '" class="' + cls + '"' + (corregida ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>';
      if (q.tipo === 'hueco') cuerpo = '<div class="lf"><label for="ts-pv-in">Tu respuesta</label><input id="ts-pv-in" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(resp || '') + '"' + (corregida ? ' disabled' : '') + '></div>';
      if (q.tipo === 'ordenar') {
        var fichas = q.opciones && q.opciones.length ? q.opciones : mezcla(palabras(q.correctas[0]));
        cuerpo = '<div class="ts-pv-frase" aria-live="polite">' + (orden.length ? orden.map(function (k) { return '<span>' + esc(fichas[k]) + '</span>'; }).join('') : '<span class="gris peq">Toca las palabras en orden</span>') + '</div>' +
          '<div class="ts-pv-fichas">' + fichas.map(function (w, k) { return '<button type="button" data-w="' + k + '"' + (orden.indexOf(k) > -1 || corregida ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join('') + '</div>' +
          (corregida ? '' : '<button type="button" class="ts-mas" data-deshacer' + (orden.length ? '' : ' disabled') + '>' + I('rotate-ccw', 14) + 'Quitar la última</button>');
      }
      var ok = corregida ? comprueba(q, q.tipo === 'ordenar' ? orden.map(function (k) { return (q.opciones && q.opciones.length ? q.opciones : mezcla(palabras(q.correctas[0])))[k]; }).join(' ') : resp) : null;
      c.innerHTML = '<div class="ts-pv-prog"><span>Pregunta ' + (i + 1) + ' de ' + qs.length + '</span>' + AQL.barra(i / qs.length * 100, act.competencia) + '</div>' +
        (q.imagen ? '<img class="ts-pv-img" src="' + esc(q.imagen) + '" alt="' + esc(q.imagenAlt || '') + '">' : '') +
        (q.audio && q.audio.texto ? '<button type="button" class="lb lb-sec lb-peq ts-pv-oir" data-oir>' + I('volume-2', 16) + 'Escuchar</button>' : '') +
        '<p class="ts-pv-enun">' + esc(q.enunciado || '').replace(/___/g, '<span class="ts-hueco">&nbsp;</span>') + '</p>' + cuerpo +
        '<div class="ts-pv-fb" aria-live="polite">' + (corregida ? '<div class="ts-fb ' + (ok ? 'ok' : 'mal') + '">' + I(ok ? 'circle-check' : 'circle-x', 18) + '<div><b>' + (ok ? 'Correct' : 'Not quite') + '</b>' + (ok ? '' : '<p>Correct answer: ' + esc(q.correctas[0]) + '</p>') + (q.explicacion ? '<p>' + esc(q.explicacion) + '</p>' : '') + '</div></div>' : '') + '</div>' +
        '<div class="ts-pv-pie">' + (corregida ? '<button type="button" class="lb lb-osc" data-sig>' + (i === qs.length - 1 ? 'Ver resultado' : 'Siguiente') + I('arrow-right', 16) + '</button>' : '<button type="button" class="lb lb-pri" data-comp>Comprobar</button>') + '</div>';
      AQI.pinta(c);
      var inp = c.querySelector('#ts-pv-in'); if (inp && !corregida) { inp.addEventListener('input', function () { resp = inp.value; }); inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') c.querySelector('[data-comp]').click(); }); }
      c.querySelectorAll('[data-r]').forEach(function (b) { b.addEventListener('click', function () { resp = b.getAttribute('data-r'); c.querySelectorAll('[data-r]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); });
      c.querySelectorAll('[data-w]').forEach(function (b) { b.addEventListener('click', function () { orden.push(+b.getAttribute('data-w')); pinta(); var s = c.querySelector('[data-w]:not([disabled])') || c.querySelector('[data-comp]'); if (s) s.focus(); }); });
      var dsh = c.querySelector('[data-deshacer]'); if (dsh) dsh.addEventListener('click', function () { orden.pop(); pinta(); });
      var oir = c.querySelector('[data-oir]'); if (oir) oir.addEventListener('click', function () { habla(q.audio.texto); });
      var comp = c.querySelector('[data-comp]');
      if (comp) comp.addEventListener('click', function () {
        var r = q.tipo === 'ordenar' ? (orden.length ? 'x' : '') : resp;
        if (!r || !String(r).trim()) { var fb = c.querySelector('.ts-pv-fb'); fb.innerHTML = '<div class="ts-fb aviso">' + I('info', 18) + '<div>Responde antes de comprobar.</div></div>'; AQI.pinta(fb); return; }
        corregida = true;
        var fichas = q.opciones && q.opciones.length ? q.opciones : mezcla(palabras(q.correctas[0]));
        var val = q.tipo === 'ordenar' ? orden.map(function (k) { return fichas[k]; }).join(' ') : resp;
        if (comprueba(q, val)) { aciertos++; puntos += parseInt(q.puntos, 10) || 1; }
        pinta(); var s = c.querySelector('[data-sig]'); if (s) s.focus();
      });
      var sig = c.querySelector('[data-sig]'); if (sig) sig.addEventListener('click', function () { i++; corregida = false; resp = null; orden = []; pinta(); var f = c.querySelector('button:not([disabled]), input'); if (f) f.focus(); });
    }
    pinta();
    var f1 = c.querySelector('button:not([disabled]), input'); if (f1) f1.focus();
  }

  /* ================================================================== VISTA: studio/resultados/<id> */
  function vistaResultados(el, ctx) {
    if (!AQL.esProfesor()) return sinProfesor(el);
    var a = AQD.actividad(ctx.partes[2]);
    if (!a) { el.innerHTML = subnav('seguimiento') + '<div class="ts-vacio lc">' + I('circle-help', 22) + '<h2>No encontramos esta actividad</h2><a class="lb lb-osc" href="#/seguimiento">Ir a Seguimiento</a></div>'; return; }
    var r = calcula(a); var g = AQD.grupo(a.grupo);
    var pend = r.als.filter(function (x) { return !r.porAl[x.id]; });
    var esWriting = a.tipo === 'Writing'; var esPlay = a.tipo === 'AQ Play';
    var evol = AQD.d.actividades.concat(AQD.d.actividadesPropias || []).filter(function (x) { return x.grupo === a.grupo && x.id !== a.id && x.competencia === a.competencia && (x.creada || '') <= (a.creada || HOY()); })
      .map(function (x) { var c = calcula(x); return { a: x, media: c.media }; }).filter(function (x) { return x.media != null; });
    var propiaA = !esBase(a.id);

    var html = subnav('seguimiento') +
      cab(esc(a.titulo), esc(grupoNom(a.grupo)) + ' · ' + esc(a.nivel) + ' · ' + esc(a.unidad || '') + ' · entrega ' + (a.entrega ? AQD.fecha(a.entrega) : '–') + (a.alumnos ? ' · asignada a ' + plural(a.alumnos.length, 'alumno', 'alumnos') : ''),
        (propiaA ? '<a class="lb lb-sec" href="#/studio/editar/' + a.id + '">' + I('pencil', 16) + 'Editar</a>' : '') +
        (preguntasDeAct(a) ? '<button type="button" class="lb lb-sec" id="ts-verprev">' + I('eye', 16) + 'Ver como alumno</button>' : ''),
        '<a href="#/seguimiento">Seguimiento</a>' + I('chevron-right', 13) + esc(a.titulo)) +
      '<div class="ts-res-tags">' + AQL.comp(a.competencia) + estadoTag(a) + '<span class="lt">' + I('user', 13) + esc(nombreProf(a.autor)) + '</span><span class="lt">' + I('history', 13) + 'Versión ' + (a.version || 1) + '</span></div>';

    if (r.nuevas.length) html += '<div class="ts-banda ts-banda-nueva" role="status" aria-live="polite">' + I('bell', 18) + '<div><b>' + r.nuevas.map(function (e) { return AQD.alumno(e.alumno).corto + ' (' + e.aciertos + '/' + e.total + ')'; }).join(', ') + (r.nuevas.length === 1 ? ' ha entregado hoy' : ' han entregado hoy') + '</b><p>Los porcentajes de esta página ya lo incluyen.</p></div></div>';

    html += '<dl class="ts-kpis">' +
      kpi('Alumnos', r.total, a.alumnos ? 'asignados' : 'en el grupo') +
      kpi('Entregadas', esWriting ? AQD.d.writings.filter(function (w) { return w.actividad === a.id; }).length : r.ents.length, esWriting ? 'writings recibidos' : pct(r.total ? r.ents.length / r.total * 100 : 0) + ' del grupo') +
      kpi('Pendientes', esWriting ? r.total - AQD.d.writings.filter(function (w) { return w.actividad === a.id; }).length : pend.length, pend.length ? 'plazo hasta el ' + (a.entrega ? AQD.fecha(a.entrega, 'corta') : '–') : 'ninguna') +
      kpi('Nota media', r.media == null ? '–' : dec(r.media / 10), r.media == null ? 'sin entregas' : pct(r.media) + ' de aciertos') +
      kpi('Intentos', r.intentos == null ? '–' : dec(r.intentos), r.minutos ? 'de media · ' + Math.round(r.minutos) + ' min' : 'de media') +
    '</dl>';

    if (esWriting || esPlay) {
      html += '<div class="ts-banda" role="note">' + I('info', 18) + '<div><b>' + (esWriting ? 'Los writings se corrigen en AQ Portal' : 'Los resultados de AQ Play se ven en AQ Play') + '</b><p>' + (esWriting ? 'Tienes los textos pendientes en Writing y Speaking, con la rúbrica de Cambridge.' : 'En Classroom Mode se guardan por partida, no por alumno.') + '</p></div>' + (esWriting ? '<a class="lb lb-sec lb-peq" href="portal.html#/correcciones">Abrir correcciones</a>' : '<a class="lb lb-sec lb-peq" href="#/play">Abrir AQ Play</a>') + '</div>';
      el.innerHTML = html; AQI.pinta(el); return;
    }

    // Qué reforzar
    if (r.flojo && r.flojo.pct < 70) {
      html += '<section class="ts-reforzar" aria-labelledby="ts-ref-t"><span class="ts-reforzar-ic">' + I('target', 22) + '</span><div><p class="ts-reforzar-et">Conviene reforzar</p><h2 id="ts-ref-t">' + esc(r.flojo.t) + ' · ' + pct(r.flojo.pct) + ' de aciertos</h2>' +
        '<p>' + plural(r.flojo.fallan.length, 'alumno ha fallado', 'alumnos han fallado') + ' al menos una pregunta de este concepto. Es el más flojo del grupo en esta actividad.</p></div>' +
        '<button type="button" class="lb lb-pri" id="ts-repaso">' + I('plus', 16) + 'Asignar repaso</button></section>';
    } else if (r.ents.length && r.porQ.length) {
      var peor = r.porQ.filter(function (x) { return x.pct != null; }).sort(function (x, y) { return x.pct - y.pct; })[0];
      if (peor && peor.pct < 70) html += '<section class="ts-reforzar"><span class="ts-reforzar-ic">' + I('target', 22) + '</span><div><p class="ts-reforzar-et">Conviene reforzar</p><h2>Pregunta ' + (peor.i + 1) + ' · ' + pct(peor.pct) + ' de aciertos</h2><p>' + esc(peor.q.enunciado) + '</p></div></section>';
    }

    html += '<div class="ts-res-grid">';
    // Por concepto
    if (r.conceptos && r.conceptos.length) {
      html += '<section class="lc lc-pad ts-res-b" aria-labelledby="ts-con-t"><h2 id="ts-con-t">Por concepto</h2><ul class="ts-barras">' + r.conceptos.map(function (c) {
        var fl = r.flojo && c.c === r.flojo.c && c.pct < 70;
        return '<li class="' + (fl ? 'es-flojo' : '') + '"><span class="ts-barras-n">' + (fl ? I('triangle-alert', 14) : '') + esc(c.t) + '</span>' + AQL.barra(c.pct, fl ? null : 'grammar') + '<b>' + pct(c.pct) + '</b></li>';
      }).join('') + '</ul><p class="peq gris">Porcentaje de respuestas correctas del grupo en las preguntas de cada concepto.</p></section>';
    }
    // Errores frecuentes
    var errs = []; r.porQ.forEach(function (x) { Object.keys(x.mal).forEach(function (k) { errs.push({ q: x, r: k, n: x.mal[k] }); }); });
    errs.sort(function (x, y) { return y.n - x.n; });
    html += '<section class="lc lc-pad ts-res-b" aria-labelledby="ts-err-t"><h2 id="ts-err-t">Errores más frecuentes</h2>' + (errs.length ? '<ol class="ts-errs">' + errs.slice(0, 4).map(function (x) {
      return '<li><span class="ts-errs-n">' + x.n + '×</span><div><p class="ts-errs-q">P' + (x.q.i + 1) + ' · ' + esc(x.q.q.enunciado) + '</p><p><span class="ts-mal">' + I('circle-x', 13) + esc(x.r) + '</span><span class="ts-bien">' + I('circle-check', 13) + esc(yo(x.q.q.correctas[0])) + '</span></p></div></li>';
    }).join('') + '</ol>' : '<p class="gris">' + (r.ents.length ? 'Nadie ha fallado ninguna pregunta.' : 'Aparecerán cuando lleguen las primeras entregas.') + '</p>') + '</section>';
    // Evolución
    html += '<section class="lc lc-pad ts-res-b" aria-labelledby="ts-evo-t"><h2 id="ts-evo-t">Evolución del grupo</h2>' + (evol.length && r.media != null ? '<ul class="ts-barras ts-evo">' + evol.map(function (x) {
      return '<li><span class="ts-barras-n">' + esc(x.a.titulo) + '<small>' + AQD.fecha(x.a.entrega || x.a.creada, 'corta') + '</small></span>' + AQL.barra(x.media) + '<b>' + pct(x.media) + '</b></li>';
    }).join('') + '<li class="es-actual"><span class="ts-barras-n">' + esc(a.titulo) + '<small>esta actividad</small></span>' + AQL.barra(r.media, a.competencia) + '<b>' + pct(r.media) + '</b></li></ul>' +
      (function () { var d = Math.round(r.media - evol[evol.length - 1].media); return '<p class="ts-delta">' + I(d >= 0 ? 'trending-up' : 'trending-down', 16) + (d === 0 ? 'Igual que en la actividad anterior de ' + esc(AQL.COMP[a.competencia] ? AQL.COMP[a.competencia].t : '') : (d > 0 ? plural(d, 'punto', 'puntos') + ' más' : plural(-d, 'punto', 'puntos') + ' menos') + ' que en “' + esc(evol[evol.length - 1].a.titulo) + '”') + '</p>'; })()
      : '<p class="gris">Todavía no hay actividades anteriores de esta competencia en el grupo para comparar.</p>') + '</section>';
    html += '</div>';

    // Individuales
    html += '<section class="ls ts-ls" aria-labelledby="ts-ind-t"><div class="ls-cab"><div><h2 id="ts-ind-t">Resultados individuales</h2><p>Se enlazan con la ficha de cada alumno en AQ Portal.</p></div>' + (pend.length ? '<button type="button" class="lb lb-sec lb-peq" id="ts-record">' + I('bell', 15) + 'Recordar a ' + plural(pend.length, 'pendiente', 'pendientes') + '</button>' : '') + '</div>' +
      '<div class="ts-tabla ts-tabla-ind lc" role="table" aria-label="Resultados individuales"><div class="ts-tr ts-th" role="row"><span role="columnheader">Alumno</span><span role="columnheader">Resultado</span><span role="columnheader">Intentos</span><span role="columnheader">Tiempo</span><span role="columnheader">' + (r.conceptos ? 'Conceptos con fallos' : 'Preguntas falladas') + '</span><span role="columnheader"><span class="sr-only">Ficha</span></span></div>' +
      r.als.slice().sort(function (x, y) { var ex = r.porAl[x.id], ey = r.porAl[y.id]; if (!!ex !== !!ey) return ex ? -1 : 1; if (ex && ex.fecha === HOY() && ey.fecha !== HOY()) return -1; if (ey && ey.fecha === HOY() && ex.fecha !== HOY()) return 1; return x.nombre < y.nombre ? -1 : 1; }).map(function (x) {
        var e = r.porAl[x.id]; var nueva = e && e.fecha === HOY();
        var fallos = '';
        if (e && e.resultados) {
          if (r.conceptos) { var cs = []; r.qs.forEach(function (q) { if (!e.resultados[q.id] && q.concepto && cs.indexOf(q.concepto) === -1) cs.push(q.concepto); }); fallos = cs.length ? cs.map(function (c) { return '<span class="ts-chip' + (r.flojo && c === r.flojo.c ? ' es-flojo' : '') + '">' + esc({ zero: 'Zero', first: 'First', second: 'Second', third: 'Third', mixed: 'Mixed' }[c] || c) + '</span>'; }).join('') : '<span class="ts-ok-t">' + I('circle-check', 13) + 'Ninguno</span>'; }
          else { var fs = r.qs.map(function (q, k) { return e.resultados[q.id] ? null : 'P' + (k + 1); }).filter(Boolean); fallos = fs.length ? fs.map(function (f) { return '<span class="ts-chip">' + f + '</span>'; }).join('') : '<span class="ts-ok-t">' + I('circle-check', 13) + 'Ninguna</span>'; }
        }
        var p = e ? e.aciertos / (e.total || 1) * 100 : 0;
        return '<div class="ts-tr' + (nueva ? ' es-nueva' : '') + (e ? '' : ' es-pend') + '" role="row">' +
          '<span role="cell" class="ts-td-al"><span class="ts-av">' + esc(x.iniciales || x.corto[0]) + '</span><span><b>' + esc(x.nombre) + '</b>' + (nueva ? '<span class="lt lt-info">' + I('bell', 12) + 'Nueva · hoy</span>' : e ? '<small class="gris">' + AQD.fecha(e.fecha, 'corta') + '</small>' : '') + '</span></span>' +
          '<span role="cell">' + (e ? '<span class="ts-mini"><span><b>' + e.aciertos + '/' + e.total + '</b></span>' + AQL.barra(p, p < 60 ? null : 'reading') + '<span class="gris peq">' + dec(p / 10) + '</span></span>' : AQL.tag('Pendiente', 'aviso')) + '</span>' +
          '<span role="cell"><span class="ts-lbl">Intentos</span>' + (e ? (e.intentos || 1) : '–') + '</span>' +
          '<span role="cell"><span class="ts-lbl">Tiempo</span>' + (e && e.minutos ? e.minutos + ' min' : '–') + '</span>' +
          '<span role="cell" class="ts-chips">' + (e ? fallos : '') + '</span>' +
          '<span role="cell" class="ts-td-acc"><a class="ts-enlace" href="portal.html#/grupos/' + esc(a.grupo) + '/alumno/' + esc(x.id) + '">' + I('external-link', 14) + 'Ver ficha en AQ Portal</a></span></div>';
      }).join('') + '</div>' +
      '<p class="ts-nota-fam">' + I('lock', 15) + '<span>Las familias no ven cada ejercicio. En AQ Portal solo les llega lo que decides compartir: comentarios, informes trimestrales y resultados de simulacros. <a href="portal.html#/informes">Ir a Informes trimestrales</a></span></p></section>';

    // Por pregunta
    if (r.porQ.length) {
      html += '<section class="ls ts-ls" aria-labelledby="ts-pq-t"><div class="ls-cab"><div><h2 id="ts-pq-t">Por pregunta</h2><p>Aciertos del grupo y respuesta incorrecta más repetida.</p></div></div><div class="ts-tabla ts-tabla-pq lc" role="table" aria-label="Resultados por pregunta"><div class="ts-tr ts-th" role="row"><span role="columnheader">Pregunta</span><span role="columnheader">Aciertos</span><span role="columnheader">Error más repetido</span></div>' +
        r.porQ.map(function (x) {
          return '<div class="ts-tr" role="row"><span role="cell" class="ts-td-q"><span class="ts-q-n">' + (x.i + 1) + '</span><span><b>' + esc(x.q.enunciado) + '</b><small class="gris">' + (x.q.concepto ? esc(AQD.CONCEPTOS_COND[x.q.concepto]) + ' · ' : '') + esc((TIPOS[x.q.tipo] || { t: 'Transformación' }).t) + '</small></span></span>' +
            '<span role="cell">' + (x.pct == null ? '<span class="gris">–</span>' : '<span class="ts-mini"><span><b>' + x.ok + '/' + x.n + '</b></span>' + AQL.barra(x.pct, x.pct < 60 ? null : 'reading') + '<span class="peq' + (x.pct < 60 ? ' ts-bajo' : ' gris') + '">' + (x.pct < 60 ? I('triangle-alert', 12) : '') + pct(x.pct) + '</span></span>') + '</span>' +
            '<span role="cell">' + (x.top ? '<span class="ts-mal">' + esc(x.top) + '</span> <small class="gris">' + plural(x.topN, 'vez', 'veces') + '</small>' : '<span class="gris">–</span>') + '</span></div>';
        }).join('') + '</div></section>';
    }
    el.innerHTML = html; AQI.pinta(el);

    var vp = el.querySelector('#ts-verprev'); if (vp) vp.addEventListener('click', function () { previsualiza({ id: a.id, titulo: a.titulo, competencia: a.competencia, preguntas: a.id === 'act-cond' ? conIds(bancoCond()) : a.preguntas }, vp); });
    var rc = el.querySelector('#ts-record'); if (rc) rc.addEventListener('click', function () {
      var nombres = pend.map(function (x) { return x.corto; }).join(', ');
      AQD.evento('aprendizaje', AQD.usuario().corto + ' ha recordado “' + a.titulo + '” a ' + nombres, true);
      AQD.simulado('Recordatorio de AQ Learn enviado a ' + nombres);
    });
    var rp = el.querySelector('#ts-repaso'); if (rp) rp.addEventListener('click', function () { dialogoRepaso(a, r); });
  }
  function kpi(t, v, s) { return '<div class="ts-kpi"><dt>' + t + '</dt><dd><b>' + v + '</b><span>' + s + '</span></dd></div>'; }

  /* Repaso desde el seguimiento (third conditional u otro concepto flojo) */
  function dialogoRepaso(a, r) {
    var c = r.flojo; var bancoK = c.c === 'third' ? 'third' : null;
    var fallan = c.fallan.map(AQD.alumno).filter(Boolean);
    var preguntas = bancoK ? conIds(BANCOS.third.q.slice(0, 8)) : conIds(bancoCond().filter(function (q) { return q.concepto === c.c; }));
    var titulo = c.c === 'third' ? 'Third conditional: extra practice' : c.t + ': extra practice';
    var m = dialogo('<h2 id="ts-modal-t">Asignar repaso de ' + esc(c.t.toLowerCase()) + '</h2>' +
      '<p class="ts-modal-txt">Se crea “' + esc(titulo) + '”, con ' + plural(preguntas.length, 'pregunta', 'preguntas') + ' de la plantilla de repaso y sus explicaciones. Puedes publicarla ya o revisarla antes en el editor.</p>' +
      '<fieldset class="ts-dest"><legend class="et">Para quién</legend>' +
        '<label class="ts-radio"><input type="radio" name="ts-rp" value="fallan" checked><span>Solo quienes han fallado ' + esc(c.t.toLowerCase()) + ' <small class="gris">(' + fallan.length + ')</small></span></label>' +
        '<div class="ts-alumnos ts-alumnos-c" id="ts-rp-al">' + fallan.map(function (x) { return '<label class="ts-check"><input type="checkbox" data-rpal="' + x.id + '" checked><span>' + esc(x.nombre) + '</span></label>'; }).join('') + '</div>' +
        '<label class="ts-radio"><input type="radio" name="ts-rp" value="todos"><span>Todo el grupo <small class="gris">(' + r.total + ')</small></span></label>' +
      '</fieldset>' +
      '<div class="lf" style="max-width:220px"><label for="ts-rp-f">Entrega</label><input type="date" id="ts-rp-f" value="' + sumaDias(HOY(), 7) + '" min="' + HOY() + '"></div>' +
      '<p class="ts-err-in" id="ts-rp-err" role="alert"></p>' +
      '<div class="ts-modal-acc"><button type="button" class="lb lb-fant" data-x>Cancelar</button><button type="button" class="lb lb-sec" data-rev>' + I('pencil', 15) + 'Revisar en el editor</button><button type="button" class="lb lb-pri" data-pub>' + I('send', 15) + 'Publicar repaso</button></div>', 'ts-modal-med');
    m.querySelector('[data-x]').addEventListener('click', cierraDialogo);
    m.querySelectorAll('input[name="ts-rp"]').forEach(function (x) { x.addEventListener('change', function () { m.querySelector('#ts-rp-al').hidden = x.value === 'todos' && x.checked; }); });
    function datos() {
      var todos = m.querySelector('input[name="ts-rp"][value="todos"]').checked;
      var sel = Array.prototype.map.call(m.querySelectorAll('[data-rpal]:checked'), function (x) { return x.getAttribute('data-rpal'); });
      var f = m.querySelector('#ts-rp-f').value;
      if (!todos && !sel.length) { m.querySelector('#ts-rp-err').textContent = 'Marca al menos un alumno o elige todo el grupo.'; return null; }
      if (!f || f < HOY()) { m.querySelector('#ts-rp-err').textContent = 'La fecha de entrega tiene que ser hoy o posterior.'; return null; }
      return { titulo: titulo, descripcion: 'Extra practice on the ' + c.t.toLowerCase() + '. Read the explanation after each answer.', grupo: a.grupo, alumnos: todos ? null : sel, competencia: 'grammar', tipo: 'Practice', nivel: a.nivel, unidad: a.unidad, minutos: 10, entrega: f, preguntas: preguntas, tematica: 'Repaso', dificultad: 'media' };
    }
    m.querySelector('[data-rev]').addEventListener('click', function () { var d = datos(); if (!d) return; ultimoFoco = null; cierraDialogo(); edInfo = {}; nuevaActividad(d, 'repaso'); });
    m.querySelector('[data-pub]').addEventListener('click', function () {
      var d = datos(); if (!d) return; ultimoFoco = null; cierraDialogo();
      edInfo = {}; nuevaActividad(d, 'repaso'); // navega al editor; se publica directamente
      var act = persiste('publicada'); publicaYAvisa(act, true); edInfo.exito = { primera: true };
    });
  }

  /* ================================================================== VISTA: seguimiento */
  var segGrupo = '';
  function vistaSeguimiento(el) {
    if (!AQL.esProfesor()) return sinProfesor(el);
    var acts = actividadesSeguimiento();
    var gs = misGrupos().filter(function (g) { return acts.some(function (a) { return a.grupo === g.id; }); });
    var lista = acts.filter(function (a) { return !segGrupo || a.grupo === segGrupo; });
    el.innerHTML = subnav('seguimiento') + cab('Seguimiento', 'Resultados de las actividades de tus grupos. Se actualizan en cuanto un alumno entrega.', '') +
      (gs.length > 1 ? '<div class="ts-seg" role="group" aria-label="Filtrar por grupo"><button type="button" data-sg="" aria-pressed="' + (!segGrupo) + '">Todos</button>' + gs.map(function (g) { return '<button type="button" data-sg="' + g.id + '" aria-pressed="' + (segGrupo === g.id) + '">' + esc(g.nombre) + '</button>'; }).join('') + '</div>' : '') +
      (lista.length ? '<div class="ts-tabla ts-tabla-seg lc" role="table" aria-label="Actividades con resultados"><div class="ts-tr ts-th" role="row"><span role="columnheader">Actividad</span><span role="columnheader">Entregadas</span><span role="columnheader">Media</span><span role="columnheader">A reforzar</span><span role="columnheader">Entrega</span><span role="columnheader"><span class="sr-only">Abrir</span></span></div>' +
        lista.map(function (a) {
          var r = calcula(a); var n = entregadasDe(a); var tot = r.total;
          var ref = r.flojo && r.flojo.pct < 70 ? '<span class="ts-bajo">' + I('triangle-alert', 13) + esc(r.flojo.t) + ' · ' + pct(r.flojo.pct) + '</span>' : (function () { var p = r.porQ.filter(function (x) { return x.pct != null && x.pct < 60; }); return p.length ? '<span class="ts-bajo">' + I('triangle-alert', 13) + plural(p.length, 'pregunta', 'preguntas') + ' por debajo del 60 %</span>' : '<span class="gris">–</span>'; })();
          var nuevas = r.nuevas.length;
          return '<div class="ts-tr' + (nuevas ? ' es-nueva' : '') + '" role="row"><span role="cell" class="ts-td-tit"><a href="#/studio/resultados/' + a.id + '">' + esc(a.titulo) + '</a><span class="ts-meta">' + AQL.comp(a.competencia) + '<span>' + esc(grupoNom(a.grupo)) + (a.alumnos ? ' · ' + plural(a.alumnos.length, 'alumno', 'alumnos') : '') + '</span>' + (nuevas ? '<span class="lt lt-info">' + I('bell', 12) + plural(nuevas, 'entrega nueva', 'entregas nuevas') + '</span>' : '') + '</span></span>' +
            '<span role="cell"><span class="ts-lbl">Entregadas</span>' + (a.tipo === 'AQ Play' ? '<span class="gris peq">En AQ Play</span>' : '<span class="ts-mini"><span><b>' + n + '</b>/' + tot + '</span>' + AQL.barra(tot ? n / tot * 100 : 0) + '</span>') + '</span>' +
            '<span role="cell"><span class="ts-lbl">Media</span>' + (a.tipo === 'Writing' ? '<span class="gris peq">Por corregir</span>' : r.media == null ? '<span class="gris">–</span>' : '<b>' + dec(r.media / 10) + '</b> <small class="gris">' + pct(r.media) + '</small>') + '</span>' +
            '<span role="cell">' + ref + '</span>' +
            '<span role="cell"><span class="ts-lbl">Entrega</span>' + (a.entrega ? AQD.fecha(a.entrega, 'corta') : '–') + ' ' + (a.estado === 'cerrada' ? '<small class="gris">cerrada</small>' : '') + '</span>' +
            '<span role="cell" class="ts-td-acc"><a class="lb lb-sec lb-peq" href="#/studio/resultados/' + a.id + '" aria-label="Ver resultados de ' + esc(a.titulo) + '">' + I('chart-column', 15) + '<span class="ts-oc">Resultados</span></a></span></div>';
        }).join('') + '</div>'
        : '<div class="ts-vacio lc">' + I('chart-column', 22) + '<h2>Todavía no hay actividades con resultados</h2><p class="gris">Cuando publiques una actividad y tus alumnos la hagan, la verás aquí.</p><a class="lb lb-osc" href="#/studio/nueva">Crear una actividad</a></div>');
    AQI.pinta(el);
    el.querySelectorAll('[data-sg]').forEach(function (b) { b.addEventListener('click', function () { segGrupo = b.getAttribute('data-sg'); vistaSeguimiento(el); }); });
  }

  /* ================================================================== PORTADA del profesorado (la llama la vista inicio) */
  window.AQL_INICIO_PROFESOR = function (el) {
    var u = AQD.usuario(); var pid = profId();
    var hoy = AQD.sesionesHoy(u.rol === 'direccion' ? pid : pid);
    var acts = actividadesSeguimiento().filter(function (a) { return a.estado === 'publicada' && (!a.entrega || a.entrega >= HOY()); });
    var gids = misGrupos().map(function (g) { return g.id; });
    var writings = AQD.d.writings.filter(function (w) { var al = AQD.alumno(w.alumno); return w.estado === 'pendiente' && al && gids.indexOf(al.grupo) > -1; });
    var borradores = (AQD.d.actividadesPropias || []).filter(function (a) { return a.autor === u.id && a.estado === 'borrador'; });
    var nuevasTot = 0;
    var repasar = [];
    acts.concat(AQD.d.actividades.filter(function (a) { return a.estado === 'cerrada' && gids.indexOf(a.grupo) > -1; })).forEach(function (a) {
      var r = calcula(a); nuevasTot += r.nuevas.length;
      if (r.flojo && r.flojo.pct < 70) repasar.push({ g: a.grupo, t: r.flojo.t, pct: r.flojo.pct, a: a });
      else if (a.estado === 'cerrada' && r.media != null && r.media < 80) repasar.push({ g: a.grupo, t: a.titulo, pct: r.media, a: a });
    });
    var h = parseInt(AQD.ahora(), 10); var saludo = h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';

    el.innerHTML = '<div class="ts-home">' +
      '<header class="ts-home-cab"><div><p class="ts-migas">' + esc(AQD.fecha(HOY(), 'larga')) + ' · curso ' + esc(AQD.d.curso) + '</p><h1>' + saludo + ', ' + esc(u.corto) + '</h1>' +
        '<p class="gris">' + (hoy.length ? 'Hoy tienes ' + plural(hoy.length, 'clase', 'clases') + ': ' + hoy.map(function (s) { return esc(s.grupo.nombre) + ' a las ' + s.ini; }).join(' y ') + '.' : 'Hoy no tienes clases.') + (nuevasTot ? ' Hay ' + plural(nuevasTot, 'entrega nueva', 'entregas nuevas') + ' desde ayer.' : '') + '</p></div>' +
      '</header>' +
      '<nav class="ts-rapidos" aria-label="Accesos rápidos">' +
        '<a class="ts-rapido es-pri" href="#/studio/nueva">' + I('plus', 20) + '<span><b>Crear actividad</b><small>Desde cero, plantilla o asistente</small></span></a>' +
        '<a class="ts-rapido" href="#/biblioteca">' + I('library', 20) + '<span><b>Biblioteca</b><small>Recursos compartidos de AQ</small></span></a>' +
        '<a class="ts-rapido" href="#/play">' + I('gamepad-2', 20) + '<span><b>Abrir AQ Play</b><small>Juegos para la pizarra</small></span></a>' +
        '<a class="ts-rapido" href="#/seguimiento">' + I('chart-column', 20) + '<span><b>Seguimiento</b><small>Resultados por grupo</small></span></a>' +
      '</nav>' +
      '<div class="ts-home-grid">' +
        '<section class="ts-home-main" aria-labelledby="ts-act-t"><div class="ls-cab"><div><h2 id="ts-act-t">Actividades activas</h2><p>Lo que tienen tus alumnos ahora mismo.</p></div><a href="#/seguimiento">Ver todo</a></div>' +
          (acts.length ? '<ul class="ts-activas lc">' + acts.map(function (a) {
            var r = calcula(a); var n = entregadasDe(a); var tot = r.total; var p = tot ? n / tot * 100 : 0;
            return '<li><a href="#/studio/resultados/' + a.id + '"><span class="ts-activas-t"><b>' + esc(a.titulo) + '</b><span class="ts-meta">' + AQL.comp(a.competencia) + '<span>' + esc(grupoNom(a.grupo)) + ' · entrega ' + AQD.relativa(a.entrega) + '</span>' + (r.nuevas.length ? '<span class="lt lt-info">' + I('bell', 12) + plural(r.nuevas.length, 'nueva', 'nuevas') + '</span>' : '') + '</span></span>' +
              '<span class="ts-activas-p">' + (a.tipo === 'AQ Play' ? '<span class="gris peq">Se juega en clase</span>' : '<span class="peq"><b>' + n + '</b> de ' + tot + ' · ' + pct(p) + '</span>' + AQL.barra(p, a.competencia)) + '</span>' + I('chevron-right', 16) + '</a></li>';
          }).join('') + '</ul>' : '<div class="ts-vacio lc">' + I('inbox', 22) + '<p>No tienes actividades abiertas.</p><a class="lb lb-sec" href="#/studio/nueva">Crear una actividad</a></div>') +
          (borradores.length ? '<div class="ls"><div class="ls-cab"><div><h2>Borradores</h2><p>Todavía no los ve ningún alumno.</p></div></div><ul class="ts-activas lc">' + borradores.map(function (a) {
            return '<li><a href="#/studio/editar/' + a.id + '"><span class="ts-activas-t"><b>' + esc(a.titulo || 'Sin título') + '</b><span class="ts-meta">' + AQL.comp(a.competencia) + '<span>' + esc(grupoNom(a.grupo)) + ' · ' + plural((a.preguntas || []).length, 'pregunta', 'preguntas') + '</span></span></span><span class="ts-activas-p">' + AQL.tag('Borrador', 'aviso', 'pen-line') + '</span>' + I('chevron-right', 16) + '</a></li>';
          }).join('') + '</ul></div>' : '') +
        '</section>' +
        '<aside class="ts-home-lado">' +
          '<section class="lc lc-pad" aria-labelledby="ts-rep-t"><h2 id="ts-rep-t">Conceptos a repasar</h2>' + (repasar.length ? '<ul class="ts-repasar">' + repasar.map(function (x) {
            return '<li><span class="ts-bajo">' + I('triangle-alert', 14) + '</span><div><b>' + esc(x.t) + '</b><span class="gris peq">' + esc(grupoNom(x.g)) + ' · ' + pct(x.pct) + ' de aciertos</span></div><a class="ts-enlace" href="#/studio/resultados/' + x.a.id + '" aria-label="Ver resultados de ' + esc(x.a.titulo) + '">Ver</a></li>';
          }).join('') + '</ul>' : '<p class="gris peq">No hay conceptos por debajo del 70 % en tus grupos.</p>') + '</section>' +
          '<section class="lc lc-pad" aria-labelledby="ts-cor-t"><h2 id="ts-cor-t">Pendiente de corregir</h2>' + (writings.length ? '<ul class="ts-repasar">' + writings.map(function (w) {
            var al = AQD.alumno(w.alumno); var ac = AQD.actividad(w.actividad);
            return '<li><span class="ts-ic-suave">' + I('pen-line', 14) + '</span><div><b>' + esc(al.nombre) + '</b><span class="gris peq">' + esc(ac ? ac.titulo : 'Writing') + ' · ' + w.palabras + ' palabras · ' + AQD.relativa(w.fecha) + '</span></div></li>';
          }).join('') + '</ul><a class="lb lb-sec lb-peq" href="portal.html#/correcciones">' + I('external-link', 14) + 'Corregir en AQ Portal</a>' : '<p class="gris peq">No tienes writings pendientes.</p>') + '</section>' +
          '<section class="lc lc-pad" aria-labelledby="ts-gr-t"><h2 id="ts-gr-t">Tus grupos</h2><ul class="ts-grupos">' + misGrupos().slice(0, 6).map(function (g) {
            return '<li><b>' + esc(g.nombre) + '</b><span class="gris peq">' + esc(g.nivel) + ' · ' + esc(AQD.horarioTexto(g)) + '</span></li>';
          }).join('') + '</ul><a class="ts-enlace" href="portal.html#/grupos">' + I('external-link', 14) + 'Fichas en AQ Portal</a></section>' +
        '</aside>' +
      '</div></div>';
    AQI.pinta(el);
  };

  /* ================================================================== BIBLIOTECA del profesorado */
  var fb = { q: '', nivel: '', unidad: '', comp: '', tipo: '', autor: '', tema: '', fecha: '', dif: '', fav: false, etiqueta: '' };
  window.AQL_BIBLIOTECA_PROFESOR = function (el) {
    var todos = recursos();
    function opciones(campo) { var v = []; todos.forEach(function (r) { var x = r[campo]; if (x && v.indexOf(x) === -1) v.push(x); }); return v.sort(); }
    var autores = opciones('autor'); var temas = opciones('tematica'); var unidades = opciones('unidad').sort(function (a, b) { return parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10); });
    var niveles = NIVELES.filter(function (n) { return todos.some(function (r) { return r.nivel === n; }); });
    function sel(id, k, et, ops) { return '<div class="lf ts-f"><label for="' + id + '">' + et + '</label><select id="' + id + '" data-fb="' + k + '"><option value="">Todos</option>' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (fb[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></div>'; }

    el.innerHTML = subnav('biblioteca') +
      cab('Biblioteca de AQ', 'Actividades y recursos del profesorado de AQ. Búscalos, guárdalos en favoritos y duplícalos para adaptarlos a tu grupo.', '<a class="lb lb-pri" href="#/studio/nueva">' + I('plus', 17) + 'Nueva actividad</a>') +
      '<div class="ts-bib-filtros lc">' +
        '<div class="ts-buscar">' + I('search', 17) + '<input type="search" id="ts-bq" value="' + esc(fb.q) + '" placeholder="Buscar por título, descripción o etiqueta" aria-label="Buscar en la biblioteca"></div>' +
        '<div class="ts-bib-sel">' +
          sel('ts-bn', 'nivel', 'Nivel', niveles.map(function (n) { return [n, n]; })) +
          sel('ts-bu', 'unidad', 'Unidad', unidades.map(function (n) { return [n, n]; })) +
          sel('ts-bc', 'comp', 'Competencia', Object.keys(AQL.COMP).filter(function (k) { return todos.some(function (r) { return r.competencia === k; }); }).map(function (k) { return [k, AQL.COMP[k].t]; })) +
          sel('ts-bt', 'tipo', 'Tipo de ejercicio', Object.keys(TIPOS).map(function (k) { return [k, TIPOS[k].t]; })) +
          sel('ts-ba', 'autor', 'Profesora', autores.map(function (a) { return [a, nombreProf(a)]; })) +
          sel('ts-bm', 'tema', 'Temática', temas.map(function (t) { return [t, t]; })) +
          sel('ts-bf', 'fecha', 'Fecha', [['7', 'Últimos 7 días'], ['30', 'Últimos 30 días'], ['trim', 'Este trimestre']]) +
          sel('ts-bd', 'dif', 'Dificultad', [['básica', 'Básica'], ['media', 'Media'], ['alta', 'Alta']]) +
        '</div>' +
        '<div class="ts-bib-fila"><button type="button" class="ts-toggle" id="ts-bfav" aria-pressed="' + fb.fav + '">' + I('star', 15) + 'Solo favoritos</button>' +
          (fb.etiqueta ? '<button type="button" class="ts-chip-f" id="ts-betq" aria-label="Quitar el filtro de etiqueta ' + esc(fb.etiqueta) + '">' + I('bookmark', 13) + esc(fb.etiqueta) + I('x', 13) + '</button>' : '') +
          '<span class="peq gris" id="ts-bcuenta" aria-live="polite"></span><button type="button" class="ts-mas" id="ts-blimpiar">' + I('rotate-ccw', 14) + 'Quitar filtros</button></div>' +
      '</div>' +
      '<div id="ts-bres"></div>';

    function filtra() {
      var n = norm(fb.q);
      return todos.filter(function (r) {
        if (n && norm(r.titulo + ' ' + (r.descripcion || '') + ' ' + (r.etiquetas || []).join(' ') + ' ' + r.tematica).indexOf(n) === -1) return false;
        if (fb.nivel && r.nivel !== fb.nivel) return false;
        if (fb.unidad && r.unidad !== fb.unidad) return false;
        if (fb.comp && r.competencia !== fb.comp) return false;
        if (fb.tipo && (r.tiposEj || []).indexOf(fb.tipo) === -1) return false;
        if (fb.autor && r.autor !== fb.autor) return false;
        if (fb.tema && r.tematica !== fb.tema) return false;
        if (fb.dif && r.dificultad !== fb.dif) return false;
        if (fb.fav && !r.fav) return false;
        if (fb.etiqueta && (r.etiquetas || []).indexOf(fb.etiqueta) === -1) return false;
        if (fb.fecha) { var lim = fb.fecha === 'trim' ? '2027-01-07' : sumaDias(HOY(), -parseInt(fb.fecha, 10)); if ((r.creada || '') < lim) return false; }
        return true;
      }).sort(function (x, y) { return (y.creada || '') < (x.creada || '') ? -1 : 1; });
    }
    function pintaRes() {
      var l = filtra(); var c = el.querySelector('#ts-bres');
      el.querySelector('#ts-bcuenta').textContent = plural(l.length, 'recurso', 'recursos');
      c.innerHTML = l.length ? '<ul class="ts-bib lc">' + l.map(function (r) {
        return '<li class="ts-bib-it"><button type="button" class="ts-fav" data-fav="' + r.id + '" aria-pressed="' + r.fav + '" aria-label="' + (r.fav ? 'Quitar de favoritos ' : 'Añadir a favoritos ') + esc(r.titulo) + '">' + I('star', 18) + '</button>' +
          '<div class="ts-bib-txt"><button type="button" class="ts-bib-tit" data-abrir="' + r.id + '">' + esc(r.titulo) + '</button>' +
          '<p class="gris peq">' + esc(r.descripcion || '') + '</p>' +
          '<div class="ts-meta">' + AQL.comp(r.competencia) + '<span>' + esc(r.nivel) + ' · ' + esc(r.unidad || '') + ' · ' + (r.tiposEj || []).map(function (t) { return TIPOS[t] ? TIPOS[t].t : t; }).join(', ') + '</span>' +
            (r.estado === 'borrador' ? AQL.tag('Tu borrador', 'aviso', 'pen-line') : '') +
            (r.etiquetas || []).map(function (t) { return '<button type="button" class="ts-etq" data-etq="' + esc(t) + '" aria-label="Filtrar por etiqueta ' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>' +
          '<div class="ts-bib-dat"><span>' + esc(nombreProf(r.autor)) + '</span><span class="gris peq">' + (r.creada ? AQD.fecha(r.creada, 'corta') : '') + ' · v' + (r.version || 1) + ' · ' + DIFIC[r.dificultad] + '</span></div>' +
          '<div class="ts-bib-acc"><button type="button" class="lb lb-fant lb-peq" data-pv="' + r.id + '"' + (preguntasDeRecurso(r) ? '' : ' disabled') + ' aria-label="Previsualizar ' + esc(r.titulo) + '">' + I('eye', 15) + '<span class="ts-oc">Ver</span></button>' +
            (r.noDuplicable ? '' : '<button type="button" class="lb lb-sec lb-peq" data-dup="' + r.id + '" aria-label="Duplicar ' + esc(r.titulo) + '">' + I('copy', 15) + '<span class="ts-oc">Duplicar</span></button>') + '</div></li>';
      }).join('') + '</ul>' : '<div class="ts-vacio lc">' + I('search', 22) + '<h2>No hay recursos con estos filtros</h2><p class="gris">Prueba a quitar alguno o a buscar con otra palabra.</p><button type="button" class="lb lb-sec" data-limpiar>Quitar filtros</button></div>';
      AQI.pinta(c);
      c.querySelectorAll('[data-fav]').forEach(function (b) { b.addEventListener('click', function () { var id = b.getAttribute('data-fav'); stGuarda(function (s) { var k = s.favoritos.indexOf(id); if (k > -1) s.favoritos.splice(k, 1); else s.favoritos.push(id); }); todos = recursos(); pintaRes(); var nb = el.querySelector('[data-fav="' + id + '"]'); if (nb) nb.focus(); }); });
      c.querySelectorAll('[data-etq]').forEach(function (b) { b.addEventListener('click', function () { fb.etiqueta = b.getAttribute('data-etq'); window.AQL_BIBLIOTECA_PROFESOR(el); }); });
      c.querySelectorAll('[data-abrir]').forEach(function (b) { b.addEventListener('click', function () { fichaRecurso(b.getAttribute('data-abrir'), b, function () { todos = recursos(); pintaRes(); }); }); });
      c.querySelectorAll('[data-pv]').forEach(function (b) { b.addEventListener('click', function () { var r = todos.filter(function (x) { return x.id === b.getAttribute('data-pv'); })[0]; previsualiza({ id: r.id, titulo: r.titulo, competencia: r.competencia, preguntas: preguntasDeRecurso(r) }, b); }); });
      c.querySelectorAll('[data-dup]').forEach(function (b) { b.addEventListener('click', function () { duplicaRecurso(b.getAttribute('data-dup')); }); });
      var lm = c.querySelector('[data-limpiar]'); if (lm) lm.addEventListener('click', limpiar);
    }
    function limpiar() { fb = { q: '', nivel: '', unidad: '', comp: '', tipo: '', autor: '', tema: '', fecha: '', dif: '', fav: false, etiqueta: '' }; window.AQL_BIBLIOTECA_PROFESOR(el); }
    el.querySelector('#ts-bq').addEventListener('input', function (e) { fb.q = e.target.value; pintaRes(); });
    el.querySelectorAll('[data-fb]').forEach(function (s) { s.addEventListener('change', function () { fb[s.getAttribute('data-fb')] = s.value; pintaRes(); }); });
    el.querySelector('#ts-bfav').addEventListener('click', function (e) { fb.fav = !fb.fav; e.currentTarget.setAttribute('aria-pressed', fb.fav); pintaRes(); });
    var be = el.querySelector('#ts-betq'); if (be) be.addEventListener('click', function () { fb.etiqueta = ''; window.AQL_BIBLIOTECA_PROFESOR(el); });
    el.querySelector('#ts-blimpiar').addEventListener('click', limpiar);
    AQI.pinta(el);
    pintaRes();
  };

  /* Ficha de un recurso: etiquetas, historial de versiones y acciones */
  function fichaRecurso(id, origen, alCambiar) {
    var r = recursos().filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var qs = preguntasDeRecurso(r);
    var m = dialogo('<div class="ts-pv-cab"><div><p class="ts-pv-et">' + AQL.comp(r.competencia) + ' <span>' + esc(r.nivel) + ' · ' + esc(r.unidad || '') + '</span></p><h2 id="ts-modal-t">' + esc(r.titulo) + '</h2></div><button type="button" class="ts-ic-b" data-x aria-label="Cerrar">' + I('x', 20) + '</button></div>' +
      '<div class="ts-ficha"><p>' + esc(r.descripcion || '') + '</p>' +
      '<dl class="ts-ficha-dl"><div><dt>Autora</dt><dd>' + esc(nombreProf(r.autor)) + '</dd></div><div><dt>Temática</dt><dd>' + esc(r.tematica || '–') + '</dd></div><div><dt>Dificultad</dt><dd>' + DIFIC[r.dificultad] + '</dd></div><div><dt>Preguntas</dt><dd>' + (r.npreg || 0) + '</dd></div><div><dt>Tipo</dt><dd>' + (r.tiposEj || []).map(function (t) { return TIPOS[t] ? TIPOS[t].t : t; }).join(', ') + '</dd></div><div><dt>Fecha</dt><dd>' + (r.creada ? AQD.fecha(r.creada) : '–') + '</dd></div></dl>' +
      '<h3>Etiquetas</h3><div class="ts-etqs" id="ts-etqs"></div><form class="ts-etq-form" id="ts-etq-f"><label class="sr-only" for="ts-etq-in">Nueva etiqueta</label><input id="ts-etq-in" class="lin" maxlength="24" placeholder="Nueva etiqueta"><button type="submit" class="lb lb-sec lb-peq">' + I('plus', 14) + 'Añadir</button></form>' +
      (qs ? '<h3>Preguntas</h3><ol class="ts-ficha-q">' + qs.slice(0, 6).map(function (q) { return '<li>' + I(TIPOS[q.tipo].i, 14) + '<span>' + esc(q.tipo === 'ordenar' ? q.correctas[0] : q.enunciado) + '</span></li>'; }).join('') + (qs.length > 6 ? '<li class="gris peq">y ' + (qs.length - 6) + ' más</li>' : '') + '</ol>' : '') +
      '<h3>Historial de versiones</h3>' + (r.historial && r.historial.length ? '<ol class="ts-versiones">' + r.historial.slice().sort(function (x, y) { return y.v - x.v; }).map(function (h, k) { return '<li' + (k === 0 ? ' class="es-actual"' : '') + '><b>v' + h.v + (k === 0 ? ' · actual' : '') + '</b><span>' + esc(h.nota) + '</span><small class="gris">' + esc(nombreProf(h.autor)) + ' · ' + AQD.fecha(h.fecha) + '</small></li>'; }).join('') + '</ol>' : '<p class="gris peq">Sin historial todavía.</p>') +
      (r.noDuplicable ? '<p class="ts-nodup">' + I('info', 14) + esc(r.noDuplicable) + '</p>' : '') +
      '<div class="ts-modal-acc">' + (qs ? '<button type="button" class="lb lb-sec" data-pv>' + I('eye', 15) + 'Previsualizar</button>' : '') + (r.estado !== 'borrador' && r.fuente !== 'biblioteca' ? '<a class="lb lb-sec" href="#/studio/resultados/' + r.id + '">' + I('chart-column', 15) + 'Resultados</a>' : '') + (r.noDuplicable ? '' : '<button type="button" class="lb lb-osc" data-dup>' + I('copy', 15) + 'Duplicar y editar</button>') + '</div></div>', 'ts-modal-med');
    function pintaEtq() {
      var e = (recursos().filter(function (x) { return x.id === id; })[0] || r).etiquetas || [];
      var c = m.querySelector('#ts-etqs');
      c.innerHTML = e.length ? e.map(function (t, k) { return '<span class="ts-chip-f">' + esc(t) + '<button type="button" data-qe="' + k + '" aria-label="Quitar etiqueta ' + esc(t) + '">' + I('x', 12) + '</button></span>'; }).join('') : '<span class="gris peq">Sin etiquetas</span>';
      AQI.pinta(c);
      c.querySelectorAll('[data-qe]').forEach(function (b) { b.addEventListener('click', function () { var nv = e.slice(); nv.splice(+b.getAttribute('data-qe'), 1); stGuarda(function (s) { s.etiquetas[id] = nv; }); pintaEtq(); m.querySelector('#ts-etq-in').focus(); }); });
    }
    pintaEtq();
    m.querySelector('#ts-etq-f').addEventListener('submit', function (ev) {
      ev.preventDefault(); var v = m.querySelector('#ts-etq-in').value.trim(); if (!v) return;
      var e = ((recursos().filter(function (x) { return x.id === id; })[0] || r).etiquetas || []).slice(); if (e.indexOf(v) === -1) e.push(v);
      stGuarda(function (s) { s.etiquetas[id] = e; }); m.querySelector('#ts-etq-in').value = ''; pintaEtq();
    });
    m.querySelector('[data-x]').addEventListener('click', cierraDialogo);
    m._alCerrar = alCambiar;
    var pv = m.querySelector('[data-pv]'); if (pv) pv.addEventListener('click', function () { var o = origen; m._alCerrar = null; cierraDialogo(); alCambiar && alCambiar(); previsualiza({ id: r.id, titulo: r.titulo, competencia: r.competencia, preguntas: qs }, o); });
    var dp = m.querySelector('[data-dup]'); if (dp) dp.addEventListener('click', function () { ultimoFoco = null; m._alCerrar = null; cierraDialogo(); duplicaRecurso(id); });
    var rs = m.querySelector('a[href^="#/studio/resultados"]'); if (rs) rs.addEventListener('click', function () { ultimoFoco = null; m._alCerrar = null; cierraDialogo(); });
  }

  /* ================================================================== registro de rutas */
  AQL.vista('studio', vistaStudio);
  AQL.vista('studio/nueva', vistaNueva);
  AQL.vista('studio/editar', vistaEditar);
  AQL.vista('studio/resultados', vistaResultados);
  AQL.vista('seguimiento', vistaSeguimiento);

  window.addEventListener('hashchange', cierraDialogo);
  // Refresco en vivo del seguimiento (entregas nuevas en esta pestaña; las de otras pestañas ya las repinta el armazón)
  AQD.escuchar(function (m) {
    if (m === 'studio' || m === 'otra-pestana' || m === 'sesion') return;
    if (m === 'restablecer') { ed = null; edInfo = {}; return; }
    if (document.getElementById('ts-modal')) return;
    var r = AQL.ruta();
    if (/^(studio\/resultados|seguimiento)/.test(r) || (r === 'inicio' && AQL.esProfesor())) AQL.render();
  });
})();
