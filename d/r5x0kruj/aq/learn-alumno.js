/* AQ Learn · vistas del alumno
   inicio (alumno), practice, actividad/<id> (reproductor inmersivo), examen, examen/b2 (simulacro), examen/speaking y biblioteca (Recursos).
   Datos: AQD (comun/datos.js). Claves propias añadidas en tiempo de ejecución: d.learnEnCurso y d.practicaLearn. */
(function () {
  if (!window.AQL || !window.AQD) return;
  var I = AQL.I, esc = AQD.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function yo() { return AQD.usuario(); }
  function alumnoId() { return yo().alumno || 'lucia'; }
  function miGrupo() { var a = AQD.alumno(alumnoId()); return a ? AQD.grupo(a.grupo) : null; }
  function profeDe(g) { var p = g && AQD.profesor(g.profesor); return p ? p.nombre.split(' ')[0] : 'tu profesora'; }

  function asegura() {
    var d = AQD.d;
    if (!d.learnEnCurso || !d.practicaLearn) AQD.guardar(function (d) { if (!d.learnEnCurso) d.learnEnCurso = {}; if (!d.practicaLearn) d.practicaLearn = []; }, 'learn-init');
  }

  /* ---------- Corrección ---------- */
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u2018\u2019\u02BC`\u00B4]/g, "'").replace(/[\u201C\u201D]/g, '"')
      .replace(/\s+/g, ' ').replace(/\s+'/g, "'").replace(/\s*,\s*/g, ', ')
      .trim().replace(/[.!?]+$/, '').trim();
  }
  function partesPista(p) { var x = String(p || '').split('___'); return { pre: (x[0] || '').trim(), post: (x[1] || '').trim() }; }
  function palabrasOrden(q) {
    var w = q.opciones && q.opciones.length ? q.opciones.slice() : String(q.correctas[0]).split(' ');
    // barajado estable (mismo orden en cada pintado)
    var semilla = 0; String(q.id).split('').forEach(function (c) { semilla += c.charCodeAt(0); });
    var idx = w.map(function (_, i) { return i; });
    idx.sort(function (a, b) { return ((a * 7 + semilla) % 11) - ((b * 7 + semilla) % 11) || a - b; });
    if (idx.join() === w.map(function (_, i) { return i; }).join()) idx.reverse();
    return idx.map(function (i) { return w[i]; });
  }
  function esCorrecta(q, r) {
    if (r == null || r === '' || (Array.isArray(r) && !r.length)) return false;
    var ok = (q.correctas || []).map(function (c) { return norm(c); });
    if (q.tipo === 'ordenar') { var pal = palabrasOrden(q); return ok.indexOf(norm(r.map(function (i) { return pal[i]; }).join(' '))) > -1; }
    if (q.tipo === 'transformacion' && q.pista) {
      var pp = partesPista(q.pista);
      var llenas = (q.correctas || []).map(function (c) { return norm(pp.pre + ' ' + c + ' ' + pp.post); });
      return ok.indexOf(norm(r)) > -1 || llenas.indexOf(norm(pp.pre + ' ' + r + ' ' + pp.post)) > -1 || llenas.indexOf(norm(r)) > -1;
    }
    return ok.indexOf(norm(r)) > -1;
  }
  function textoResp(q, r) {
    if (r == null || r === '') return '';
    if (q.tipo === 'ordenar') { var pal = palabrasOrden(q); return (r || []).map(function (i) { return pal[i]; }).join(' '); }
    return String(r);
  }

  /* ---------- Voz (speechSynthesis en-GB) ---------- */
  var voz = null;
  function buscaVoz() { if (!('speechSynthesis' in window)) return; var v = speechSynthesis.getVoices(); voz = v.filter(function (x) { return x.lang === 'en-GB'; })[0] || v.filter(function (x) { return /^en/.test(x.lang); })[0] || null; }
  if ('speechSynthesis' in window) { buscaVoz(); speechSynthesis.onvoiceschanged = buscaVoz; }
  function habla(texto, fin) {
    if (window.AQAUD_suena && window.AQAUD_suena(texto, fin)) return true;
    if (!('speechSynthesis' in window)) { if (fin) fin(false); return false; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(texto); u.lang = 'en-GB'; u.rate = 0.95; if (voz) u.voice = voz;
    var hecho = false; function f(ok) { if (hecho) return; hecho = true; if (fin) fin(ok); }
    u.onend = function () { f(true); }; u.onerror = function () { f(false); };
    // si el navegador no tiene voces, onend puede no llegar nunca
    setTimeout(function () { if (!speechSynthesis.speaking) f(!!voz); }, Math.max(4000, texto.length * 75));
    speechSynthesis.speak(u); return true;
  }

  /* ---------- Contenidos propios de AQ Learn (inglés británico, originales) ---------- */
  var TIPOS = { multiple: 'Multiple choice', hueco: 'Fill in the gaps', transformacion: 'Sentence transformation', verdadero: 'True or false', ordenar: 'Word order' };
  var CONTENIDO = {
    'pr-listen-b2': {
      preguntas: [
        { id: "l1", tipo: 'multiple', instruccion: "Part 1 of 7. Listen to the extract and choose the correct answer.", enunciado: "What gave Oliver the idea for his invention?", opciones: ["A science lesson at school", "A problem his grandmother had", "A programme he saw on TV"], correctas: ["A problem his grandmother had"], explicacion: "Oliver says: \"It actually started with my gran. She kept forgetting to water her plants.\"", audio: { texto: "Good morning and welcome to Young Minds. My guest today is seventeen-year-old Oliver Grant, who has just won a national prize for his invention. Oliver, how did it all start? Well, it actually started with my gran. She kept forgetting to water her plants, and they kept dying. So I thought, there must be a way to make the plants ask for water themselves." } },
        { id: "l2", tipo: 'multiple', instruccion: "Part 2 of 7. Listen to the extract and choose the correct answer.", enunciado: "Why didn't Oliver make the device water the plants automatically?", opciones: ["It would have been too big and too expensive", "His gran preferred to water them herself", "The sensor couldn't measure the water accurately"], correctas: ["It would have been too big and too expensive"], explicacion: "Oliver says automatic watering \"made it far too big and expensive, so I kept it simple.\"", audio: { texto: "And what exactly does your invention do? It's a small sensor that you push into the soil. When the soil gets too dry, it sends a message to your phone. At first I wanted it to water the plant automatically, but that made it far too big and expensive, so I kept it simple." } },
        { id: "l3", tipo: 'multiple', instruccion: "Part 3 of 7. Listen to the extract and choose the correct answer.", enunciado: "What took Oliver the most time?", opciones: ["Designing the app for the phone", "Making the battery last longer", "Finding the right materials"], correctas: ["Making the battery last longer"], explicacion: "Oliver says: \"Most of the time went into making the battery last longer.\" Six weeks was only for the first version.", audio: { texto: "How long did it take you to build? About eight months in total. The first version was ready in six weeks, but it only worked for a couple of days before the battery died. Most of the time went into making the battery last longer. Now it lasts nearly a year." } },
        { id: "l4", tipo: 'multiple', instruccion: "Part 4 of 7. Listen to the extract and choose the correct answer.", enunciado: "How does Oliver feel about the way his teacher helped him?", opciones: ["He wishes she had given him more answers", "It annoyed him then, but he values it now", "He thinks she was too busy to help him properly"], correctas: ["It annoyed him then, but he values it now"], explicacion: "Oliver says it was \"really frustrating at the time, but I learnt so much more that way.\"", audio: { texto: "Did anyone help you along the way? My physics teacher, Mrs Patel, was brilliant. She didn't give me the answers, though. Whenever I got stuck, she'd just ask me the right question, and I'd work it out myself. That was really frustrating at the time, but I learnt so much more that way." } },
        { id: "l5", tipo: 'multiple', instruccion: "Part 5 of 7. Listen to the extract and choose the correct answer.", enunciado: "Why does Oliver think he won the award?", opciones: ["His project was the most complicated one", "Anyone can use his invention at home", "He presented it better than the others"], correctas: ["Anyone can use his invention at home"], explicacion: "Oliver says the judges liked it \"because anyone could actually use it at home.\" The robot was another finalist's, and it was more complicated.", audio: { texto: "You've just won the Young Inventor of the Year award. How did that feel? Honestly, I didn't expect it at all. The other finalists had much more complicated projects, like a robot that sorts rubbish. I think the judges liked mine because anyone could actually use it at home." } },
        { id: "l6", tipo: 'multiple', instruccion: "Part 6 of 7. Listen to the extract and choose the correct answer.", enunciado: "What will Oliver do with part of the prize money?", opciones: ["Open his own garden centre", "Pay to produce the first sensors", "Visit universities in Manchester"], correctas: ["Pay to produce the first sensors"], explicacion: "Oliver says: \"Part of it is going towards producing the first hundred sensors.\" The garden centre will sell them.", audio: { texto: "What are you going to do with the prize money? Part of it is going towards producing the first hundred sensors, which a local garden centre has offered to sell. The rest I'm saving for university. I'd love to study engineering, maybe in Manchester." } },
        { id: "l7", tipo: 'multiple', instruccion: "Part 7 of 7. Listen to the extract and choose the correct answer.", enunciado: "What is Oliver's main advice?", opciones: ["Ask an expert before you start", "Make sure the design is perfect first", "Start building, even if your first try isn't good"], correctas: ["Start building, even if your first try isn't good"], explicacion: "Oliver says: \"Don't wait until it's perfect. My first version was terrible, but building it showed me what was wrong.\"", audio: { texto: "Finally, what advice would you give to other young people with an idea? Don't wait until it's perfect. My first version was terrible, but building it showed me what was wrong. If I'd waited until I had the perfect design in my head, I'd never have started." } }
      ]
    },
    'act-wf': {
      instruccion: 'Use the word in capitals to form a word that fits in the gap.',
      conceptos: { noun: 'Nouns', adj: 'Adjectives' },
      preguntas: [
        { id: 'w1', concepto: 'noun', tipo: 'hueco', palabra: 'CONSTRUCT', enunciado: 'The ___ of the new sports centre took almost two years.', correctas: ['construction'], explicacion: 'We need a noun after "the ... of". construct → construction.' },
        { id: 'w2', concepto: 'adj', tipo: 'hueco', palabra: 'ENERGY', enunciado: 'My grandmother is a very ___ woman. She still runs every morning.', correctas: ['energetic'], explicacion: 'An adjective goes before the noun "woman". energy → energetic.' },
        { id: 'w3', concepto: 'noun', tipo: 'hueco', palabra: 'AWARE', enunciado: 'There is a growing ___ that we need to protect local shops.', correctas: ['awareness'], explicacion: 'After "a growing" we need a noun. aware → awareness.' },
        { id: 'w4', concepto: 'adj', tipo: 'hueco', palabra: 'DISAPPOINT', enunciado: 'The film was so ___ that half the audience left early.', correctas: ['disappointing'], explicacion: 'The film causes the feeling, so we use the -ing adjective: disappointing.' },
        { id: 'w5', concepto: 'noun', tipo: 'hueco', palabra: 'ASSIST', enunciado: "Thank you for your ___. We couldn't have done it without you.", correctas: ['assistance'], explicacion: 'After "your" we need a noun. assist → assistance.' },
        { id: 'w6', concepto: 'adj', tipo: 'hueco', palabra: 'SAFE', enunciado: 'It is ___ to swim here when the red flag is up.', correctas: ['unsafe'], explicacion: 'The meaning is negative, so we add the prefix un-: unsafe.' },
        { id: 'w7', concepto: 'adj', tipo: 'hueco', palabra: 'CONFUSE', enunciado: 'The instructions were so ___ that nobody knew what to do.', correctas: ['confusing'], explicacion: 'The instructions cause the confusion, so we use the -ing adjective.' },
        { id: 'w8', concepto: 'noun', tipo: 'hueco', palabra: 'CREATE', enunciado: 'Our teacher always encourages ___ in the classroom.', correctas: ['creativity'], explicacion: 'After "encourages" we need an uncountable noun. create → creativity.' }
      ]
    },
    'pr-passive': {
      conceptos: { past: 'Past simple passive', pres: 'Present simple passive', fut: 'Future passive', perf: 'Present perfect passive', cont: 'Present continuous passive' },
      preguntas: [
        { id: 'p1', concepto: 'past', tipo: 'hueco', enunciado: 'The museum ___ (build) in 1895.', correctas: ['was built'], explicacion: 'A finished time in the past: was/were + past participle.' },
        { id: 'p2', concepto: 'pres', tipo: 'hueco', enunciado: 'English ___ (speak) in many countries around the world.', correctas: ['is spoken'], explicacion: 'A general fact: am/is/are + past participle.' },
        { id: 'p3', concepto: 'fut', tipo: 'hueco', enunciado: 'The winners ___ (announce) tomorrow morning.', correctas: ['will be announced', 'are going to be announced'], explicacion: 'Future passive: will be + past participle.' },
        { id: 'p4', concepto: 'past', tipo: 'hueco', enunciado: 'My bike ___ (steal) last weekend.', correctas: ['was stolen'], explicacion: 'steal → stole → stolen. Past simple passive: was stolen.' },
        { id: 'p5', concepto: 'perf', tipo: 'hueco', enunciado: 'The results ___ (already / publish) online.', correctas: ['have already been published'], explicacion: 'Present perfect passive: have/has + been + past participle. "Already" goes after "have".' },
        { id: 'p6', concepto: 'cont', tipo: 'hueco', enunciado: 'This room ___ (clean) at the moment, so please wait outside.', correctas: ['is being cleaned'], explicacion: 'Something happening now: am/is/are + being + past participle.' }
      ]
    },
    'pr-phrasal': {
      conceptos: { get: 'Phrasal verbs with get', take: 'Phrasal verbs with take' },
      preguntas: [
        { id: 'f1', concepto: 'get', tipo: 'multiple', enunciado: 'It took her weeks to ___ the flu.', opciones: ['get over', 'get by', 'take off', 'take in'], correctas: ['get over'], explicacion: '"Get over" means to recover from an illness or a bad experience.' },
        { id: 'f2', concepto: 'take', tipo: 'multiple', enunciado: 'The plane ___ two hours late because of the fog.', opciones: ['got off', 'took off', 'took over', 'got away'], correctas: ['took off'], explicacion: '"Take off" is what a plane does when it leaves the ground.' },
        { id: 'f3', concepto: 'take', tipo: 'multiple', enunciado: 'The café needs to ___ two more people for the summer.', opciones: ['take up', 'take on', 'get up', 'take in'], correctas: ['take on'], explicacion: '"Take on" someone means to employ them.' },
        { id: 'f4', concepto: 'take', tipo: 'multiple', enunciado: "He's ___ the guitar and practises every evening.", opciones: ['taken on', 'got round', 'taken up', 'taken off'], correctas: ['taken up'], explicacion: '"Take up" a hobby means to start doing it.' },
        { id: 'f5', concepto: 'get', tipo: 'multiple', enunciado: 'She ___ really well with her new classmates.', opciones: ['gets over', 'gets on', 'takes after', 'gets by'], correctas: ['gets on'], explicacion: '"Get on (well) with" someone means to have a good relationship with them.' },
        { id: 'f6', concepto: 'take', tipo: 'multiple', enunciado: 'Lucas really ___ his father. They have the same smile.', opciones: ['takes after', 'takes off', 'gets over', 'gets on'], correctas: ['takes after'], explicacion: '"Take after" means to look or behave like an older relative.' }
      ]
    },
    'pr-kwt': {
      instruccion: 'Complete the second sentence so that it has a similar meaning to the first. Use the word given and between two and five words.',
      conceptos: { wish: 'Wishes and regrets', modal: 'Modals of deduction', passive: 'Passive forms', pref: 'Preferences', link: 'Linking words' },
      preguntas: [
        { id: 'k1', concepto: 'wish', tipo: 'transformacion', palabra: 'WISH', enunciado: 'I regret not studying harder for the test.', pista: 'I ___ harder for the test.', correctas: ['wish i had studied', "wish i'd studied"], explicacion: 'Regret about the past: wish + past perfect.' },
        { id: 'k2', concepto: 'modal', tipo: 'transformacion', palabra: 'MAY', enunciado: "It's possible that Tom missed the bus.", pista: 'Tom ___ the bus.', correctas: ['may have missed'], explicacion: 'Possibility in the past: may have + past participle.' },
        { id: 'k3', concepto: 'passive', tipo: 'transformacion', palabra: 'ALLOWED', enunciado: "They didn't let us use our phones during the exam.", pista: 'We ___ our phones during the exam.', correctas: ["weren't allowed to use", 'were not allowed to use'], explicacion: '"Let someone do" becomes "be allowed to do" in the passive.' },
        { id: 'k4', concepto: 'pref', tipo: 'transformacion', palabra: 'RATHER', enunciado: "I'd prefer to stay at home tonight.", pista: 'I ___ at home tonight.', correctas: ['would rather stay', "'d rather stay"], explicacion: '"Would rather" is followed by the infinitive without "to".' },
        { id: 'k5', concepto: 'link', tipo: 'transformacion', palabra: 'DESPITE', enunciado: 'Although it rained, we enjoyed the trip.', pista: 'We enjoyed the trip ___.', correctas: ['despite the rain', 'despite it raining', 'despite the fact that it rained'], explicacion: '"Despite" is followed by a noun or an -ing form, not by a full clause.' }
      ]
    },
    'pr-order': {
      conceptos: { wh: 'Wh- questions', yesno: 'Yes/no questions' },
      preguntas: [
        { id: 'o1', concepto: 'wh', tipo: 'ordenar', enunciado: 'Make a question.', opciones: ['What', 'time', 'do', 'you', 'usually', 'get', 'up?'], correctas: ['What time do you usually get up?'], explicacion: 'Question word + auxiliary + subject + adverb of frequency + verb.' },
        { id: 'o2', concepto: 'wh', tipo: 'ordenar', enunciado: 'Make a question.', opciones: ['Where', 'did', 'you', 'go', 'last', 'summer?'], correctas: ['Where did you go last summer?'], explicacion: 'In the past simple we use "did" + subject + infinitive.' },
        { id: 'o3', concepto: 'wh', tipo: 'ordenar', enunciado: 'Make a question.', opciones: ['How', 'often', 'does', 'she', 'play', 'tennis?'], correctas: ['How often does she play tennis?'], explicacion: '"How often" goes first. With he/she/it we use "does".' },
        { id: 'o4', concepto: 'yesno', tipo: 'ordenar', enunciado: 'Make a question.', opciones: ['Have', 'you', 'ever', 'been', 'to', 'London?'], correctas: ['Have you ever been to London?'], explicacion: 'Present perfect question: have + subject + ever + past participle.' },
        { id: 'o5', concepto: 'wh', tipo: 'ordenar', enunciado: 'Make a question.', opciones: ['Why', 'are', 'you', 'learning', 'English?'], correctas: ['Why are you learning English?'], explicacion: 'Present continuous question: question word + am/is/are + subject + -ing.' }
      ]
    },
    'pr-animals': {
      conceptos: { farm: 'Farm animals', wild: 'Wild animals' },
      preguntas: [
        { id: 'a1', concepto: 'wild', tipo: 'multiple', enunciado: 'Which animal has got a very long neck?', opciones: ['a giraffe', 'a snake', 'a rabbit'], correctas: ['a giraffe'], explicacion: 'Giraffes have got very long necks. They eat leaves from tall trees.' },
        { id: 'a2', concepto: 'farm', tipo: 'multiple', enunciado: 'This animal lives on a farm and gives us milk.', opciones: ['a lion', 'a cow', 'a parrot'], correctas: ['a cow'], explicacion: 'Cows live on farms. We drink their milk.' },
        { id: 'a3', concepto: 'wild', tipo: 'multiple', enunciado: 'Which animal can fly?', opciones: ['a horse', 'a crocodile', 'an owl'], correctas: ['an owl'], explicacion: 'Owls are birds. Birds can fly.' },
        { id: 'a4', concepto: 'wild', tipo: 'multiple', enunciado: 'A ___ has got black and white stripes.', opciones: ['zebra', 'elephant', 'monkey'], correctas: ['zebra'], explicacion: 'Zebras are black and white.' },
        { id: 'a5', concepto: 'farm', tipo: 'multiple', enunciado: 'Which animal says "baa"?', opciones: ['a duck', 'a sheep', 'a dog'], correctas: ['a sheep'], explicacion: 'Sheep say "baa". Ducks say "quack".' },
        { id: 'a6', concepto: 'farm', tipo: 'multiple', enunciado: 'Hens give us ___.', opciones: ['eggs', 'wool', 'honey'], correctas: ['eggs'], explicacion: 'Hens lay eggs. Sheep give us wool.' }
      ]
    },
    'pr-food': {
      conceptos: { food: 'Food' },
      preguntas: [
        { id: 't1', concepto: 'food', tipo: 'verdadero', enunciado: 'Carrots are orange.', correctas: ['True'], explicacion: 'Yes, carrots are orange.' },
        { id: 't2', concepto: 'food', tipo: 'verdadero', enunciado: 'Bananas are blue.', correctas: ['False'], explicacion: 'Bananas are yellow.' },
        { id: 't3', concepto: 'food', tipo: 'verdadero', enunciado: 'Ice cream is very hot.', correctas: ['False'], explicacion: 'Ice cream is cold.' },
        { id: 't4', concepto: 'food', tipo: 'verdadero', enunciado: 'An apple is a fruit.', correctas: ['True'], explicacion: 'Yes, apples are fruit.' },
        { id: 't5', concepto: 'food', tipo: 'verdadero', enunciado: 'We make bread with flour.', correctas: ['True'], explicacion: 'Yes, bread is made with flour and water.' },
        { id: 't6', concepto: 'food', tipo: 'verdadero', enunciado: 'Cheese grows on trees.', correctas: ['False'], explicacion: 'Cheese is made from milk.' }
      ]
    }
  };

  /* Biblioteca de Practice: los marcados "jugable" funcionan en la demo; el resto se abre como vista previa */
  var CATALOGO = [
    { id: 'act-cond', t: 'Conditionals Revision', comp: 'grammar', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Conditionals', tipo: 'Multiple choice', dif: 2, min: 12, n: 10, jugable: true },
    { id: 'act-wf', t: 'Word formation: nouns and adjectives', comp: 'use', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Word formation', tipo: 'Word formation', dif: 2, min: 15, n: 8, jugable: true },
    { id: 'pr-kwt', t: 'Key word transformations', comp: 'use', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Use of English Part 4', tipo: 'Sentence transformation', dif: 3, min: 10, n: 5, jugable: true },
    { id: 'pr-phrasal', t: 'Phrasal verbs with get and take', comp: 'vocabulary', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 6', tema: 'Phrasal verbs', tipo: 'Multiple choice', dif: 2, min: 6, n: 6, jugable: true },
    { id: 'pr-reported', t: 'Reported speech: questions', comp: 'grammar', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 6', tema: 'Reported speech', tipo: 'Sentence transformation', dif: 2, min: 10, n: 8 },
    { id: 'pr-modals', t: 'Modal verbs of deduction', comp: 'grammar', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 8', tema: 'Modal verbs', tipo: 'Multiple choice', dif: 3, min: 8, n: 8 },
    { id: 'pr-open', t: 'Open cloze: linking words', comp: 'use', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Linking words', tipo: 'Open cloze', dif: 3, min: 12, n: 8 },
    { id: 'pr-env', t: 'Environment: key vocabulary', comp: 'vocabulary', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Environment', tipo: 'Flashcards', dif: 1, min: 5, n: 20 },
    { id: 'pr-read-b2', t: 'The four-day school week', comp: 'reading', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Education', tipo: 'Reading comprehension', dif: 2, min: 15, n: 6 },
    { id: 'pr-write-review', t: 'Writing a film review', comp: 'writing', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 8', tema: 'Films', tipo: 'Writing', dif: 2, min: 40, n: 1 },
    { id: 'pr-speak-photos', t: 'Speaking Part 2: comparing photos', comp: 'speaking', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Travel', tipo: 'Speaking', dif: 2, min: 5, n: 1, jugable: true, ruta: 'examen/speaking' },
    { id: 'pr-pron-would', t: 'Weak forms: would have', comp: 'pronunciation', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 7', tema: 'Conditionals', tipo: 'Listen and repeat', dif: 2, min: 5, n: 8 },
    { id: 'pr-listen-b2', t: 'Radio interview: a young inventor', comp: 'listening', nivel: 'B2', curso: 'ESO y Bachillerato', unidad: 'Unit 8', tema: 'Technology', tipo: 'Listening comprehension', dif: 3, min: 12, n: 7, jugable: true },
    { id: 'pr-passive', t: 'Passive voice in the news', comp: 'grammar', nivel: 'B1', curso: 'ESO', unidad: 'Unit 5', tema: 'Passive voice', tipo: 'Fill in the gaps', dif: 2, min: 8, n: 6, jugable: true },
    { id: 'pr-tenses', t: 'Narrative tenses', comp: 'grammar', nivel: 'B1', curso: 'ESO', unidad: 'Unit 4', tema: 'Verb tenses', tipo: 'Open cloze', dif: 2, min: 10, n: 8 },
    { id: 'pr-tech', t: 'Technology collocations', comp: 'vocabulary', nivel: 'B1', curso: 'ESO', unidad: 'Unit 6', tema: 'Technology', tipo: 'Drag and drop', dif: 1, min: 6, n: 10 },
    { id: 'pr-email', t: 'An email to a friend', comp: 'writing', nivel: 'B1', curso: 'ESO', unidad: 'Unit 5', tema: 'Free time', tipo: 'Writing', dif: 2, min: 30, n: 1 },
    { id: 'pr-order', t: 'Word order in questions', comp: 'grammar', nivel: 'A2', curso: 'ESO', unidad: 'Unit 2', tema: 'Verb tenses', tipo: 'Word ordering', dif: 1, min: 5, n: 5, jugable: true },
    { id: 'pr-travel', t: 'At the airport', comp: 'listening', nivel: 'A2', curso: 'ESO', unidad: 'Unit 3', tema: 'Travel', tipo: 'Listening comprehension', dif: 1, min: 8, n: 6 },
    { id: 'pr-tf', t: 'Animals in the city', comp: 'reading', nivel: 'A2', curso: 'Primaria', unidad: 'Unit 5', tema: 'Animals', tipo: 'True or false', dif: 1, min: 6, n: 6 },
    { id: 'pr-animals', t: 'Farm and wild animals: choose', comp: 'vocabulary', nivel: 'A1', curso: 'Primaria', unidad: 'Unit 5', tema: 'Animals', tipo: 'Multiple choice', dif: 1, min: 4, n: 6, jugable: true },
    { id: 'pr-food', t: 'Food: true or false', comp: 'vocabulary', nivel: 'A1', curso: 'Primaria', unidad: 'Unit 4', tema: 'Food', tipo: 'True or false', dif: 1, min: 4, n: 6, jugable: true },
    { id: 'pr-food-match', t: 'Food: match the pictures', comp: 'vocabulary', nivel: 'A1', curso: 'Primaria', unidad: 'Unit 4', tema: 'Food', tipo: 'Matching', dif: 1, min: 5, n: 8 },
    { id: 'pr-c1-wf', t: 'Word formation: negative prefixes', comp: 'use', nivel: 'C1', curso: 'Bachillerato', unidad: 'Unit 3', tema: 'Word formation', tipo: 'Word formation', dif: 3, min: 12, n: 8 },
    { id: 'pr-c1-idioms', t: 'Idioms about work', comp: 'vocabulary', nivel: 'C1', curso: 'Bachillerato', unidad: 'Unit 4', tema: 'Work', tipo: 'Flashcards', dif: 3, min: 6, n: 15 },
    { id: 'pr-open-q', t: 'My perfect weekend', comp: 'writing', nivel: 'A2', curso: 'ESO', unidad: 'Unit 3', tema: 'Free time', tipo: 'Open questions', dif: 1, min: 15, n: 4 }
  ];
  var MUESTRA = {
    'Sentence transformation': ['He said, "Where do you live?"', 'He asked me where ___.', 'I lived'],
    'Multiple choice': ['She ___ be at home. The lights are on.', 'must / can\u2019t / mustn\u2019t', 'must'],
    'Open cloze': ['I stayed at home ___ I was feeling ill.', 'Write one word.', 'because'],
    'Flashcards': ['renewable energy', 'Tap the card to see the meaning and an example.', 'energy from sources that do not run out'],
    'Reading comprehension': ['Some schools in the UK are testing a four-day week\u2026', 'Questions 1\u20136: choose A, B, C or D.', ''],
    'Writing': ['Write a review of a film you have seen recently.', '140\u2013190 words. Your teacher corrects it in Teacher Studio.', ''],
    'Listen and repeat': ['I would have gone \u2192 /a\u026Ad \u0259v/', 'Listen and record yourself. The recording stays on your device.', ''],
    'Listening comprehension': ['You will hear an interview with a young inventor.', 'Questions 1\u20137: choose A, B or C.', ''],
    'Drag and drop': ['download \u00B7 charge \u00B7 update', 'Drag each verb next to the right noun: a file, your phone, an app.', ''],
    'True or false': ['Foxes live in many big cities.', 'True or false?', 'True'],
    'Matching': ['bread \u00B7 cheese \u00B7 grapes', 'Match each word with its picture.', ''],
    'Word formation': ['It is ___ to leave the door open. (RESPONSIBLE)', 'Form a word with a negative prefix.', 'irresponsible'],
    'Open questions': ['What do you usually do on Saturday mornings?', 'Write two or three sentences.', '']
  };
  function itemCat(id) { for (var i = 0; i < CATALOGO.length; i++) if (CATALOGO[i].id === id) return CATALOGO[i]; return null; }

  /* Progreso del trimestre (base ficticia de la demo, ajustada con las entregas reales de la sesión) */
  var PROGRESO_BASE = {
    lucia: { grammar: [14, 74], vocabulary: [12, 81], use: [10, 67], reading: [8, 84], listening: [9, 86], writing: [5, 71], speaking: [4, 78] },
    pablo: { vocabulary: [11, 88], listening: [9, 91], reading: [5, 80], speaking: [6, 85], grammar: [3, 76] }
  };
  function progreso(al) {
    var base = PROGRESO_BASE[al] || PROGRESO_BASE.lucia, out = {};
    Object.keys(base).forEach(function (c) { out[c] = { n: base[c][0], suma: base[c][0] * base[c][1] }; });
    AQD.d.entregas.forEach(function (e) {
      if (e.alumno !== al) return; var a = AQD.actividad(e.actividad); if (!a) return;
      var c = a.competencia; if (!out[c]) out[c] = { n: 0, suma: 0 };
      out[c].n++; out[c].suma += Math.round(e.aciertos / e.total * 100);
    });
    (AQD.d.practicaLearn || []).forEach(function (p) {
      if (p.alumno !== al) return; var it = itemCat(p.id); if (!it) return;
      if (!out[it.comp]) out[it.comp] = { n: 0, suma: 0 };
      out[it.comp].n++; out[it.comp].suma += Math.round(p.aciertos / p.total * 100);
    });
    Object.keys(out).forEach(function (c) { out[c].pct = out[c].n ? Math.round(out[c].suma / out[c].n) : 0; });
    return out;
  }

  /* ---------- Estado de las actividades del alumno ---------- */
  function claveCurso(act) { return alumnoId() + '|' + act; }
  function writingDe(actId, al) { var r = null; (AQD.d.writings || []).forEach(function (w) { if (w.actividad === actId && w.alumno === al) r = w; }); return r; }
  function estadoAct(a, al) {
    var e = AQD.entregaDe(a.id, al);
    if (e) return { k: 'entregada', t: 'Entregada · ' + e.aciertos + '/' + e.total, ic: 'circle-check', est: 'ok', e: e };
    var w = writingDe(a.id, al);
    if (w) return { k: 'entregada', t: w.estado === 'corregido' ? 'Corregido' : 'Entregado · pendiente de corrección', ic: w.estado === 'corregido' ? 'circle-check' : 'clock', est: w.estado === 'corregido' ? 'ok' : 'info' };
    var c = (AQD.d.learnEnCurso || {})[al + '|' + a.id];
    if (c) return { k: 'encurso', t: 'En curso · ' + c.hechas + ' de ' + c.total, ic: 'circle-dot', est: 'info' };
    if (a.estado === 'cerrada') return { k: 'cerrada', t: 'Cerrada', ic: 'lock', est: '' };
    if (a.entrega && a.entrega < AQD.hoy()) return { k: 'pendiente', t: 'Fuera de plazo', ic: 'circle-alert', est: 'error' };
    return { k: 'pendiente', t: a.entrega ? 'Entrega ' + AQD.relativa(a.entrega) : 'Sin fecha', ic: 'clock', est: 'aviso' };
  }
  function rutaAct(a) {
    if (a.tipo === 'AQ Play') return '#/play';
    return '#/actividad/' + a.id;
  }
  function nPreg(a) { return typeof a.preguntas === 'number' ? a.preguntas : (a.preguntas ? a.preguntas.length : 0); }

  /* Ilustraciones sencillas (trazo propio, sin degradados) */
  var ILU = {
    practice: '<svg viewBox="0 0 96 72" aria-hidden="true"><rect x="10" y="14" width="52" height="40" rx="7" fill="#E7EEFC" stroke="#3B6FD8" stroke-width="2"/><rect x="22" y="22" width="52" height="40" rx="7" fill="#fff" stroke="#233D60" stroke-width="2"/><path d="M33 42l6 6 12-13" fill="none" stroke="#2F8A5B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="58" y="30" width="10" height="3" rx="1.5" fill="#AFC9E5"/><rect x="58" y="37" width="8" height="3" rx="1.5" fill="#AFC9E5"/><circle cx="80" cy="16" r="6" fill="#F3C952"/></svg>',
    examen: '<svg viewBox="0 0 96 72" aria-hidden="true"><rect x="24" y="8" width="44" height="56" rx="6" fill="#fff" stroke="#233D60" stroke-width="2"/><rect x="32" y="18" width="22" height="3" rx="1.5" fill="#233D60"/><rect x="32" y="27" width="28" height="3" rx="1.5" fill="#AFC9E5"/><rect x="32" y="35" width="24" height="3" rx="1.5" fill="#AFC9E5"/><rect x="32" y="43" width="26" height="3" rx="1.5" fill="#AFC9E5"/><circle cx="68" cy="52" r="13" fill="#FDF4DA" stroke="#C99512" stroke-width="2"/><path d="M68 45v7l4 3" fill="none" stroke="#202020" stroke-width="2" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 96 72" aria-hidden="true"><rect x="12" y="34" width="26" height="26" rx="6" fill="#F3C952" stroke="#202020" stroke-width="2"/><rect x="38" y="34" width="26" height="26" rx="6" fill="#8EB7A1" stroke="#202020" stroke-width="2"/><rect x="25" y="8" width="26" height="26" rx="6" fill="#AFC9E5" stroke="#202020" stroke-width="2"/><path d="M76 14l3 6 6.5 1-4.7 4.6 1.1 6.5L76 29l-5.9 3.1 1.1-6.5L66.5 21l6.5-1z" fill="#C91F25"/><text x="21" y="53" font-family="Nunito, sans-serif" font-size="14" font-weight="800" fill="#202020">A</text><text x="46" y="53" font-family="Nunito, sans-serif" font-size="14" font-weight="800" fill="#202020">B</text><text x="33" y="27" font-family="Nunito, sans-serif" font-size="14" font-weight="800" fill="#202020">C</text></svg>',
    recursos: '<svg viewBox="0 0 96 72" aria-hidden="true"><rect x="14" y="14" width="14" height="46" rx="3" fill="#E3F2EA" stroke="#2F8A5B" stroke-width="2"/><rect x="30" y="10" width="14" height="50" rx="3" fill="#fff" stroke="#233D60" stroke-width="2"/><rect x="48" y="18" width="14" height="42" rx="3" fill="#FBE9E4" stroke="#D4593F" stroke-width="2" transform="rotate(-10 55 39)"/><path d="M8 62h80" stroke="#202020" stroke-width="2" stroke-linecap="round"/></svg>',
    fin: '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M20 66h80" stroke="#E6E1D8" stroke-width="2" stroke-linecap="round"/><rect x="28" y="40" width="16" height="26" rx="3" fill="#AFC9E5"/><rect x="52" y="24" width="16" height="42" rx="3" fill="#233D60"/><rect x="76" y="32" width="16" height="34" rx="3" fill="#8EB7A1"/><path d="M60 8l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" fill="#F3C952" stroke="#202020" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  };
  function difTxt(d) { return ['', 'Básica', 'Media', 'Alta'][d] || ''; }
  function difMarca(d) { var s = ''; for (var i = 1; i <= 3; i++) s += '<i class="' + (i <= d ? 'on' : '') + '"></i>'; return '<span class="la-dif" title="Dificultad ' + difTxt(d).toLowerCase() + '"><span class="la-dif-p" aria-hidden="true">' + s + '</span>' + difTxt(d) + '</span>'; }

  /* =====================================================================
     INICIO
     ===================================================================== */
  function vistaInicio(el, ctx) {
    if (AQL.esProfesor()) { if (window.AQL_INICIO_PROFESOR) return window.AQL_INICIO_PROFESOR(el, ctx); el.innerHTML = '<div class="lc lc-pad">Inicio del profesorado en preparación.</div>'; return; }
    asegura();
    if (ctx.u.infantil) { location.replace('#/play'); return; } // Infantil y Primaria entran directamente en AQ Play
    var al = alumnoId(), alumno = AQD.alumno(al), g = miGrupo(), prof = profeDe(g);
    var acts = AQD.actividadesDeAlumno(al);
    var lista = acts.map(function (a) { return { a: a, s: estadoAct(a, al) }; });
    var pend = lista.filter(function (x) { return x.s.k === 'pendiente' || x.s.k === 'encurso'; }).sort(function (x, y) { var c = (x.s.k === 'encurso' ? 0 : 1) - (y.s.k === 'encurso' ? 0 : 1); if (c) return c; return (x.a.entrega || '9') < (y.a.entrega || '9') ? -1 : (x.a.entrega || '9') > (y.a.entrega || '9') ? 1 : 0; });
    var hechas = lista.filter(function (x) { return x.s.k === 'entregada'; });
    var prox = AQD.proximaClase(g.id);
    var ins = (AQD.d.inscripciones || []).filter(function (x) { return x.alumno === al; })[0];
    var sims = AQD.d.simulacros.filter(function (s) { return s.alumno === al; });

    var hoyTxt = AQD.fecha(AQD.hoy(), 'larga');
    var claseTxt = prox ? (prox.fecha === AQD.hoy() ? 'Hoy tienes clase con ' + prof + ' a las ' + prox.ini + ' en el ' + prox.aula : 'Tu próxima clase con ' + prof + ' es ' + AQD.relativa(prox.fecha) + ' a las ' + prox.ini) : '';
    var pendTxt = pend.length ? (pend.length === 1 ? 'Te queda una tarea pendiente.' : 'Te quedan ' + pend.length + ' tareas pendientes y la primera se entrega ' + AQD.relativa(pend[0].a.entrega) + '.') : 'Tienes todas las tareas al día.';

    var h = '<div class="la-ini">';
    h += '<header class="la-cab"><div><p class="la-pre">' + esc(hoyTxt) + ' · ' + esc(g.nombre) + '</p><h1>Hola, ' + esc(ctx.u.corto) + '</h1><p class="la-sub">' + esc(claseTxt) + '. ' + esc(pendTxt) + '</p></div>' +
      '<dl class="la-kpis">' +
      '<div><dt>Pendientes</dt><dd>' + pend.length + '</dd></div>' +
      '<div><dt>Entregadas</dt><dd>' + hechas.length + '</dd></div>' +
      '<div><dt>Simulacros</dt><dd>' + sims.length + '</dd></div>' +
      (ins ? '<div><dt>' + esc(ins.examen.replace(' for Schools', '')) + '</dt><dd class="la-kpi-f">' + esc(AQD.fecha(ins.fecha, 'corta')) + '</dd></div>' : '') +
      '</dl></header>';

    h += '<div class="la-ini-g"><div class="la-ini-main">';
    // Siguiente tarea
    if (pend.length) {
      var x = pend[0], a = x.a, cc = AQL.COMP[a.competencia] || { i: 'circle-dot' };
      h += '<section class="la-sig franja-' + a.competencia + '" aria-labelledby="la-sig-t"><div class="la-sig-ic">' + I(cc.i, 28) + '</div><div class="la-sig-txt">' +
        '<p class="la-pre">' + (x.s.k === 'encurso' ? 'Para continuar' : 'Tu siguiente tarea') + ' · ' + esc(a.unidad || '') + '</p><h2 id="la-sig-t">' + esc(a.titulo) + '</h2>' +
        '<p class="gris">' + esc(a.descripcion || '') + '</p>' +
        '<div class="la-meta">' + AQL.comp(a.competencia) + '<span>' + I('list-checks', 15) + nPreg(a) + (nPreg(a) === 1 ? ' tarea' : ' preguntas') + '</span><span>' + I('clock', 15) + a.minutos + ' min</span>' + AQL.tag(x.s.t, x.s.est, x.s.ic) + '</div></div>' +
        '<a class="lb lb-pri lb-gr" href="' + rutaAct(a) + '">' + (x.s.k === 'encurso' ? 'Continuar' : 'Empezar') + I('arrow-right', 18) + '</a></section>';
    }
    // Lista de tareas
    h += '<section class="ls"><div class="ls-cab"><div><h2>Tareas de ' + esc(prof) + '</h2><p>Lo que tienes asignado en ' + esc(g.nombre) + ', por fecha de entrega</p></div></div>';
    var orden = pend.slice(1).concat(hechas);
    if (!orden.length && !pend.length) h += '<p class="la-vacio">' + I('circle-check', 18) + 'No tienes tareas asignadas ahora mismo.</p>';
    else if (!orden.length) h += '<p class="la-vacio">' + I('circle-check', 18) + 'No tienes más tareas aparte de la de arriba.</p>';
    else {
      h += '<ul class="la-tareas">';
      orden.forEach(function (x) {
        var a = x.a, cc = AQL.COMP[a.competencia] || { i: 'circle-dot' };
        h += '<li class="franja-' + a.competencia + '"><a href="' + rutaAct(a) + '"><span class="la-t-ic">' + I(cc.i, 18) + '</span><span class="la-t-txt"><b>' + esc(a.titulo) + '</b><small>' + esc((AQL.COMP[a.competencia] || {}).t || '') + ' · ' + a.minutos + ' min' + (a.entrega ? ' · ' + esc(AQD.fecha(a.entrega, 'dia')) : '') + '</small></span>' + AQL.tag(x.s.t, x.s.est, x.s.ic) + '<span class="la-t-fl">' + I('chevron-right', 18) + '</span></a></li>';
      });
      h += '</ul>';
    }
    h += '</section>';

    // Accesos
    h += '<section class="ls" aria-label="Accesos"><div class="la-accesos">' +
      acceso('#/practice', ILU.practice, 'Practice', 'Ejercicios por competencia, nivel y unidad para repasar a tu ritmo.') +
      acceso('#/examen', ILU.examen, 'Exam Preparation', 'Simulacros y práctica por partes del B2 First for Schools.') +
      '</div></section>';

    // Recomendaciones
    h += '<section class="ls"><div class="ls-cab"><div><h2>Recomendado para ti</h2><p>Según tus últimos resultados y lo que ha pedido ' + esc(prof) + '</p></div></div><ul class="la-recs">' + recomendaciones(al).map(function (r) {
      return '<li><span class="la-rec-ic franja-' + r.comp + '">' + I((AQL.COMP[r.comp] || {}).i || 'lightbulb', 18) + '</span><div><b>' + esc(r.t) + '</b><p>' + esc(r.por) + '</p></div><a class="lb lb-sec lb-peq" href="' + r.href + '">' + esc(r.cta) + '</a></li>';
    }).join('') + '</ul></section>';

    // Historial
    h += '<section class="ls"><div class="ls-cab"><div><h2>Historial</h2><p>Tus últimas entregas y simulacros</p></div></div>' + historial(al) + '</section>';
    h += '</div>';

    // Columna lateral
    var pr = progreso(al);
    var orden2 = ['grammar', 'vocabulary', 'use', 'reading', 'listening', 'writing', 'speaking'].filter(function (c) { return pr[c]; });
    h += '<aside class="la-ini-lat"><section class="lc lc-pad la-prog"><h2>Tu progreso</h2><p class="gris peq">Acierto medio en AQ Learn este trimestre</p><ul>' + orden2.map(function (c) {
      var p = pr[c], x = AQL.COMP[c];
      return '<li class="franja-' + c + '"><div class="fila-e"><span class="la-prog-n">' + I(x.i, 16) + x.t + '</span><b>' + p.pct + ' %</b></div>' + AQL.barra(p.pct, c) + '<small>' + p.n + ' actividades</small></li>';
    }).join('') + '</ul></section>';
    var ult = sims.slice().sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; })[0];
    if (ult) {
      h += '<section class="lc lc-pad la-lat-ex"><div class="fila-e"><h2>Último simulacro</h2>' + AQL.tag('Orientativo', 'info', 'info') + '</div><p class="gris peq">' + esc(ult.examen) + ' · ' + esc(AQD.fecha(ult.fecha)) + '</p><div class="la-lat-pts">' +
        ['reading', 'use', 'writing', 'listening', 'speaking'].map(function (k) { var v = ult.partes[k]; return '<div><span>' + esc(PARTES_T[k]) + '</span><b>' + (v == null ? 'Pendiente' : v) + '</b></div>'; }).join('') +
        '</div><a class="la-enl" href="#/examen">Ver la evolución' + I('arrow-right', 15) + '</a></section>';
    }
    h += '<section class="lc lc-pad la-lat-rec"><h2>Recursos</h2><ul>' + RECURSOS.slice(0, 3).map(function (r) {
      return '<li><a href="#/biblioteca/' + r.id + '">' + I(r.ic, 17) + '<span>' + esc(r.t) + '<small>' + esc(r.tipo) + '</small></span></a></li>';
    }).join('') + '</ul><a class="la-enl" href="#/biblioteca">Todos los recursos' + I('arrow-right', 15) + '</a></section>';
    h += '</aside></div></div>';
    el.innerHTML = h;
  }
  function acceso(href, ilu, t, p) { return '<a class="la-acc" href="' + href + '"><span class="la-acc-ilu">' + ilu + '</span><span><b>' + t + '</b><small>' + p + '</small></span>' + I('arrow-right', 18) + '</a>'; }

  var PARTES_T = { reading: 'Reading', use: 'Use of English', writing: 'Writing', listening: 'Listening', speaking: 'Speaking' };

  function recomendaciones(al) {
    var out = [], g = miGrupo(), prof = profeDe(g);
    var e = AQD.entregaDe('act-cond', al);
    if (e) {
      var fallos = {}; AQD.CONDITIONALS.forEach(function (q) { if (!e.resultados[q.id]) fallos[q.concepto] = (fallos[q.concepto] || 0) + 1; });
      var peor = Object.keys(fallos).sort(function (a, b) { return fallos[b] - fallos[a]; })[0];
      if (peor) out.push({ comp: 'grammar', t: 'Repasa el ' + AQD.CONCEPTOS_COND[peor].toLowerCase(), por: 'En Conditionals Revision fallaste ' + fallos[peor] + (fallos[peor] === 1 ? ' pregunta' : ' preguntas') + ' de este tipo. La ficha de conditionals lo explica con ejemplos.', href: '#/biblioteca/rc-cond', cta: 'Abrir la ficha' });
      else out.push({ comp: 'pronunciation', t: 'Weak forms: would have', por: 'Has acertado todo en Conditionals Revision. Ahora puedes trabajar cómo se pronuncia “would have” en la conversación.', href: '#/practice/pronunciation', cta: 'Ver ejercicio' });
    } else if (AQD.actividad('act-cond') && AQD.actividadesDeAlumno(al).some(function (a) { return a.id === 'act-cond'; })) {
      out.push({ comp: 'grammar', t: 'Conditionals: ficha de repaso', por: prof + ' recomienda repasar el third conditional antes del simulacro de marzo. Échale un vistazo antes de hacer Conditionals Revision.', href: '#/biblioteca/rc-cond', cta: 'Abrir la ficha' });
    }
    var sims = AQD.d.simulacros.filter(function (s) { return s.alumno === al; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    if (sims[0]) {
      var p = sims[0].partes, min = null; ['reading', 'use', 'listening'].forEach(function (k) { if (p[k] != null && (min === null || p[k] < p[min])) min = k; });
      if (min === 'use') out.push({ comp: 'use', t: 'Key word transformations', por: 'Use of English es tu parte más baja en el último simulacro (' + p.use + ', ' + AQD.fecha(sims[0].fecha) + '). La Part 4 es la que más puntos da.', href: '#/actividad/pr-kwt', cta: 'Practicar' });
      else if (min) out.push({ comp: min, t: PARTES_T[min] + ': práctica por partes', por: PARTES_T[min] + ' es tu parte más baja en el último simulacro (' + p[min] + ').', href: '#/examen', cta: 'Ver prácticas' });
    }
    out.push({ comp: 'speaking', t: 'Speaking Part 2: comparing photos', por: 'Del 22 al 26 de marzo hay simulacro completo en clase. Graba un minuto comparando dos fotos y escúchate.', href: '#/examen/speaking', cta: 'Practicar' });
    return out.slice(0, 3);
  }

  function historial(al) {
    var it = [];
    AQD.d.entregas.forEach(function (e) { if (e.alumno !== al) return; var a = AQD.actividad(e.actividad); if (!a) return; it.push({ f: e.fecha, ic: (AQL.COMP[a.competencia] || {}).i || 'circle-check', comp: a.competencia, t: a.titulo, d: 'Entregada · ' + e.intentos + (e.intentos === 1 ? ' intento' : ' intentos'), v: e.aciertos + '/' + e.total, href: '#/actividad/' + a.id }); });
    (AQD.d.writings || []).forEach(function (w) { if (w.alumno !== al) return; var a = AQD.actividad(w.actividad); it.push({ f: w.fecha, ic: 'pen-line', comp: 'writing', t: a ? a.titulo : 'Writing', d: w.palabras + ' palabras', v: w.estado === 'corregido' ? 'Corregido' : 'Pendiente', href: a ? '#/actividad/' + a.id : '#/inicio' }); });
    (AQD.d.practicaLearn || []).forEach(function (p) { if (p.alumno !== al) return; var c = itemCat(p.id); if (!c) return; it.push({ f: p.fecha, ic: (AQL.COMP[c.comp] || {}).i, comp: c.comp, t: c.t, d: 'Práctica libre', v: p.aciertos + '/' + p.total, href: '#/actividad/' + p.id }); });
    AQD.d.simulacros.forEach(function (s) { if (s.alumno !== al) return; var m = media(s.partes); it.push({ f: s.fecha, ic: 'graduation-cap', comp: 'use', t: 'Simulacro ' + s.examen, d: (s.modo === 'practica' ? 'Modo práctica' : 'Modo examen') + ' · orientativo', v: m ? String(m) : '', href: '#/examen' }); });
    it.sort(function (a, b) { return a.f < b.f ? 1 : -1; });
    if (!it.length) return '<p class="la-vacio">' + I('history', 18) + 'Aquí verás tus entregas cuando hagas la primera actividad.</p>';
    return '<ol class="la-hist">' + it.slice(0, 6).map(function (x) {
      return '<li><a href="' + x.href + '"><time>' + esc(AQD.fecha(x.f, 'corta')) + '</time><span class="la-hist-ic franja-' + x.comp + '">' + I(x.ic, 15) + '</span><span class="la-hist-t"><b>' + esc(x.t) + '</b><small>' + esc(x.d) + '</small></span><span class="la-hist-v">' + esc(x.v) + '</span></a></li>';
    }).join('') + '</ol>';
  }
  function media(p) { var v = ['reading', 'use', 'writing', 'listening', 'speaking'].map(function (k) { return p[k]; }).filter(function (x) { return x != null; }); return v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : null; }

  /* Bloque “Practise at home” que AQ Play enseña a los peques */
  window.AQLA_practicaCasa = function () {
    var al = alumnoId(), hechas = (AQD.d.practicaLearn || []).filter(function (p) { return p.alumno === al; });
    return '<section class="ls" lang="en"><div class="ls-cab"><div><h2>Practise at home</h2></div></div><div class="la-inf-tareas">' + ['pr-animals', 'pr-food'].map(function (id) {
      var c = itemCat(id), r = hechas.filter(function (p) { return p.id === id; }).pop();
      return '<a class="la-inf-t franja-' + c.comp + '" href="#/actividad/' + id + '"><span class="la-inf-t-ic">' + I(id === 'pr-food' ? 'circle-check' : 'book-a', 30) + '</span><b>' + esc(c.t) + '</b><span class="gris">' + c.n + ' questions · ' + c.min + ' min</span>' + (r ? AQL.tag('Done: ' + r.aciertos + '/' + r.total, 'ok') : AQL.tag('New', 'info', 'sparkles')) + '</a>';
    }).join('') + '</div></section>';
  };
  function inicioInfantil(el, ctx) {
    var al = alumnoId(), g = miGrupo(), prof = profeDe(g);
    var acts = AQD.actividadesDeAlumno(al).map(function (a) { return { a: a, s: estadoAct(a, al) }; });
    var hechas = (AQD.d.practicaLearn || []).filter(function (p) { return p.alumno === al; });
    var prox = AQD.proximaClase(g.id);
    var mascota = (window.AQPLAY && typeof window.AQPLAY.mascota === 'function') ? window.AQPLAY.mascota(120) : '';
    var h = '<div class="la-inf">';
    h += '<header class="la-inf-cab"><div><p class="la-pre">' + esc(AQD.fecha(AQD.hoy(), 'larga')) + ' · ' + esc(g.nombre) + '</p><h1>Hola, ' + esc(ctx.u.corto) + '</h1>' +
      '<p class="la-sub">' + (prox ? 'Tu próxima clase con ' + esc(prof) + ' es ' + esc(AQD.relativa(prox.fecha)) + ' a las ' + esc(prox.ini) + '.' : '') + '</p></div></header>';
    h += '<a class="la-inf-play" href="#/play"><span class="la-inf-play-ilu">' + (mascota || ILU.play) + '</span><span class="la-inf-play-txt"><small>AQ Play</small><b>Let\u2019s play</b><span>Juegos con las palabras de clase</span></span><span class="la-inf-play-go">' + I('play', 26) + '</span></a>';
    var tareas = acts.filter(function (x) { return x.s.k !== 'cerrada'; });
    h += '<div class="la-inf-g">';
    if (tareas.length) {
      h += '<section class="ls"><h2 class="la-inf-h2">Tarea de ' + esc(prof) + '</h2><div class="la-inf-tareas">' + tareas.map(function (x) {
        var a = x.a, cc = AQL.COMP[a.competencia] || { i: 'star' };
        return '<a class="la-inf-t franja-' + a.competencia + '" href="' + rutaAct(a) + '"><span class="la-inf-t-ic">' + I(cc.i, 30) + '</span><b>' + esc(a.titulo) + '</b><span class="gris">' + a.minutos + ' min · ' + esc(a.unidad) + '</span>' + AQL.tag(x.s.t, x.s.est, x.s.ic) + '</a>';
      }).join('') + '</div></section>';
    }
    h += '<section class="ls"><h2 class="la-inf-h2">Practica en casa</h2><div class="la-inf-tareas">' + ['pr-animals', 'pr-food'].map(function (id) {
      var c = itemCat(id), r = hechas.filter(function (p) { return p.id === id; }).pop();
      return '<a class="la-inf-t franja-' + c.comp + '" href="#/actividad/' + id + '"><span class="la-inf-t-ic">' + I(id === 'pr-food' ? 'circle-check' : 'book-a', 30) + '</span><b>' + esc(c.t) + '</b><span class="gris">' + c.n + ' preguntas · ' + c.min + ' min</span>' + (r ? AQL.tag('Hecho · ' + r.aciertos + '/' + r.total, 'ok') : AQL.tag('Nuevo', 'info', 'sparkles')) + '</a>';
    }).join('') + '</div></section></div>';
    el.innerHTML = h + '</div>';
  }

  /* =====================================================================
     PRACTICE
     ===================================================================== */
  var FIL = null;
  function filtrosIniciales(u) {
    var g = miGrupo();
    return { q: '', comp: '', nivel: u.infantil ? 'A1' : (g ? g.nivel : ''), curso: '', unidad: '', tipo: '', dif: '', dur: '', tema: '', grupo: false };
  }
  function vistaPractice(el, ctx) {
    asegura();
    if (!FIL) FIL = filtrosIniciales(ctx.u);
    if (ctx.partes[1] && AQL.COMP[ctx.partes[1]]) { FIL.comp = ctx.partes[1]; }
    var g = miGrupo();
    var asignadas = AQD.actividadesDeAlumno(alumnoId()).map(function (a) { return a.id; });
    function uniq(k) { var s = []; CATALOGO.forEach(function (c) { if (s.indexOf(c[k]) === -1) s.push(c[k]); }); return s; }
    var niveles = ['Pre A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].filter(function (n) { return uniq('nivel').indexOf(n) > -1; });
    var unidades = uniq('unidad').sort(function (a, b) { return parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10); });
    function sel(id, et, val, ops) { return '<div class="lf la-f"><label for="la-f-' + id + '">' + et + '</label><select id="la-f-' + id + '" data-f="' + id + '"><option value="">Todos</option>' + ops.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>'; }
    var comps = ['grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking', 'pronunciation', 'use'];
    var h = '<div class="la-pr"><header class="la-cab la-cab-s"><div><p class="la-pre">AQ Learn</p><h1>Practice</h1><p class="la-sub">Ejercicios para repasar lo que veis en clase. Filtra por competencia, nivel o unidad y empieza por donde quieras.</p></div></header>';
    h += '<div class="la-pr-bus"><div class="la-bus">' + I('search', 18) + '<label class="sr-only" for="la-q">Buscar ejercicios</label><input id="la-q" type="search" placeholder="Buscar por tema o contenido: conditionals, food, travel\u2026" value="' + esc(FIL.q) + '"></div>' +
      (g ? '<button type="button" class="la-tog" id="la-grupo" aria-pressed="' + FIL.grupo + '">' + I('users', 16) + 'Solo de ' + esc(g.nombre) + '</button>' : '') + '</div>';
    h += '<div class="la-chips" role="group" aria-label="Competencia"><button type="button" class="la-chip" data-comp="" aria-pressed="' + (!FIL.comp) + '">Todas</button>' + comps.map(function (c) {
      var x = AQL.COMP[c]; return '<button type="button" class="la-chip franja-' + c + '" data-comp="' + c + '" aria-pressed="' + (FIL.comp === c) + '">' + I(x.i, 15) + x.t + '</button>';
    }).join('') + '</div>';
    h += '<div class="la-filtros">' + sel('nivel', 'Nivel', FIL.nivel, niveles) + sel('curso', 'Curso', FIL.curso, uniq('curso')) + sel('unidad', 'Unidad', FIL.unidad, unidades) +
      sel('tema', 'Temática', FIL.tema, uniq('tema').sort()) + sel('tipo', 'Tipo de ejercicio', FIL.tipo, uniq('tipo').sort()) + sel('dif', 'Dificultad', FIL.dif, [['1', 'Básica'], ['2', 'Media'], ['3', 'Alta']]) +
      sel('dur', 'Duración', FIL.dur, [['c', 'Hasta 6 min'], ['m', '7–12 min'], ['l', 'Más de 12 min']]) + '</div>';
    h += '<div id="la-pr-res" aria-live="polite"></div></div>';
    el.innerHTML = h;
    pintaResultados();

    function pintaResultados() {
      var q = norm(FIL.q);
      var res = CATALOGO.filter(function (c) {
        if (FIL.comp && c.comp !== FIL.comp) return false;
        if (FIL.nivel && c.nivel !== FIL.nivel) return false;
        if (FIL.curso && c.curso !== FIL.curso) return false;
        if (FIL.unidad && c.unidad !== FIL.unidad) return false;
        if (FIL.tema && c.tema !== FIL.tema) return false;
        if (FIL.tipo && c.tipo !== FIL.tipo) return false;
        if (FIL.dif && String(c.dif) !== FIL.dif) return false;
        if (FIL.dur && ((FIL.dur === 'c' && c.min > 6) || (FIL.dur === 'm' && (c.min < 7 || c.min > 12)) || (FIL.dur === 'l' && c.min <= 12))) return false;
        if (FIL.grupo && asignadas.indexOf(c.id) === -1) return false;
        if (q && norm(c.t + ' ' + c.tema + ' ' + c.tipo + ' ' + (AQL.COMP[c.comp] || {}).t).indexOf(q) === -1) return false;
        return true;
      });
      var activos = ['comp', 'nivel', 'curso', 'unidad', 'tema', 'tipo', 'dif', 'dur'].filter(function (k) { return FIL[k]; }).length + (FIL.grupo ? 1 : 0) + (q ? 1 : 0);
      var h = '<div class="la-pr-cuenta"><p><b>' + res.length + '</b> ' + (res.length === 1 ? 'ejercicio' : 'ejercicios') + (FIL.nivel ? ' de nivel ' + esc(FIL.nivel) : '') + '</p>' + (activos ? '<button type="button" class="lb lb-fant lb-peq" id="la-limpia">' + I('rotate-ccw', 15) + 'Quitar filtros</button>' : '') + '</div>';
      if (!res.length) h += '<div class="la-vacio la-vacio-g">' + I('search', 22) + '<div><b>No hay ejercicios con estos filtros</b><p class="gris">Prueba con otro nivel o quita algún filtro.</p></div></div>';
      else h += '<ul class="la-cat">' + res.map(function (c) {
        var x = AQL.COMP[c.comp], asig = asignadas.indexOf(c.id) > -1, s = null, a = AQD.actividad(c.id);
        if (asig && a) s = estadoAct(a, alumnoId());
        var prev = (AQD.d.practicaLearn || []).filter(function (p) { return p.id === c.id && p.alumno === alumnoId(); }).pop();
        var estado = s ? AQL.tag(s.t, s.est, s.ic) : prev ? AQL.tag('Hecho · ' + prev.aciertos + '/' + prev.total, 'ok') : !c.jugable ? AQL.tag('Vista previa', '', 'eye') : AQL.tag('Disponible', 'info', 'play');
        var href = c.jugable ? '#/' + (c.ruta || 'actividad/' + c.id) : '#/practice';
        return '<li class="la-ej franja-' + c.comp + '"><a href="' + href + '"' + (c.jugable ? '' : ' data-prev="' + c.id + '" role="button"') + '>' +
          '<span class="la-ej-cab"><span class="la-ej-ic">' + I(x.i, 20) + '</span><span class="la-ej-niv">' + esc(c.nivel) + '</span></span>' +
          '<b class="la-ej-t">' + esc(c.t) + '</b><span class="la-ej-m">' + esc(x.t) + ' · ' + esc(c.tipo) + '</span>' +
          '<span class="la-ej-pie"><span>' + I('clock', 14) + c.min + ' min</span><span>' + c.n + (c.n === 1 ? ' tarea' : ' ítems') + '</span>' + difMarca(c.dif) + '</span>' +
          (asig || estado ? '<span class="la-ej-est">' + (asig ? '<span class="la-asig">' + I('user-check', 13) + 'Asignada</span>' : '') + estado + '</span>' : '') + '</a></li>';
      }).join('') + '</ul>';
      $('#la-pr-res').innerHTML = h;
      var l = $('#la-limpia'); if (l) l.onclick = function () { FIL = filtrosIniciales(yo()); FIL.nivel = ''; if (location.hash !== '#/practice') AQL.ir('practice'); else vistaPractice(el, ctx); };
      $$('[data-prev]', el).forEach(function (b) { b.onclick = function (ev) { ev.preventDefault(); vistaPrevia(itemCat(b.dataset.prev), b); }; });
    }
    $('#la-q').oninput = function () { FIL.q = this.value; pintaResultados(); };
    $$('select[data-f]', el).forEach(function (s) { s.onchange = function () { FIL[s.dataset.f] = s.value; pintaResultados(); }; });
    $$('[data-comp]', el).forEach(function (b) { b.onclick = function () { FIL.comp = b.dataset.comp; $$('[data-comp]', el).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); pintaResultados(); }; });
    var gb = $('#la-grupo'); if (gb) gb.onclick = function () { FIL.grupo = !FIL.grupo; gb.setAttribute('aria-pressed', FIL.grupo); pintaResultados(); };
  }

  /* Diálogo reutilizable */
  function dialogo(html, origen, etiqueta) {
    var d = document.createElement('div'); d.className = 'la-dlg-fondo';
    d.innerHTML = '<div class="la-dlg" role="dialog" aria-modal="true" aria-label="' + esc(etiqueta || 'Detalle') + '" tabindex="-1"><button type="button" class="la-dlg-x" aria-label="Cerrar">' + I('x', 20) + '</button>' + html + '</div>';
    document.body.appendChild(d);
    function cierra() { d.remove(); document.removeEventListener('keydown', tecla); window.removeEventListener('hashchange', cierra); if (origen && origen.focus) origen.focus(); }
    function tecla(e) { if (e.key === 'Escape') cierra(); }
    document.addEventListener('keydown', tecla); window.addEventListener('hashchange', cierra);
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.la-dlg-x') || e.target.closest('[data-cierra]')) cierra(); });
    $('.la-dlg', d).focus();
    return { el: d, cierra: cierra };
  }
  function vistaPrevia(c, origen) {
    var x = AQL.COMP[c.comp], m = MUESTRA[c.tipo] || ['', '', ''];
    dialogo('<div class="la-dlg-cab franja-' + c.comp + '"><span class="la-ej-ic">' + I(x.i, 20) + '</span><div><p class="la-pre">' + esc(x.t) + ' · ' + esc(c.nivel) + ' · ' + esc(c.unidad) + '</p><h2>' + esc(c.t) + '</h2></div></div>' +
      '<div class="la-meta">' + AQL.comp(c.comp) + '<span>' + I('layers', 15) + esc(c.tipo) + '</span><span>' + I('clock', 15) + c.min + ' min</span><span>' + c.n + ' ítems</span>' + difMarca(c.dif) + '</div>' +
      '<div class="la-muestra" lang="en-GB"><p class="la-pre">Ejemplo</p><p class="la-muestra-e">' + esc(m[0]) + '</p><p class="gris">' + esc(m[1]) + '</p>' + (m[2] ? '<p class="la-muestra-s">' + I('circle-check', 15) + esc(m[2]) + '</p>' : '') + '</div>' +
      '<p class="la-dlg-nota">' + I('eye', 16) + '<span>Vista previa. En la demo funcionan los ejercicios de Conditionals, Word formation, Key word transformations, Phrasal verbs, Passive voice, Word order y los de Primaria. Este tipo se completará en la versión final.</span></p>' +
      '<div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Cerrar</button></div>', origen, c.t);
  }

  /* =====================================================================
     REPRODUCTOR DE ACTIVIDADES (experiencia 1)
     ===================================================================== */
  function fuente(id) {
    var a = AQD.actividad(id), cat = itemCat(id);
    if (id === 'act-cond') return { id: id, titulo: a.titulo, comp: a.competencia, nivel: a.nivel, preguntas: AQD.CONDITIONALS, conceptos: AQD.CONCEPTOS_COND, asignada: true, act: a };
    if (CONTENIDO[id]) { var c = CONTENIDO[id]; return { id: id, titulo: a ? a.titulo : cat.t, comp: a ? a.competencia : cat.comp, nivel: a ? a.nivel : cat.nivel, preguntas: c.preguntas, conceptos: c.conceptos, instruccion: c.instruccion, asignada: !!a, act: a }; }
    var p = (AQD.d.actividadesPropias || []).filter(function (x) { return x.id === id; })[0];
    if (p && Array.isArray(p.preguntas)) return { id: id, titulo: p.titulo, comp: p.competencia, nivel: p.nivel, preguntas: p.preguntas, conceptos: null, asignada: true, act: p };
    return null;
  }

  var P = null; // estado del reproductor en memoria

  /* ---------- Listening largo, como en el examen: se escucha la entrevista entera (dos veces) con todas las preguntas delante ---------- */
  var LISTENING_LARGO = {
    'pr-listen-b2': {
      audio: 'learn-audio/inventor-completo.mp3',
      dura: '2 min 15 s',
      intro: 'You will hear an interview with a young inventor called Oliver Grant. For questions 1\u20137, choose the best answer (A, B or C). You will hear the recording twice.',
      guion: [["Presenter", "Good morning and welcome to Young Minds. My guest today is seventeen-year-old Oliver Grant, who has just won a national prize for his invention. Oliver, how did it all start?"], ["Oliver", "Well, it actually started with my gran. She kept forgetting to water her plants, and they kept dying. So I thought, there must be a way to make the plants ask for water themselves."], ["Presenter", "And what exactly does your invention do?"], ["Oliver", "It's a small sensor that you push into the soil. When the soil gets too dry, it sends a message to your phone. At first I wanted it to water the plant automatically, but that made it far too big and expensive, so I kept it simple."], ["Presenter", "How long did it take you to build?"], ["Oliver", "About eight months in total. The first version was ready in six weeks, but it only worked for a couple of days before the battery died. Most of the time went into making the battery last longer. Now it lasts nearly a year."], ["Presenter", "Did anyone help you along the way?"], ["Oliver", "My physics teacher, Mrs Patel, was brilliant. She didn't give me the answers, though. Whenever I got stuck, she'd just ask me the right question, and I'd work it out myself. That was really frustrating at the time, but I learnt so much more that way."], ["Presenter", "You've just won the Young Inventor of the Year award. How did that feel?"], ["Oliver", "Honestly, I didn't expect it at all. The other finalists had much more complicated projects, like a robot that sorts rubbish. I think the judges liked mine because anyone could actually use it at home."], ["Presenter", "What are you going to do with the prize money?"], ["Oliver", "Part of it is going towards producing the first hundred sensors, which a local garden centre has offered to sell. The rest I'm saving for university. I'd love to study engineering, maybe in Manchester."], ["Presenter", "Finally, what advice would you give to other young people with an idea?"], ["Oliver", "Don't wait until it's perfect. My first version was terrible, but building it showed me what was wrong. If I'd waited until I had the perfect design in my head, I'd never have started."]]
    }
  };
  var LL = null;
  function vistaListeningLargo(el, id) {
    var cfg = LISTENING_LARGO[id], cat = itemCat(id), qs = CONTENIDO[id].preguntas, MAX = 2;
    if (!LL || LL.id !== id || LL.alumno !== alumnoId()) {
      if (LL && LL.a) try { LL.a.pause(); } catch (e) {}
      LL = { id: id, alumno: alumnoId(), resp: {}, escuchas: 0, sonando: false, hecho: false, t0: Date.now(), a: new Audio(cfg.audio) };
      LL.a.preload = 'auto';
    }
    var a = LL.a;
    function nResp() { return Object.keys(LL.resp).length; }
    function pinta() {
      var quedan = MAX - LL.escuchas, ok = 0, n = nResp();
      qs.forEach(function (q) { if (LL.resp[q.id] === q.correctas[0]) ok++; });
      var h = '<div class="la-pl franja-listening' + (LL.hecho ? ' la-pl-fin' : '') + '">';
      h += '<header class="la-pl-top"><button type="button" class="la-pl-x" id="ll-salir" aria-label="Salir de la actividad">' + I('x', 22) + '</button>' +
        '<div class="la-pl-tit"><b>' + esc(cat.t) + '</b><span>Listening · ' + esc(cat.nivel) + '</span></div>' +
        (LL.hecho ? '' : '<div class="la-pl-prog"><span class="la-pl-num">' + n + ' de ' + qs.length + ' respondidas</span><div class="la-pl-barra" role="progressbar" aria-label="Preguntas respondidas" aria-valuemin="0" aria-valuemax="' + qs.length + '" aria-valuenow="' + n + '"><i style="width:' + (n / qs.length * 100) + '%"></i></div></div>') + '</header>';
      h += '<main class="la-pl-cuerpo"><div class="la-pl-col">';
      if (LL.hecho) h += '<section class="ll-nota"><p class="la-pre">Resultado</p><h1>' + ok + ' de ' + qs.length + ' correctas</h1><p class="gris">' + (ok === qs.length ? 'Perfecto. Has entendido toda la entrevista.' : ok >= 5 ? 'Muy bien. Repasa las que has fallado con la transcripción.' : 'Vuelve a escuchar la entrevista con la transcripción delante y fíjate en las frases clave.') + '</p></section>';
      h += '<p class="ll-intro" lang="en-GB">' + esc(cfg.intro) + '</p>';
      h += '<div class="la-audio ll-audio"><button type="button" class="la-audio-b" id="ll-play"' + (quedan <= 0 && !LL.sonando && !LL.hecho ? ' disabled' : '') + ' aria-label="' + (LL.sonando ? 'Pausar' : 'Reproducir la entrevista') + '">' + I(LL.sonando ? 'pause' : 'play', 26) + '</button>' +
        '<div><b>' + (LL.sonando ? 'Reproduciendo\u2026' : LL.hecho ? 'Puedes volver a escucharla las veces que quieras' : quedan <= 0 ? 'Ya has usado las dos escuchas' : LL.escuchas ? 'Pulsa para la segunda escucha' : 'Pulsa para escuchar la entrevista') + '</b>' +
        '<div class="ll-barra"><i id="ll-barra" style="width:' + (a.duration ? a.currentTime / a.duration * 100 : 0) + '%"></i></div>' +
        '<small>' + (LL.hecho ? 'Entrevista completa · ' + cfg.dura : 'Escuchas: ' + LL.escuchas + ' de ' + MAX + ' · ' + cfg.dura) + '</small></div></div>';
      h += '<ol class="la-exq la-exq-l" lang="en-GB">' + qs.map(function (q, i) {
        var r = LL.resp[q.id], bienR = r === q.correctas[0];
        return '<li><span class="la-exq-n">' + (i + 1) + '</span><div><p class="la-exq-q">' + esc(q.enunciado) + '</p><div class="la-exo" role="radiogroup" aria-label="Pregunta ' + (i + 1) + '">' +
          q.opciones.map(function (o, k) {
            var sel = r === o, bien = q.correctas[0] === o, cl = sel ? ' sel' : '';
            if (LL.hecho) cl += bien ? ' ok' : sel ? ' mal' : '';
            return '<button type="button" role="radio" aria-checked="' + sel + '" data-q="' + q.id + '" data-o="' + esc(o) + '" class="la-exo-b' + cl + '"' + (LL.hecho ? ' aria-disabled="true"' : '') + '><span class="la-op-l">' + 'ABC'[k] + '</span><span>' + esc(o) + '</span></button>';
          }).join('') + '</div>' +
          (LL.hecho ? '<p class="la-exfb ' + (bienR ? 'ok' : 'mal') + '">' + I(bienR ? 'circle-check' : 'circle-x', 16) + '<span><b lang="es">' + (bienR ? 'Correcto. ' : r ? 'No es correcto. ' : 'Sin responder. ') + '</b>' + esc(q.explicacion) + '</span></p>' : '') + '</div></li>';
      }).join('') + '</ol>';
      if (LL.hecho) h += '<details class="ll-trans"><summary>Ver la transcripción</summary><div lang="en-GB">' + cfg.guion.map(function (x) { return '<p><b>' + x[0] + ':</b> ' + esc(x[1]) + '</p>'; }).join('') + '</div></details>';
      h += '</div></main>';
      h += '<footer class="la-pl-pie">' + (LL.hecho
        ? '<button type="button" class="lb lb-sec lb-gr" id="ll-otra">' + I('rotate-ccw', 18) + '<span>Repetir</span></button><span style="flex:1"></span><a class="lb lb-pri lb-gr" href="#/practice">Volver a Practice' + I('arrow-right', 18) + '</a>'
        : '<span class="gris peq" style="flex:1">' + (n < qs.length ? 'Te faltan ' + (qs.length - n) + ' por responder' : 'Has respondido todas') + '</span><button type="button" class="lb lb-pri lb-gr" id="ll-fin"' + (n ? '' : ' disabled') + '>Comprobar respuestas' + I('arrow-right', 18) + '</button>') + '</footer></div>';
      el.innerHTML = h; AQI.pinta(el); enlaza();
    }
    function repinta() { var y = window.scrollY; pinta(); window.scrollTo(0, y); }
    function enlaza() {
      $('#ll-salir').onclick = function () { try { a.pause(); } catch (e) {} LL.sonando = false; AQL.ir('practice'); };
      $('#ll-play').onclick = function () {
        if (LL.sonando) { a.pause(); return; }
        if (!LL.hecho && (a.currentTime === 0 || a.ended)) { if (LL.escuchas >= MAX) return; LL.escuchas++; a.currentTime = 0; }
        var p = a.play(); if (p && p.catch) p.catch(function () { LL.sonando = false; repinta(); });
      };
      $$('.la-exo-b', el).forEach(function (b) { b.onclick = function () { if (LL.hecho) return; LL.resp[b.dataset.q] = b.dataset.o; repinta(); }; });
      var fin = $('#ll-fin'); if (fin) fin.onclick = function () {
        var ok = 0; qs.forEach(function (q) { if (LL.resp[q.id] === q.correctas[0]) ok++; });
        LL.hecho = true; try { a.pause(); } catch (e) {} a.currentTime = 0;
        var al = alumnoId(), min = Math.max(1, Math.round((Date.now() - LL.t0) / 60000));
        AQD.guardar(function (d) { d.practicaLearn = d.practicaLearn || []; d.practicaLearn.push({ alumno: al, id: id, aciertos: ok, total: qs.length, fecha: AQD.hoy(), minutos: min }); }, 'practica');
        pinta(); window.scrollTo(0, 0);
      };
      var otra = $('#ll-otra'); if (otra) otra.onclick = function () { try { a.pause(); } catch (e) {} LL = null; vistaListeningLargo(el, id); window.scrollTo(0, 0); };
    }
    a.onplay = function () { LL.sonando = true; repinta(); };
    a.onpause = function () { if (LL) { LL.sonando = false; repinta(); } };
    a.onended = function () { if (LL) { LL.sonando = false; a.currentTime = 0; repinta(); } };
    a.ontimeupdate = function () { var b = document.getElementById('ll-barra'); if (b && a.duration) b.style.width = (a.currentTime / a.duration * 100) + '%'; };
    pinta();
  }
  function vistaActividad(el, ctx) {
    asegura();
    var id = ctx.partes[1];
    var a = AQD.actividad(id);
    if (a && a.tipo === 'Writing') return vistaWriting(el, ctx, a);
    if (a && a.tipo === 'AQ Play') { AQL.ir('play'); return; }
    if (LISTENING_LARGO[id]) return vistaListeningLargo(el, id);
    var f = fuente(id);
    if (!f) {
      el.innerHTML = '<div class="la-pl"><div class="la-pl-top"><a class="la-pl-x" href="#/inicio" aria-label="Volver a AQ Learn">' + I('x', 22) + '</a></div><div class="la-pl-cuerpo"><div class="la-pl-col"><h1 class="la-pl-h">Esta actividad no está disponible</h1><p class="gris">Puede que tu profesora la haya retirado o que aún no esté publicada.</p><p style="margin-top:20px"><a class="lb lb-pri" href="#/inicio">Volver a AQ Learn</a></p></div></div></div>';
      return;
    }
    if (!P || P.id !== id || P.alumno !== alumnoId()) {
      var prevCurso = (AQD.d.learnEnCurso || {})[claveCurso(id)];
      P = { id: id, alumno: alumnoId(), f: f, i: 0, resp: {}, primer: {}, fin: {}, reintento: {}, t0: Date.now(), terminado: false, revision: false };
      var e = AQD.entregaDe(id, alumnoId());
      if (e && !prevCurso) { P.terminado = true; P.soloResumen = true; P.entrega = e; }
      if (prevCurso && prevCurso.primer) { P.primer = prevCurso.primer; P.primerResp = prevCurso.primerResp || {}; P.fin = prevCurso.fin || {}; P.resp = prevCurso.resp || {}; P.i = Math.min(prevCurso.i || 0, f.preguntas.length - 1); }
    }
    P.f = f; P.el = el;
    pintaPlayer();
  }

  function guardaCurso() {
    var hechas = Object.keys(P.fin).length, tot = P.f.preguntas.length, k = claveCurso(P.id);
    AQD.guardar(function (d) { d.learnEnCurso = d.learnEnCurso || {}; d.learnEnCurso[k] = { hechas: hechas, total: tot, i: P.i, primer: P.primer, primerResp: P.primerResp || {}, fin: P.fin, resp: P.resp }; }, 'learn-progreso');
  }

  function instruccion(q, f) {
    if (q.instruccion) return q.instruccion;
    if (f.instruccion) return f.instruccion;
    if (q.tipo === 'multiple') return 'Choose the correct answer.';
    if (q.tipo === 'hueco') return /\(.+\)/.test(q.enunciado) ? 'Complete the sentence with the correct form of the verb in brackets.' : 'Write the missing word or words.';
    if (q.tipo === 'transformacion') return 'Complete the second sentence so that it means the same as the first.';
    if (q.tipo === 'verdadero') return 'Is this sentence true or false?';
    if (q.tipo === 'ordenar') return 'Put the words in the correct order.';
    return '';
  }
  function anchoHueco(q) { var m = 6; (q.correctas || []).forEach(function (c) { m = Math.max(m, String(c).length + 2); }); return Math.min(m, 30); }

  function pintaPlayer() {
    var el = P.el, f = P.f, n = f.preguntas.length;
    document.body.classList.add('inmersivo');
    if (P.terminado) return pintaResumen();
    var q = f.preguntas[P.i], estado = P.fin[q.id] ? (P.fin[q.id] === 'ok' ? 'ok' : 'mal') : (P.primer[q.id] === false && !P.reintento[q.id] ? 'mal1' : 'abierta');
    var hechas = Object.keys(P.fin).length;
    var h = '<div class="la-pl franja-' + f.comp + '" data-estado="' + estado + '">';
    h += '<header class="la-pl-top"><button type="button" class="la-pl-x" id="la-salir" aria-label="Salir de la actividad">' + I('x', 22) + '</button>' +
      '<div class="la-pl-tit"><b>' + esc(f.titulo) + '</b><span>' + esc((AQL.COMP[f.comp] || {}).t || '') + ' · ' + esc(f.nivel || '') + '</span></div>' +
      '<div class="la-pl-prog"><span class="la-pl-num">Pregunta ' + (P.i + 1) + ' de ' + n + '</span><div class="la-pl-barra" role="progressbar" aria-label="Preguntas respondidas" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + hechas + '"><i style="width:' + (hechas / n * 100) + '%"></i></div></div></header>';
    h += '<main class="la-pl-cuerpo"><div class="la-pl-col">';
    h += '<div class="la-pl-instr"><span class="la-pl-qn">' + (P.i + 1) + '</span><p lang="en-GB">' + esc(instruccion(q, f)) + '</p><button type="button" class="la-pl-oir' + (q.audio && q.audio.texto ? ' la-pl-oir-a' : '') + '" id="la-oir" aria-label="' + (q.audio && q.audio.texto ? 'Escuchar el audio' : 'Escuchar la frase') + '">' + I('volume-2', 18) + '<span>' + (q.audio && q.audio.texto ? 'Escuchar el audio' : 'Escuchar') + '</span></button></div>';
    h += pregunta(q, estado);
    h += '<div class="la-pl-fb" id="la-fb" aria-live="polite">' + feedback(q, estado) + '</div>';
    h += '</div></main>';
    // pie: navegación
    h += '<footer class="la-pl-pie"><button type="button" class="lb lb-sec lb-gr la-pl-ant" id="la-ant"' + (P.i === 0 ? ' disabled' : '') + ' aria-label="Pregunta anterior">' + I('arrow-left', 18) + '<span>Anterior</span></button>' +
      '<nav class="la-pl-puntos" aria-label="Preguntas">' + f.preguntas.map(function (x, k) {
        var st = P.fin[x.id] === 'ok' ? 'ok' : P.fin[x.id] ? 'mal' : P.primer[x.id] === false ? 'mal' : '';
        var lab = 'Pregunta ' + (k + 1) + (st === 'ok' ? ', correcta' : st === 'mal' ? ', incorrecta' : ', sin responder');
        return '<button type="button" data-ir="' + k + '" class="' + st + '"' + (k === P.i ? ' aria-current="step"' : '') + ' aria-label="' + lab + '">' + (st === 'ok' ? I('check', 14) : st === 'mal' ? I('x', 14) : (k + 1)) + '</button>';
      }).join('') + '</nav>' + accionPrincipal(q, estado) + '</footer>';
    h += '</div>';
    el.innerHTML = h;
    enlazaPlayer(q, estado);
  }

  function hueco(q, valor, bloqueado, pista) {
    var w = anchoHueco(q);
    return '<span class="la-hueco-w"><label class="sr-only" for="la-resp">Tu respuesta</label><input id="la-resp" class="la-hueco" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en-GB" style="width:' + w + 'ch" value="' + esc(valor || '') + '"' + (bloqueado ? ' readonly aria-readonly="true"' : '') + '></span>';
  }
  function pregunta(q, estado) {
    var bloq = estado === 'ok' || estado === 'mal' || estado === 'mal1', r = P.resp[q.id], h = '<div class="la-pl-q" lang="en-GB">';
    if (q.imagen && /^(data:image\/|img\/)/.test(q.imagen)) h += '<img class="la-pl-img" src="' + esc(q.imagen) + '" alt="' + esc(q.imagenAlt || '') + '">';
    if (q.tipo === 'multiple' || q.tipo === 'verdadero') {
      var ops = q.opciones && q.opciones.length ? q.opciones : ['True', 'False'];
      h += '<p class="la-pl-enun">' + esc(q.enunciado).replace('___', '<span class="la-raya">' + (r && q.enunciado.indexOf('___') > -1 && ops.length > 2 ? esc(r) : '\u00A0') + '</span>') + '</p>';
      h += '<div class="la-ops' + (q.tipo === 'verdadero' ? ' la-ops-vf' : '') + (ops.some(function (o) { return o.length > 26; }) ? ' la-ops-largas' : '') + '" role="group" aria-label="Opciones">' + ops.map(function (o, k) {
        var sel = norm(r) === norm(o), correcta = (q.correctas || []).map(norm).indexOf(norm(o)) > -1;
        var cl = sel ? 'sel' : '', ic = '';
        if (bloq && sel) { cl += correcta ? ' ok' : ' mal'; ic = correcta ? I('circle-check', 20) : I('circle-x', 20); }
        if ((estado === 'ok' || estado === 'mal') && correcta && !sel) { cl += ' sol'; ic = I('circle-check', 20); }
        var letra = q.tipo === 'verdadero' ? '' : '<span class="la-op-l" aria-hidden="true">' + 'ABCDEF'[k] + '</span>';
        var est = bloq && sel ? (correcta ? ' · correcta' : ' · incorrecta') : (estado === 'ok' || estado === 'mal') && correcta ? ' · respuesta correcta' : '';
        return '<button type="button" class="la-op ' + cl + '" data-op="' + esc(o) + '" aria-pressed="' + sel + '"' + (bloq ? ' aria-disabled="true"' : '') + '>' + letra + '<span class="la-op-t">' + esc(o) + '<span class="sr-only">' + est + '</span></span>' + (ic ? '<span class="la-op-ic" aria-hidden="true">' + ic + '</span>' : '') + '</button>';
      }).join('') + '</div>';
    } else if (q.tipo === 'hueco') {
      var p = q.enunciado.split('___'), tras = p[1] || '', hint = '';
      var m = tras.match(/^\s*\(([^)]+)\)/); if (m) { hint = m[1]; tras = tras.slice(m[0].length); }
      h += (q.palabra ? '<p class="la-clave"><span>Word</span><b>' + esc(q.palabra) + '</b></p>' : '');
      h += '<p class="la-pl-enun la-pl-enun-in">' + esc(p[0]) + hueco(q, r, bloq) + (hint ? '<span class="la-hint">(' + esc(hint) + ')</span>' : '') + esc(tras) + '</p>';
    } else if (q.tipo === 'transformacion') {
      var pp = (q.pista || '___').split('___');
      h += '<p class="la-pl-orig">' + esc(q.enunciado) + '</p>' + (q.palabra ? '<p class="la-clave"><span>Key word</span><b>' + esc(q.palabra) + '</b></p>' : '');
      h += '<p class="la-pl-enun la-pl-enun-in">' + esc(pp[0]) + hueco(q, r, bloq) + esc(pp[1] || '') + '</p>';
    } else if (q.tipo === 'ordenar') {
      var pal = palabrasOrden(q), usadas = r || [];
      h += '<p class="la-pl-enun la-pl-enun-s">' + esc(q.enunciado || '') + '</p>';
      h += '<div class="la-ord-dest" aria-label="Tu frase">' + (usadas.length ? usadas.map(function (i, k) { return '<button type="button" class="la-pal la-pal-u" data-quita="' + k + '"' + (bloq ? ' disabled' : '') + ' aria-label="Quitar ' + esc(pal[i]) + '">' + esc(pal[i]) + '</button>'; }).join('') : '<span class="la-ord-vac">Toca las palabras en orden</span>') + '</div>';
      h += '<div class="la-ord-orig" role="group" aria-label="Palabras">' + pal.map(function (w, i) { var u = usadas.indexOf(i) > -1; return '<button type="button" class="la-pal" data-pon="' + i + '"' + (u || bloq ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join('') + '</div>';
    }
    return h + '</div>';
  }
  function feedback(q, estado) {
    if (estado === 'abierta') return P.reintento[q.id] ? '<p class="la-fb-re">' + I('rotate-ccw', 16) + 'Segundo intento. Fíjate en la explicación y vuelve a probar.</p>' : '';
    var r = textoResp(q, P.resp[q.id]);
    if (estado === 'ok') return '<div class="la-fb la-fb-ok"><p class="la-fb-t">' + I('circle-check', 22) + '<b>' + (P.reintento[q.id] ? 'Correcto en el segundo intento' : 'Correcto') + '</b></p><p class="la-fb-e" lang="en-GB">' + esc(q.explicacion || '') + '</p></div>';
    if (estado === 'mal1') return '<div class="la-fb la-fb-mal"><p class="la-fb-t">' + I('circle-x', 22) + '<b>No es correcto</b></p>' + (r ? '<p class="la-fb-r">Tu respuesta: <span lang="en-GB">' + esc(r) + '</span></p>' : '') + '<p class="la-fb-e" lang="en-GB">' + esc(q.explicacion || '') + '</p><p class="la-fb-s">Puedes intentarlo otra vez o ver la respuesta.</p></div>';
    return '<div class="la-fb la-fb-mal"><p class="la-fb-t">' + I('circle-x', 22) + '<b>No es correcto</b></p>' + (r ? '<p class="la-fb-r">Tu respuesta: <span lang="en-GB">' + esc(r) + '</span></p>' : '') + '<p class="la-fb-r la-fb-sol">Respuesta correcta: <b lang="en-GB">' + esc(q.correctas[0]) + '</b>' + (q.correctas.length > 1 && q.tipo !== 'multiple' ? ' <span class="gris">(también vale: ' + esc(q.correctas.slice(1).slice(0, 2).join(' · ')) + ')</span>' : '') + '</p><p class="la-fb-e" lang="en-GB">' + esc(q.explicacion || '') + '</p></div>';
  }
  function accionPrincipal(q, estado) {
    var ultima = P.i === P.f.preguntas.length - 1;
    if (estado === 'abierta') return '<button type="button" class="lb lb-osc lb-gr la-pl-acc" id="la-comprobar"' + (tieneResp(q) ? '' : ' disabled') + '>Comprobar</button>';
    if (estado === 'mal1') return '<div class="la-pl-accs"><button type="button" class="lb lb-sec lb-gr" id="la-ver">Ver respuesta</button><button type="button" class="lb lb-osc lb-gr la-pl-acc" id="la-reint">' + I('rotate-ccw', 18) + 'Reintentar</button></div>';
    return '<button type="button" class="lb lb-pri lb-gr la-pl-acc" id="la-sig">' + (Object.keys(P.fin).length === P.f.preguntas.length ? 'Ver resultado' : ultima ? 'Terminar' : 'Siguiente') + I('arrow-right', 18) + '</button>';
  }
  function tieneResp(q) { var r = P.resp[q.id]; return Array.isArray(r) ? r.length > 0 : !!(r && String(r).trim()); }

  function enlazaPlayer(q, estado) {
    var el = P.el;
    $('#la-salir').onclick = salirPlayer;
    $('#la-oir').onclick = function () {
      var t = q.audio && q.audio.texto ? q.audio.texto : q.tipo === 'transformacion' ? q.enunciado : q.enunciado.replace(/___/g, ' blank ').replace(/\(([^)]+)\)/, '');
      if (!habla(t)) AQD.simulado('Este navegador no puede leer el texto en voz alta.');
    };
    $$('[data-ir]', el).forEach(function (b) { b.onclick = function () { P.i = +b.dataset.ir; pintaPlayer(); }; });
    var ant = $('#la-ant'); if (ant) ant.onclick = function () { if (P.i > 0) { P.i--; pintaPlayer(); } };
    var compr = $('#la-comprobar');
    function activa() { if (compr) compr.disabled = !tieneResp(q); }
    $$('.la-op', el).forEach(function (b) {
      b.onclick = function () { if (estado !== 'abierta') return; P.resp[q.id] = b.dataset.op; $$('.la-op', el).forEach(function (x) { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b); }); var raya = $('.la-raya', el); if (raya && q.tipo === 'multiple' && (q.opciones || []).length > 2 && b.dataset.op.length < 30) raya.textContent = b.dataset.op; activa(); };
    });
    var inp = $('#la-resp', el);
    if (inp) {
      inp.oninput = function () { P.resp[q.id] = inp.value; activa(); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); if (estado === 'abierta' && tieneResp(q)) comprobar(q); else { var s = $('#la-sig') || $('#la-reint'); if (s) s.click(); } } };
      if (estado === 'abierta') setTimeout(function () { inp.focus(); }, 30);
    }
    $$('[data-pon]', el).forEach(function (b) { b.onclick = function () { P.resp[q.id] = (P.resp[q.id] || []).concat([+b.dataset.pon]); pintaPlayer(); var o = $('.la-ord-orig .la-pal:not([disabled])', P.el); (o || $('#la-comprobar', P.el) || document.body).focus(); }; });
    $$('[data-quita]', el).forEach(function (b) { b.onclick = function () { var r = (P.resp[q.id] || []).slice(); r.splice(+b.dataset.quita, 1); P.resp[q.id] = r; pintaPlayer(); }; });
    if (compr) compr.onclick = function () { comprobar(q); };
    var re = $('#la-reint'); if (re) { re.onclick = function () { P.reintento[q.id] = true; P.resp[q.id] = q.tipo === 'ordenar' ? [] : ''; pintaPlayer(); }; setTimeout(function () { re.focus(); }, 30); }
    var ver = $('#la-ver'); if (ver) ver.onclick = function () { P.fin[q.id] = 'mal'; guardaCurso(); pintaPlayer(); var s = $('#la-sig'); if (s) s.focus(); };
    var sig = $('#la-sig'); if (sig) { sig.onclick = siguiente; if (estado === 'ok' || estado === 'mal') setTimeout(function () { sig.focus(); }, 30); }
  }
  function comprobar(q) {
    var ok = esCorrecta(q, P.resp[q.id]);
    if (ok && q.tipo === 'transformacion' && typeof P.resp[q.id] === 'string') P.resp[q.id] = soloHueco(q, P.resp[q.id]);
    P.primerResp = P.primerResp || {};
    if (!(q.id in P.primer) || P.primer[q.id] === undefined) { P.primer[q.id] = ok; P.primerResp[q.id] = textoResp(q, P.resp[q.id]); }
    if (ok) P.fin[q.id] = 'ok';
    else if (P.reintento[q.id]) P.fin[q.id] = 'mal';
    guardaCurso();
    pintaPlayer();
  }
  function soloHueco(q, raw) {
    var pp = partesPista(q.pista), t = raw.trim(), pre = pp.pre.toLowerCase(), post = pp.post.toLowerCase().replace(/[.!?]+$/, '');
    if (pre && t.toLowerCase().indexOf(pre + ' ') === 0) t = t.slice(pre.length).trim();
    var sin = t.replace(/[.!?]+$/, '');
    if (post && sin.toLowerCase().slice(-post.length) === post) t = sin.slice(0, sin.length - post.length).trim();
    return t;
  }
  function siguiente() {
    var n = P.f.preguntas.length;
    if (Object.keys(P.fin).length === n) return terminar();
    if (P.i < n - 1) { P.i++; pintaPlayer(); return; }
    confirmaTerminar();
  }
  function confirmaTerminar() {
    var faltan = P.f.preguntas.filter(function (q) { return !P.fin[q.id]; }).length;
    if (!faltan) return terminar();
    var d = dialogo('<h2>Te ' + (faltan === 1 ? 'queda 1 pregunta' : 'quedan ' + faltan + ' preguntas') + ' sin responder</h2><p class="gris" style="margin-top:8px">Si terminas ahora, contarán como no acertadas.</p><div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Seguir respondiendo</button><button type="button" class="lb lb-pri" id="la-term-ya">Terminar</button></div>', document.activeElement, 'Terminar la actividad');
    $('#la-term-ya', d.el).onclick = function () { d.cierra(); terminar(); };
  }
  function salirPlayer() {
    var algo = Object.keys(P.fin).length > 0 && !P.terminado;
    if (!algo) { P = null; document.body.classList.remove('inmersivo'); AQL.ir('inicio'); return; }
    var d = dialogo('<h2>¿Salir de la actividad?</h2><p class="gris" style="margin-top:8px">Guardamos lo que llevas hecho y podrás continuar desde la pregunta ' + (P.i + 1) + '.</p><div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Seguir</button><button type="button" class="lb lb-osc" id="la-salir-ya">Salir y guardar</button></div>', $('#la-salir'), 'Salir de la actividad');
    $('#la-salir-ya', d.el).onclick = function () { d.cierra(); P = null; document.body.classList.remove('inmersivo'); AQL.ir('inicio'); };
  }

  function terminar() {
    var f = P.f, al = alumnoId(), resultados = {}, respuestas = {}, aciertos = 0;
    f.preguntas.forEach(function (q) { resultados[q.id] = !!P.primer[q.id]; if (resultados[q.id]) aciertos++; respuestas[q.id] = String((P.primerResp && q.id in P.primerResp) ? P.primerResp[q.id] : textoResp(q, P.resp[q.id])).trim(); });
    var minutos = Math.max(1, Math.round((Date.now() - P.t0) / 60000));
    var total = f.preguntas.length, k = claveCurso(f.id);
    var alumno = AQD.alumno(al), nombre = yo().nombre || (alumno && alumno.nombre);
    if (f.asignada) {
      var idEnt = f.id === 'act-cond' ? 'ent-' + al + '-cond' : 'ent-' + al + '-' + f.id.replace(/^act-/, '');
      AQD.guardar(function (d) {
        var e = null; d.entregas.forEach(function (x) { if (x.actividad === f.id && x.alumno === al) e = x; });
        if (e) { e.resultados = resultados; e.respuestas = respuestas; e.aciertos = aciertos; e.total = total; e.intentos = (e.intentos || 1) + 1; e.fecha = AQD.hoy(); e.minutos = minutos; }
        else d.entregas.push({ id: idEnt, actividad: f.id, alumno: al, resultados: resultados, respuestas: respuestas, aciertos: aciertos, total: total, intentos: 1, fecha: AQD.hoy(), minutos: minutos });
        if (d.learnEnCurso) delete d.learnEnCurso[k];
      }, 'entrega');
      AQD.evento('aprendizaje', nombre + ' ha entregado ' + f.titulo + ' (' + aciertos + '/' + total + ')', false);
      P.entrega = AQD.entregaDe(f.id, al);
    } else {
      AQD.guardar(function (d) { d.practicaLearn = d.practicaLearn || []; d.practicaLearn.push({ alumno: al, id: f.id, aciertos: aciertos, total: total, fecha: AQD.hoy(), minutos: minutos }); if (d.learnEnCurso) delete d.learnEnCurso[k]; }, 'practica');
      P.entrega = { aciertos: aciertos, total: total, resultados: resultados, respuestas: respuestas, intentos: 1, minutos: minutos };
    }
    P.terminado = true; P.soloResumen = false;
    pintaPlayer();
    var t = $('.la-res h1', P.el); if (t) { t.setAttribute('tabindex', '-1'); t.focus(); }
  }

  function anillo(ok, tot) {
    var r = 52, c = 2 * Math.PI * r, p = tot ? ok / tot : 0;
    return '<svg class="la-anillo" viewBox="0 0 128 128" role="img" aria-label="' + ok + ' de ' + tot + ' correctas"><circle cx="64" cy="64" r="' + r + '" fill="none" stroke="#EFEBE4" stroke-width="12"/><circle cx="64" cy="64" r="' + r + '" fill="none" stroke="var(--c, #233D60)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (c * p).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 64 64)"/><text x="64" y="62" text-anchor="middle" font-size="30" font-weight="800" fill="#202020">' + ok + '/' + tot + '</text><text x="64" y="84" text-anchor="middle" font-size="12" font-weight="600" fill="#6F6B67">correctas</text></svg>';
  }
  function pintaResumen() {
    var f = P.f, e = P.entrega || AQD.entregaDe(f.id, alumnoId()), el = P.el;
    var ok = e.aciertos, tot = e.total, pct = Math.round(ok / tot * 100);
    var g = miGrupo(), prof = f.act && f.act.autor ? ((AQD.profesor(f.act.autor) || {}).nombre || '').split(' ')[0] : profeDe(g);
    var titulo = pct >= 90 ? 'Muy buen resultado' : pct >= 70 ? 'Buen trabajo' : pct >= 50 ? 'Vas por buen camino' : 'Conviene repasarlo';
    var grupos = {}, nombres = f.conceptos || TIPOS;
    f.preguntas.forEach(function (q) { var k = f.conceptos ? q.concepto : q.tipo; if (!grupos[k]) grupos[k] = { ok: 0, n: 0 }; grupos[k].n++; if (e.resultados[q.id]) grupos[k].ok++; });
    var corregidas = f.preguntas.filter(function (q) { return !e.resultados[q.id] && P.fin[q.id] === 'ok'; }).length;
    var h = '<div class="la-pl la-pl-fin franja-' + f.comp + '"><header class="la-pl-top"><a class="la-pl-x" href="#/inicio" aria-label="Volver a AQ Learn">' + I('x', 22) + '</a><div class="la-pl-tit"><b>' + esc(f.titulo) + '</b><span>Resultado</span></div></header>';
    h += '<main class="la-pl-cuerpo"><div class="la-res">';
    h += '<section class="la-res-cab">' + anillo(ok, tot) + '<div><h1>' + titulo + '</h1><p class="la-sub">Has acertado ' + ok + ' de ' + tot + ' a la primera' + (corregidas ? ' y has corregido ' + corregidas + (corregidas === 1 ? ' más' : ' más') + ' en el segundo intento' : '') + '. ' + (e.minutos ? 'Tiempo: ' + e.minutos + ' min.' : '') + (e.intentos > 1 ? ' Es tu intento número ' + e.intentos + '.' : '') + '</p>' +
      (f.asignada ? '<p class="la-res-prof">' + I('user-check', 18) + '<span>' + esc(prof) + ' ya puede ver tu resultado en su seguimiento de ' + esc(g ? g.nombre : 'tu grupo') + '. No tienes que enviarle nada.</span></p>' : '<p class="la-res-prof">' + I('info', 18) + '<span>Es práctica libre: el resultado lo ves tú y cuenta en tu progreso.</span></p>') + '</div></section>';
    h += '<section class="la-res-con"><h2>Resultado por ' + (f.conceptos ? 'contenido' : 'tipo de pregunta') + '</h2><ul>' + Object.keys(grupos).map(function (k) {
      var x = grupos[k], p = Math.round(x.ok / x.n * 100), st = p === 100 ? ['ok', 'circle-check', 'Dominado'] : p >= 50 ? ['aviso', 'circle-dot', 'Casi'] : ['error', 'circle-alert', 'A repasar'];
      return '<li><span class="la-res-cn" lang="en-GB">' + esc(nombres[k] || k) + '</span>' + AQL.barra(p, f.comp) + '<span class="la-res-cv">' + x.ok + '/' + x.n + '</span>' + AQL.tag(st[2], st[0], st[1]) + '</li>';
    }).join('') + '</ul></section>';
    h += '<div class="la-res-acc"><a class="lb lb-pri lb-gr" href="#/inicio">Volver a AQ Learn</a><button type="button" class="lb lb-sec lb-gr" id="la-repetir">' + I('rotate-ccw', 18) + 'Repetir la actividad</button></div>';
    h += '<section class="la-res-rev"><h2>Revisa tus respuestas</h2><ol>' + f.preguntas.map(function (q, k) {
      var okq = e.resultados[q.id], r = e.respuestas ? e.respuestas[q.id] : '', corr = !okq && P.fin && P.fin[q.id] === 'ok';
      return '<li class="' + (okq ? 'ok' : corr ? 'corr' : 'mal') + '"><details' + (okq ? '' : ' open') + '><summary><span class="la-rev-ic">' + (okq ? I('circle-check', 18) : corr ? I('rotate-ccw', 18) : I('circle-x', 18)) + '<span class="sr-only">' + (okq ? 'Correcta' : corr ? 'Corregida en el segundo intento' : 'Incorrecta') + '</span></span><span class="la-rev-n">' + (k + 1) + '</span><span class="la-rev-e" lang="en-GB">' + esc(q.tipo === 'transformacion' ? q.pista : q.enunciado) + '</span>' + I('chevron-down', 16) + '</summary>' +
        '<div class="la-rev-d" lang="en-GB">' + (corr ? '<p class="la-rev-corr" lang="es">' + I('rotate-ccw', 14) + 'La corregiste en el segundo intento. Cuenta como fallo a la primera.</p>' : '') + '<p><span class="gris" lang="es">' + (okq ? 'Tu respuesta:' : 'Primer intento:') + '</span> ' + (r ? esc(r) : '<i lang="es">sin responder</i>') + '</p>' + (okq ? '' : '<p><span class="gris" lang="es">Correcta:</span> <b>' + esc(q.correctas[0]) + '</b></p>') + '<p class="gris">' + esc(q.explicacion || '') + '</p></div></details></li>';
    }).join('') + '</ol></section>';
    h += '</div></main></div>';
    el.innerHTML = h;
    $('#la-repetir').onclick = function () { var id = P.id; P = { id: id, alumno: alumnoId(), f: f, i: 0, resp: {}, primer: {}, fin: {}, reintento: {}, t0: Date.now(), terminado: false, el: el }; pintaPlayer(); };
  }

  /* Teclado en el reproductor: 1–4 o A–D eligen opción; Enter comprueba */
  document.addEventListener('keydown', function (e) {
    if (!P || P.terminado || !document.querySelector('.la-pl') || document.querySelector('.la-dlg-fondo')) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var ops = $$('.la-pl .la-op'); var k = -1;
    if (/^[1-6]$/.test(e.key)) k = +e.key - 1; else if (/^[a-fA-F]$/.test(e.key) && ops.length > 2) k = 'abcdef'.indexOf(e.key.toLowerCase());
    if (k > -1 && ops[k] && !ops[k].getAttribute('aria-disabled')) { ops[k].click(); e.preventDefault(); return; }
    if (e.key === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')) { var b = $('#la-comprobar:not([disabled])') || $('#la-sig'); if (b) { b.click(); e.preventDefault(); } }
  });

  /* Writing (act-essay): editor con contador y entrega pendiente de corrección */
  function contar(t) { return (String(t).trim().match(/[A-Za-z\u00C0-\u024F0-9'\u2019-]+/g) || []).length; }
  function vistaWriting(el, ctx, a) {
    document.body.classList.add('inmersivo');
    var al = alumnoId(), w = writingDe(a.id, al), k = claveCurso(a.id), borr = ((AQD.d.learnEnCurso || {})[k] || {}).texto || '';
    var g = miGrupo(), prof = ((AQD.profesor(a.autor) || {}).nombre || 'Simona').split(' ')[0];
    var h = '<div class="la-pl franja-writing"><header class="la-pl-top"><a class="la-pl-x" href="#/inicio" aria-label="Volver a AQ Learn">' + I('x', 22) + '</a><div class="la-pl-tit"><b>' + esc(a.titulo) + '</b><span>Writing · ' + esc(a.nivel) + ' · entrega ' + esc(AQD.relativa(a.entrega)) + '</span></div></header><main class="la-pl-cuerpo"><div class="la-pl-col la-wr">';
    h += '<div class="la-wr-enc" lang="en-GB"><p class="la-pre">Writing Part 1 · Essay</p><p>In your English class you have been talking about school and free time. Now your teacher has asked you to write an essay.</p><p class="la-wr-q">Should homework be banned?</p><p>Notes. Write about:</p><ol><li>learning and revising at home</li><li>free time and after-school activities</li><li>your own idea</li></ol><p class="gris">Write your essay in 140–190 words.</p></div>';
    if (w) {
      h += '<div class="la-fb la-fb-ok"><p class="la-fb-t">' + I('circle-check', 22) + '<b>Entregado el ' + esc(AQD.fecha(w.fecha)) + '</b></p><p>' + w.palabras + ' palabras. ' + (w.estado === 'corregido' ? 'Ya está corregido.' : esc(prof) + ' lo corregirá desde Teacher Studio y verás aquí sus comentarios.') + '</p></div><div class="la-wr-texto" lang="en-GB">' + esc(w.texto).replace(/\n/g, '<br>') + '</div><p style="margin-top:20px"><a class="lb lb-pri lb-gr" href="#/inicio">Volver a AQ Learn</a></p>';
    } else {
      h += '<div class="lf"><label for="la-wr-t">Tu essay</label><textarea id="la-wr-t" lang="en-GB" spellcheck="true" rows="14" class="la-wr-area">' + esc(borr) + '</textarea></div>' +
        '<div class="la-wr-pie"><p id="la-wr-c" class="la-wr-c" aria-live="polite"></p><div class="la-pl-accs"><button type="button" class="lb lb-sec lb-gr" id="la-wr-g">' + I('save', 18) + 'Guardar borrador</button><button type="button" class="lb lb-pri lb-gr" id="la-wr-e" disabled>' + I('send', 18) + 'Entregar a ' + esc(prof) + '</button></div></div>';
    }
    h += '</div></main></div>';
    el.innerHTML = h;
    var ta = $('#la-wr-t'); if (!ta) return;
    function cuenta() {
      var n = contar(ta.value), dentro = n >= 140 && n <= 190;
      $('#la-wr-c').innerHTML = (dentro ? I('circle-check', 16) : I(n > 190 ? 'circle-alert' : 'info', 16)) + '<b>' + n + ' palabras</b> · ' + (dentro ? 'dentro del límite' : n > 190 ? 'te pasas del límite de 190' : 'faltan ' + (140 - n) + ' para el mínimo de 140');
      $('#la-wr-c').className = 'la-wr-c ' + (dentro ? 'ok' : n > 190 ? 'mal' : '');
      $('#la-wr-e').disabled = n < 60;
    }
    ta.oninput = cuenta; cuenta();
    $('#la-wr-g').onclick = function () { AQD.guardar(function (d) { d.learnEnCurso = d.learnEnCurso || {}; d.learnEnCurso[k] = { hechas: 0, total: 1, texto: ta.value }; }, 'learn-progreso'); $('#la-wr-c').innerHTML = I('circle-check', 16) + '<b>Borrador guardado</b> en este dispositivo'; };
    $('#la-wr-e').onclick = function () {
      var n = contar(ta.value);
      var fuera = n < 140 || n > 190;
      var d = dialogo('<h2>¿Entregar el essay?</h2><p class="gris" style="margin-top:8px">' + n + ' palabras' + (fuera ? '. Está fuera del límite de 140–190; puedes entregarlo igualmente y ' + esc(prof) + ' lo tendrá en cuenta.' : '.') + ' Después ya no podrás cambiarlo.</p><div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Seguir escribiendo</button><button type="button" class="lb lb-pri" id="la-wr-ok">Entregar</button></div>', this, 'Entregar el essay');
      $('#la-wr-ok', d.el).onclick = function () {
        d.cierra();
        AQD.guardar(function (dd) { dd.writings.push({ id: 'wr-' + al, actividad: a.id, alumno: al, fecha: AQD.hoy(), palabras: n, estado: 'pendiente', texto: ta.value.trim() }); if (dd.learnEnCurso) delete dd.learnEnCurso[k]; }, 'entrega');
        AQD.evento('aprendizaje', yo().nombre + ' ha entregado ' + a.titulo + ' (' + n + ' palabras, pendiente de corrección)', false);
        vistaWriting(el, ctx, a);
      };
    };
  }

  /* =====================================================================
     EXAM PREPARATION
     ===================================================================== */
  var EXAMENES = [
    { id: 'starters', t: 'Pre A1 Starters', nivel: 'Pre A1', cl: 'Primaria', dur: 'unos 45 min', papeles: [['Listening', '20 min', 'listening'], ['Reading and Writing', '20 min', 'reading'], ['Speaking', '3–5 min', 'speaking']], clave: 'Pre A1 Starters' },
    { id: 'movers', t: 'A1 Movers', nivel: 'A1', cl: 'Primaria', dur: 'unos 60 min', papeles: [['Listening', '25 min', 'listening'], ['Reading and Writing', '30 min', 'reading'], ['Speaking', '5–7 min', 'speaking']], clave: 'A1 Movers' },
    { id: 'flyers', t: 'A2 Flyers', nivel: 'A2', cl: 'Primaria', dur: 'unos 75 min', papeles: [['Listening', '25 min', 'listening'], ['Reading and Writing', '40 min', 'reading'], ['Speaking', '7–9 min', 'speaking']], clave: 'A2 Flyers' },
    { id: 'key', t: 'A2 Key', nivel: 'A2', cl: 'ESO', dur: 'unas 2 h', papeles: [['Reading and Writing', '60 min', 'reading'], ['Listening', '35 min', 'listening'], ['Speaking', '8–10 min', 'speaking']], clave: 'A2 Key' },
    { id: 'pet', t: 'B1 Preliminary', nivel: 'B1', cl: 'ESO', dur: 'unas 2 h 20', papeles: [['Reading', '45 min', 'reading'], ['Writing', '45 min', 'writing'], ['Listening', '30 min', 'listening'], ['Speaking', '12–17 min', 'speaking']], clave: 'B1 Preliminary' },
    { id: 'b2', t: 'B2 First', nivel: 'B2', cl: 'ESO, Bachillerato y adultos', dur: 'unas 3 h 30', papeles: [['Reading and Use of English', '75 min', 'use'], ['Writing', '80 min', 'writing'], ['Listening', '40 min', 'listening'], ['Speaking', '14 min', 'speaking']], clave: 'B2 First' },
    { id: 'c1', t: 'C1 Advanced', nivel: 'C1', cl: 'Bachillerato y adultos', dur: 'unas 4 h', papeles: [['Reading and Use of English', '90 min', 'use'], ['Writing', '90 min', 'writing'], ['Listening', '40 min', 'listening'], ['Speaking', '15 min', 'speaking']], clave: 'C1 Advanced' },
    { id: 'c2', t: 'C2 Proficiency', nivel: 'C2', cl: 'Adultos', dur: 'unas 4 h', papeles: [['Reading and Use of English', '90 min', 'use'], ['Writing', '90 min', 'writing'], ['Listening', '40 min', 'listening'], ['Speaking', '16 min', 'speaking']], clave: 'C2 Proficiency' }
  ];
  var PRACT_B2 = [
    ['Reading and Use of English', [['Part 1 · Multiple-choice cloze', 'use', 8, null], ['Part 2 · Open cloze', 'use', 8, null], ['Part 3 · Word formation', 'use', 8, '#/actividad/act-wf'], ['Part 4 · Key word transformation', 'use', 6, '#/actividad/pr-kwt'], ['Part 5 · Multiple choice', 'reading', 6, null], ['Part 6 · Gapped text', 'reading', 6, null], ['Part 7 · Multiple matching', 'reading', 10, null]]],
    ['Writing', [['Part 1 · Essay', 'writing', 1, '#/actividad/act-essay'], ['Part 2 · Article, review, email or story', 'writing', 1, null]]],
    ['Listening', [['Part 1 · Short extracts', 'listening', 8, null], ['Part 2 · Sentence completion', 'listening', 10, null], ['Part 3 · Multiple matching', 'listening', 5, null], ['Part 4 · Multiple choice', 'listening', 7, null]]],
    ['Speaking', [['Part 1 · Interview', 'speaking', 1, null], ['Part 2 · Long turn (photos)', 'speaking', 1, '#/examen/speaking'], ['Part 3 · Collaborative task', 'speaking', 1, null], ['Part 4 · Discussion', 'speaking', 1, null]]]
  ];
  var EXSEL = null;
  function vistaExamen(el, ctx) {
    asegura();
    var al = alumnoId(), g = miGrupo();
    if (!EXSEL) { var e0 = EXAMENES.filter(function (x) { return g && g.examen && g.examen.indexOf(x.clave) === 0; })[0]; EXSEL = e0 ? e0.id : 'b2'; }
    var ins = (AQD.d.inscripciones || []).filter(function (x) { return x.alumno === al; })[0];
    var h = '<div class="la-ex"><header class="la-cab la-cab-s"><div><p class="la-pre">AQ Learn</p><h1>Exam Preparation</h1><p class="la-sub">Simulacros, práctica por partes y la evolución de tus resultados para los exámenes de Cambridge que se preparan en AQ.</p></div>';
    if (ins) h += '<div class="la-ex-tuyo"><p class="la-pre">Tu examen</p><b>' + esc(ins.examen) + '</b><span>' + esc(AQD.fecha(ins.fecha, 'larga')) + ' · ' + esc(ins.centro.replace(' (centro examinador)', '')) + '</span>' + AQL.tag(ins.estado === 'confirmada' ? 'Inscripción confirmada' : 'Inscripción pendiente · ' + ins.documentacion, ins.estado === 'confirmada' ? 'ok' : 'aviso') + '<a class="la-enl" href="portal.html#/inicio">Trámites en AQ Portal' + I('external-link', 14) + '</a></div>';
    h += '</header>';
    h += '<div class="la-niveles" role="group" aria-label="Examen">' + EXAMENES.map(function (x) { return '<button type="button" data-ex="' + x.id + '" aria-pressed="' + (EXSEL === x.id) + '"><b>' + esc(x.t) + '</b><small>' + esc(x.nivel) + '</small></button>'; }).join('') + '</div>';
    h += '<div id="la-ex-c"></div></div>';
    el.innerHTML = h;
    $$('[data-ex]', el).forEach(function (b) { b.onclick = function () { EXSEL = b.dataset.ex; $$('[data-ex]', el).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); pintaNivel(); }; });
    pintaNivel();
    function pintaNivel() {
      var x = EXAMENES.filter(function (e) { return e.id === EXSEL; })[0];
      var grupos = AQD.d.grupos.filter(function (gg) { return gg.examen && gg.examen.indexOf(x.clave) === 0; });
      var c = $('#la-ex-c'), h = '';
      h += '<section class="la-ex-est"><div><h2>' + esc(x.t) + (x.id === 'b2' ? ' y B2 First for Schools' : '') + '</h2><p class="gris">Nivel ' + esc(x.nivel) + ' del Marco Común Europeo · duración total ' + esc(x.dur) + ' · en AQ lo preparan ' + (grupos.length ? grupos.map(function (gg) { return esc(gg.nombre); }).join(', ') : 'grupos de ' + esc(x.cl)) + '</p></div><ul class="la-papeles">' + x.papeles.map(function (p) { return '<li class="franja-' + p[2] + '">' + I((AQL.COMP[p[2]] || {}).i || 'file-text', 18) + '<span><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></span></li>'; }).join('') + '</ul></section>';
      if (x.id !== 'b2') {
        h += '<div class="la-vacio la-vacio-g">' + I('eye', 22) + '<div><b>Vista previa de ' + esc(x.t) + '</b><p class="gris">En la demo está completo el itinerario de B2 First. Los simulacros y la práctica por partes de este nivel siguen la misma estructura y se incluirán en la versión final.</p></div></div>';
        c.innerHTML = h; return;
      }
      // Simulacros
      var enCurso = EX && EX.fase === 'haciendo';
      h += '<section class="ls"><div class="ls-cab"><div><h2>Simulacros</h2><p>Elige modo práctica o modo examen antes de empezar</p></div></div><div class="la-sims">' +
        '<article class="la-sim-c la-sim-pri"><span class="la-acc-ilu">' + ILU.examen + '</span><div><p class="la-pre">Versión corta para la demo</p><h3>Simulacro B2 First for Schools</h3><p class="gris">25 preguntas de Reading and Use of English y Listening, más un essay de Writing. Unos 20 minutos.</p><div class="la-meta"><span>' + I('timer', 15) + '20 min</span><span>' + I('list-checks', 15) + '25 preguntas + Writing</span>' + AQL.tag('Puntuación orientativa', 'info', 'info') + '</div></div><a class="lb lb-pri lb-gr" href="#/examen/b2">' + (enCurso ? 'Continuar' : 'Empezar') + I('arrow-right', 18) + '</a></article>' +
        '<article class="la-sim-c"><div><p class="la-pre">Completo</p><h3>Simulacro con la duración real</h3><p class="gris">Las cuatro pruebas con los tiempos del examen (unas 3 h 30). En clase se hace del 22 al 26 de marzo.</p><div class="la-meta">' + AQL.tag('Vista previa', '', 'eye') + '</div></div></article></div></section>';
      // Práctica por partes
      h += '<section class="ls"><div class="ls-cab"><div><h2>Práctica por partes</h2><p>Cada parte del examen por separado, con corrección al momento. Las que llevan ' + I('eye', 14) + ' son vista previa.</p></div></div><div class="la-partes">' + PRACT_B2.map(function (pp) {
        return '<div class="la-parte-g"><h3>' + esc(pp[0]) + '</h3><ul>' + pp[1].map(function (it) {
          var x = AQL.COMP[it[1]];
          return '<li>' + (it[3] ? '<a href="' + it[3] + '">' : '<span class="la-parte-prev">') + '<span class="la-parte-ic franja-' + it[1] + '">' + I(x.i, 15) + '</span><span class="la-parte-t">' + esc(it[0]) + '</span>' + (it[3] ? I('chevron-right', 16) : '<span class="la-parte-vp" title="Vista previa">' + I('eye', 15) + '<span class="sr-only">Vista previa</span></span>') + (it[3] ? '</a>' : '</span>') + '</li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div></section>';
      // Resultados
      h += resultadosExamen(al);
      c.innerHTML = h;
      grafico(c);
    }
  }

  function resultadosExamen(al) {
    var sims = AQD.d.simulacros.filter(function (s) { return s.alumno === al; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    if (!sims.length) return '<section class="ls"><h2>Tus resultados</h2><p class="la-vacio">' + I('chart-line', 18) + 'Cuando hagas tu primer simulacro verás aquí la evolución.</p></section>';
    var ult = sims[sims.length - 1], ant = sims[sims.length - 2];
    var ks = ['reading', 'use', 'writing', 'listening', 'speaking'];
    var h = '<section class="ls"><div class="ls-cab"><div><h2>Tus resultados</h2><p>Puntuaciones orientativas en la Cambridge English Scale. No son notas oficiales.</p></div></div>';
    h += '<div class="la-evo"><div class="lc lc-pad la-evo-g"><div class="fila-e"><h3>Media de los simulacros</h3>' + AQL.sim('Orientativo') + '</div><div class="la-graf" id="la-graf" data-p="' + esc(JSON.stringify(sims.map(function (s) { return [s.fecha, media(s.partes), s.modo]; }))) + '"></div><p class="gris peq">La media usa las partes ya puntuadas. En las versiones cortas faltan Writing, hasta que lo corrija Simona, y Speaking.</p></div>';
    // áreas a reforzar
    var flojas = ks.filter(function (k) { return ult.partes[k] != null; }).sort(function (a, b) { return ult.partes[a] - ult.partes[b]; });
    h += '<div class="lc lc-pad la-evo-r"><h3>Áreas a reforzar</h3><ul>' + flojas.slice(0, 2).map(function (k) {
      var d = ant && ant.partes[k] != null ? ult.partes[k] - ant.partes[k] : null;
      var rec = { use: ['Key word transformations', '#/actividad/pr-kwt'], reading: ['Reading: the four-day school week', '#/practice/reading'], writing: ['Essay: Should homework be banned?', '#/actividad/act-essay'], listening: ['Radio interview: a young inventor', '#/practice/listening'], speaking: ['Speaking Part 2: comparing photos', '#/examen/speaking'] }[k];
      return '<li><div class="fila-e"><b>' + esc(PARTES_T[k]) + '</b><span>' + ult.partes[k] + (d != null ? ' <small class="' + (d >= 0 ? 'la-sube' : 'la-baja') + '">' + I(d >= 0 ? 'trending-up' : 'trending-down', 14) + (d >= 0 ? '+' : '') + d + '</small>' : '') + '</span></div><a href="' + rec[1] + '">' + I('lightbulb', 15) + esc(rec[0]) + '</a></li>';
    }).join('') + '</ul><p class="gris peq">Se calculan con tu último simulacro (' + esc(AQD.fecha(ult.fecha)) + ').</p></div></div>';
    // tabla comparativa
    h += '<div class="la-tabla-w"><table class="la-tabla"><caption class="sr-only">Comparación entre simulacros</caption><thead><tr><th scope="col">Simulacro</th>' + ks.map(function (k) { return '<th scope="col">' + PARTES_T[k] + '</th>'; }).join('') + '<th scope="col">Media</th></tr></thead><tbody>' +
      sims.slice().reverse().map(function (s, i, arr) {
        var p = arr[i + 1];
        return '<tr><th scope="row">' + esc(AQD.fecha(s.fecha)) + '<small>' + (s.modo === 'practica' ? 'Modo práctica' : 'Modo examen') + '</small></th>' + ks.map(function (k) {
          var v = s.partes[k], d = p && v != null && p.partes[k] != null ? v - p.partes[k] : null;
          return '<td>' + (v == null ? '<span class="gris">' + (k === 'writing' ? 'Pendiente' : 'No incluido') + '</span>' : v + (d != null && d !== 0 ? ' <small class="' + (d > 0 ? 'la-sube' : 'la-baja') + '">' + (d > 0 ? '+' : '') + d + '</small>' : '')) + '</td>';
        }).join('') + '<td><b>' + (media(s.partes) || '') + '</b></td></tr>';
      }).join('') + '</tbody></table></div></section>';
    return h;
  }
  function grafico(c) {
    var g = $('#la-graf', c); if (!g) return;
    var d = JSON.parse(g.dataset.p), W = 560, H = 190, pl = 40, pr = 16, pt = 16, pb = 30;
    var min = 150, max = 185;
    d.forEach(function (x) { if (x[1] < min + 4) min = Math.floor((x[1] - 6) / 5) * 5; if (x[1] > max - 2) max = Math.ceil((x[1] + 4) / 5) * 5; });
    function X(i) { return pl + (d.length === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (d.length - 1)); }
    function Y(v) { return pt + (1 - (v - min) / (max - min)) * (H - pt - pb); }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Evolución de la media orientativa: ' + d.map(function (x) { return AQD.fecha(x[0], 'corta') + ' ' + x[1]; }).join(', ') + '">';
    for (var v = min; v <= max; v += 5) s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#EFEBE4"/><text x="' + (pl - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11" fill="#6F6B67">' + v + '</text>';
    if (160 >= min && 160 <= max) s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(160) + '" y2="' + Y(160) + '" stroke="#9A958F" stroke-dasharray="4 4"/><text x="' + (pl + 6) + '" y="' + (Y(160) + 14) + '" text-anchor="start" font-size="11" fill="#4A4744">160 · inicio del rango B2</text>';
    s += '<polyline fill="none" stroke="#233D60" stroke-width="2" stroke-linejoin="round" points="' + d.map(function (x, i) { return X(i) + ',' + Y(x[1]); }).join(' ') + '"/>';
    d.forEach(function (x, i) {
      s += '<g class="la-graf-p" tabindex="0"><title>' + AQD.fecha(x[0]) + ': ' + x[1] + ' (orientativo)</title><circle cx="' + X(i) + '" cy="' + Y(x[1]) + '" r="14" fill="transparent"/><circle cx="' + X(i) + '" cy="' + Y(x[1]) + '" r="5" fill="#233D60" stroke="#fff" stroke-width="2"/>' +
        (i === d.length - 1 || i === 0 ? '<text x="' + X(i) + '" y="' + (Y(x[1]) - 12) + '" text-anchor="' + (i === 0 && d.length > 1 ? 'start' : i === d.length - 1 && d.length > 1 ? 'end' : 'middle') + '" font-size="12" font-weight="700" fill="#202020">' + x[1] + '</text>' : '') +
        '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#6F6B67">' + AQD.fecha(x[0], 'corta') + '</text></g>';
    });
    g.innerHTML = s + '</svg>';
  }

  /* =====================================================================
     SIMULACRO B2 (experiencia 4) · contenido original inspirado en el formato
     ===================================================================== */
  var B2 = [
    { id: 'p1', sec: 'Reading and Use of English', t: 'Part 1', tipo: 'mc', comp: 'use',
      instr: 'For questions 1–5, read the text below and decide which answer (A, B, C or D) best fits each gap.',
      titulo: 'The town that switched off',
      texto: 'Last spring, the small coastal town of Harlow Bay decided to {1} an unusual experiment. For one week, residents were asked to switch off their phones after six in the evening. Few people expected the idea to {2} on, but by the third day most families had stopped checking their screens at dinner. Local cafés reported that customers were {3} longer conversations, and the library was busier than it had been for years. Not everyone was convinced, of course. Some teenagers complained that they had been {4} off from their friends. Even so, when the week came to an end, the town council was {5} with requests to repeat it.',
      items: [
        { n: 1, op: ['carry out', 'make up', 'set off', 'take up'], ok: ['carry out'], exp: 'We "carry out" an experiment, a survey or a plan.' },
        { n: 2, op: ['take', 'catch', 'get', 'pick'], ok: ['catch'], exp: '"Catch on" means to become popular.' },
        { n: 3, op: ['making', 'doing', 'having', 'giving'], ok: ['having'], exp: 'The collocation is "have a conversation".' },
        { n: 4, op: ['shut', 'put', 'set', 'cut'], ok: ['cut'], exp: '"Be cut off from" someone means to lose contact with them.' },
        { n: 5, op: ['filled', 'flooded', 'crowded', 'packed'], ok: ['flooded'], exp: '"Be flooded with requests" means to receive a very large number of them.' }
      ] },
    { id: 'p2', sec: 'Reading and Use of English', t: 'Part 2', tipo: 'gap', comp: 'use',
      instr: 'For questions 6–10, read the text below and think of the word which best fits each gap. Use only one word in each gap.',
      titulo: 'Why we remember songs',
      texto: 'Most of us can sing along to a song we have not heard {6} years. Scientists believe this is partly {7} music activates several areas of the brain at the same time. A melody, {8} instance, is processed in a different place from the lyrics. When we hear a familiar tune, all these areas work together, {9} makes the memory stronger. This may also explain why some people with memory problems can still recall songs they learnt {10} children.',
      items: [
        { n: 6, ok: ['for', 'in'], exp: '"For" + a period of time with the present perfect. "In" is also accepted.' },
        { n: 7, ok: ['because'], exp: '"Because" introduces the reason.' },
        { n: 8, ok: ['for'], exp: 'The fixed expression is "for instance".' },
        { n: 9, ok: ['which'], exp: '"Which" refers back to the whole previous clause.' },
        { n: 10, ok: ['as'], exp: '"As children" means "when they were children".' }
      ] },
    { id: 'p3', sec: 'Reading and Use of English', t: 'Part 3', tipo: 'gap', wf: true, comp: 'use',
      instr: 'For questions 11–15, read the text below. Use the word given in capitals to form a word that fits in the gap.',
      titulo: 'Volunteering abroad',
      texto: 'Every summer, thousands of young people travel abroad to work as {11:VOLUNTEER} on environmental projects. For many, the experience is a real {12:DISCOVER}, as they learn skills they had never imagined. However, organisers warn that good {13:PREPARE} is essential. Projects can be physically demanding, and conditions are often {14:PREDICT}. Those who take part usually say the effort was {15:DOUBT} worth it.',
      items: [
        { n: 11, ok: ['volunteers'], exp: 'Plural noun after "work as": volunteers.' },
        { n: 12, ok: ['discovery'], exp: 'Noun after "a real": discovery.' },
        { n: 13, ok: ['preparation'], exp: 'Noun after "good": preparation.' },
        { n: 14, ok: ['unpredictable'], exp: 'Negative adjective: un- + predict + -able.' },
        { n: 15, ok: ['undoubtedly'], exp: 'Adverb that modifies "worth it": undoubtedly.' }
      ] },
    { id: 'p4', sec: 'Reading and Use of English', t: 'Part 4', tipo: 'kwt', comp: 'use',
      instr: 'For questions 16–18, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. Use between two and five words.',
      items: [
        { n: 16, orig: "I haven't been to the cinema for months.", clave: 'LAST', pre: 'It is months', post: 'to the cinema.', ok: ['since i last went'], exp: '"It is + time + since + subject + last + past simple".' },
        { n: 17, orig: "It wasn't necessary for you to bring any food.", clave: 'NEED', pre: 'You', post: 'any food.', ok: ["didn't need to bring", 'did not need to bring', "needn't have brought", 'need not have brought'], exp: '"Didn\u2019t need to" or "needn\u2019t have" + past participle for something that was not necessary.' },
        { n: 18, orig: 'People say that the castle was built in the 12th century.', clave: 'SAID', pre: 'The castle', post: 'built in the 12th century.', ok: ['is said to have been'], exp: 'Impersonal passive with a past action: is said to have been + past participle.' }
      ] },
    { id: 'p5', sec: 'Reading and Use of English', t: 'Part 5', tipo: 'read', comp: 'reading',
      instr: 'You are going to read a blog post. For questions 19–22, choose the answer (A, B, C or D) which you think fits best according to the text.',
      titulo: 'A summer on the water',
      texto: 'When my aunt suggested I spend the summer helping at her sailing school, I almost said no. I had never been particularly sporty, and the idea of spending eight weeks on cold water with strangers did not appeal to me. What changed my mind was a conversation with my grandfather, who had worked on fishing boats as a young man. He told me that the sea teaches you patience whether you want it or not.\n\nThe first fortnight was harder than I had imagined. I capsized twice on my first morning, and I spent most evenings too tired to message my friends. But gradually I began to notice small improvements. I could read the wind on the surface of the water, and I stopped panicking when the boat leaned. By August I was helping the younger children rig their boats, something I would never have believed possible in June.\n\nLooking back, it was not the sailing itself that mattered most. It was discovering that I could be bad at something, keep going, and end up quietly good at it.',
      items: [
        { n: 19, q: "Why did the writer hesitate before accepting her aunt's offer?", op: ['She was worried about missing her friends.', 'She did not think of herself as an active person.', 'She had had a bad experience on a boat.', 'She would rather have found a paid job.'], ok: ['She did not think of herself as an active person.'], exp: '"I had never been particularly sporty".' },
        { n: 20, q: "What do we learn about her grandfather's advice?", op: ['It came from his own working life.', 'It made her feel more anxious.', 'She did not understand it at first.', 'He meant it as a joke.'], ok: ['It came from his own working life.'], exp: 'He "had worked on fishing boats as a young man".' },
        { n: 21, q: 'In the second paragraph, what does "something" refer to?', op: ['reading the wind', 'helping the younger children', 'not panicking on the boat', 'messaging her friends'], ok: ['helping the younger children'], exp: '"Something" refers to the whole idea of helping the younger children rig their boats.' },
        { n: 22, q: 'What is the main point of the last paragraph?', op: ['Sailing is a sport everyone should try.', 'Teaching children was the best part of the summer.', 'The experience taught her something about herself.', 'She now plans to become an instructor.'], ok: ['The experience taught her something about herself.'], exp: 'She discovered she could "be bad at something, keep going" and improve.' }
      ] },
    { id: 'l1', sec: 'Listening', t: 'Part 1', tipo: 'listen', comp: 'listening',
      instr: 'You will hear a youth club leader giving some notices. For questions 23–25, choose the best answer (A, B or C). You can listen twice.',
      guion: "Hello everyone, and welcome to the Riverside Youth Club. Before we start, a few quick notices. This Saturday's trip to the climbing centre will now leave at half past eight instead of nine, because the centre has asked us to arrive earlier. Please bring a packed lunch, as the café there is closed for repairs. If you haven't returned your permission form yet, you can hand it in at reception until Thursday evening. And finally, we're still looking for helpers for the charity cake sale next month. You don't need to bake anything. We just need a couple of hours of your time and a friendly smile.",
      items: [
        { n: 23, q: 'What time will the trip leave on Saturday?', op: ['8.00', '8.30', '9.00'], ok: ['8.30'], exp: '"Half past eight instead of nine".' },
        { n: 24, q: 'Why should people bring a packed lunch?', op: ['The trip will be longer than usual.', 'The café at the centre is closed.', 'Food is not allowed on the coach.'], ok: ['The café at the centre is closed.'], exp: '"The café there is closed for repairs".' },
        { n: 25, q: 'What does the club need for the cake sale?', op: ['people who can bake', 'people who can donate cakes', 'people who can give some time'], ok: ['people who can give some time'], exp: '"You don\u2019t need to bake anything. We just need a couple of hours of your time".' }
      ] },
    { id: 'w1', sec: 'Writing', t: 'Part 1', tipo: 'write', comp: 'writing',
      instr: 'In your English class you have been talking about technology and free time. Now your teacher has asked you to write an essay. Write your essay in 140–190 words.',
      pregunta: 'Has technology made our free time better?',
      notas: ['keeping in touch with friends', 'hobbies and creativity', 'your own idea'], items: [] }
  ];
  var B2_ITEMS = []; B2.forEach(function (p) { p.items.forEach(function (it) { it.parte = p.id; B2_ITEMS.push(it); }); });
  var LIM_MIN = 20, MAX_ESCUCHAS = 2;
  function escala(ok, n) { return Math.round(130 + 60 * (n ? ok / n : 0)); }

  var EX = null;
  function vistaB2(el, ctx) {
    asegura();
    if (!EX || EX.alumno !== alumnoId()) EX = { alumno: alumnoId(), fase: 'intro', modo: 'examen' };
    EX.el = el;
    if (EX.fase === 'intro') return introB2();
    if (EX.fase === 'haciendo') return pintaB2();
    if (EX.fase === 'resultado') return resultadoB2();
  }
  function introB2() {
    document.body.classList.remove('inmersivo');
    var el = EX.el, ant = AQD.d.simulacros.filter(function (s) { return s.alumno === alumnoId(); }).length;
    var h = '<div class="la-ex-intro"><a class="la-volver" href="#/examen">' + I('arrow-left', 16) + 'Exam Preparation</a><header class="la-cab la-cab-s"><div><p class="la-pre">Simulacro · versión corta</p><h1>B2 First for Schools</h1><p class="la-sub">Es una versión reducida para la demo, con contenido propio de AQ en el formato del examen. El simulacro completo dura como el real, unas 3 h 30.</p></div></header>';
    h += '<div class="la-intro-g"><section class="lc lc-pad"><h2>Qué incluye</h2><ol class="la-intro-l">' + B2.map(function (p) {
      var x = AQL.COMP[p.comp];
      return '<li><span class="la-parte-ic franja-' + p.comp + '">' + I(x.i, 15) + '</span><span><b>' + esc(p.sec) + ' · ' + esc(p.t) + '</b><small>' + (p.tipo === 'write' ? 'Essay de 140–190 palabras, lo corrige Simona' : p.items.length + ' preguntas · ' + esc({ mc: 'Multiple-choice cloze', gap: p.wf ? 'Word formation' : 'Open cloze', kwt: 'Key word transformation', read: 'Multiple choice', listen: 'Short extract, dos escuchas' }[p.tipo])) + '</small></span></li>';
    }).join('') + '</ol></section>';
    h += '<section class="lc lc-pad"><h2>Elige cómo hacerlo</h2><div class="la-modos" role="radiogroup" aria-label="Modo">' +
      modo('practica', 'Modo práctica', 'Ves si aciertas en cada pregunta, con la explicación. El tiempo corre pero no hay límite.', 'lightbulb') +
      modo('examen', 'Modo examen', 'Temporizador de ' + LIM_MIN + ' minutos y resultados al final, como el día del examen.', 'timer') +
      '</div><div class="la-intro-n"><p>' + I('info', 16) + '<span>La puntuación en la Cambridge English Scale es orientativa: sirve para ver tu evolución y no equivale a un resultado oficial.</span></p>' +
      '<p>' + I('headphones', 16) + '<span>El Listening es una grabación en inglés británico y se puede escuchar dos veces, como en el examen.</span></p></div>' +
      '<button type="button" class="lb lb-pri lb-gr la-intro-b" id="la-ex-go">Empezar el simulacro' + I('arrow-right', 18) + '</button>' + (ant ? '<p class="gris peq la-intro-p">Has hecho ' + ant + ' simulacros de B2 First. Al terminar verás la comparación.</p>' : '') + '</section></div></div>';
    el.innerHTML = h;
    $$('[data-modo]', el).forEach(function (b) { b.onclick = function () { EX.modo = b.dataset.modo; $$('[data-modo]', el).forEach(function (x) { x.setAttribute('aria-checked', x === b); }); }; });
    $('#la-ex-go').onclick = function () {
      EX.fase = 'haciendo'; EX.t0 = Date.now(); EX.resp = {}; EX.chk = {}; EX.flag = {}; EX.parte = 0; EX.escuchas = 0; EX.writing = ''; EX.foco = 1; EX.avisado = false;
      pintaB2(); window.scrollTo(0, 0);
    };
  }
  function modo(id, t, p, ic) { return '<button type="button" role="radio" class="la-modo" data-modo="' + id + '" aria-checked="' + (EX.modo === id) + '"><span class="la-modo-r" aria-hidden="true"></span>' + I(ic, 20) + '<span><b>' + t + '</b><small>' + p + '</small></span></button>'; }

  function respondida(it) { var r = EX.resp[it.n]; return r != null && String(r).trim() !== ''; }
  function correctaB2(it) { var r = EX.resp[it.n]; if (!respondida(it)) return false; if (it.pre != null) { var llenas = it.ok.map(function (c) { return norm(it.pre + ' ' + c + ' ' + it.post); }); return it.ok.map(norm).indexOf(norm(r)) > -1 || llenas.indexOf(norm(r)) > -1; } return it.ok.map(norm).indexOf(norm(r)) > -1; }
  function reloj() {
    var seg = Math.floor((Date.now() - EX.t0) / 1000);
    if (EX.modo === 'practica') return { t: mmss(seg), txt: 'Tiempo', fuera: false, poco: false };
    var rest = LIM_MIN * 60 - seg;
    return { t: rest >= 0 ? mmss(rest) : '+' + mmss(-rest), txt: rest >= 0 ? 'Tiempo restante' : 'Tiempo agotado', fuera: rest < 0, poco: rest >= 0 && rest < 120 };
  }
  function mmss(s) { s = Math.abs(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  setInterval(function () {
    if (!EX || EX.fase !== 'haciendo') return;
    var r = $('.la-ex-reloj'); if (!r) return;
    var x = reloj(); $('b', r).textContent = x.t; $('small', r).textContent = x.txt;
    r.classList.toggle('poco', x.poco); r.classList.toggle('fuera', x.fuera);
    if (x.fuera && !EX.avisado) { EX.avisado = true; var a = $('#la-ex-aviso'); if (a) a.innerHTML = '<p class="la-ex-av">' + I('clock', 16) + 'Se ha acabado el tiempo del examen. Puedes terminar lo que te falte y entregar cuando quieras.</p>'; }
  }, 1000);

  function pintaB2() {
    var el = EX.el, p = B2[EX.parte], prac = EX.modo === 'practica';
    document.body.classList.add('inmersivo');
    var x = reloj();
    var h = '<div class="la-exm"><header class="la-exm-top"><button type="button" class="la-pl-x" id="la-ex-salir" aria-label="Salir del simulacro">' + I('x', 22) + '</button>' +
      '<div class="la-pl-tit"><b>B2 First for Schools</b><span>Simulacro corto · ' + (prac ? 'modo práctica' : 'modo examen') + '</span></div>' +
      '<div class="la-ex-reloj' + (x.poco ? ' poco' : '') + (x.fuera ? ' fuera' : '') + '" role="timer" aria-live="off">' + I('timer', 18) + '<span><b>' + x.t + '</b><small>' + x.txt + '</small></span></div>' +
      '<button type="button" class="lb lb-osc" id="la-ex-fin">Entregar</button></header>';
    h += '<div class="la-exm-g"><nav class="la-exm-nav" aria-label="Partes del simulacro">' + B2.map(function (pp, i) {
      var tot = pp.items.length, hechos = pp.items.filter(respondida).length;
      var sub = pp.tipo === 'write' ? (contar(EX.writing) + ' palabras') : hechos + ' de ' + tot;
      return '<button type="button" data-parte="' + i + '"' + (i === EX.parte ? ' aria-current="step"' : '') + '><span class="la-parte-ic franja-' + pp.comp + '">' + I(AQL.COMP[pp.comp].i, 14) + '</span><span><b>' + esc(pp.t) + '</b><small>' + esc(pp.sec.replace('Reading and Use of English', 'Reading and UoE')) + ' · ' + sub + '</small></span></button>';
    }).join('') + '</nav>';
    h += '<main class="la-exm-c"><div id="la-ex-aviso">' + (x.fuera ? '<p class="la-ex-av">' + I('clock', 16) + 'Se ha acabado el tiempo del examen. Puedes terminar lo que te falte y entregar cuando quieras.</p>' : '') + '</div>';
    h += '<p class="la-pre">' + esc(p.sec) + '</p><h1 class="la-exm-h">' + esc(p.t) + (p.titulo ? ' <span>· ' + esc(p.titulo) + '</span>' : '') + '</h1><p class="la-exm-i" lang="en-GB">' + esc(p.instr) + '</p>';
    h += cuerpoParte(p, prac);
    // paleta
    h += '<div class="la-exm-pie"><button type="button" class="lb lb-sec" id="la-ex-ant"' + (EX.parte === 0 ? ' disabled' : '') + '>' + I('arrow-left', 17) + 'Parte anterior</button>' +
      (p.items.length ? '<button type="button" class="lb lb-fant la-flag-b" id="la-ex-flag" aria-pressed="' + !!EX.flag[EX.foco] + '">' + I('flag', 17) + '<span>' + (EX.flag[EX.foco] ? 'Marcada para revisar' : 'Marcar para revisar') + ' (' + EX.foco + ')</span></button>' : '<span></span>') +
      (EX.parte < B2.length - 1 ? '<button type="button" class="lb lb-osc" id="la-ex-sig">Parte siguiente' + I('arrow-right', 17) + '</button>' : '<button type="button" class="lb lb-pri" id="la-ex-fin2">Revisar y entregar' + I('arrow-right', 17) + '</button>') + '</div>';
    h += '<div class="la-paleta" role="group" aria-label="Preguntas del simulacro">' + B2_ITEMS.map(function (it) {
      var c = respondida(it) ? 'hecha' : '', f = EX.flag[it.n];
      return '<button type="button" data-item="' + it.n + '" class="' + c + (f ? ' flag' : '') + (it.n === EX.foco ? ' foco' : '') + '" aria-label="Pregunta ' + it.n + (respondida(it) ? ', respondida' : ', sin responder') + (f ? ', marcada para revisar' : '') + '">' + it.n + (f ? I('flag', 10) : '') + '</button>';
    }).join('') + '<span class="la-paleta-ley"><span class="hecha"></span>Respondida<span class="flag">' + I('flag', 10) + '</span>Para revisar</span></div>';
    h += '</main></div></div>';
    el.innerHTML = h;
    enlazaB2(p, prac);
  }
  function opcionesB2(it, prac) {
    var r = EX.resp[it.n], chk = prac && EX.chk[it.n];
    return '<div class="la-exo" role="radiogroup" aria-label="Pregunta ' + it.n + '">' + it.op.map(function (o, k) {
      var sel = r === o, ok = it.ok.indexOf(o) > -1, cl = sel ? ' sel' : '';
      if (chk) cl += ok ? ' ok' : sel ? ' mal' : '';
      return '<button type="button" role="radio" aria-checked="' + sel + '" data-n="' + it.n + '" data-o="' + esc(o) + '" class="la-exo-b' + cl + '"' + (chk ? ' aria-disabled="true"' : '') + '><span class="la-op-l">' + 'ABCD'[k] + '</span><span>' + esc(o) + (chk && ok ? '<span class="sr-only"> · correcta</span>' : chk && sel ? '<span class="sr-only"> · incorrecta</span>' : '') + '</span>' + (chk && (ok || sel) ? I(ok ? 'circle-check' : 'circle-x', 17) : '') + '</button>';
    }).join('') + '</div>' + (chk ? fbB2(it) : '');
  }
  function fbB2(it) { var ok = correctaB2(it); return '<p class="la-exfb ' + (ok ? 'ok' : 'mal') + '" lang="en-GB">' + I(ok ? 'circle-check' : 'circle-x', 16) + '<span><b lang="es">' + (ok ? 'Correcto. ' : 'No es correcto. Respuesta: ') + '</b>' + (ok ? '' : '<b>' + esc(it.ok[0]) + '.</b> ') + esc(it.exp) + '</span></p>'; }
  function cuerpoParte(p, prac) {
    var h = '';
    if (p.tipo === 'mc') {
      h += '<article class="la-exm-txt" lang="en-GB"><h2>' + esc(p.titulo) + '</h2><p>' + esc(p.texto).replace(/\{(\d+)\}/g, function (_, n) { var r = EX.resp[n]; return '<button type="button" class="la-gapm' + (r ? ' lleno' : '') + '" data-ir-item="' + n + '"><b>' + n + '</b>' + (r ? esc(r) : '\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0') + '</button>'; }) + '</p></article>';
      h += '<ol class="la-exq">' + p.items.map(function (it) { return '<li id="la-it-' + it.n + '"><span class="la-exq-n">' + it.n + '</span><div>' + opcionesB2(it, prac) + '</div></li>'; }).join('') + '</ol>';
    } else if (p.tipo === 'gap') {
      h += '<article class="la-exm-txt" lang="en-GB"><h2>' + esc(p.titulo) + '</h2><p>' + esc(p.texto).replace(/\{(\d+)(?::([A-Z]+))?\}/g, function (_, n, w) {
        var it = B2_ITEMS.filter(function (x) { return x.n === +n; })[0], r = EX.resp[n] || '', chk = prac && EX.chk[n], ok = chk && correctaB2(it);
        return '<span class="la-gapi' + (chk ? (ok ? ' ok' : ' mal') : '') + '" id="la-it-' + n + '"><b>' + n + '</b><label class="sr-only" for="la-in-' + n + '">Hueco ' + n + '</label><input id="la-in-' + n + '" data-n="' + n + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(r) + '"' + (chk ? ' readonly' : '') + ' style="width:' + (w ? 14 : 9) + 'ch">' + (chk ? I(ok ? 'circle-check' : 'circle-x', 15) : '') + (w ? '<span class="la-gapw">' + w + '</span>' : '') + '</span>';
      }).replace(/\n/g, '</p><p>') + '</p></article>';
      if (prac) h += '<div class="la-exchk">' + (p.items.every(function (it) { return EX.chk[it.n]; }) ? '<ul class="la-exfbl">' + p.items.map(function (it) { return '<li><b>' + it.n + '</b>' + fbB2(it) + '</li>'; }).join('') + '</ul>' : '<button type="button" class="lb lb-osc" id="la-ex-chk">' + I('check', 17) + 'Comprobar esta parte</button>') + '</div>';
    } else if (p.tipo === 'kwt') {
      h += '<ol class="la-exq la-kwt" lang="en-GB">' + p.items.map(function (it) {
        var r = EX.resp[it.n] || '', chk = prac && EX.chk[it.n], ok = chk && correctaB2(it);
        return '<li id="la-it-' + it.n + '"><span class="la-exq-n">' + it.n + '</span><div><p>' + esc(it.orig) + '</p><p class="la-clave"><span>Key word</span><b>' + esc(it.clave) + '</b></p><p class="la-kwt-l">' + esc(it.pre) + ' <span class="la-gapi' + (chk ? (ok ? ' ok' : ' mal') : '') + '"><label class="sr-only" for="la-in-' + it.n + '">Respuesta ' + it.n + '</label><input id="la-in-' + it.n + '" data-n="' + it.n + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(r) + '"' + (chk ? ' readonly' : '') + '>' + (chk ? I(ok ? 'circle-check' : 'circle-x', 15) : '') + '</span> ' + esc(it.post) + '</p>' + (chk ? fbB2(it) : '') + '</div></li>';
      }).join('') + '</ol>';
      if (prac && !p.items.every(function (it) { return EX.chk[it.n]; })) h += '<div class="la-exchk"><button type="button" class="lb lb-osc" id="la-ex-chk">' + I('check', 17) + 'Comprobar esta parte</button></div>';
    } else if (p.tipo === 'read') {
      h += '<div class="la-exm-2"><article class="la-exm-txt" lang="en-GB"><h2>' + esc(p.titulo) + '</h2><p>' + esc(p.texto).replace(/\n\n/g, '</p><p>') + '</p></article><ol class="la-exq la-exq-l" lang="en-GB">' + p.items.map(function (it) {
        return '<li id="la-it-' + it.n + '"><span class="la-exq-n">' + it.n + '</span><div><p class="la-exq-q">' + esc(it.q) + '</p>' + opcionesB2(it, prac) + '</div></li>';
      }).join('') + '</ol></div>';
    } else if (p.tipo === 'listen') {
      var quedan = MAX_ESCUCHAS - EX.escuchas, hay = 'speechSynthesis' in window;
      h += '<div class="la-audio"><button type="button" class="la-audio-b" id="la-ex-play"' + (quedan <= 0 ? ' disabled' : '') + ' aria-label="Reproducir el audio">' + I(EX.sonando ? 'pause' : 'play', 26) + '</button><div><b id="la-audio-e">' + (EX.sonando ? 'Reproduciendo\u2026' : quedan <= 0 ? 'Ya has usado las dos escuchas' : 'Pulsa para escuchar') + '</b><small>Escuchas: ' + EX.escuchas + ' de ' + MAX_ESCUCHAS + ' · grabación en inglés británico</small></div></div>';
      h += '<ol class="la-exq la-exq-l" lang="en-GB">' + p.items.map(function (it) { return '<li id="la-it-' + it.n + '"><span class="la-exq-n">' + it.n + '</span><div><p class="la-exq-q">' + esc(it.q) + '</p>' + opcionesB2(it, prac) + '</div></li>'; }).join('') + '</ol>';
    } else if (p.tipo === 'write') {
      var n = contar(EX.writing);
      h += '<div class="la-wr-enc" lang="en-GB"><p class="la-wr-q">' + esc(p.pregunta) + '</p><p>Notes. Write about:</p><ol>' + p.notas.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' +
        '<div class="lf"><label for="la-ex-wr">Tu essay</label><textarea id="la-ex-wr" class="la-wr-area" lang="en-GB" rows="12">' + esc(EX.writing) + '</textarea></div><p class="la-wr-c" id="la-ex-wc" aria-live="polite"></p><p class="gris peq">El Writing no se corrige automáticamente: lo corrige Simona y su puntuación se añade después.</p>';
    }
    return h;
  }
  function enlazaB2(p, prac) {
    var el = EX.el;
    $('#la-ex-salir').onclick = function () {
      var d = dialogo('<h2>¿Salir del simulacro?</h2><p class="gris" style="margin-top:8px">Tus respuestas se quedan guardadas mientras no cierres esta pestaña y el tiempo sigue corriendo.</p><div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Seguir</button><button type="button" class="lb lb-osc" id="la-ex-salir-ya">Salir</button></div>', this, 'Salir del simulacro');
      $('#la-ex-salir-ya', d.el).onclick = function () { d.cierra(); window.AQAUD_para(); document.body.classList.remove('inmersivo'); AQL.ir('examen'); };
    };
    $$('[data-parte]', el).forEach(function (b) { b.onclick = function () { irParte(+b.dataset.parte); }; });
    $$('[data-item]', el).forEach(function (b) { b.onclick = function () { var it = B2_ITEMS.filter(function (x) { return x.n === +b.dataset.item; })[0]; EX.foco = it.n; var i = B2.map(function (x) { return x.id; }).indexOf(it.parte); irParte(i, it.n); }; });
    $$('[data-ir-item]', el).forEach(function (b) { b.onclick = function () { var t = $('#la-it-' + b.dataset.irItem + ' button'); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.focus({ preventScroll: true }); } }; });
    var a = $('#la-ex-ant'); if (a) a.onclick = function () { irParte(EX.parte - 1); };
    var s = $('#la-ex-sig'); if (s) s.onclick = function () { irParte(EX.parte + 1); };
    $('#la-ex-fin').onclick = revisarB2; var f2 = $('#la-ex-fin2'); if (f2) f2.onclick = revisarB2;
    var fl = $('#la-ex-flag'); if (fl) fl.onclick = function () { EX.flag[EX.foco] = !EX.flag[EX.foco]; actualizaPaleta(); fl.setAttribute('aria-pressed', !!EX.flag[EX.foco]); $('span', fl).textContent = (EX.flag[EX.foco] ? 'Marcada para revisar' : 'Marcar para revisar') + ' (' + EX.foco + ')'; };
    $$('.la-exo-b', el).forEach(function (b) {
      b.onfocus = function () { foco(+b.dataset.n); };
      b.onclick = function () {
        var n = +b.dataset.n; if (prac && EX.chk[n]) return;
        EX.resp[n] = b.dataset.o; foco(n);
        if (prac) { EX.chk[n] = true; pintaB2(); var t = $('#la-it-' + n + ' .la-exfb'); if (t) t.setAttribute('tabindex', '-1'); var bb = $('#la-it-' + n + ' .la-exo-b.sel'); if (bb) bb.focus(); return; }
        $$('.la-exo-b[data-n="' + n + '"]', el).forEach(function (x) { x.classList.toggle('sel', x === b); x.setAttribute('aria-checked', x === b); });
        var gm = $('.la-gapm[data-ir-item="' + n + '"]', el); if (gm) { gm.classList.add('lleno'); gm.innerHTML = '<b>' + n + '</b>' + esc(b.dataset.o); }
        actualizaPaleta(); actualizaNav();
      };
    });
    $$('input[data-n]', el).forEach(function (inp) {
      inp.onfocus = function () { foco(+inp.dataset.n); };
      inp.oninput = function () { EX.resp[inp.dataset.n] = inp.value; actualizaPaleta(); actualizaNav(); };
    });
    var ch = $('#la-ex-chk'); if (ch) ch.onclick = function () { p.items.forEach(function (it) { EX.chk[it.n] = true; }); pintaB2(); };
    var pl = $('#la-ex-play'); if (pl) pl.onclick = function () {
      if (EX.sonando) { window.AQAUD_para(); EX.sonando = false; pintaB2(); return; }
      if (EX.escuchas >= MAX_ESCUCHAS) return;
      EX.escuchas++; EX.sonando = true; pintaB2();
      habla(p.guion, function () { EX.sonando = false; if (EX.fase === 'haciendo' && B2[EX.parte].tipo === 'listen') pintaB2(); });
    };
    var wr = $('#la-ex-wr'); if (wr) { var wc = function () { var n = contar(wr.value), ok = n >= 140 && n <= 190; $('#la-ex-wc').innerHTML = I(ok ? 'circle-check' : n > 190 ? 'circle-alert' : 'info', 16) + '<b>' + n + ' palabras</b> · ' + (ok ? 'dentro del límite' : n > 190 ? 'te pasas del límite de 190' : 'faltan ' + (140 - n) + ' para el mínimo de 140'); $('#la-ex-wc').className = 'la-wr-c ' + (ok ? 'ok' : n > 190 ? 'mal' : ''); }; wr.oninput = function () { EX.writing = wr.value; wc(); actualizaNav(); }; wc(); }
    function foco(n) { EX.foco = n; var fl = $('#la-ex-flag'); if (fl) { fl.setAttribute('aria-pressed', !!EX.flag[n]); $('span', fl).textContent = (EX.flag[n] ? 'Marcada para revisar' : 'Marcar para revisar') + ' (' + n + ')'; } $$('.la-paleta [data-item]', el).forEach(function (b) { b.classList.toggle('foco', +b.dataset.item === n); }); }
  }
  function actualizaPaleta() {
    $$('.la-paleta [data-item]').forEach(function (b) { var it = B2_ITEMS.filter(function (x) { return x.n === +b.dataset.item; })[0], f = EX.flag[it.n]; b.classList.toggle('hecha', respondida(it)); b.classList.toggle('flag', !!f); b.innerHTML = it.n + (f ? I('flag', 10) : ''); b.setAttribute('aria-label', 'Pregunta ' + it.n + (respondida(it) ? ', respondida' : ', sin responder') + (f ? ', marcada para revisar' : '')); });
  }
  function actualizaNav() {
    $$('.la-exm-nav [data-parte]').forEach(function (b) { var pp = B2[+b.dataset.parte], sm = $('small', b); var sub = pp.tipo === 'write' ? (contar(EX.writing) + ' palabras') : pp.items.filter(respondida).length + ' de ' + pp.items.length; sm.textContent = pp.sec.replace('Reading and Use of English', 'Reading and UoE') + ' · ' + sub; });
  }
  function irParte(i, n) {
    if (i < 0 || i >= B2.length) return;
    if (EX.sonando && B2[i].tipo !== 'listen') { window.AQAUD_para(); EX.sonando = false; }
    EX.parte = i; if (!n && B2[i].items[0]) EX.foco = B2[i].items[0].n;
    pintaB2();
    var t = n ? $('#la-it-' + n) : null;
    if (t) { t.scrollIntoView({ block: 'center' }); var f = $('input, button', t); if (f) f.focus({ preventScroll: true }); }
    else { window.scrollTo(0, 0); var h = $('.la-exm-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }
  function revisarB2() {
    var sin = B2_ITEMS.filter(function (it) { return !respondida(it); }), fl = B2_ITEMS.filter(function (it) { return EX.flag[it.n]; }), n = contar(EX.writing);
    var d = dialogo('<h2>Revisar y entregar</h2><ul class="la-rev-l">' +
      '<li>' + I(sin.length ? 'circle-alert' : 'circle-check', 18) + '<span>' + (B2_ITEMS.length - sin.length) + ' de ' + B2_ITEMS.length + ' preguntas respondidas' + (sin.length ? ' <span class="gris">(sin responder: ' + sin.map(function (x) { return x.n; }).join(', ') + ')</span>' : '') + '</span></li>' +
      '<li>' + I('flag', 18) + '<span>' + (fl.length ? fl.length + ' marcadas para revisar: ' + fl.map(function (x) { return x.n; }).join(', ') : 'Ninguna marcada para revisar') + '</span></li>' +
      '<li>' + I(n >= 140 && n <= 190 ? 'circle-check' : 'info', 18) + '<span>Writing: ' + (n ? n + ' palabras' : 'sin escribir') + '. Lo corregirá Simona.</span></li></ul>' +
      '<div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Volver al simulacro</button><button type="button" class="lb lb-pri" id="la-ex-ok">Entregar simulacro</button></div>', document.activeElement, 'Revisar y entregar');
    $('#la-ex-ok', d.el).onclick = function () { d.cierra(); entregaB2(); };
  }
  function entregaB2() {
    window.AQAUD_para();
    var use = B2_ITEMS.filter(function (it) { return ['p1', 'p2', 'p3', 'p4'].indexOf(it.parte) > -1; }), rd = B2_ITEMS.filter(function (it) { return it.parte === 'p5'; }), ls = B2_ITEMS.filter(function (it) { return it.parte === 'l1'; });
    function ok(l) { return l.filter(correctaB2).length; }
    var partes = { reading: escala(ok(rd), rd.length), use: escala(ok(use), use.length), writing: null, listening: escala(ok(ls), ls.length), speaking: null };
    var id = 'sim-' + Date.now().toString(36), al = alumnoId(), wtxt = EX.writing.trim();
    var sim = { id: id, alumno: al, examen: 'B2 First for Schools', fecha: AQD.hoy(), modo: EX.modo, partes: partes, writingTexto: wtxt, writingPalabras: contar(wtxt), aciertos: { use: ok(use) + '/' + use.length, reading: ok(rd) + '/' + rd.length, listening: ok(ls) + '/' + ls.length }, minutos: Math.max(1, Math.round((Date.now() - EX.t0) / 60000)) };
    AQD.guardar(function (d) { d.simulacros.push(sim); }, 'simulacro');
    AQD.evento('aprendizaje', yo().nombre + ' ha hecho un simulacro de B2 First for Schools (' + (EX.modo === 'practica' ? 'modo práctica' : 'modo examen') + '). Media orientativa ' + media(partes) + '; Writing pendiente de corrección', false);
    EX.fase = 'resultado'; EX.sim = sim;
    resultadoB2(); window.scrollTo(0, 0);
    var h = $('.la-exr h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
  }
  function resultadoB2() {
    document.body.classList.remove('inmersivo');
    var el = EX.el, s = EX.sim, al = alumnoId();
    var previos = AQD.d.simulacros.filter(function (x) { return x.alumno === al && x.id !== s.id && x.fecha <= s.fecha; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; });
    var ant = previos[0];
    var h = '<div class="la-exr"><a class="la-volver" href="#/examen">' + I('arrow-left', 16) + 'Exam Preparation</a><header class="la-cab la-cab-s"><div><p class="la-pre">Simulacro entregado · ' + (s.modo === 'practica' ? 'modo práctica' : 'modo examen') + ' · ' + s.minutos + ' min</p><h1>Resultados del simulacro de B2 First</h1><p class="la-sub">Puntuaciones orientativas en la Cambridge English Scale a partir de una versión corta. Sirven para ver tu evolución y no sustituyen a un resultado oficial.</p></div>' + AQL.sim('Puntuación orientativa') + '</header>';
    var ks = ['reading', 'use', 'listening', 'writing', 'speaking'];
    h += '<section class="la-exr-pts">' + ks.map(function (k) {
      var v = s.partes[k], d = ant && v != null && ant.partes[k] != null ? v - ant.partes[k] : null;
      var x = AQL.COMP[k] || AQL.COMP.use;
      return '<div class="la-pt franja-' + k + '"><p>' + I(x.i, 16) + esc(PARTES_T[k]) + '</p>' + (v == null ? '<b class="la-pt-p">' + (k === 'writing' ? 'Pendiente' : 'No incluido') + '</b><small>' + (k === 'writing' ? (s.writingPalabras ? s.writingPalabras + ' palabras · lo corrige Simona' : 'Sin texto entregado') : 'Se practica aparte en Speaking') + '</small>' :
        '<b>' + v + '</b><small>' + (s.aciertos ? s.aciertos[k] + ' correctas' : '') + (d != null ? ' · <span class="' + (d >= 0 ? 'la-sube' : 'la-baja') + '">' + I(d >= 0 ? 'trending-up' : 'trending-down', 13) + (d >= 0 ? '+' : '') + d + ' frente al anterior</span>' : '') + '</small>' + escalaBarra(v)) + '</div>';
    }).join('') + '</section>';
    // Comparación
    h += resultadosExamen(al);
    // Revisión
    h += '<section class="ls"><div class="ls-cab"><div><h2>Revisa tus respuestas</h2><p>Con la respuesta correcta y la explicación</p></div></div><div class="la-exr-rev">' + B2.filter(function (p) { return p.items.length; }).map(function (p) {
      return '<details class="lc"><summary><b>' + esc(p.sec) + ' · ' + esc(p.t) + '</b><span>' + p.items.filter(correctaB2).length + '/' + p.items.length + '</span>' + I('chevron-down', 16) + '</summary><ol lang="en-GB">' + p.items.map(function (it) {
        var ok = correctaB2(it);
        return '<li class="' + (ok ? 'ok' : 'mal') + '">' + I(ok ? 'circle-check' : 'circle-x', 16) + '<span><b>' + it.n + '.</b> ' + (it.q ? esc(it.q) + ' ' : it.orig ? esc(it.orig) + ' ' : '') + '<span class="gris" lang="es">Tu respuesta:</span> ' + (respondida(it) ? esc(EX.resp[it.n]) : '<i lang="es">sin responder</i>') + (ok ? '' : ' · <span class="gris" lang="es">correcta:</span> <b>' + esc(it.ok[0]) + '</b>') + '<small>' + esc(it.exp) + '</small></span></li>';
      }).join('') + '</ol>' + (p.guion ? '<div class="la-guion"><p class="la-pre">Transcripción</p><p lang="en-GB">' + esc(p.guion) + '</p></div>' : '') + '</details>';
    }).join('') + '</div></section>';
    h += '<div class="la-res-acc"><a class="lb lb-pri lb-gr" href="#/examen">Volver a Exam Preparation</a><button type="button" class="lb lb-sec lb-gr" id="la-ex-otra">' + I('rotate-ccw', 18) + 'Hacer otro simulacro</button></div></div>';
    el.innerHTML = h;
    grafico(el);
    $('#la-ex-otra').onclick = function () { EX = { alumno: al, fase: 'intro', modo: 'examen', el: el }; introB2(); window.scrollTo(0, 0); };
  }
  function escalaBarra(v) {
    var p = function (x) { return ((x - 140) / 50 * 100).toFixed(1); };
    return '<div class="la-escala" role="img" aria-label="' + v + ' en la escala de 140 a 190"><span class="la-escala-b"></span><span class="la-escala-m" style="left:' + p(160) + '%"></span><span class="la-escala-v" style="left:' + p(Math.max(140, Math.min(190, v))) + '%"></span><span class="la-escala-t"><span>140</span><span style="left:' + p(160) + '%">160</span><span>190</span></span></div>';
  }

  /* Speaking Part 2 (práctica local, nada se sube) */
  var SPK = { estado: 'listo' };
  function vistaSpeaking(el) {
    asegura();
    var hayMR = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    var h = '<div class="la-spk"><a class="la-volver" href="#/examen">' + I('arrow-left', 16) + 'Exam Preparation</a><header class="la-cab la-cab-s"><div><p class="la-pre">B2 First · Speaking Part 2</p><h1>Comparing photos</h1><p class="la-sub">Tienes un minuto para comparar las dos situaciones y responder a la pregunta. Grábate, escúchate y repite si quieres.</p></div></header>';
    h += '<div class="la-spk-g"><section class="lc lc-pad" lang="en-GB"><p class="la-pre" lang="es">Tarea</p><p class="la-spk-q">Here are two photographs. They show people <b>spending time outdoors</b>. Compare the photographs and say <b>why the people might have chosen to do these activities</b>.</p><div class="la-spk-fotos"><figure><div class="la-spk-f la-spk-f1" aria-hidden="true"><svg viewBox="0 0 160 100"><rect width="160" height="100" fill="#EEF4FA"/><path d="M0 80 L45 35 L75 62 L105 30 L160 80 V100 H0Z" fill="#8EB7A1"/><circle cx="128" cy="22" r="10" fill="#F3C952"/><path d="M60 78 l8-14 8 14z" fill="#233D60"/></svg></div><figcaption>Photo A · a family hiking in the mountains</figcaption></figure><figure><div class="la-spk-f" aria-hidden="true"><svg viewBox="0 0 160 100"><rect width="160" height="100" fill="#FDF4DA"/><rect y="70" width="160" height="30" fill="#AFC9E5"/><rect x="30" y="40" width="40" height="30" rx="4" fill="#fff" stroke="#233D60" stroke-width="2"/><circle cx="110" cy="52" r="9" fill="#C91F25"/><path d="M100 70h20" stroke="#202020" stroke-width="2"/></svg></div><figcaption>Photo B · teenagers at a beach volleyball match</figcaption></figure></div><p class="gris peq" lang="es">Fotos representadas con ilustraciones en la demo.</p></section>';
    h += '<section class="lc lc-pad la-spk-r"><div class="la-spk-reloj" id="la-spk-t" role="timer">1:00</div><p id="la-spk-e" class="la-spk-e" aria-live="polite">' + (hayMR ? 'Pulsa grabar cuando quieras empezar.' : 'Este navegador no permite grabar. Puedes practicar igual con el temporizador.') + '</p><div class="la-spk-b"><button type="button" class="lb lb-pri lb-gr" id="la-spk-go">' + I('mic', 18) + (hayMR ? 'Grabar' : 'Empezar el minuto') + '</button><button type="button" class="lb lb-sec lb-gr" id="la-spk-stop" disabled>' + I('circle-x', 18) + 'Parar</button></div><div id="la-spk-audio"></div><p class="la-dlg-nota">' + I('lock', 16) + '<span>La grabación se queda en tu dispositivo y no se envía a ningún sitio. En la versión final podrás compartirla con tu profesora si quieres.</span></p></section></div></div>';
    el.innerHTML = h;
    var go = $('#la-spk-go'), stop = $('#la-spk-stop'), t = $('#la-spk-t'), e = $('#la-spk-e'), int = null, rec = null, trozos = [], stream = null, fin = 0;
    function para() {
      clearInterval(int); go.disabled = false; stop.disabled = true;
      if (rec && rec.state !== 'inactive') rec.stop();
      else e.textContent = 'Minuto terminado. ¿Has comparado las dos fotos y respondido a la pregunta?';
    }
    function cuenta() { var r = Math.max(0, Math.round((fin - Date.now()) / 1000)); t.textContent = mmss(r); if (!document.body.contains(t)) { clearInterval(int); if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); return; } if (r <= 0) para(); }
    function arranca() { fin = Date.now() + 60000; go.disabled = true; stop.disabled = false; int = setInterval(cuenta, 250); cuenta(); }
    go.onclick = function () {
      $('#la-spk-audio').innerHTML = '';
      if (!hayMR) { e.textContent = 'Habla durante un minuto.'; arranca(); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s; trozos = []; rec = new MediaRecorder(s);
        rec.ondataavailable = function (ev) { if (ev.data.size) trozos.push(ev.data); };
        rec.onstop = function () { s.getTracks().forEach(function (x) { x.stop(); }); var url = URL.createObjectURL(new Blob(trozos, { type: rec.mimeType || 'audio/webm' })); $('#la-spk-audio').innerHTML = '<p class="peq"><b>Tu grabación</b></p><audio controls src="' + url + '"></audio>'; e.textContent = 'Grabación lista. Escúchate y fíjate en si comparas, no solo describes.'; };
        rec.start(); e.textContent = 'Grabando. Habla durante un minuto.'; arranca();
      }).catch(function () { hayMR = false; e.textContent = 'No se ha podido usar el micrófono. Practica igual con el temporizador.'; arranca(); });
    };
    stop.onclick = para;
  }

  /* =====================================================================
     RECURSOS (biblioteca del alumno)
     ===================================================================== */
  var RECURSOS = [
    { id: 'rc-cond', t: 'Conditionals: ficha de repaso', tipo: 'Ficha de gramática · Unit 7', ic: 'file-text', comp: 'grammar', de: 'simona', ok: true },
    { id: 'rc-vocab7', t: 'Unit 7: technology and the environment', tipo: 'Lista de vocabulario con audio', ic: 'book-a', comp: 'vocabulary', de: 'simona', ok: true },
    { id: 'rc-essay', t: 'Cómo planificar un essay de B2 First', tipo: 'Guía de Writing', ic: 'pen-line', comp: 'writing', de: 'simona', ok: true },
    { id: 'rc-slides7', t: 'Unit 7: presentación de clase', tipo: 'Diapositivas del 4 de marzo', ic: 'layers', comp: 'grammar', de: 'simona' },
    { id: 'rc-spk', t: 'Useful phrases for Speaking Part 3', tipo: 'Ficha de Speaking', ic: 'message-circle', comp: 'speaking', de: 'simona' },
    { id: 'rc-dates', t: 'Fechas de los exámenes de junio', tipo: 'Documento del centro', ic: 'calendar-days', comp: 'use', de: 'centro' }
  ];
  var VOCAB7 = [['renewable', 'able to be replaced naturally, like wind or solar energy'], ['emissions', 'gases sent into the air, for example by cars'], ['device', 'a machine or tool, such as a phone or tablet'], ['to recycle', 'to use something again or make something new from it'], ['sustainable', 'that can continue without damaging the environment'], ['to charge', 'to put electricity into a battery'], ['footprint', 'the effect a person or activity has on the environment'], ['to upgrade', 'to replace something with a newer or better version']];
  function vistaBiblioteca(el, ctx) {
    if (AQL.esProfesor()) { if (window.AQL_BIBLIOTECA_PROFESOR) return window.AQL_BIBLIOTECA_PROFESOR(el, ctx); el.innerHTML = '<div class="lc lc-pad">Biblioteca del profesorado en preparación.</div>'; return; }
    asegura();
    var g = miGrupo();
    var h = '<div class="la-bib"><header class="la-cab la-cab-s"><div><p class="la-pre">AQ Learn</p><h1>Recursos</h1><p class="la-sub">Fichas, listas de vocabulario y materiales que comparte ' + esc(profeDe(g)) + ' con ' + esc(g ? g.nombre : 'tu grupo') + ', además de documentos del centro.</p></div></header><ul class="la-bib-l">' + RECURSOS.map(function (r) {
      var de = r.de === 'centro' ? 'AQ Centro de Inglés' : (AQD.profesor(r.de) || {}).nombre;
      return '<li class="franja-' + r.comp + '"><a href="#/biblioteca/' + r.id + '"><span class="la-bib-ic">' + I(r.ic, 22) + '</span><span class="la-bib-t"><b>' + esc(r.t) + '</b><small>' + esc(r.tipo) + ' · ' + esc(de) + '</small></span>' + (r.ok ? I('chevron-right', 18) : AQL.tag('Vista previa', '', 'eye')) + '</a></li>';
    }).join('') + '</ul></div>';
    el.innerHTML = h;
    var id = ctx.partes[1];
    if (id) { var r = RECURSOS.filter(function (x) { return x.id === id; })[0]; if (r) abreRecurso(r); }
  }
  function abreRecurso(r) {
    var h = '<div class="la-dlg-cab franja-' + r.comp + '"><span class="la-ej-ic">' + I(r.ic, 20) + '</span><div><p class="la-pre">' + esc(r.tipo) + '</p><h2>' + esc(r.t) + '</h2></div></div>';
    if (r.id === 'rc-cond') {
      h += '<div class="la-ficha" lang="en-GB"><table class="la-tabla"><thead><tr><th>Type</th><th>If-clause</th><th>Main clause</th><th>Use</th></tr></thead><tbody>' +
        [['Zero', 'present simple', 'present simple', 'general truths'], ['First', 'present simple', 'will + infinitive', 'real future possibility'], ['Second', 'past simple', 'would + infinitive', 'unreal present or future'], ['Third', 'past perfect', 'would have + past participle', 'imaginary past'], ['Mixed', 'past perfect', 'would + infinitive', 'past cause, present result']].map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td><td>' + x[2] + '</td><td>' + x[3] + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p><b>Remember.</b> We never use "would" in the if-clause: <i>If he had called</i>, not <i>If he would have called</i>.</p><p><b>Unless</b> = if not: <i>Unless you hurry, you will miss the bus.</i></p></div>';
    } else if (r.id === 'rc-vocab7') {
      h += '<ul class="la-voc" lang="en-GB">' + VOCAB7.map(function (v, i) { return '<li><button type="button" class="la-pl-oir" data-hab="' + i + '" aria-label="Escuchar ' + esc(v[0]) + '">' + I('volume-2', 16) + '</button><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span></li>'; }).join('') + '</ul>';
    } else if (r.id === 'rc-essay') {
      h += '<div class="la-ficha"><ol><li><b>Lee la pregunta y las notas.</b> Tienes que tratar las dos notas y añadir una idea propia.</li><li><b>Decide tu opinión</b> antes de empezar y mantenla en todo el texto.</li><li><b>Organiza cuatro párrafos:</b> introducción, un párrafo por nota (con tu idea en uno de ellos) y conclusión.</li><li><b>Usa conectores</b> variados: <span lang="en-GB">firstly, moreover, on the other hand, to sum up</span>.</li><li><b>Cuenta las palabras</b> (140–190) y deja dos minutos para revisar.</li></ol></div>';
    } else {
      h += '<p class="la-dlg-nota">' + I('eye', 16) + '<span>Vista previa. En la versión final aquí se abrirá el archivo que ha subido ' + (r.de === 'centro' ? 'el centro' : 'la profesora') + '. La demo no guarda archivos.</span></p>';
    }
    h += '<div class="la-dlg-acc"><button type="button" class="lb lb-sec" data-cierra>Cerrar</button></div>';
    var d = dialogo(h, null, r.t);
    $$('[data-hab]', d.el).forEach(function (b) { b.onclick = function () { if (!habla(VOCAB7[+b.dataset.hab][0])) AQD.simulado('Este navegador no puede leer el texto en voz alta.'); }; });
    var quita = function () { if (/^#\/biblioteca\//.test(location.hash)) history.replaceState(null, '', '#/biblioteca'); };
    d.el.addEventListener('click', function (e) { if (e.target === d.el || e.target.closest('.la-dlg-x') || e.target.closest('[data-cierra]')) quita(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { quita(); document.removeEventListener('keydown', k); } });
  }

  /* ---------- Registro de rutas ---------- */
  AQL.vista('inicio', function (el, ctx) { document.body.classList.remove('inmersivo'); vistaInicio(el, ctx); });
  AQL.vista('practice', vistaPractice);
  AQL.vista('actividad', vistaActividad, { inmersivo: true });
  AQL.vista('examen', vistaExamen);
  AQL.vista('examen/b2', vistaB2, { inmersivo: function () { return !!(EX && EX.fase === 'haciendo'); } });
  AQL.vista('examen/speaking', vistaSpeaking);
  AQL.vista('biblioteca', vistaBiblioteca);
  window.addEventListener('hashchange', function () { if (!/examen\/b2/.test(location.hash)) window.AQAUD_para(); });
  AQD.escuchar(function (m) { if (m === 'restablecer') { P = null; EX = null; FIL = null; EXSEL = null; } });
})();
