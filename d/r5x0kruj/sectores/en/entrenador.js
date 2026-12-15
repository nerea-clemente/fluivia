/* Demo · Personal trainer and nutritionist (fictional example) · English */
(window.DEMO_SECTORES = window.DEMO_SECTORES || []).push({
  id: "entrenador",
  etiqueta: "Personal trainer or nutritionist",
  tipo: "Personal training and nutrition",
  negocio: "Pulse Studio",
  lema: "Personal training and nutrition, in the studio and online",
  cliente: "Client",
  software: { actual: "your spreadsheets, PDFs and WhatsApp", medida: "an app with your name for plans and client check-ins" },
  marca: {
    m1: "#E4572E", m1t: "#FFFFFF", m2: "#FFE1D6", m2t: "#6B2412", suave: "#FFF4EF", tinta: "#2E1A14",
    fuente: "'Outfit', 'Segoe UI', sans-serif", radio: "14px",
    logo: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#E4572E"/><path d="M7 21h6l3-7 5 14 4-10 2 3h6" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  panel: ["Clients", "Workouts", "Nutrition", "Check-ins", "New clients"],
  situacion: "Hannah is a personal trainer and Alex is a nutritionist. Between the studio and online they have about 45 clients. Plans go out as PDFs, weights end up in phone notes and questions arrive on WhatsApp at any hour.",
  dolores: [
    ["PDF plans nobody opens again", "Every change is a new PDF, and the client ends up training with the one from three weeks ago."],
    ["You don’t know what each client has done", "Weights, sets and meals stay in their notebook. You find out at the check-in, if they remember."],
    ["WhatsApp at all hours", "Photos of meals, questions about an exercise and rescheduling, all mixed up in the same chat."],
    ["Clients who drift away without a word", "They skip a week, then two, and by the time you notice they’ve cancelled."]
  ],
  casos: [
    {
      id: "entrenos",
      montaje: { plazo: "3 semanas", con: "Your exercise library with videos and a web app for clients, nothing to download" },
      nav: "Workouts and weights",
      titulo: "Today’s workout on the phone, with the weights logged",
      hoy: "Hannah sends the programme as a PDF. Sarah logs her weights in her phone notes, and Hannah only knows how it’s going when they meet.",
      con: "Sarah opens today’s workout with a video for each exercise, logs what she lifts in every set and leaves a comment if something doesn’t feel right. Hannah sees it all on her dashboard and changes the plan from there.",
      pasos: [
        { quien: "cliente", nombre: "Sarah, client", t: "Sarah opens today’s workout", d: "Monday, legs. Four exercises, each with a video, the sets and the weight to use based on what she did last week.", boton: "Start the workout" },
        { quien: "cliente", nombre: "Sarah, client", t: "She logs what she lifts in each set", d: "Squats at 42.5 kg: 8, 8 and 7 reps. She logs them between sets with two taps.", boton: "Save the sets" },
        { quien: "cliente", nombre: "Sarah, client", t: "She leaves Hannah a comment", d: "Her left knee bothered her on the last set. She writes it down at the end and Hannah gets it with the workout.", boton: "Send to Hannah" },
        { quien: "equipo", nombre: "Hannah, trainer", t: "Hannah sees how it’s going and adjusts the plan", d: "She sees Sarah’s squat has gone up 7.5 kg in a month and reads about the knee. This week she swaps squats for leg press, and Sarah has it on her phone straight away.", boton: "See the result" }
      ],
      final: { antes: "PDF programmes, weights written down anywhere and niggles Hannah hears about too late.", ahora: "Sarah knows what to do each day and Hannah sees what every client does without having to ask." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var t1 = ["#FFD9CC", "#E4572E"], t2 = ["#D9E7F5", "#4A78A8"], t3 = ["#F3E3C9", "#B9874A"], t4 = ["#E1EFE4", "#4E8A5C"];
        var hoy = function (estadoSara) {
          return u.tabla(["Client", "Today’s workout", "Status"], [
            ["Sarah Green", "Legs · week 5", estadoSara],
            ["Josh Parker", "Upper body · week 2", u.chip("Done", "ok")],
            ["Nora Vaughan", "Legs · week 7", u.chip("Not started", "info")]
          ], ["is-resaltada"]);
        };
        var kp = u.kpis([["45", "clients"], ["31", "workouts done this week"]]);

        var feed = function (lista) { return kp + u.actividad(lista); };
        if (x.p === 0) {
          movil = u.movil({ quien: "Sarah’s phone", hora: "18:05", titulo: "Monday · Legs", cuerpo:
            u.semana(["M", "T", "W", "T", "F", "S", "S"], [14, 15, 16, 17, 18, 19, 20], 0, [0, 2, 4]) +
            u.destacado({ tono: t1, dur: "50 min", kicker: "Today · week 5 of 8", titulo: "Legs and glutes", meta: "4 exercises · 50 min" }) +
            u.video("Squat", "3 × 8 · 42.5 kg", t1) +
            u.video("Romanian deadlift", "3 × 10 · 30 kg", t2) +
            u.btn("Start the workout", true, "ancho")
          });
          cuerpo = kp + hoy(u.chip("Not started", "info"));
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Sarah’s phone", hora: "18:21", titulo: "Squat · 1 of 4", cuerpo:
            u.video("Squat", "Go down until your thighs are parallel to the floor", t1) +
            u.series([
              ["1", "40 × 8", "42.5", "8", true],
              ["2", "40 × 8", "42.5", "8", true],
              ["3", "40 × 8", "42.5", "7", false, " anim"]
            ], ["Set", "Previous", "Kg", "Reps"]) +
            '<p class="tenue">' + "Rest before the next exercise: 2 minutes." + "</p>" +
            u.btn("Save the sets", true, "ancho")
          });
          cuerpo = feed([
            ["Sarah Green", "is training now", "Squat · set 3 of 3 · 42.5 kg", u.chip("Live", "pend"), "now", " is-resaltada anim"],
            ["Josh Parker", "finished Upper body", "5 of 5 exercises · 48 min", u.chip("Done", "ok"), "17:40"],
            ["Nora Vaughan", "hasn’t started yet", "Legs · week 7", u.chip("Not started", "info")]
          ]);
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Sarah’s phone", hora: "18:58", titulo: "Workout done", cuerpo:
            '<div class="anim">' + u.datos([["Exercises", "4 of 4", "All done", "ok"], ["Duration", "52 min"]]) + "</div>" +
            u.escala(10, 8, "How hard was it? (0 to 10)") +
            u.campos([["For Hannah", "My left knee hurt a bit on the last set of squats, on the inside."]]) +
            u.btn("Send to Hannah", true, "ancho")
          });
          cuerpo = feed([
            ["Sarah Green", "left you a comment", "“My left knee hurt a bit on the last set of squats.”" + '<span class="fila">' + u.btn("Change her workout", false) + u.btn("Reply", false, "sec") + "</span>", u.chip("Comment", "alerta"), "now", " is-resaltada anim anim-2"],
            ["Sarah Green", "finished Legs and glutes", "4 of 4 exercises · 52 min", u.chip("Done", "ok"), "18:58"],
            ["Josh Parker", "finished Upper body", "5 of 5 exercises · 48 min", u.chip("Done", "ok"), "17:40"]
          ]);
        } else {
          movil = u.movil({ quien: "Sarah’s phone", hora: "20:10", titulo: "Your plan", tab: 1, cuerpo:
            '<div class="caja caja-suave anim"><h5>' + u.icono("persona") + "Hannah has changed Thursday’s workout</h5><p>This week we’ll swap squats for leg press, so your knee gets a break while we work out what it is. Tell me how it feels on Thursday.</p></div>" +
            u.video("Leg press", "3 × 10 · 60 kg", t1, u.chip("New", "marca")) +
            u.video("Romanian deadlift", "3 × 10 · 30 kg", t2) +
            u.video("Glute bridge", "3 × 12", t3)
          });
          cuerpo = '<div class="entre"><strong>Sarah Green · tone up and get stronger</strong>' + u.chip("Week 5 of 8", "info") + "</div>" +
            '<div class="dos">' +
              u.grafico([35, 37.5, 40, 42.5], ["Wk 2", "Wk 3", "Wk 4", "Wk 5"], "Squat (kg)", [30, 45]) +
              '<div class="caja caja-alerta"><h5>Monday’s comment</h5><p>Left knee, inside, on the last set.</p></div>' +
            "</div>" +
            u.check([["Thursday: squats swapped for leg press", "ok", "Sarah already has it in her app", " anim"], ["Ask about the knee on Thursday", "pend"]]) +
            '<div class="fila">' + u.btn("Message Sarah", false) + u.btn("See her history", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Hannah’s computer", seccion: "Workouts", cuerpo: cuerpo });
      }
    },

    {
      id: "nutricion",
      montaje: { plazo: "2 a 3 semanas", con: "Your menus and recipes, and a web app for clients" },
      nav: "Meal plan",
      titulo: "The meal plan and what the client eats, in the same app",
      hoy: "Alex makes a PDF meal plan for each client. Questions arrive on WhatsApp with photos of meals, and he sees the client’s weight once a month, at the appointment.",
      con: "Josh sees what to eat today, with alternatives if he’s missing something, and ticks off what he’s eaten. Alex sees how each client is doing and changes the plan without redoing the PDF.",
      pasos: [
        { quien: "cliente", nombre: "Josh, client", t: "Josh checks what to eat today", d: "His Tuesday plan: breakfast, lunch, snack and dinner. He has no salmon for dinner, so he looks at the other options.", boton: "Change dinner" },
        { quien: "cliente", nombre: "Josh, client", t: "He swaps dinner and ticks off the day", d: "He picks cod with potatoes, one of the options Alex has set up. He ticks off what he’s eaten and adds a photo of his lunch.", boton: "Tick off the day" },
        { quien: "auto", t: "Simple questions are answered from his plan", d: "Josh asks if he can swap rice for pasta and gets an answer with the amounts from his plan. Anything that isn’t in the plan goes to Alex.", boton: "See Alex’s dashboard" },
        { quien: "equipo", nombre: "Alex, nutritionist", t: "Alex sees how everyone is doing", d: "Which days each client followed the plan and who hasn’t ticked anything for days. He gives Josh more rice on training days with two changes.", boton: "See the result" }
      ],
      final: { antes: "A PDF per client, meal photos lost in WhatsApp and the weight once a month.", ahora: "Every client knows what to eat and Alex sees who’s on track and who needs a hand." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var lista = function (filaJorge, resaltar) {
          return u.tabla(["Client", "Goal", "This week", "Status"], [
            filaJorge,
            ["Martha Reid", "Lose fat", "2 of 7 days", u.chip("4 days with nothing logged", "alerta")],
            ["Ian Sutton", "Performance", "5 of 7 days", u.chip("On track", "ok")]
          ], [resaltar ? "is-resaltada" : ""]);
        };
        var kp = u.kpis([["28", "clients with a plan"], ["79%", "meals logged this week"]]);
        var cena = x.p === 0 ? ["19:30", "<strong>Dinner</strong><small>Baked salmon with vegetables</small>"] : ["19:30", "<strong>Dinner</strong><small>Cod with potatoes and salad</small>", "nueva", x.n(1)];

        if (x.p === 0) {
          movil = u.movil({ quien: "Josh’s phone", hora: "18:40", titulo: "My plan · Tuesday", tab: 1, cuerpo:
            '<div class="entre"><strong>Training day</strong>' + u.chip("Build muscle", "marca") + "</div>" +
            u.agenda([
              ["7:30", "<strong>Breakfast</strong><small>Porridge with banana and a coffee</small>"],
              ["13:00", "<strong>Lunch</strong><small>Chicken, rice and vegetables, and a piece of fruit</small>"],
              ["16:30", "<strong>Snack</strong><small>Greek yoghurt with walnuts</small>"],
              cena
            ]) +
            u.btn("Change dinner", true, "sec")
          });
          cuerpo = kp + lista(["Josh Parker", "Build muscle", "2 of 2 days", u.chip("On track", "ok")]);
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Josh’s phone", hora: "18:42", titulo: "My plan · Tuesday", tab: 1, cuerpo:
            '<div class="caja caja-suave"><h5>Other dinners in your plan</h5>' +
              u.opc(["Cod with potatoes", "Two-egg omelette and salad", "Grilled chicken with rice"], 0) +
              '<p class="tenue">All three have about the same protein.</p></div>' +
            u.check([
              ["Breakfast", "ok"],
              ["Lunch", "ok", "Photo added"],
              ["Snack", "ok"],
              ["Dinner: cod with potatoes", "pend", "Not ticked yet", " anim"]
            ]) +
            u.btn("Tick off the day", true, "ancho")
          });
          cuerpo = kp + lista(["Josh Parker", "Build muscle", "2 of 2 days", u.chip("Swapped dinner", "info")], true);
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Josh’s phone", hora: "21:30", titulo: "Questions about your plan", tab: 2, cuerpo:
            u.yo("Can I have pasta instead of rice tomorrow?", "21:30") +
            u.ellos("Yes. Instead of 80 g of rice, 80 g of pasta, weighed dry. Everything else stays the same.", "21:30", x.n(2)) +
            u.yo("And a beer on Saturday?", "21:31", x.n(2)) +
            u.ellos("That isn’t in your plan, so I’ll pass it to Alex. He usually replies the same day.", "21:31", x.n(2))
          });
          cuerpo = '<div class="anim">' + u.kpis([["14", "questions this week"], ["11", "answered from the plan", "ok"], ["3", "for Alex", "pend"]]) + "</div>" +
            u.tabla(["Client", "Question", "Status"], [
              ["Josh Parker", "A beer on Saturday?", u.chip("For Alex", "pend")],
              ["Josh Parker", "Rice or pasta tomorrow?", u.chip("Answered from his plan", "ok")],
              ["Martha Reid", "How many oats for breakfast?", u.chip("Answered from her plan", "ok")]
            ], ["is-resaltada"]);
        } else {
          movil = u.movil({ quien: "Josh’s phone", hora: "10:15", titulo: "My plan", tab: 1, cuerpo:
            '<div class="caja caja-suave anim"><h5>' + u.icono("persona") + "Alex has changed your plan</h5><p>On training days (Monday, Wednesday and Friday), have 100 g of rice at lunch and add a banana to your snack.</p></div>" +
            '<div class="caja anim anim-2"><h5>About Saturday’s beer</h5><p>One is fine. Have it with dinner, and skip the walnuts that day.</p></div>'
          });
          cuerpo = '<div class="entre"><strong>Josh Parker · build muscle</strong>' + u.chip("Week 4", "info") + "</div>" +
            u.grafico([72.1, 72.4, 72.9, 73.3], ["Wk 1", "Wk 2", "Wk 3", "Wk 4"], "Josh’s weight (kg)", [71, 74]) +
            lista(["Josh Parker", "Build muscle", "6 of 7 days", u.chip("On track", "ok")]) +
            '<div class="caja caja-ia anim anim-2"><h5>For Alex</h5><p>Martha hasn’t logged anything for 4 days. The same happened last week, and a message got her back on track.</p></div>' +
            '<div class="fila">' + u.btn("Message Martha", false) + u.btn("See all plans", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Alex’s computer", seccion: "Nutrition", cuerpo: cuerpo });
      }
    },

    {
      id: "revisiones",
      montaje: { plazo: "1 a 2 semanas", con: "Your check-in form and WhatsApp Business" },
      nav: "Weekly check-in",
      titulo: "The weekly check-in, without chasing anyone",
      hoy: "Every Sunday, Hannah and Alex message each client to ask for their weight and how the week went. Half reply on Tuesday, and some never do.",
      con: "On Sunday every client gets their check-in: weight, measurements, how they’ve felt and photos if they like. Anyone who doesn’t reply gets a reminder, and on Monday the team has all the answers in one place.",
      pasos: [
        { quien: "auto", t: "The check-in arrives on Sunday", d: "At 10:00, on WhatsApp. Five questions that take two minutes.", boton: "Open the check-in" },
        { quien: "cliente", nombre: "Nora, client", t: "Nora fills it in from the sofa", d: "Weight, waist, how she slept, how much energy she had and a comment. Progress photos are optional and only her trainer sees them.", boton: "Send the check-in" },
        { quien: "auto", t: "Anyone who doesn’t reply gets a reminder", d: "At 9:00 on Monday, Paul still hasn’t sent his. He gets a short reminder and replies that he couldn’t train this week.", boton: "See the dashboard" },
        { quien: "equipo", nombre: "Hannah, trainer", t: "On Monday, all the check-ins together", d: "Who has improved, who has stalled and who hasn’t trained for two weeks. Hannah starts with whoever needs it most.", boton: "See the result" }
      ],
      final: { antes: "One-by-one messages every Sunday and check-ins that arrive half done or not at all.", ahora: "Check-ins come in on their own and on Monday the team knows who to call." },
      escena: function (x) {
        var u = UI, movil;
        var fila = function (nombre, semana, estado) { return [nombre, semana, estado]; };
        var contestadas = [0, 29, 41, 41][x.p];

        if (x.p === 0) {
          movil = u.movil({ quien: "Nora’s phone", app: "wa", hora: "10:00", cuerpo:
            u.fecha("Sunday") +
            u.ellos("Hi Nora, it’s time for your <strong>week 7</strong> check-in. Five questions, two minutes.", "10:00", x.n(0)) +
            u.respuestas(["Open the check-in"], 0)
          });
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Nora’s phone", hora: "10:04", titulo: "Check-in · week 7", cuerpo:
            u.campos([
              ["Weight (kg)", "64.2"],
              ["Waist (cm)", "71"],
              ["How did you sleep?", u.opc(["Badly", "OK", "Well"], 2)]
            ]) +
            u.escala(10, 8, "Energy this week (0 to 10)") +
            u.campos([["Comment", "I struggle to get enough protein at weekends."], ["Progress photos", '<span class="tenue">Optional</span>']]) +
            u.btn("Send the check-in", true, "ancho")
          });
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Paul’s phone", app: "wa", hora: "9:00", cuerpo:
            u.fecha("Sunday") +
            u.ellos("Hi Paul, it’s time for your <strong>week 3</strong> check-in. Five questions, two minutes.", "10:00") +
            u.fecha("Monday") +
            u.ellos("Paul, we haven’t had this week’s check-in yet. Shall I send it again?", "9:00", x.n(2)) +
            u.respuestas(["Fill it in now", "I couldn’t train this week"], null, 1) +
            u.ellos("Thanks for letting us know. We’ll pass it on to Hannah so she can talk it through with you.", "9:02", x.n(2))
          });
        } else {
          movil = "";
        }

        var cuerpo;
        if (x.p < 3) {
          cuerpo = u.kpis([["45", "check-ins sent"], [String(contestadas), "answered", contestadas ? "ok" : ""]]) +
            u.tabla(["Client", "Check-in", "Status"], [
              fila("Nora Vaughan", "Week 7", x.p >= 1 ? u.chip("Answered", "ok") : u.chip("Sent", "info")),
              fila("Paul Rowe", "Week 3", x.p >= 2 ? u.chip("Couldn’t train", "alerta") : u.chip("Sent", "info")),
              fila("Josh Parker", "Week 4", x.p >= 1 ? u.chip("Answered", "ok") : u.chip("Sent", "info"))
            ], [x.p === 1 ? "is-resaltada" : "", x.p === 2 ? "is-resaltada" : ""]);
        } else {
          cuerpo = '<div class="anim">' + u.kpis([["12", "improved", "ok"], ["25", "no change"], ["4", "need a call", "alerta"]]) + "</div>" +
            u.tabla(["Client", "This week", "Watch out for", "Status"], [
              ["Nora Vaughan", "−0.4 kg · energy 8", "Protein at weekends", u.chip("Going well", "ok")],
              ["Josh Parker", "+0.4 kg (wants to gain)", "—", u.chip("Going well", "ok")],
              ["Carol Shaw", "Same weight for 3 weeks", "Has stalled", u.chip("Review the plan", "pend")],
              ["Paul Rowe", "No training", "2 weeks without training", u.chip("Call", "alerta")]
            ], ["", "", "", "is-resaltada"]) +
            '<div class="caja caja-ia anim anim-2"><h5>For today</h5><p>Call Paul and Ryan, who haven’t trained for two weeks. Carol has had the same weight for three weeks, so it may be time to change her plan.</p></div>' +
            '<div class="fila">' + u.btn("Call Paul", false) + u.btn("See all check-ins", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Hannah’s computer", seccion: "Check-ins", cuerpo: cuerpo });
      }
    },

    {
      id: "altas",
      montaje: { plazo: "2 semanas", con: "Your intake questionnaire, WhatsApp Business and the app" },
      nav: "New clients",
      titulo: "New clients with their profile done before they start",
      hoy: "Enquiries come in on Instagram and WhatsApp. Hannah answers the same questions every time, and the intake questionnaire gets filled in during the first session.",
      con: "Anyone who asks gets the information straight away, plus a questionnaire about their goal, injuries, schedule and allergies. Hannah and Alex come to the first session knowing who they’ll be working with.",
      pasos: [
        { quien: "cliente", nombre: "Ryan, 34", t: "Ryan asks on a Sunday night", d: "He wants to get fit and isn’t sure whether training in the studio or online suits him better. He sends a WhatsApp at 22:40.", boton: "Send" },
        { quien: "auto", t: "He gets the answer he needs", d: "How it works in the studio and online, and what the next step is. Anything it can’t answer goes to the team.", boton: "I want to start" },
        { quien: "cliente", nombre: "Ryan, 34", t: "He fills in the intake questionnaire", d: "His goal, how many days he can train, a shoulder injury from two years ago and that he’s lactose intolerant. He picks a day for his first session.", boton: "Send the questionnaire" },
        { quien: "equipo", nombre: "Hannah, trainer", t: "On Monday, Hannah just plans the session", d: "Ryan’s profile is complete. Alex already knows about the lactose, and Hannah keeps the shoulder in mind when she plans the first workout.", boton: "See the result" }
      ],
      final: { antes: "The same answers on WhatsApp and the first session spent on paperwork.", ahora: "New clients arrive with their profile done and the first session is for training." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var pregunta = u.fecha("Sunday") + u.yo("Hi, I want to start training but I’m not sure if the studio or online is better for me. How does it work?", "22:40");
        var info = u.ellos("Hi Ryan, there are two ways:<br><br><strong>In the studio:</strong> you train with Hannah in one-hour sessions, Monday to Saturday.<br><strong>Online:</strong> your plan is in the app, with a video for each exercise and a check-in every week.<br><br>Either way, Alex can also put together a meal plan for you. Shall we start with a short questionnaire?", "22:40", x.n(1));
        var consultas = function (estadoRuben) {
          return u.tabla(["Person", "Came in via", "Status"], [
            ["Ryan Owens", "WhatsApp · Sunday 22:40", estadoRuben],
            ["Ellie Marsh", "Instagram", u.chip("Questionnaire sent", "pend")],
            ["Tom Giles", "Website", u.chip("First session Thursday", "ok")]
          ], ["is-resaltada"]);
        };

        if (x.p === 0) {
          movil = u.movil({ quien: "Ryan’s phone", app: "wa", hora: "22:40", cuerpo: pregunta });
          cuerpo = consultas(u.chip("New enquiry", "info"));
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Ryan’s phone", app: "wa", hora: "22:41", cuerpo: pregunta + info + u.respuestas(["I want to start", "I have another question"], 0) });
          cuerpo = consultas(u.chip("Answered automatically", "ok"));
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Ryan’s phone", hora: "22:46", titulo: "Intake questionnaire", cuerpo:
            u.campos([
              ["Goal", u.opc(["Lose fat", "Build muscle", "Get fit"], 2)],
              ["Days a week", u.opc(["2", "3", "4"], 1)],
              ["Where", u.opc(["In the studio", "Online"], 0)],
              ["Injuries or pain", "Right shoulder, two years ago"],
              ["Allergies or intolerances", "Lactose"],
              ["First session", u.opc(["Thu 8 · 18:00", "Sat 10 · 10:00"], 0)]
            ]) +
            u.btn("Send the questionnaire", true, "ancho")
          });
          cuerpo = consultas(u.chip("Filling in the questionnaire", "pend"));
        } else {
          movil = u.movil({ quien: "Ryan’s phone", app: "wa", hora: "22:47", cuerpo:
            pregunta + info + u.respuestas(["I want to start", "I have another question"], null, 0) +
            u.ellos("All set, Ryan. See you on <strong>Thursday 8 at 18:00</strong> at the studio. Bring comfortable clothes and water. Hannah has already read your questionnaire.", "22:47", x.n(3))
          });
          cuerpo = '<div class="caja caja-suave anim"><div class="entre"><strong>Ryan Owens</strong>' + u.chip("New", "marca") + "</div>" +
              u.ficha([["Goal", "Get fit · 3 days a week"], ["Where", "In the studio, with Hannah"], ["First session", "Thursday 8 at 18:00"], ["Watch out for", "Right shoulder · lactose intolerant"]]) + "</div>" +
            '<div class="caja caja-ia anim anim-2"><h5>For the team</h5><p>Hannah: no overhead pressing in the first session until you’ve checked the shoulder. Alex: lactose-free plan.</p></div>' +
            '<div class="fila">' + u.btn("Plan the first workout", false) + u.btn("See the profile", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Hannah’s computer", seccion: "New clients", cuerpo: cuerpo });
      }
    }
  ]
});
