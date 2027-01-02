/* Infantil y Primaria ven AQ Learn y AQ Play en inglés.
   Traduce los textos de la interfaz (no los contenidos) cuando el usuario de la demo es un alumno de Infantil o Primaria.
   La barra de la demo se queda en español. */
(function () {
  if (!window.AQD || !AQD.usuario || !AQD.usuario().infantil) return;
  document.documentElement.lang = 'en';

  var T = {
    // AQ Learn: cabecera y Practice
    'Inicio': 'Home',
    'Ejercicios para repasar lo que veis en clase. Filtra por competencia, nivel o unidad y empieza por donde quieras.': 'Practise what you do in class. Choose a skill, level or unit and start wherever you like.',
    'Buscar ejercicios': 'Search exercises', 'Solo de Movers': 'Only Movers', 'Todas': 'All', 'Todos': 'All',
    'Nivel': 'Level', 'Curso': 'Course', 'Unidad': 'Unit', 'Temática': 'Topic', 'Tipo de ejercicio': 'Type', 'Dificultad': 'Difficulty', 'Duración': 'Time',
    'Quitar filtros': 'Clear filters', 'Básica': 'Easy', 'Media': 'Medium', 'Alta': 'Hard', 'Disponible': 'Ready', 'Vista previa': 'Preview', 'Nuevo': 'New',
    'Competencia': 'Skill',
    // Ejercicios
    'Escuchar': 'Listen', 'Escuchar la frase': 'Listen to the sentence', 'Escuchar el audio': 'Listen', 'Anterior': 'Back', 'Comprobar': 'Check', 'Siguiente': 'Next',
    'Ver resultado': 'See my score', 'Terminar': 'Finish', 'Terminar la actividad': 'Finish', 'Salir de la actividad': 'Leave', 'Salir y guardar': 'Save and leave',
    'Seguir': 'Keep going', 'Seguir respondiendo': 'Keep going', 'Opciones': 'Answers', 'Preguntas': 'Questions', 'Preguntas respondidas': 'Questions answered', 'Pregunta anterior': 'Previous question',
    'Correcto': 'Correct!', 'Correcto. ': 'Correct! ', 'Correcta': 'Correct', 'Incorrecta': 'Not quite', 'No es correcto': 'Not quite', 'No es correcto. ': 'Not quite. ',
    'Puedes intentarlo otra vez o ver la respuesta.': 'Try again or see the answer.', 'Ver respuesta': 'See the answer', 'Respuesta correcta:': 'Right answer:', 'Correcta:': 'Right answer:',
    'Tu respuesta:': 'Your answer:', 'Tu respuesta': 'Your answer', 'Toca las palabras en orden': 'Touch the words in order', 'Revisa tus respuestas': 'Check your answers',
    'Resultado': 'Your score', 'correctas': 'correct', 'sin responder': 'not answered', 'Buen trabajo': 'Good work', 'Muy buen resultado': 'Great score', 'Vas por buen camino': 'You are doing well', 'Casi': 'Nearly there',
    'Dominado': 'Got it', 'Conviene repasarlo': 'Practise again', 'A repasar': 'Practise again', 'Correcto en el segundo intento': 'Correct on the second try', 'Corregida en el segundo intento': 'Correct on the second try',
    'Es práctica libre: el resultado lo ves tú y cuenta en tu progreso.': 'This is free practice: your score goes into your progress.',
    'Si terminas ahora, contarán como no acertadas.': 'If you finish now, they will count as wrong.', '¿Salir de la actividad?': 'Leave the activity?',
    '· correcta': '· correct', '· incorrecta': '· wrong', 'Reintentar': 'Try again', 'Resultado por contenido': 'Score by topic', 'Repetir la actividad': 'Do it again',
    'La corregiste en el segundo intento. Cuenta como fallo a la primera.': 'You got it right on your second try.', 'Primer intento:': 'First try:',
    'Volver a AQ Learn': 'Back to AQ Learn', 'Volver a Practice': 'Back to Practice', 'Repetir': 'Again', 'Otra vez': 'Again', 'Hecho': 'Done',
    // AQ Play: preparación
    'Biblioteca': 'Games', 'Volver a la biblioteca de AQ Play': 'Back to AQ Play', 'Cómo se juega': 'How to play', 'Ver las palabras': 'Show the words', 'Clase o individual': 'Class or on your own',
    'Toda la clase': 'Whole class', 'Individual': 'On your own', 'Configuración de la partida': 'Game settings', 'Tema': 'Topic', 'Pip te saluda': 'Pip says hello',
    'Una voz en inglés británico dice la palabra y el alumno toca el dibujo correcto. Por equipos en la pizarra o a solas en la tablet.': 'Listen to the word and touch the right picture.',
    'Parejas de cartas: dibujo con dibujo, dibujo con palabra, palabra con definición o palabra con audio.': 'Turn over the cards and find the pairs.',
    'Letras desordenadas para formar la palabra con ayuda del dibujo, del audio o de una pista.': 'Put the letters in order to make the word.',
    'Una escena ilustrada llena de objetos. Se escucha la instrucción (“Find the cat under the table”) y se toca el objeto correcto.': 'Listen and find the right thing in the big picture.',
    'Escucha la palabra en inglés (puedes repetirla las veces que quieras).': 'Listen to the word. You can hear it again as many times as you like.',
    'Toca el dibujo correcto.': 'Touch the right picture.',
    'En Classroom Mode cada equipo juega por turnos y suma un punto si acierta a la primera.': 'Get it right first time to win a star.',
    'Da la vuelta a dos cartas.': 'Turn over two cards.',
    'Si son pareja, se quedan boca arriba y el equipo repite turno.': 'If they match, they stay face up.',
    'Si no lo son, se vuelven a tapar y juega el siguiente equipo.': 'If not, they turn back over. Remember where they are!',
    'Mira el dibujo o escucha la palabra.': 'Look at the picture or listen to the word.',
    'Toca las letras en orden o escríbelas con el teclado.': 'Touch the letters in order or type them.',
    'Puedes quitar una letra tocándola otra vez.': 'Touch a letter again to take it away.',
    'Escucha la instrucción en inglés.': 'Listen to the sentence.',
    'Busca en la escena el objeto exacto: fíjate en dónde está (on, under, next to, behind…).': 'Find it in the picture. Look where it is: on, under, next to, behind…',
    'Si tocas otro, te decimos qué es y lo vuelves a intentar.': 'If you touch something else, Pip tells you what it is and you try again.',
    'Infantil y Primaria': 'Infant and Primary', 'Primaria': 'Primary', 'Infantil': 'Infant',
    // AQ Play: partida y final
    'Repetir audio': 'Listen again', 'Escuchar otra vez': 'Listen again', 'Volumen de la voz': 'Volume', 'Silenciar': 'Sound off', 'Pausa': 'Pause', 'Pantalla completa': 'Full screen',
    'Abrir en pantalla completa': 'Full screen', 'Terminar la partida': 'Stop the game', 'Controles de la partida': 'Game controls', 'Progreso': 'Progress', 'aciertos': 'stars',
    'La partida está parada. El tiempo no corre.': 'The game is paused.', 'Terminar y ver resultados': 'Stop and see my score',
    'Volver a jugar': 'Play again', 'Cambiar ajustes': 'Change settings', 'Otros juegos': 'More games', 'Guardado en tu progreso.': 'Saved in your progress.'
  };
  var RX = [
    [/^Pregunta (\d+) de (\d+)$/, 'Question $1 of $2'],
    [/^Pregunta (\d+), sin responder$/, 'Question $1, not answered'],
    [/^Pregunta (\d+), respondida$/, 'Question $1, answered'],
    [/^Pregunta (\d+)$/, 'Question $1'],
    [/^(\d+) ejercicios de nivel (.+)$/, '$1 exercises · level $2'],
    [/^(\d+) ítems$/, '$1 questions'],
    [/^(\d+) preguntas$/, '$1 questions'],
    [/^(.+) · (\d+) preguntas · (\d+) min$/, '$1 · $2 questions · $3 min'],
    [/^Te faltan (\d+)$/, '$1 to go'],
    [/^Has acertado (\d+) de (\d+) a la primera y has corregido (\d+) más en el segundo intento\. (?:Tiempo: (\d+) min\.)?(?: Es tu intento número (\d+)\.)?$/, 'You got $1 of $2 right first time and $3 more on your second try.'],
    [/^Has acertado (\d+) de (\d+) a la primera\. (?:Tiempo: (\d+) min\.)?(?: Es tu intento número (\d+)\.)?$/, 'You got $1 of $2 right first time.'],
    [/^(\d+) de 3 estrellas$/, '$1 of 3 stars'],
    [/^Guardado en tu progreso\. (\S+) lo verá en Seguimiento\.$/, 'Saved. $1 will see it too.'],
    [/^Hecho · (\d+) de (\d+)$/, 'Done: $1/$2'],
    [/^(\d+) de (\d+)$/, '$1/$2']
  ];
  function tr(s) {
    var t = s.trim(); if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(T, t)) return s.replace(t, T[t]);
    for (var i = 0; i < RX.length; i++) if (RX[i][0].test(t)) return s.replace(t, t.replace(RX[i][0], RX[i][1]));
    return null;
  }
  function fuera(el) { return !el || el.closest('.fv-demo, [class^="fv-"], [class*=" fv-"], script, style'); }
  function pasa(raiz) {
    if (!raiz || fuera(raiz.nodeType === 1 ? raiz : raiz.parentElement)) return;
    if (raiz.nodeType === 3) { var n = tr(raiz.nodeValue); if (n !== null && n !== raiz.nodeValue) raiz.nodeValue = n; return; }
    if (raiz.nodeType !== 1) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), x, l = [];
    while ((x = w.nextNode())) l.push(x);
    l.forEach(function (t) { if (fuera(t.parentElement)) return; var n = tr(t.nodeValue); if (n !== null && n !== t.nodeValue) t.nodeValue = n; });
    [raiz].concat([].slice.call(raiz.querySelectorAll('[aria-label],[title],[placeholder]'))).forEach(function (el) {
      if (fuera(el)) return;
      ['aria-label', 'title', 'placeholder'].forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v) { var n = tr(v); if (n !== null && n !== v) el.setAttribute(a, n); } });
    });
  }
  var mo = new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') pasa(m.target); else m.addedNodes.forEach(pasa); }); });
  function arranca() { pasa(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.body) arranca(); else document.addEventListener('DOMContentLoaded', arranca);
})();
