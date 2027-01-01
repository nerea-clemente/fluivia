/* Modelo de datos de demostración compartido por AQ Website, AQ Portal, AQ Learn y AQ Play.
   Todos los alumnos y familias son ficticios. Se guarda en localStorage y se puede restablecer. */
(function () {
  var CLAVE = 'aq-demo-v3';
  var HOY = '2027-03-09'; // martes

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* ---------- Ejercicio de conditionals (lo usan Learn, el profesor y el seguimiento) ---------- */
  var CONDITIONALS = [
    { id: 'q1', concepto: 'zero', tipo: 'multiple', enunciado: 'If you heat ice, it ___.', opciones: ['melts', 'will melt', 'would melt', 'melted'], correctas: ['melts'], explicacion: 'Zero conditional: a general truth. If + present simple, present simple.' },
    { id: 'q2', concepto: 'first', tipo: 'multiple', enunciado: 'If it rains tomorrow, we ___ the match.', opciones: ['cancel', 'will cancel', 'would cancel', 'would have cancelled'], correctas: ['will cancel'], explicacion: 'First conditional: a real possibility in the future. If + present simple, will + infinitive.' },
    { id: 'q3', concepto: 'first', tipo: 'hueco', enunciado: 'Unless you ___ (hurry), you will miss the bus.', correctas: ['hurry'], explicacion: 'After "unless" we use the present simple, as in the first conditional: unless = if not.' },
    { id: 'q4', concepto: 'second', tipo: 'multiple', enunciado: 'If I ___ more time, I would learn to play the piano.', opciones: ['have', 'had', 'would have', 'had had'], correctas: ['had'], explicacion: 'Second conditional: an unreal or unlikely present situation. If + past simple, would + infinitive.' },
    { id: 'q5', concepto: 'second', tipo: 'hueco', enunciado: 'If I were you, I ___ (not / accept) that offer.', correctas: ["wouldn't accept", 'would not accept'], explicacion: 'Giving advice with "If I were you" uses the second conditional: would + infinitive. Both the contracted and the full form are correct.' },
    { id: 'q6', concepto: 'third', tipo: 'multiple', enunciado: 'If she had left earlier, she ___ the train.', opciones: ['would catch', 'would have caught', 'will catch', 'had caught'], correctas: ['would have caught'], explicacion: 'Third conditional: an imaginary past. If + past perfect, would have + past participle.' },
    { id: 'q7', concepto: 'third', tipo: 'hueco', enunciado: 'We ___ (not / get) lost if we had taken the map.', correctas: ["wouldn't have got", 'would not have got', "wouldn't have gotten", 'would not have gotten'], explicacion: 'Third conditional result clause: would have + past participle. British English prefers "got"; "gotten" is also accepted.' },
    { id: 'q8', concepto: 'mixed', tipo: 'multiple', enunciado: 'If I had studied medicine, I ___ a doctor now.', opciones: ['would be', 'would have been', 'will be', 'am'], correctas: ['would be'], explicacion: 'Mixed conditional: a past condition with a present result. If + past perfect, would + infinitive.' },
    { id: 'q9', concepto: 'mixed', tipo: 'transformacion', enunciado: 'I am not rich, so I didn\'t buy that house.', pista: 'If I ___ that house.', correctas: ['were rich, i would have bought', 'was rich, i would have bought', "were rich, i'd have bought", "was rich, i'd have bought"], explicacion: 'Mixed conditional: a present condition with a past result. If + past simple, would have + past participle. "Were" and "was" are both accepted after I.' },
    { id: 'q10', concepto: 'third', tipo: 'multiple', enunciado: 'Which sentence is correct?', opciones: ['If he would have called, I would have answered.', 'If he had called, I would have answered.', 'If he called, I would have answered.', 'If he has called, I would answer.'], correctas: ['If he had called, I would have answered.'], explicacion: 'We do not use "would" in the if-clause of a third conditional. The correct form is if + past perfect.' }
  ];
  var CONCEPTOS_COND = { zero: 'Zero conditional', first: 'First conditional', second: 'Second conditional', third: 'Third conditional', mixed: 'Mixed conditionals' };

  /* ---------- Alumnos ficticios ---------- */
  function sem(i) { var x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); }

  function semilla() {
    var profesores = [
      { id: 'piti', nombre: 'Piti Gaspar', cargo: 'Directora de estudios', foto: 'img/eq2.jpg', rol: 'direccion' },
      { id: 'simona', nombre: 'Simona Jurcikova', cargo: 'Responsable de exámenes de Cambridge', foto: 'img/eq6.jpg', rol: 'profesor' },
      { id: 'angela', nombre: 'Ángela Pérez', cargo: 'Profesora y apoyo educativo', foto: 'img/eq4.jpg', rol: 'profesor' },
      { id: 'alba', nombre: 'Alba Moral', cargo: 'Administración y profesora', foto: 'img/eq1.jpg', rol: 'profesor' },
      { id: 'ana', nombre: 'Ana Alonso', cargo: 'Profesora y apoyo educativo', foto: 'img/eq3.jpg', rol: 'profesor' },
      { id: 'mariajose', nombre: 'María José López', cargo: 'Recepción y asistencia a dirección', foto: 'img/eq5.jpg', rol: 'recepcion' }
    ];
    // dia: 1 lunes ... 5 viernes
    var grupos = [
      { id: 'inf-a', nombre: 'Little Stars A', etapa: 'Infantil', nivel: 'Pre A1', edad: '4–5 años', profesor: 'angela', aula: 'Aula 1', horario: [{ dia: 1, ini: '17:00', fin: '18:00' }, { dia: 3, ini: '17:00', fin: '18:00' }], capacidad: 8, alumnos: 7, examen: null },
      { id: 'inf-b', nombre: 'Little Stars B', etapa: 'Infantil', nivel: 'Pre A1', edad: '5–6 años', profesor: 'angela', aula: 'Aula 1', horario: [{ dia: 2, ini: '17:00', fin: '18:00' }, { dia: 4, ini: '17:00', fin: '18:00' }], capacidad: 8, alumnos: 8, examen: null },
      { id: 'pri-st', nombre: 'Starters', etapa: 'Primaria', nivel: 'Pre A1', edad: '7–8 años', profesor: 'ana', aula: 'Aula 2', horario: [{ dia: 1, ini: '17:00', fin: '18:00' }, { dia: 3, ini: '17:00', fin: '18:00' }], capacidad: 10, alumnos: 9, examen: 'Pre A1 Starters' },
      { id: 'pri-mo', nombre: 'Movers', etapa: 'Primaria', nivel: 'A1', edad: '8–9 años', profesor: 'ana', aula: 'Aula 2', horario: [{ dia: 2, ini: '17:30', fin: '18:30' }, { dia: 4, ini: '17:30', fin: '18:30' }], capacidad: 10, alumnos: 10, examen: 'A1 Movers' },
      { id: 'pri-fl', nombre: 'Flyers', etapa: 'Primaria', nivel: 'A2', edad: '10–11 años', profesor: 'alba', aula: 'Aula 4', horario: [{ dia: 1, ini: '18:00', fin: '19:00' }, { dia: 3, ini: '18:00', fin: '19:00' }], capacidad: 10, alumnos: 8, examen: 'A2 Flyers' },
      { id: 'eso-key', nombre: 'A2 Key A', etapa: 'ESO', nivel: 'A2', edad: '12–13 años', profesor: 'alba', aula: 'Aula 4', horario: [{ dia: 2, ini: '18:00', fin: '19:30' }, { dia: 4, ini: '18:00', fin: '19:30' }], capacidad: 10, alumnos: 9, examen: 'A2 Key for Schools' },
      { id: 'eso-pet', nombre: 'B1 Preliminary A', etapa: 'ESO', nivel: 'B1', edad: '13–14 años', profesor: 'simona', aula: 'Aula 3', horario: [{ dia: 1, ini: '18:00', fin: '19:30' }, { dia: 3, ini: '18:00', fin: '19:30' }], capacidad: 10, alumnos: 10, examen: 'B1 Preliminary for Schools' },
      { id: 'eso-pet-b', nombre: 'B1 Preliminary B', etapa: 'ESO', nivel: 'B1', edad: '14–15 años', profesor: 'ana', aula: 'Aula 2', horario: [{ dia: 2, ini: '18:30', fin: '20:00' }, { dia: 4, ini: '18:30', fin: '20:00' }], capacidad: 10, alumnos: 7, examen: 'B1 Preliminary for Schools' },
      { id: 'b2a', nombre: 'B2 First A', etapa: 'ESO y Bachillerato', nivel: 'B2', edad: '15–17 años', profesor: 'simona', aula: 'Aula 3', horario: [{ dia: 2, ini: '17:30', fin: '19:00' }, { dia: 4, ini: '17:30', fin: '19:00' }], capacidad: 10, alumnos: 9, examen: 'B2 First for Schools' },
      { id: 'b2b', nombre: 'B2 First B', etapa: 'ESO y Bachillerato', nivel: 'B2', edad: '16–17 años', profesor: 'piti', aula: 'Aula 5', horario: [{ dia: 1, ini: '19:00', fin: '20:30' }, { dia: 3, ini: '19:00', fin: '20:30' }], capacidad: 10, alumnos: 8, examen: 'B2 First for Schools' },
      { id: 'c1a', nombre: 'C1 Advanced', etapa: 'Bachillerato', nivel: 'C1', edad: '17–18 años', profesor: 'simona', aula: 'Aula 3', horario: [{ dia: 2, ini: '19:15', fin: '20:45' }, { dia: 4, ini: '19:15', fin: '20:45' }], capacidad: 10, alumnos: 7, examen: 'C1 Advanced' },
      { id: 'ad-b1', nombre: 'Adultos B1', etapa: 'Adultos', nivel: 'B1', edad: 'Adultos', profesor: 'alba', aula: 'Aula 4', horario: [{ dia: 1, ini: '19:30', fin: '21:00' }, { dia: 3, ini: '19:30', fin: '21:00' }], capacidad: 10, alumnos: 6, examen: null },
      { id: 'ad-b2', nombre: 'Adultos B2', etapa: 'Adultos', nivel: 'B2', edad: 'Adultos', profesor: 'piti', aula: 'Aula 5', horario: [{ dia: 2, ini: '20:00', fin: '21:30' }, { dia: 4, ini: '20:00', fin: '21:30' }], capacidad: 10, alumnos: 8, examen: 'B2 First' },
      { id: 'ad-c1', nombre: 'Intensivo C1', etapa: 'Adultos', nivel: 'C1', edad: 'Adultos', profesor: 'piti', aula: 'Aula 5', horario: [{ dia: 5, ini: '17:00', fin: '20:00' }], capacidad: 10, alumnos: 9, examen: 'C1 Advanced' }
    ];

    var NOMBRES = ['Hugo Ferrer Pons', 'Carla Navarro Gil', 'Marc Gil Aparici', 'Irene Soriano Vidal', 'Álex Peris Mora', 'Sofía Ros Cabo', 'Daniel Llopis Sanz', 'Paula Torres Bou',
      'Leo Martí Sales', 'Vega Pla Roig', 'Mateo Sanchis Orts', 'Julia Bellver Cano', 'Adrián Moreno Gimeno', 'Lola Castelló Ibáñez', 'Iker Blasco Ruiz', 'Emma Rubio Serra',
      'Pau Esteve Marco', 'Noa Giner Alba', 'Bruno Cervera Sancho', 'Alma Ferrando Tena', 'Gael Izquierdo Pardo', 'Carmen Almela Forner', 'Izan Tormo Lluch', 'Aitana Server Casas'];

    var alumnos = [
      { id: 'lucia', nombre: 'Lucía Martínez Soler', corto: 'Lucía', grupo: 'b2a', edad: 16, familia: 'fam-martinez', desde: 2019, iniciales: 'LM' },
      { id: 'pablo', nombre: 'Pablo Martínez Soler', corto: 'Pablo', grupo: 'pri-mo', edad: 9, familia: 'fam-martinez', desde: 2023, iniciales: 'PM' }
    ];
    // Resto del grupo B2 First A (8) y de Movers (9)
    for (var i = 0; i < 8; i++) { var n = NOMBRES[i]; alumnos.push({ id: 'b2a-' + i, nombre: n, corto: n.split(' ')[0], grupo: 'b2a', edad: 15 + (i % 3), familia: 'fam-' + i, desde: 2018 + (i % 5), iniciales: n.split(' ')[0][0] + n.split(' ')[1][0] }); }
    for (var j = 0; j < 9; j++) { var m = NOMBRES[8 + j]; alumnos.push({ id: 'mo-' + j, nombre: m, corto: m.split(' ')[0], grupo: 'pri-mo', edad: 8 + (j % 2), familia: 'fam-m' + j, desde: 2022 + (j % 3), iniciales: m.split(' ')[0][0] + m.split(' ')[1][0] }); }
    // Algunos alumnos de otros grupos (para renovaciones, CRM y Cambridge)
    var otros = [['eso-pet', 17], ['eso-pet', 18], ['c1a', 19], ['c1a', 20], ['b2b', 21], ['eso-key', 22], ['pri-fl', 23]];
    otros.forEach(function (o, k) { var nm = NOMBRES[o[1]]; alumnos.push({ id: 'ot-' + k, nombre: nm, corto: nm.split(' ')[0], grupo: o[0], edad: { 'eso-pet': 14, 'c1a': 17, 'b2b': 16, 'eso-key': 13, 'pri-fl': 10 }[o[0]] + (k % 2), familia: 'fam-o' + k, desde: 2020 + (k % 4), iniciales: nm.split(' ')[0][0] + nm.split(' ')[1][0] }); });

    var familias = [{ id: 'fam-martinez', tutor: 'Laura Soler', corto: 'Laura', relacion: 'madre', hijos: ['lucia', 'pablo'], telefono: '600 000 000', correo: 'laura.soler@ejemplo.es' }];
    alumnos.forEach(function (a) { if (a.familia !== 'fam-martinez') familias.push({ id: a.familia, tutor: 'Familia de ' + a.corto, corto: 'Familia de ' + a.corto, hijos: [a.id] }); });

    /* Entregas del ejercicio de conditionals (todo el grupo menos Lucía, que lo hará en la demo) */
    var entregas = [];
    // Fallos por alumno (dan medias realistas: third conditional es el concepto más flojo)
    var FALLOS = [[], ['q5', 'q10', 'q9'], ['q3', 'q4', 'q6', 'q7', 'q9'], ['q7', 'q10', 'q5'], ['q6', 'q10', 'q8', 'q4'], ['q7', 'q9', 'q10'], ['q2', 'q7']];
    var ERRORES = { q2: 'would cancel', q3: "don't hurry", q4: 'would have', q5: "won't accept", q6: 'would catch', q7: "wouldn't get", q8: 'would have been', q9: 'were rich, I would buy', q10: 'If he would have called, I would have answered.' };
    for (var e = 0; e < 7; e++) { // b2a-0 .. b2a-6 han entregado; b2a-7 y Lucía, no
      var res = {}, resp = {}, aciertos = 0;
      CONDITIONALS.forEach(function (q) {
        var ok = FALLOS[e].indexOf(q.id) === -1; res[q.id] = ok; if (ok) aciertos++;
        resp[q.id] = ok ? q.correctas[0] : ERRORES[q.id];
      });
      entregas.push({ id: 'ent-' + e, actividad: 'act-cond', alumno: 'b2a-' + e, resultados: res, respuestas: resp, aciertos: aciertos, total: CONDITIONALS.length, intentos: e % 3 === 0 ? 2 : 1, fecha: e < 4 ? '2027-03-06' : '2027-03-08', minutos: 9 + e });
    }

    /* Entregas de reported speech (actividad cerrada el 2/3): entregó todo el grupo, acierto medio 74 % */
    [['lucia', 6, '2027-03-01'], ['b2a-0', 7, '2027-02-28'], ['b2a-1', 5, '2027-03-01'], ['b2a-2', 6, '2027-03-02'], ['b2a-3', 6, '2027-02-27'], ['b2a-4', 5, '2027-03-02'], ['b2a-5', 7, '2027-03-01'], ['b2a-6', 6, '2027-02-28'], ['b2a-7', 5, '2027-03-02']].forEach(function (x, k) {
      var res = {}; for (var q = 1; q <= 8; q++) res['p' + q] = true;
      var fallan = [[3, 7], [5], [2, 5, 8], [4, 7], [3, 6], [1, 5, 7], [6], [5, 8], [2, 4, 7]][k];
      fallan.forEach(function (q) { res['p' + q] = false; });
      entregas.push({ id: 'ent-rep-' + x[0], actividad: 'act-reported', alumno: x[0], resultados: res, aciertos: x[1], total: 8, intentos: 1, fecha: x[2], minutos: 8 + (k % 4) });
    });

    var actividades = [
      { id: 'act-cond', titulo: 'Conditionals Revision', descripcion: 'Zero, first, second, third and mixed conditionals.', grupo: 'b2a', alumnos: null, competencia: 'grammar', tipo: 'Practice', nivel: 'B2', unidad: 'Unit 7', minutos: 12, entrega: '2027-03-11', estado: 'publicada', autor: 'simona', preguntas: CONDITIONALS.length, creada: '2027-03-04', version: 2 },
      { id: 'act-reported', titulo: 'Reported speech: statements and questions', descripcion: 'Rewrite sentences in reported speech.', grupo: 'b2a', competencia: 'grammar', tipo: 'Practice', nivel: 'B2', unidad: 'Unit 6', minutos: 10, entrega: '2027-03-02', estado: 'cerrada', autor: 'simona', preguntas: 8, creada: '2027-02-24', version: 1, media: 74 },
      { id: 'act-wf', titulo: 'Word formation: nouns and adjectives', descripcion: 'Use of English Part 3 practice.', grupo: 'b2a', competencia: 'use', tipo: 'Exam Preparation', nivel: 'B2', unidad: 'Unit 7', minutos: 15, entrega: '2027-03-16', estado: 'publicada', autor: 'simona', preguntas: 8, creada: '2027-03-08', version: 1 },
      { id: 'act-essay', titulo: 'Essay: Should homework be banned?', descripcion: 'Writing Part 1. 140–190 words.', grupo: 'b2a', competencia: 'writing', tipo: 'Writing', nivel: 'B2', unidad: 'Unit 7', minutos: 40, entrega: '2027-03-12', estado: 'publicada', autor: 'simona', preguntas: 1, creada: '2027-03-05', version: 1 },
      { id: 'act-animals', titulo: 'Farm and wild animals', descripcion: 'Vocabulary with pictures and audio.', grupo: 'pri-mo', competencia: 'vocabulary', tipo: 'AQ Play', juego: 'listen-touch', nivel: 'A1', unidad: 'Unit 5', minutos: 8, entrega: '2027-03-12', estado: 'publicada', autor: 'ana', preguntas: 10, creada: '2027-03-03', version: 1 }
    ];

    var writings = [
      { id: 'wr-1', actividad: 'act-essay', alumno: 'b2a-1', fecha: '2027-03-08', palabras: 176, estado: 'pendiente', texto: 'Nowadays, many students spend several hours a day doing homework. Some people think it should be banned, while others believe it is necessary. In my opinion, homework is useful, but teachers should give less of it.\n\nFirstly, homework helps students to practise what they have learnt at school. If we did not revise at home, we would forget many things very quickly. Moreover, it teaches us to organise our time.\n\nOn the other hand, too much homework can be stressful. Many teenagers also do sports or music after school, so they do not have enough time to rest. In addition, some students have nobody at home who can help them.\n\nTo sum up, I do not think homework should be banned completely. However, it would be better if teachers coordinated with each other and gave shorter tasks.' },
      { id: 'wr-2', actividad: 'act-essay', alumno: 'b2a-4', fecha: '2027-03-09', palabras: 162, estado: 'pendiente', texto: 'Homework is a topic that causes a lot of discussion. I think that it have advantages and disadvantages.\n\nOne advantage is that you can practise. For example if you do exercises of maths at home you learn better. Also the parents can see what their children are doing at school.\n\nHowever, homework takes a lot of time. When I arrive home at six o\'clock I am very tired and I need to do homework until nine. I think this is not healthy for young people.\n\nIn conclusion, homework should not be banned but it must be less. Teachers should think about the students have other activities too.' }
    ];

    var simulacros = [
      { id: 'sim-1', alumno: 'lucia', examen: 'B2 First for Schools', fecha: '2026-11-20', modo: 'examen', partes: { reading: 163, use: 154, writing: 160, listening: 168, speaking: 165 } },
      { id: 'sim-2', alumno: 'lucia', examen: 'B2 First for Schools', fecha: '2027-01-29', modo: 'examen', partes: { reading: 168, use: 159, writing: 164, listening: 171, speaking: 167 } },
      { id: 'sim-3', alumno: 'lucia', examen: 'B2 First for Schools', fecha: '2027-02-26', modo: 'examen', partes: { reading: 171, use: 161, writing: 166, listening: 173, speaking: 170 } }
    ];

    // Preparación Cambridge del grupo B2 First A: puntuaciones de práctica en la Cambridge English Scale
    var prepCambridge = alumnos.filter(function (a) { return a.grupo === 'b2a'; }).map(function (a, k) {
      if (a.id === 'lucia') return { alumno: 'lucia', partes: { reading: 171, use: 161, writing: 166, listening: 173, speaking: 170 }, simulacros: 3 };
      var base = 154 + Math.round(sem(k * 13) * 22);
      return { alumno: a.id, partes: { reading: base + 3, use: base - 4, writing: base + Math.round(sem(k) * 6) - 2, listening: base + 5, speaking: base + 2 }, simulacros: 2 + (k % 2) };
    });

    var asistencia = {};
    // Sesiones pasadas del B2 First A (marzo)
    ['2027-03-02', '2027-03-04'].forEach(function (f, fi) {
      var reg = {};
      alumnos.filter(function (a) { return a.grupo === 'b2a'; }).forEach(function (a, k) { reg[a.id] = (fi === 1 && k === 3) ? 'ausente-j' : (fi === 0 && k === 5 ? 'retraso' : 'presente'); });
      asistencia['b2a|' + f] = reg;
    });

    var renovaciones = [];
    alumnos.forEach(function (a, k) {
      var g = grupos.filter(function (x) { return x.id === a.grupo; })[0];
      var sig = { 'b2a': 'C1 Advanced A', 'pri-mo': 'Flyers A', 'eso-pet': 'B2 First B', 'c1a': 'C2 Proficiency', 'b2b': 'C1 Advanced A', 'eso-key': 'B1 Preliminary A', 'pri-fl': 'A2 Key A' }[a.grupo] || g.nombre;
      var hor = { 'b2a': 'Martes y jueves, 17:30', 'pri-mo': 'Lunes y miércoles, 18:00', 'eso-pet': 'Lunes y miércoles, 19:00', 'c1a': 'Martes y jueves, 19:15', 'b2b': 'Martes y jueves, 17:30', 'eso-key': 'Lunes y miércoles, 18:00', 'pri-fl': 'Martes y jueves, 18:00' }[a.grupo];
      var estado = a.id === 'lucia' ? 'pendiente' : a.id === 'pablo' ? 'confirmada' : ['confirmada', 'confirmada', 'pendiente', 'confirmada', 'info', 'confirmada', 'pendiente', 'baja', 'confirmada'][k % 9];
      var hist = [{ fecha: '2027-03-01', texto: 'Propuesta de reserva enviada por correo', canal: 'correo' }];
      if (estado === 'confirmada') hist.push({ fecha: '2027-03-0' + (2 + (k % 6)), texto: 'Plaza confirmada desde AQ Portal', canal: 'portal' });
      if (estado === 'info') hist.push({ fecha: '2027-03-05', texto: 'La familia pide información sobre horarios', canal: 'portal' });
      if (estado === 'baja') hist.push({ fecha: '2027-03-04', texto: 'La familia indica que no continuará (cambio de residencia)', canal: 'teléfono' });
      renovaciones.push({ alumno: a.id, estado: estado, grupoRecomendado: sig, horarioRecomendado: hor, historial: hist, recordatorios: 0 });
    });

    var leads = [
      { id: 'ld-1', nombre: 'Marta Gómez', para: 'Su hijo, 7 años', interes: 'Inglés para Primaria', contacto: '611 222 333', origen: 'Web · preinscripción', fecha: '2027-03-08', estado: 'contactado', notas: 'Llamada el 8/3. Viene a la prueba el jueves.' },
      { id: 'ld-2', nombre: 'Jorge Albiol', para: 'Él mismo', interes: 'Adultos · B2', contacto: 'jorge@ejemplo.es', origen: 'Web · prueba de nivel', fecha: '2027-03-07', estado: 'prueba', nivelPrueba: 'B1+', notas: 'Prueba online B1+. Propuesta: Adultos B2 en septiembre o Adultos B1 ya.' },
      { id: 'ld-3', nombre: 'Elena Part', para: 'Su hija, 14 años', interes: 'Cambridge B1', contacto: '622 444 555', origen: 'Teléfono', fecha: '2027-03-05', estado: 'propuesta', notas: 'Propuesta: B1 Preliminary B (martes y jueves 18:30).' },
      { id: 'ld-4', nombre: 'Rubén Sala', para: 'Su hijo, 5 años', interes: 'Infantil', contacto: '633 666 777', origen: 'Recomendación', fecha: '2027-03-03', estado: 'matriculado', notas: 'Matriculado en Little Stars B.' },
      { id: 'ld-5', nombre: 'Inés Vañó', para: 'Ella misma', interes: 'Intensivo C1', contacto: 'ines@ejemplo.es', origen: 'Web · preinscripción', fecha: '2027-03-09', estado: 'nuevo', notas: '' }
    ];

    var comunicaciones = [
      { id: 'cm-1', fecha: '2027-03-08', de: 'simona', para: 'fam-martinez', alumno: 'lucia', tipo: 'comentario', asunto: 'Comentario de Simona sobre Lucía', texto: 'Lucía ha mejorado mucho en Listening. Esta semana conviene repasar el third conditional antes del simulacro de marzo.', leida: false, canal: 'portal' },
      { id: 'cm-2', fecha: '2027-03-05', de: 'centro', para: 'todas', tipo: 'aviso', asunto: 'Inscripción a los exámenes de Cambridge de junio', texto: 'El plazo para confirmar la inscripción en los exámenes de junio termina el 26 de marzo. Puedes hacerlo desde el apartado Exámenes oficiales.', leida: true, canal: 'portal' },
      { id: 'cm-3', fecha: '2027-03-01', de: 'centro', para: 'fam-martinez', tipo: 'renovacion', asunto: 'Reserva de plaza 2027–2028', texto: 'Ya puedes reservar la plaza de Lucía y de Pablo para el curso 2027–2028.', leida: true, canal: 'correo' },
      { id: 'cm-4', fecha: '2027-03-04', de: 'ana', para: 'fam-martinez', alumno: 'pablo', tipo: 'comentario', asunto: 'Comentario de Ana sobre Pablo', texto: 'Pablo participa mucho en clase. Esta semana hemos trabajado los animales y le encanta el juego de Listen & Touch.', leida: true, canal: 'portal' }
    ];

    var avisos = [
      { id: 'av-1', fecha: '2027-03-09', para: 'todas', titulo: 'Semana de simulacros', texto: 'Del 22 al 26 de marzo los grupos de Cambridge hacen un simulacro completo en horario de clase.', tipo: 'info' },
      { id: 'av-2', fecha: '2027-03-05', para: 'todas', titulo: 'Inscripción a los exámenes de junio', texto: 'El plazo termina el 26 de marzo.', tipo: 'aviso' },
      { id: 'av-3', fecha: '2027-03-19', para: 'todas', titulo: 'Festivo el 19 de marzo', texto: 'El centro permanece cerrado por Sant Josep.', tipo: 'info' }
    ];

    var avisosInternos = [
      { id: 'ai-1', fecha: '2027-03-09', de: 'piti', texto: 'Reunión de coordinación el jueves 11 a las 16:00 en el Aula 5.' },
      { id: 'ai-2', fecha: '2027-03-08', de: 'mariajose', texto: 'Los simulacros de la semana del 22 están impresos en secretaría.' }
    ];

    var recibos = [
      { id: 'rc-1', familia: 'fam-martinez', concepto: 'Mensualidad de marzo · Lucía y Pablo', fecha: '2027-03-01', estado: 'pagado' },
      { id: 'rc-2', familia: 'fam-martinez', concepto: 'Mensualidad de febrero · Lucía y Pablo', fecha: '2027-02-01', estado: 'pagado' },
      { id: 'rc-3', familia: 'fam-martinez', concepto: 'Derechos de examen B2 First for Schools · Lucía', fecha: '2027-03-05', estado: 'pendiente', vence: '2027-03-26' },
      { id: 'rc-4', familia: 'fam-martinez', concepto: 'Material de curso · Pablo', fecha: '2026-10-01', estado: 'pagado' }
    ];

    var inscripciones = [
      { id: 'ins-1', alumno: 'lucia', examen: 'B2 First for Schools', fecha: '2027-06-12', centro: 'AQ Centro de Inglés (centro examinador)', estado: 'pendiente', documentacion: 'Falta copia del DNI', pago: 'pendiente' },
      { id: 'ins-2', alumno: 'pablo', examen: 'A1 Movers', fecha: '2027-06-05', centro: 'AQ Centro de Inglés', estado: 'confirmada', documentacion: 'Completa', pago: 'pagado' }
    ];

    var inglaterra = {
      programas: [
        { id: 'bedford', nombre: 'Bedford School', edad: '12–17 años', fechas: '4 al 25 de julio de 2027', plazas: 20, ocupadas: 14 },
        { id: 'moreton', nombre: 'Moreton Hall', edad: '9–14 años', fechas: '11 al 25 de julio de 2027', plazas: 16, ocupadas: 11 },
        { id: 'obs', nombre: 'Oxford · OBS', edad: '14–17 años', fechas: '1 al 15 de agosto de 2027', plazas: 12, ocupadas: 5 }
      ],
      solicitudes: [
        { id: 'in-1', alumno: 'lucia', programa: 'bedford', estado: 'informacion', documentos: { pasaporte: false, autorizacion: false, seguro: false }, pago: 'no iniciado' },
        { id: 'in-2', alumno: 'b2a-2', programa: 'bedford', estado: 'confirmada', documentos: { pasaporte: true, autorizacion: true, seguro: false }, pago: 'reserva pagada' },
        { id: 'in-3', alumno: 'ot-0', programa: 'obs', estado: 'documentacion', documentos: { pasaporte: true, autorizacion: false, seguro: false }, pago: 'reserva pagada' }
      ]
    };

    var informes = [
      { id: 'inf-lucia-2', alumno: 'lucia', trimestre: '2.º trimestre', estado: 'borrador', autor: 'simona', texto: '' },
      { id: 'inf-lucia-1', alumno: 'lucia', trimestre: '1.er trimestre', estado: 'publicado', autor: 'simona', fecha: '2026-12-18', texto: 'Lucía ha empezado el curso con muy buena actitud. Destaca en Listening y Reading. Debe seguir trabajando la precisión gramatical en Use of English.' },
      { id: 'inf-pablo-1', alumno: 'pablo', trimestre: '1.er trimestre', estado: 'publicado', autor: 'ana', fecha: '2026-12-18', texto: 'Pablo participa con entusiasmo y ha ampliado mucho su vocabulario. Le cuesta todavía escribir palabras nuevas sin modelo.' }
    ];

    var notas = { // calificaciones del 2.º trimestre (escala 0–10)
      lucia: [{ nombre: 'Unit 5 test', fecha: '2027-01-28', nota: 8.2 }, { nombre: 'Writing: review', fecha: '2027-02-11', nota: 7.5 }, { nombre: 'Unit 6 test', fecha: '2027-02-25', nota: 8.6 }, { nombre: 'Speaking Part 2', fecha: '2027-03-04', nota: 8.0 }],
      pablo: [{ nombre: 'Unit 4 · vocabulary', fecha: '2027-02-10', nota: 9.0 }, { nombre: 'Reading · The zoo', fecha: '2027-02-24', nota: 8.0 }]
    };

    var tutorias = [];
    var incidencias = [
      { id: 'inc-1', fecha: '2027-03-04', grupo: 'b2a', alumno: 'b2a-3', tipo: 'ausencia justificada', texto: 'Cita médica (avisó la familia).', estado: 'cerrada' }
    ];

    var registro = [
      { t: '2027-03-09T09:12', flujo: 'captacion', texto: 'Nueva solicitud web de Inés Vañó (Intensivo C1). Aviso a recepción.', simulado: true },
      { t: '2027-03-08T18:40', flujo: 'aprendizaje', texto: 'Marc Gil ha entregado Conditionals Revision (7/10).', simulado: false },
      { t: '2027-03-08T12:05', flujo: 'renovaciones', texto: 'Renovación confirmada: Pablo Martínez (Flyers A).', simulado: false }
    ];

    return {
      version: 2, hoy: HOY, curso: '2026–2027', cursoSiguiente: '2027–2028',
      centro: { nombre: 'AQ Centro de Inglés', direccion: 'Calle Montcada, 11 · 46500 Sagunto', telefono: '962 650 989', correo: 'info@aqcentrodeingles.com' },
      profesores: profesores, grupos: grupos, alumnos: alumnos, familias: familias,
      actividades: actividades, entregas: entregas, writings: writings, simulacros: simulacros, prepCambridge: prepCambridge,
      asistencia: asistencia, renovaciones: renovaciones, leads: leads, comunicaciones: comunicaciones,
      avisos: avisos, avisosInternos: avisosInternos, recibos: recibos, inscripciones: inscripciones, inglaterra: inglaterra,
      informes: informes, notas: notas, tutorias: tutorias, incidencias: incidencias, registro: registro,
      actividadesPropias: [], // creadas en Teacher Studio durante la demo
      resultadosPlay: [],
      sesion: { usuario: 'lucia', rol: 'alumno' },
      preferencias: { reducirAnimaciones: false }
    };
  }

  /* ---------- Persistencia ---------- */
  var estado = null;
  function cargar() {
    try { var s = localStorage.getItem(CLAVE); if (s) { estado = JSON.parse(s); if (estado && estado.version === 2) return; } } catch (e) {}
    estado = semilla(); guardarYa();
  }
  function guardarYa() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) {} }
  function avisa(motivo) { try { document.dispatchEvent(new CustomEvent('aq:datos', { detail: { motivo: motivo || '' } })); } catch (e) {} }

  window.addEventListener('storage', function (ev) {
    if (ev.key === CLAVE) { cargar(); avisa('otra-pestana'); }
  });

  /* ---------- Usuarios de la demo (un único acceso para AQ Portal y AQ Learn) ---------- */
  var USUARIOS = {
    lucia: { id: 'lucia', rol: 'alumno', nombre: 'Lucía Martínez', corto: 'Lucía', detalle: 'Alumna · B2 First A', alumno: 'lucia', iniciales: 'LM' },
    pablo: { id: 'pablo', rol: 'alumno', nombre: 'Pablo Martínez', corto: 'Pablo', detalle: 'Alumno · Movers (Primaria)', alumno: 'pablo', iniciales: 'PM', infantil: true },
    laura: { id: 'laura', rol: 'familia', nombre: 'Laura Soler', corto: 'Laura', detalle: 'Familia · madre de Lucía y Pablo', familia: 'fam-martinez', iniciales: 'LS' },
    simona: { id: 'simona', rol: 'profesor', nombre: 'Simona Jurcikova', corto: 'Simona', detalle: 'Profesora · B1, B2 y C1', profesor: 'simona', iniciales: 'SJ', foto: 'img/eq6.jpg' },
    ana: { id: 'ana', rol: 'profesor', nombre: 'Ana Alonso', corto: 'Ana', detalle: 'Profesora · Primaria y B1', profesor: 'ana', iniciales: 'AA', foto: 'img/eq3.jpg' },
    piti: { id: 'piti', rol: 'direccion', nombre: 'Piti Gaspar', corto: 'Piti', detalle: 'Dirección de estudios', profesor: 'piti', iniciales: 'PG', foto: 'img/eq2.jpg' }
  };

  cargar();
  if (estado.preferencias && estado.preferencias.reducirAnimaciones) document.documentElement.classList.add('sin-animaciones');

  function porId(lista, id) { for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i]; return null; }
  function fechaObj(s) { var p = s.split('T')[0].split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

  var AQD = {
    CONDITIONALS: CONDITIONALS,
    CONCEPTOS_COND: CONCEPTOS_COND,
    USUARIOS: USUARIOS,
    get d() { return estado; },
    hoy: function () { return estado.hoy; },
    /* Cambia datos, guarda y avisa a todas las vistas abiertas (también en otras pestañas) */
    guardar: function (fn, motivo) { fn(estado); guardarYa(); avisa(motivo); },
    restablecer: function () { var ses = estado.sesion; estado = semilla(); estado.sesion = ses; guardarYa(); avisa('restablecer'); },
    escuchar: function (fn) { document.addEventListener('aq:datos', function (e) { fn(e.detail && e.detail.motivo); }); },

    /* Sesión compartida Portal + Learn */
    usuario: function () { return USUARIOS[estado.sesion.usuario] || USUARIOS.lucia; },
    entrar: function (id) { if (!USUARIOS[id]) return; AQD.guardar(function (d) { d.sesion = { usuario: id, rol: USUARIOS[id].rol }; }, 'sesion'); },

    /* Consultas */
    alumno: function (id) { return porId(estado.alumnos, id); },
    grupo: function (id) { return porId(estado.grupos, id); },
    profesor: function (id) { return porId(estado.profesores, id); },
    familia: function (id) { return porId(estado.familias, id); },
    actividad: function (id) { return porId(estado.actividades, id) || porId(estado.actividadesPropias, id); },
    alumnosDe: function (grupoId) { return estado.alumnos.filter(function (a) { return a.grupo === grupoId; }); },
    gruposDe: function (profId) { return estado.grupos.filter(function (g) { return g.profesor === profId; }); },
    renovacion: function (alumnoId) { for (var i = 0; i < estado.renovaciones.length; i++) if (estado.renovaciones[i].alumno === alumnoId) return estado.renovaciones[i]; return null; },
    entregasDe: function (actId) { return estado.entregas.filter(function (e) { return e.actividad === actId; }); },
    actividadesDeAlumno: function (alumnoId) {
      var a = AQD.alumno(alumnoId); if (!a) return [];
      return estado.actividades.concat(estado.actividadesPropias).filter(function (x) { return x.estado !== 'borrador' && (x.grupo === a.grupo && (!x.alumnos || x.alumnos.indexOf(alumnoId) > -1)); });
    },
    entregaDe: function (actId, alumnoId) { var r = null; estado.entregas.forEach(function (e) { if (e.actividad === actId && e.alumno === alumnoId) r = e; }); return r; },
    /* % de acierto por concepto del ejercicio de conditionals para un grupo */
    conceptosCond: function (grupoId) {
      var tot = {}, ok = {}; Object.keys(CONCEPTOS_COND).forEach(function (c) { tot[c] = 0; ok[c] = 0; });
      AQD.entregasDe('act-cond').forEach(function (e) {
        var al = AQD.alumno(e.alumno); if (!al || al.grupo !== grupoId) return;
        CONDITIONALS.forEach(function (q) { tot[q.concepto]++; if (e.resultados[q.id]) ok[q.concepto]++; });
      });
      var r = {}; Object.keys(tot).forEach(function (c) { r[c] = tot[c] ? Math.round(ok[c] / tot[c] * 100) : null; }); return r;
    },
    sesionesHoy: function (profId) {
      var dia = fechaObj(estado.hoy).getDay(); var out = [];
      estado.grupos.forEach(function (g) { if (profId && g.profesor !== profId) return; g.horario.forEach(function (h) { if (h.dia === dia) out.push({ grupo: g, ini: h.ini, fin: h.fin }); }); });
      return out.sort(function (a, b) { return a.ini < b.ini ? -1 : 1; });
    },
    proximaClase: function (grupoId) {
      var g = AQD.grupo(grupoId); var base = fechaObj(estado.hoy);
      for (var k = 0; k < 8; k++) { var f = new Date(base); f.setDate(base.getDate() + k); var dd = f.getDay(); for (var i = 0; i < g.horario.length; i++) if (g.horario[i].dia === dd) return { fecha: AQD.iso(f), ini: g.horario[i].ini, fin: g.horario[i].fin, aula: g.aula }; }
      return null;
    },
    horarioTexto: function (g) {
      var dias = g.horario.map(function (h) { return DIAS[h.dia]; });
      var t = dias.length > 1 ? dias.slice(0, -1).join(', ') + ' y ' + dias[dias.length - 1] : dias[0];
      return t.charAt(0).toUpperCase() + t.slice(1) + ', ' + g.horario[0].ini + '–' + g.horario[0].fin;
    },

    /* Registro de flujos del ecosistema (lo que conecta las piezas) */
    evento: function (flujo, texto, simulado) {
      AQD.guardar(function (d) { d.registro.unshift({ t: d.hoy + 'T' + AQD.ahora(), flujo: flujo, texto: texto, simulado: simulado !== false }); d.registro = d.registro.slice(0, 80); }, 'registro');
    },
    /* Aviso visual de acción simulada (correo, SMS, pago...) */
    simulado: function (texto) {
      var c = document.querySelector('.fv-toasts'); if (!c) { c = document.createElement('div'); c.className = 'fv-toasts'; c.setAttribute('aria-live', 'polite'); document.body.appendChild(c); }
      var t = document.createElement('div'); t.className = 'fv-toast'; t.innerHTML = '<span class="fv-sim">Simulado</span><span></span>'; t.lastChild.textContent = texto; c.appendChild(t);
      setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, 4600);
    },

    /* Fechas en español */
    iso: function (f) { return f.getFullYear() + '-' + ('0' + (f.getMonth() + 1)).slice(-2) + '-' + ('0' + f.getDate()).slice(-2); },
    ahora: function () { /* hora de la demo: empieza a las 17:40 y avanza con el tiempo real */ var t0 = +(sessionStorage.getItem('aq-t0') || 0); if (!t0) { t0 = Date.now(); sessionStorage.setItem('aq-t0', t0); } var m = 17 * 60 + 40 + Math.floor((Date.now() - t0) / 60000); m = Math.min(m, 20 * 60 + 59); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); },
    fecha: function (s, formato) {
      var f = fechaObj(s);
      if (formato === 'corta') return f.getDate() + ' ' + MESES[f.getMonth()].slice(0, 3);
      if (formato === 'dia') return DIAS_C[f.getDay()] + ' ' + f.getDate();
      if (formato === 'larga') { var t = DIAS[f.getDay()] + ', ' + f.getDate() + ' de ' + MESES[f.getMonth()]; return t.charAt(0).toUpperCase() + t.slice(1); }
      return f.getDate() + ' de ' + MESES[f.getMonth()];
    },
    relativa: function (s) {
      var d = Math.round((fechaObj(s) - fechaObj(estado.hoy)) / 864e5);
      if (d === 0) return 'hoy'; if (d === 1) return 'mañana'; if (d === -1) return 'ayer';
      if (d > 1 && d < 7) return 'el ' + DIAS[fechaObj(s).getDay()]; if (d < 0 && d > -7) return 'hace ' + (-d) + ' días';
      return 'el ' + AQD.fecha(s);
    },
    DIAS: DIAS, MESES: MESES,
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  };
  window.AQD = AQD;
})();
