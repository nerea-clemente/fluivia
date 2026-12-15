/* Demo · Entrenador personal y nutricionista (ejemplo ficticio) */
(window.DEMO_SECTORES = window.DEMO_SECTORES || []).push({
  id: "entrenador",
  etiqueta: "Entrenador o nutricionista",
  tipo: "Entrenamiento personal y nutrición",
  negocio: "Estudio Pulso",
  lema: "Entrenamiento personal y nutrición, en el estudio y online",
  cliente: "Cliente",
  software: { actual: "tus hojas de cálculo, los PDF y WhatsApp", medida: "una app con tu nombre para los planes y el seguimiento de cada cliente" },
  marca: {
    m1: "#E4572E", m1t: "#FFFFFF", m2: "#FFE1D6", m2t: "#6B2412", suave: "#FFF4EF", tinta: "#2E1A14",
    fuente: "'Outfit', 'Segoe UI', sans-serif", radio: "14px",
    logo: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#E4572E"/><path d="M7 21h6l3-7 5 14 4-10 2 3h6" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  panel: ["Clientes", "Entrenos", "Nutrición", "Revisiones", "Altas"],
  situacion: "Lucía es entrenadora personal y Álex, nutricionista. Llevan unos 45 clientes entre el estudio y online. Los planes van en PDF, los pesos se apuntan en las notas del móvil y las dudas llegan por WhatsApp a cualquier hora.",
  dolores: [
    ["Planes en PDF que nadie vuelve a abrir", "Cada cambio es un PDF nuevo, y el cliente acaba entrenando con el de hace tres semanas."],
    ["No sabes qué ha hecho cada cliente", "Los pesos, las series y las comidas se quedan en su libreta. Te enteras en la revisión, si se acuerda."],
    ["WhatsApp a todas horas", "Fotos de platos, dudas sobre un ejercicio y cambios de hora, todo mezclado en el mismo chat."],
    ["Clientes que se enfrían sin avisar", "Dejan de entrenar una semana, luego dos, y cuando te das cuenta ya se han dado de baja."]
  ],
  casos: [
    {
      id: "entrenos",
      montaje: { plazo: "3 semanas", con: "Tu biblioteca de ejercicios con vídeo y una app web para el cliente, sin descargas" },
      nav: "Entrenos y pesos",
      titulo: "El entreno del día en el móvil, con los pesos apuntados",
      hoy: "Lucía manda la rutina en PDF. Sara apunta los pesos en las notas del móvil y Lucía solo sabe cómo va cuando se ven.",
      con: "Sara abre el entreno del día con el vídeo de cada ejercicio, apunta lo que levanta en cada serie y deja un comentario si algo no va bien. Lucía lo ve en su panel y cambia el plan desde ahí.",
      pasos: [
        { quien: "cliente", nombre: "Sara, clienta", t: "Sara abre el entreno de hoy", d: "Lunes, pierna. Cuatro ejercicios con su vídeo, las series y el peso que le toca según lo que hizo la semana pasada.", boton: "Empezar el entreno" },
        { quien: "cliente", nombre: "Sara, clienta", t: "Apunta lo que levanta en cada serie", d: "Sentadilla con 42,5 kg: hace 8, 8 y 7 repeticiones. Lo apunta entre serie y serie, con dos toques.", boton: "Guardar las series" },
        { quien: "cliente", nombre: "Sara, clienta", t: "Le deja un comentario a Lucía", d: "En la última serie le ha molestado la rodilla izquierda. Lo escribe al terminar y le llega a Lucía junto con el entreno.", boton: "Enviar a Lucía" },
        { quien: "equipo", nombre: "Lucía, entrenadora", t: "Lucía ve cómo va y cambia el plan", d: "Ve que Sara ha subido 7,5 kg en sentadilla en un mes y lee lo de la rodilla. Esta semana la cambia por prensa, y Sara lo tiene en el móvil al momento.", boton: "Ver el resultado" }
      ],
      final: { antes: "Rutinas en PDF, pesos apuntados en cualquier sitio y molestias de las que Lucía se entera tarde.", ahora: "Sara sabe qué le toca cada día y Lucía ve lo que hace cada cliente sin tener que preguntarlo." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var t1 = ["#FFD9CC", "#E4572E"], t2 = ["#D9E7F5", "#4A78A8"], t3 = ["#F3E3C9", "#B9874A"], t4 = ["#E1EFE4", "#4E8A5C"];
        var hoy = function (estadoSara) {
          return u.tabla(["Cliente", "Entreno de hoy", "Estado"], [
            ["Sara Gómez", "Pierna · semana 5", estadoSara],
            ["Jorge Pardo", "Torso · semana 2", u.chip("Hecho", "ok")],
            ["Nuria Vidal", "Pierna · semana 7", u.chip("Sin empezar", "info")]
          ], ["is-resaltada"]);
        };
        var kp = u.kpis([["45", "clientes"], ["31", "entrenos hechos esta semana"]]);

        var feed = function (lista) { return kp + u.actividad(lista); };
        if (x.p === 0) {
          movil = u.movil({ quien: "Móvil de Sara", hora: "18:05", titulo: "Lunes · Pierna", cuerpo:
            u.semana(["L", "M", "X", "J", "V", "S", "D"], [14, 15, 16, 17, 18, 19, 20], 0, [0, 2, 4]) +
            u.destacado({ tono: t1, dur: "50 min", kicker: "Hoy · semana 5 de 8", titulo: "Pierna y glúteo", meta: "4 ejercicios · 50 min" }) +
            u.video("Sentadilla", "3 × 8 · 42,5 kg", t1) +
            u.video("Peso muerto rumano", "3 × 10 · 30 kg", t2) +
            u.btn("Empezar el entreno", true, "ancho")
          });
          cuerpo = kp + hoy(u.chip("Sin empezar", "info"));
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Móvil de Sara", hora: "18:21", titulo: "Sentadilla · 1 de 4", cuerpo:
            u.video("Sentadilla", "Baja hasta que el muslo quede paralelo al suelo", t1) +
            u.series([
              ["1", "40 × 8", "42,5", "8", true],
              ["2", "40 × 8", "42,5", "8", true],
              ["3", "40 × 8", "42,5", "7", false, " anim"]
            ], ["Serie", "Anterior", "Kg", "Reps"]) +
            '<p class="tenue">' + "Descanso antes del siguiente ejercicio: 2 minutos." + "</p>" +
            u.btn("Guardar las series", true, "ancho")
          });
          cuerpo = feed([
            ["Sara Gómez", "está entrenando", "Sentadilla · serie 3 de 3 · 42,5 kg", u.chip("En directo", "pend"), "ahora", " is-resaltada anim"],
            ["Jorge Pardo", "ha terminado Torso", "5 de 5 ejercicios · 48 min", u.chip("Hecho", "ok"), "17:40"],
            ["Nuria Vidal", "todavía no ha empezado", "Pierna · semana 7", u.chip("Sin empezar", "info")]
          ]);
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Móvil de Sara", hora: "18:58", titulo: "Entreno terminado", cuerpo:
            '<div class="anim">' + u.datos([["Ejercicios", "4 de 4", "Todo hecho", "ok"], ["Duración", "52 min"]]) + "</div>" +
            u.escala(10, 8, "¿Cómo de duro ha sido? (0 a 10)") +
            u.campos([["Para Lucía", "En la última serie de sentadilla me ha molestado la rodilla izquierda, por la parte de dentro."]]) +
            u.btn("Enviar a Lucía", true, "ancho")
          });
          cuerpo = feed([
            ["Sara Gómez", "te ha dejado un comentario", "“Me ha molestado la rodilla izquierda en la última serie de sentadilla.”" + '<span class="fila">' + u.btn("Cambiar su entreno", false) + u.btn("Responder", false, "sec") + "</span>", u.chip("Comentario", "alerta"), "ahora", " is-resaltada anim anim-2"],
            ["Sara Gómez", "ha terminado Pierna y glúteo", "4 de 4 ejercicios · 52 min", u.chip("Hecho", "ok"), "18:58"],
            ["Jorge Pardo", "ha terminado Torso", "5 de 5 ejercicios · 48 min", u.chip("Hecho", "ok"), "17:40"]
          ]);
        } else {
          movil = u.movil({ quien: "Móvil de Sara", hora: "20:10", titulo: "Tu plan", tab: 1, cuerpo:
            '<div class="caja caja-suave anim"><h5>' + u.icono("persona") + "Lucía ha cambiado tu entreno del jueves</h5><p>Cambiamos la sentadilla por prensa esta semana, para no cargar la rodilla mientras vemos qué es. El jueves me cuentas cómo va.</p></div>" +
            u.video("Prensa de piernas", "3 × 10 · 60 kg", t1, u.chip("Nuevo", "marca")) +
            u.video("Peso muerto rumano", "3 × 10 · 30 kg", t2) +
            u.video("Puente de glúteo", "3 × 12", t3)
          });
          cuerpo = '<div class="entre"><strong>Sara Gómez · tonificar y ganar fuerza</strong>' + u.chip("Semana 5 de 8", "info") + "</div>" +
            '<div class="dos">' +
              u.grafico([35, 37.5, 40, 42.5], ["Sem. 2", "Sem. 3", "Sem. 4", "Sem. 5"], "Sentadilla (kg)", [30, 45]) +
              '<div class="caja caja-alerta"><h5>Comentario del lunes</h5><p>Molestia en la rodilla izquierda, por dentro, en la última serie.</p></div>' +
            "</div>" +
            u.check([["Jueves: sentadilla cambiada por prensa de piernas", "ok", "Sara ya lo tiene en su app", " anim"], ["Preguntarle por la rodilla el jueves", "pend"]]) +
            '<div class="fila">' + u.btn("Escribir a Sara", false) + u.btn("Ver su historial", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Ordenador de Lucía", seccion: "Entrenos", cuerpo: cuerpo });
      }
    },

    {
      id: "nutricion",
      montaje: { plazo: "2 a 3 semanas", con: "Tus menús y recetas, y una app web para el cliente" },
      nav: "Plan de comidas",
      titulo: "El plan de comidas y lo que come el cliente, en la misma app",
      hoy: "Álex hace un menú en PDF para cada cliente. Las dudas llegan por WhatsApp con fotos de platos, y el peso lo ve una vez al mes, en la consulta.",
      con: "Jorge ve qué le toca comer hoy, con otras opciones si no tiene algo a mano, y marca lo que ha comido. Álex ve cómo lo lleva cada cliente y cambia el menú sin rehacer el PDF.",
      pasos: [
        { quien: "cliente", nombre: "Jorge, cliente", t: "Jorge mira qué le toca comer hoy", d: "Su menú del martes: desayuno, comida, merienda y cena. No tiene salmón para la cena, así que mira qué otras opciones tiene.", boton: "Cambiar la cena" },
        { quien: "cliente", nombre: "Jorge, cliente", t: "Cambia la cena y marca el día", d: "Elige merluza con patata, una de las opciones que Álex ha dejado preparadas. Marca lo que ha comido y añade una foto de la comida.", boton: "Marcar el día" },
        { quien: "auto", t: "Las dudas sencillas se contestan con su plan", d: "Jorge pregunta si puede cambiar el arroz por pasta y le contestan con las cantidades de su plan. Lo que no está en el plan se lo pasa a Álex.", boton: "Ver el panel de Álex" },
        { quien: "equipo", nombre: "Álex, nutricionista", t: "Álex ve cómo lo lleva cada uno", d: "Qué días ha seguido el plan cada cliente y quién lleva días sin marcar nada. A Jorge le sube el arroz los días de entreno con dos cambios.", boton: "Ver el resultado" }
      ],
      final: { antes: "Un PDF por cliente, fotos de platos perdidas en WhatsApp y el peso una vez al mes.", ahora: "Cada cliente sabe qué comer y Álex ve quién lo está llevando bien y a quién tiene que ayudar." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var lista = function (filaJorge, resaltar) {
          return u.tabla(["Cliente", "Objetivo", "Esta semana", "Estado"], [
            filaJorge,
            ["Marta Ríos", "Perder grasa", "2 de 7 días", u.chip("4 días sin marcar", "alerta")],
            ["Iker Sanz", "Rendimiento", "5 de 7 días", u.chip("Bien", "ok")]
          ], [resaltar ? "is-resaltada" : ""]);
        };
        var kp = u.kpis([["28", "clientes con plan"], ["79 %", "comidas marcadas esta semana"]]);
        var cena = x.p === 0 ? ["21:00", "<strong>Cena</strong><small>Salmón al horno con verduras</small>"] : ["21:00", "<strong>Cena</strong><small>Merluza con patata y ensalada</small>", "nueva", x.n(1)];

        if (x.p === 0) {
          movil = u.movil({ quien: "Móvil de Jorge", hora: "19:40", titulo: "Mi plan · martes", tab: 1, cuerpo:
            '<div class="entre"><strong>Día de entreno</strong>' + u.chip("Ganar músculo", "marca") + "</div>" +
            u.agenda([
              ["8:00", "<strong>Desayuno</strong><small>Tostadas con aceite y tomate, café con leche</small>"],
              ["14:00", "<strong>Comida</strong><small>Arroz con pollo y verduras, y una fruta</small>"],
              ["18:00", "<strong>Merienda</strong><small>Yogur natural con nueces</small>"],
              cena
            ]) +
            u.btn("Cambiar la cena", true, "sec")
          });
          cuerpo = kp + lista(["Jorge Pardo", "Ganar músculo", "2 de 2 días", u.chip("Bien", "ok")]);
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Móvil de Jorge", hora: "19:42", titulo: "Mi plan · martes", tab: 1, cuerpo:
            '<div class="caja caja-suave"><h5>Otras cenas de tu plan</h5>' +
              u.opc(["Merluza con patata", "Tortilla de dos huevos y ensalada", "Pollo a la plancha con arroz"], 0) +
              '<p class="tenue">Las tres tienen más o menos la misma proteína.</p></div>' +
            u.check([
              ["Desayuno", "ok"],
              ["Comida", "ok", "Foto añadida"],
              ["Merienda", "ok"],
              ["Cena: merluza con patata", "pend", "Por marcar", " anim"]
            ]) +
            u.btn("Marcar el día", true, "ancho")
          });
          cuerpo = kp + lista(["Jorge Pardo", "Ganar músculo", "2 de 2 días", u.chip("Ha cambiado la cena", "info")], true);
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Móvil de Jorge", hora: "21:30", titulo: "Dudas sobre tu plan", tab: 2, cuerpo:
            u.yo("¿Puedo cambiar el arroz de mañana por pasta?", "21:30") +
            u.ellos("Sí. En lugar de 80 g de arroz, 80 g de pasta, pesada en crudo. Lo demás, igual.", "21:30", x.n(2)) +
            u.yo("¿Y una cerveza el sábado?", "21:31", x.n(2)) +
            u.ellos("Eso no está en tu plan, así que se lo paso a Álex. Te contesta él, normalmente el mismo día.", "21:31", x.n(2))
          });
          cuerpo = '<div class="anim">' + u.kpis([["14", "dudas esta semana"], ["11", "contestadas con el plan", "ok"], ["3", "para Álex", "pend"]]) + "</div>" +
            u.tabla(["Cliente", "Duda", "Estado"], [
              ["Jorge Pardo", "¿Una cerveza el sábado?", u.chip("Para Álex", "pend")],
              ["Jorge Pardo", "¿Arroz o pasta mañana?", u.chip("Contestada con su plan", "ok")],
              ["Marta Ríos", "¿Cuánta avena en el desayuno?", u.chip("Contestada con su plan", "ok")]
            ], ["is-resaltada"]);
        } else {
          movil = u.movil({ quien: "Móvil de Jorge", hora: "10:15", titulo: "Mi plan", tab: 1, cuerpo:
            '<div class="caja caja-suave anim"><h5>' + u.icono("persona") + "Álex ha cambiado tu plan</h5><p>Los días de entreno (lunes, miércoles y viernes) sube el arroz de la comida a 100 g y añade un plátano en la merienda.</p></div>" +
            '<div class="caja anim anim-2"><h5>Sobre la cerveza del sábado</h5><p>Una, sin problema. Mejor con la cena, y ese día la merienda sin nueces.</p></div>'
          });
          cuerpo = '<div class="entre"><strong>Jorge Pardo · ganar músculo</strong>' + u.chip("Semana 4", "info") + "</div>" +
            u.grafico([72.1, 72.4, 72.9, 73.3], ["Sem. 1", "Sem. 2", "Sem. 3", "Sem. 4"], "Peso de Jorge (kg)", [71, 74]) +
            lista(["Jorge Pardo", "Ganar músculo", "6 de 7 días", u.chip("Bien", "ok")]) +
            '<div class="caja caja-ia anim anim-2"><h5>Para Álex</h5><p>Marta lleva 4 días sin marcar nada. La semana pasada le pasó lo mismo y luego lo retomó con un mensaje.</p></div>' +
            '<div class="fila">' + u.btn("Escribir a Marta", false) + u.btn("Ver todos los planes", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Ordenador de Álex", seccion: "Nutrición", cuerpo: cuerpo });
      }
    },

    {
      id: "revisiones",
      montaje: { plazo: "1 a 2 semanas", con: "Tu formulario de revisión y WhatsApp Business" },
      nav: "Revisión semanal",
      titulo: "La revisión de cada semana, sin perseguir a nadie",
      hoy: "Cada domingo, Lucía y Álex escriben a cada cliente para preguntarle el peso y cómo le ha ido la semana. La mitad contesta el martes, y algunos nunca.",
      con: "El domingo a cada cliente le llega su revisión: peso, medidas, cómo se ha sentido y fotos si quiere. A quien no contesta se le recuerda solo, y el lunes el equipo tiene todas las respuestas juntas.",
      pasos: [
        { quien: "auto", t: "El domingo llega la revisión", d: "A las 10:00, por WhatsApp. Son cinco preguntas que se contestan en dos minutos.", boton: "Abrir la revisión" },
        { quien: "cliente", nombre: "Nuria, clienta", t: "Nuria la rellena desde el sofá", d: "Peso, cintura, cómo ha dormido, cuánta energía ha tenido y un comentario. Las fotos de progreso son opcionales y solo las ve su entrenadora.", boton: "Enviar la revisión" },
        { quien: "auto", t: "A quien no contesta se le recuerda", d: "El lunes a las 9:00, Pablo todavía no la ha mandado. Le llega un recordatorio corto y contesta que esta semana no ha podido entrenar.", boton: "Ver el panel" },
        { quien: "equipo", nombre: "Lucía, entrenadora", t: "El lunes, todas las revisiones juntas", d: "Quién ha mejorado, quién se ha estancado y quién lleva dos semanas sin entrenar. Lucía empieza por quien más lo necesita.", boton: "Ver el resultado" }
      ],
      final: { antes: "Mensajes uno a uno cada domingo y revisiones que llegan a medias o no llegan.", ahora: "Las revisiones llegan solas y el lunes el equipo sabe a quién tiene que llamar." },
      escena: function (x) {
        var u = UI, movil;
        var fila = function (nombre, semana, estado) { return [nombre, semana, estado]; };
        var contestadas = [0, 29, 41, 41][x.p];

        if (x.p === 0) {
          movil = u.movil({ quien: "Móvil de Nuria", app: "wa", hora: "10:00", cuerpo:
            u.fecha("Domingo") +
            u.ellos("Hola, Nuria. Toca la revisión de la <strong>semana 7</strong>. Son cinco preguntas y te llevan dos minutos.", "10:00", x.n(0)) +
            u.respuestas(["Abrir la revisión"], 0)
          });
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Móvil de Nuria", hora: "10:04", titulo: "Revisión · semana 7", cuerpo:
            u.campos([
              ["Peso (kg)", "64,2"],
              ["Cintura (cm)", "71"],
              ["¿Cómo has dormido?", u.opc(["Mal", "Normal", "Bien"], 2)]
            ]) +
            u.escala(10, 8, "Energía esta semana (0 a 10)") +
            u.campos([["Comentario", "Los fines de semana me cuesta llegar a la proteína."], ["Fotos de progreso", '<span class="tenue">Opcional</span>']]) +
            u.btn("Enviar la revisión", true, "ancho")
          });
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Móvil de Pablo", app: "wa", hora: "9:00", cuerpo:
            u.fecha("Domingo") +
            u.ellos("Hola, Pablo. Toca la revisión de la <strong>semana 3</strong>. Son cinco preguntas y te llevan dos minutos.", "10:00") +
            u.fecha("Lunes") +
            u.ellos("Pablo, te falta la revisión de esta semana. ¿Te la vuelvo a pasar?", "9:00", x.n(2)) +
            u.respuestas(["Rellenarla ahora", "Esta semana no he podido entrenar"], null, 1) +
            u.ellos("Gracias por decirlo. Se lo pasamos a Lucía para que lo hable contigo.", "9:02", x.n(2))
          });
        } else {
          movil = "";
        }

        var cuerpo;
        if (x.p < 3) {
          cuerpo = u.kpis([["45", "revisiones enviadas"], [String(contestadas), "contestadas", contestadas ? "ok" : ""]]) +
            u.tabla(["Cliente", "Revisión", "Estado"], [
              fila("Nuria Vidal", "Semana 7", x.p >= 1 ? u.chip("Contestada", "ok") : u.chip("Enviada", "info")),
              fila("Pablo Ruiz", "Semana 3", x.p >= 2 ? u.chip("No ha podido entrenar", "alerta") : u.chip("Enviada", "info")),
              fila("Jorge Pardo", "Semana 4", x.p >= 1 ? u.chip("Contestada", "ok") : u.chip("Enviada", "info"))
            ], [x.p === 1 ? "is-resaltada" : "", x.p === 2 ? "is-resaltada" : ""]);
        } else {
          cuerpo = '<div class="anim">' + u.kpis([["12", "han mejorado", "ok"], ["25", "siguen igual"], ["4", "necesitan una llamada", "alerta"]]) + "</div>" +
            u.tabla(["Cliente", "Esta semana", "Ojo con", "Estado"], [
              ["Nuria Vidal", "−0,4 kg · energía 8", "Proteína el fin de semana", u.chip("Va bien", "ok")],
              ["Jorge Pardo", "+0,4 kg (quiere subir)", "—", u.chip("Va bien", "ok")],
              ["Carmen Soto", "Mismo peso 3 semanas", "Se ha estancado", u.chip("Revisar el plan", "pend")],
              ["Pablo Ruiz", "Sin entrenar", "2 semanas sin entrenar", u.chip("Llamar", "alerta")]
            ], ["", "", "", "is-resaltada"]) +
            '<div class="caja caja-ia anim anim-2"><h5>Para hoy</h5><p>Llama a Pablo y a Rubén, que llevan dos semanas sin entrenar. Carmen lleva tres semanas con el mismo peso: quizá toca cambiarle el plan.</p></div>' +
            '<div class="fila">' + u.btn("Llamar a Pablo", false) + u.btn("Ver todas las revisiones", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Ordenador de Lucía", seccion: "Revisiones", cuerpo: cuerpo });
      }
    },

    {
      id: "altas",
      montaje: { plazo: "2 semanas", con: "Tu cuestionario inicial, WhatsApp Business y la app" },
      nav: "Clientes nuevos",
      titulo: "Clientes nuevos con la ficha hecha antes de empezar",
      hoy: "Las consultas llegan por Instagram y WhatsApp. Lucía contesta lo mismo cada vez y el cuestionario inicial se rellena en la primera sesión.",
      con: "Quien pregunta recibe la información al momento y un cuestionario con su objetivo, lesiones, horarios y alergias. Lucía y Álex llegan a la primera sesión sabiendo con quién van a trabajar.",
      pasos: [
        { quien: "cliente", nombre: "Rubén, 34 años", t: "Rubén pregunta un domingo por la noche", d: "Quiere ponerse en forma y no sabe si le va mejor entrenar en el estudio u online. Escribe por WhatsApp a las 22:40.", boton: "Enviar" },
        { quien: "auto", t: "Le contestan con lo que necesita saber", d: "Cómo funciona en el estudio y online, y cuál es el siguiente paso. Lo que no sabe contestar se lo pasa al equipo.", boton: "Quiero empezar" },
        { quien: "cliente", nombre: "Rubén, 34 años", t: "Rellena el cuestionario inicial", d: "Su objetivo, cuántos días puede entrenar, una lesión de hombro de hace dos años y que no tolera la lactosa. Elige día para la primera sesión.", boton: "Enviar el cuestionario" },
        { quien: "equipo", nombre: "Lucía, entrenadora", t: "El lunes, Lucía solo prepara la sesión", d: "La ficha de Rubén está completa. Álex ya sabe lo de la lactosa y Lucía tiene en cuenta el hombro al preparar el primer entreno.", boton: "Ver el resultado" }
      ],
      final: { antes: "Las mismas respuestas por WhatsApp y la primera sesión rellenando papeles.", ahora: "Los clientes nuevos llegan con la ficha hecha y la primera sesión se usa para entrenar." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var pregunta = u.fecha("Domingo") + u.yo("Hola, quiero empezar a entrenar, pero no sé si me va mejor en el estudio u online. ¿Cómo funciona?", "22:40");
        var info = u.ellos("Hola, Rubén. Hay dos formas:<br><br><strong>En el estudio:</strong> entrenas con Lucía en sesiones de una hora, de lunes a sábado.<br><strong>Online:</strong> tienes tu plan en la app, con el vídeo de cada ejercicio y una revisión cada semana.<br><br>En las dos, Álex te puede preparar también el plan de comidas. ¿Empezamos con un cuestionario corto?", "22:40", x.n(1));
        var consultas = function (estadoRuben) {
          return u.tabla(["Persona", "Llegó por", "Estado"], [
            ["Rubén Ortega", "WhatsApp · domingo 22:40", estadoRuben],
            ["Elena Marín", "Instagram", u.chip("Cuestionario enviado", "pend")],
            ["Tomás Gil", "Web", u.chip("Primera sesión el jueves", "ok")]
          ], ["is-resaltada"]);
        };

        if (x.p === 0) {
          movil = u.movil({ quien: "Móvil de Rubén", app: "wa", hora: "22:40", cuerpo: pregunta });
          cuerpo = consultas(u.chip("Consulta nueva", "info"));
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Móvil de Rubén", app: "wa", hora: "22:41", cuerpo: pregunta + info + u.respuestas(["Quiero empezar", "Tengo otra pregunta"], 0) });
          cuerpo = consultas(u.chip("Contestada sola", "ok"));
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Móvil de Rubén", hora: "22:46", titulo: "Cuestionario inicial", cuerpo:
            u.campos([
              ["Objetivo", u.opc(["Perder grasa", "Ganar músculo", "Ponerme en forma"], 2)],
              ["Días a la semana", u.opc(["2", "3", "4"], 1)],
              ["Dónde", u.opc(["En el estudio", "Online"], 0)],
              ["Lesiones o molestias", "Hombro derecho, hace dos años"],
              ["Alergias o intolerancias", "Lactosa"],
              ["Primera sesión", u.opc(["J 8 · 18:00", "S 10 · 10:00"], 0)]
            ]) +
            u.btn("Enviar el cuestionario", true, "ancho")
          });
          cuerpo = consultas(u.chip("Rellenando el cuestionario", "pend"));
        } else {
          movil = u.movil({ quien: "Móvil de Rubén", app: "wa", hora: "22:47", cuerpo:
            pregunta + info + u.respuestas(["Quiero empezar", "Tengo otra pregunta"], null, 0) +
            u.ellos("Listo, Rubén. Te esperamos el <strong>jueves 8 a las 18:00</strong> en el estudio. Trae ropa cómoda y agua. Lucía ya ha leído tu cuestionario.", "22:47", x.n(3))
          });
          cuerpo = '<div class="caja caja-suave anim"><div class="entre"><strong>Rubén Ortega</strong>' + u.chip("Nuevo", "marca") + "</div>" +
              u.ficha([["Objetivo", "Ponerse en forma · 3 días a la semana"], ["Dónde", "En el estudio, con Lucía"], ["Primera sesión", "Jueves 8 a las 18:00"], ["Ojo con", "Hombro derecho · no tolera la lactosa"]]) + "</div>" +
            '<div class="caja caja-ia anim anim-2"><h5>Para el equipo</h5><p>Lucía: en la primera sesión, nada de press por encima de la cabeza hasta ver el hombro. Álex: plan sin lactosa.</p></div>' +
            '<div class="fila">' + u.btn("Preparar el primer entreno", false) + u.btn("Ver la ficha", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Ordenador de Lucía", seccion: "Altas", cuerpo: cuerpo });
      }
    }
  ]
});
