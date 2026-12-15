/* Demo · Personlig træner og kostvejleder (fiktivt eksempel, dansk version) */
(window.DEMO_SECTORES = window.DEMO_SECTORES || []).push({
  id: "entrenador",
  etiqueta: "Træner og kostvejleder",
  tipo: "Personlig træning og kost",
  negocio: "Puls Studio",
  lema: "Personlig træning og kost, i studiet og online",
  cliente: "Kunden",
  software: { actual: "jeres regneark, PDF’er og WhatsApp", medida: "en app med jeres navn til programmer og opfølgning på hver kunde" },
  marca: {
    m1: "#E4572E", m1t: "#FFFFFF", m2: "#FFE1D6", m2t: "#6B2412", suave: "#FFF4EF", tinta: "#2E1A14",
    fuente: "'Outfit', 'Segoe UI', sans-serif", radio: "14px",
    logo: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#E4572E"/><path d="M7 21h6l3-7 5 14 4-10 2 3h6" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  panel: ["Kunder", "Træning", "Kost", "Opfølgning", "Nye kunder"],
  situacion: "Louise er personlig træner, og Mads er kostvejleder. De har omkring 45 kunder i studiet og online. Programmerne sendes som PDF, vægtene ender i noter på telefonen, og spørgsmålene kommer på WhatsApp på alle tider af døgnet.",
  dolores: [
    ["PDF-programmer, ingen åbner igen", "Hver ændring er en ny PDF, og kunden ender med at træne efter den fra for tre uger siden."],
    ["Du ved ikke, hvad hver kunde har lavet", "Vægte, sæt og måltider bliver i deres notesbog. Du hører om det til opfølgningen, hvis de husker det."],
    ["WhatsApp på alle tider", "Billeder af mad, spørgsmål om en øvelse og flytning af tider, alt sammen i den samme chat."],
    ["Kunder, der glider væk uden at sige noget", "De springer en uge over, så to, og når du opdager det, har de meldt sig ud."]
  ],
  casos: [
    {
      id: "entrenos",
      montaje: { plazo: "3 semanas", con: "Jeres øvelsesbibliotek med video og en webapp til kunderne, uden download" },
      nav: "Træning og vægte",
      titulo: "Dagens træning på mobilen, med vægtene skrevet ind",
      hoy: "Louise sender programmet som PDF. Sofie skriver vægtene i noter på telefonen, og Louise ved kun, hvordan det går, når de ses.",
      con: "Sofie åbner dagens træning med en video til hver øvelse, skriver ind, hvad hun løfter i hvert sæt, og skriver en kommentar, hvis noget ikke føles rigtigt. Louise ser det hele i sit panel og ændrer programmet derfra.",
      pasos: [
        { quien: "cliente", nombre: "Sofie, kunde", t: "Sofie åbner dagens træning", d: "Mandag, ben. Fire øvelser med video, sæt og den vægt, hun skal bruge, ud fra hvad hun lavede i sidste uge.", boton: "Start træningen" },
        { quien: "cliente", nombre: "Sofie, kunde", t: "Hun skriver ind, hvad hun løfter i hvert sæt", d: "Squat med 42,5 kg: 8, 8 og 7 gentagelser. Hun skriver det ind mellem sættene med to tryk.", boton: "Gem sættene" },
        { quien: "cliente", nombre: "Sofie, kunde", t: "Hun skriver en kommentar til Louise", d: "Hendes venstre knæ drillede i sidste sæt. Hun skriver det til sidst, og Louise får det sammen med træningen.", boton: "Send til Louise" },
        { quien: "equipo", nombre: "Louise, træner", t: "Louise ser, hvordan det går, og ændrer programmet", d: "Hun ser, at Sofie er gået 7,5 kg op i squat på en måned, og læser om knæet. I denne uge skifter hun squat ud med benpres, og Sofie har det på mobilen med det samme.", boton: "Se resultatet" }
      ],
      final: { antes: "PDF-programmer, vægte skrevet ned alle mulige steder og skavanker, Louise hører om for sent.", ahora: "Sofie ved, hvad hun skal hver dag, og Louise ser, hvad hver kunde laver, uden at spørge." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var t1 = ["#FFD9CC", "#E4572E"], t2 = ["#D9E7F5", "#4A78A8"], t3 = ["#F3E3C9", "#B9874A"], t4 = ["#E1EFE4", "#4E8A5C"];
        var hoy = function (estadoSara) {
          return u.tabla(["Kunde", "Dagens træning", "Status"], [
            ["Sofie Grøn", "Ben · uge 5", estadoSara],
            ["Jonas Holm", "Overkrop · uge 2", u.chip("Færdig", "ok")],
            ["Nanna Vinther", "Ben · uge 7", u.chip("Ikke startet", "info")]
          ], ["is-resaltada"]);
        };
        var kp = u.kpis([["45", "kunder"], ["31", "træninger i denne uge"]]);

        var feed = function (lista) { return kp + u.actividad(lista); };
        if (x.p === 0) {
          movil = u.movil({ quien: "Sofies mobil", hora: "18.05", titulo: "Mandag · Ben", cuerpo:
            u.semana(["M", "T", "O", "T", "F", "L", "S"], [14, 15, 16, 17, 18, 19, 20], 0, [0, 2, 4]) +
            u.destacado({ tono: t1, dur: "50 min", kicker: "I dag · uge 5 af 8", titulo: "Ben og balder", meta: "4 øvelser · 50 min" }) +
            u.video("Squat", "3 × 8 · 42,5 kg", t1) +
            u.video("Rumænsk dødløft", "3 × 10 · 30 kg", t2) +
            u.btn("Start træningen", true, "ancho")
          });
          cuerpo = kp + hoy(u.chip("Ikke startet", "info"));
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Sofies mobil", hora: "18.21", titulo: "Squat · 1 af 4", cuerpo:
            u.video("Squat", "Gå ned, til lårene er parallelle med gulvet", t1) +
            u.series([
              ["1", "40 × 8", "42,5", "8", true],
              ["2", "40 × 8", "42,5", "8", true],
              ["3", "40 × 8", "42,5", "7", false, " anim"]
            ], ["Sæt", "Sidst", "Kg", "Gent."]) +
            '<p class="tenue">' + "Pause før næste øvelse: 2 minutter." + "</p>" +
            u.btn("Gem sættene", true, "ancho")
          });
          cuerpo = feed([
            ["Sofie Grøn", "træner lige nu", "Squat · sæt 3 af 3 · 42,5 kg", u.chip("Live", "pend"), "nu", " is-resaltada anim"],
            ["Jonas Holm", "har afsluttet Overkrop", "5 af 5 øvelser · 48 min", u.chip("Færdig", "ok"), "17.40"],
            ["Nanna Vinther", "er ikke startet endnu", "Ben · uge 7", u.chip("Ikke startet", "info")]
          ]);
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Sofies mobil", hora: "18.58", titulo: "Træning færdig", cuerpo:
            '<div class="anim">' + u.datos([["Øvelser", "4 af 4", "Alt klaret", "ok"], ["Varighed", "52 min"]]) + "</div>" +
            u.escala(10, 8, "Hvor hårdt var det? (0 til 10)") +
            u.campos([["Til Louise", "Mit venstre knæ gjorde lidt ondt i sidste sæt squat, på indersiden."]]) +
            u.btn("Send til Louise", true, "ancho")
          });
          cuerpo = feed([
            ["Sofie Grøn", "har skrevet en kommentar", "”Mit venstre knæ gjorde lidt ondt i sidste sæt squat.”" + '<span class="fila">' + u.btn("Ændr hendes træning", false) + u.btn("Svar", false, "sec") + "</span>", u.chip("Kommentar", "alerta"), "nu", " is-resaltada anim anim-2"],
            ["Sofie Grøn", "har afsluttet Ben og balder", "4 af 4 øvelser · 52 min", u.chip("Færdig", "ok"), "18.58"],
            ["Jonas Holm", "har afsluttet Overkrop", "5 af 5 øvelser · 48 min", u.chip("Færdig", "ok"), "17.40"]
          ]);
        } else {
          movil = u.movil({ quien: "Sofies mobil", hora: "20.10", titulo: "Dit program", tab: 1, cuerpo:
            '<div class="caja caja-suave anim"><h5>' + u.icono("persona") + "Louise har ændret torsdagens træning</h5><p>I denne uge skifter vi squat ud med benpres, så knæet får ro, mens vi finder ud af, hvad det er. Fortæl mig på torsdag, hvordan det føles.</p></div>" +
            u.video("Benpres", "3 × 10 · 60 kg", t1, u.chip("Ny", "marca")) +
            u.video("Rumænsk dødløft", "3 × 10 · 30 kg", t2) +
            u.video("Hoftehæv", "3 × 12", t3)
          });
          cuerpo = '<div class="entre"><strong>Sofie Grøn · blive stærkere og strammere</strong>' + u.chip("Uge 5 af 8", "info") + "</div>" +
            '<div class="dos">' +
              u.grafico([35, 37.5, 40, 42.5], ["Uge 2", "Uge 3", "Uge 4", "Uge 5"], "Squat (kg)", [30, 45]) +
              '<div class="caja caja-alerta"><h5>Mandagens kommentar</h5><p>Venstre knæ, indersiden, i sidste sæt.</p></div>' +
            "</div>" +
            u.check([["Torsdag: squat skiftet ud med benpres", "ok", "Sofie har det allerede i sin app", " anim"], ["Spørg til knæet på torsdag", "pend"]]) +
            '<div class="fila">' + u.btn("Skriv til Sofie", false) + u.btn("Se hendes historik", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Louises computer", seccion: "Træning", cuerpo: cuerpo });
      }
    },

    {
      id: "nutricion",
      montaje: { plazo: "2 a 3 semanas", con: "Jeres madplaner og opskrifter og en webapp til kunderne" },
      nav: "Madplan",
      titulo: "Madplanen og det, kunden spiser, i den samme app",
      hoy: "Mads laver en madplan som PDF til hver kunde. Spørgsmålene kommer på WhatsApp med billeder af mad, og vægten ser han en gang om måneden, til konsultationen.",
      con: "Jonas ser, hvad han skal spise i dag, med alternativer, hvis han mangler noget, og krydser af, hvad han har spist. Mads ser, hvordan det går for hver kunde, og ændrer planen uden at lave en ny PDF.",
      pasos: [
        { quien: "cliente", nombre: "Jonas, kunde", t: "Jonas ser, hvad han skal spise i dag", d: "Hans plan for tirsdag: morgenmad, frokost, mellemmåltid og aftensmad. Han har ingen laks til aftensmaden, så han kigger på de andre muligheder.", boton: "Skift aftensmaden" },
        { quien: "cliente", nombre: "Jonas, kunde", t: "Han skifter aftensmaden og krydser dagen af", d: "Han vælger torsk med kartofler, en af de muligheder, Mads har lagt ind. Han krydser af, hvad han har spist, og tilføjer et billede af frokosten.", boton: "Kryds dagen af" },
        { quien: "auto", t: "Enkle spørgsmål bliver besvaret ud fra hans plan", d: "Jonas spørger, om han kan skifte ris ud med pasta, og får svar med mængderne fra sin plan. Det, der ikke står i planen, går videre til Mads.", boton: "Se Mads’ panel" },
        { quien: "equipo", nombre: "Mads, kostvejleder", t: "Mads ser, hvordan det går for hver enkelt", d: "Hvilke dage hver kunde har fulgt planen, og hvem der ikke har krydset noget af i flere dage. Med to ændringer giver han Jonas mere ris på træningsdage.", boton: "Se resultatet" }
      ],
      final: { antes: "En PDF pr. kunde, madbilleder, der forsvinder i WhatsApp, og vægten en gang om måneden.", ahora: "Hver kunde ved, hvad de skal spise, og Mads ser, hvem der er godt med, og hvem der har brug for en hånd." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var lista = function (filaJorge, resaltar) {
          return u.tabla(["Kunde", "Mål", "Denne uge", "Status"], [
            filaJorge,
            ["Maja Rask", "Tabe fedt", "2 af 7 dage", u.chip("4 dage uden registrering", "alerta")],
            ["Ida Sand", "Præstation", "5 af 7 dage", u.chip("Godt med", "ok")]
          ], [resaltar ? "is-resaltada" : ""]);
        };
        var kp = u.kpis([["28", "kunder med plan"], ["79 %", "måltider registreret i denne uge"]]);
        var cena = x.p === 0 ? ["19.30", "<strong>Aftensmad</strong><small>Ovnbagt laks med grøntsager</small>"] : ["19.30", "<strong>Aftensmad</strong><small>Torsk med kartofler og salat</small>", "nueva", x.n(1)];

        if (x.p === 0) {
          movil = u.movil({ quien: "Jonas’ mobil", hora: "18.40", titulo: "Min plan · tirsdag", tab: 1, cuerpo:
            '<div class="entre"><strong>Træningsdag</strong>' + u.chip("Opbygge muskler", "marca") + "</div>" +
            u.agenda([
              ["7.30", "<strong>Morgenmad</strong><small>Havregrød med banan og en kop kaffe</small>"],
              ["13.00", "<strong>Frokost</strong><small>Rugbrød med kylling og grønt og et stykke frugt</small>"],
              ["16.30", "<strong>Mellemmåltid</strong><small>Skyr med valnødder</small>"],
              cena
            ]) +
            u.btn("Skift aftensmaden", true, "sec")
          });
          cuerpo = kp + lista(["Jonas Holm", "Opbygge muskler", "2 af 2 dage", u.chip("Godt med", "ok")]);
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Jonas’ mobil", hora: "18.42", titulo: "Min plan · tirsdag", tab: 1, cuerpo:
            '<div class="caja caja-suave"><h5>Andre aftensmåltider i din plan</h5>' +
              u.opc(["Torsk med kartofler", "Omelet af to æg og salat", "Grillet kylling med ris"], 0) +
              '<p class="tenue">De tre har omtrent lige meget protein.</p></div>' +
            u.check([
              ["Morgenmad", "ok"],
              ["Frokost", "ok", "Billede tilføjet"],
              ["Mellemmåltid", "ok"],
              ["Aftensmad: torsk med kartofler", "pend", "Ikke krydset af endnu", " anim"]
            ]) +
            u.btn("Kryds dagen af", true, "ancho")
          });
          cuerpo = kp + lista(["Jonas Holm", "Opbygge muskler", "2 af 2 dage", u.chip("Har skiftet aftensmaden", "info")], true);
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Jonas’ mobil", hora: "21.30", titulo: "Spørgsmål om din plan", tab: 2, cuerpo:
            u.yo("Må jeg få pasta i stedet for ris i morgen?", "21.30") +
            u.ellos("Ja. I stedet for 80 g ris, 80 g pasta, vejet ukogt. Resten er det samme.", "21.30", x.n(2)) +
            u.yo("Og en øl på lørdag?", "21.31", x.n(2)) +
            u.ellos("Det står ikke i din plan, så det sender jeg videre til Mads. Han svarer som regel samme dag.", "21.31", x.n(2))
          });
          cuerpo = '<div class="anim">' + u.kpis([["14", "spørgsmål i denne uge"], ["11", "besvaret ud fra planen", "ok"], ["3", "til Mads", "pend"]]) + "</div>" +
            u.tabla(["Kunde", "Spørgsmål", "Status"], [
              ["Jonas Holm", "En øl på lørdag?", u.chip("Til Mads", "pend")],
              ["Jonas Holm", "Ris eller pasta i morgen?", u.chip("Besvaret ud fra hans plan", "ok")],
              ["Maja Rask", "Hvor mange havregryn til morgenmad?", u.chip("Besvaret ud fra hendes plan", "ok")]
            ], ["is-resaltada"]);
        } else {
          movil = u.movil({ quien: "Jonas’ mobil", hora: "10.15", titulo: "Min plan", tab: 1, cuerpo:
            '<div class="caja caja-suave anim"><h5>' + u.icono("persona") + "Mads har ændret din plan</h5><p>På træningsdage (mandag, onsdag og fredag) får du 100 g ris til frokost og en banan til mellemmåltidet.</p></div>" +
            '<div class="caja anim anim-2"><h5>Om lørdagens øl</h5><p>En er helt fint. Tag den til aftensmaden, og spring valnødderne over den dag.</p></div>'
          });
          cuerpo = '<div class="entre"><strong>Jonas Holm · build muscle</strong>' + u.chip("Uge 4", "info") + "</div>" +
            u.grafico([72.1, 72.4, 72.9, 73.3], ["Uge 1", "Uge 2", "Uge 3", "Uge 4"], "Jonas’ vægt (kg)", [71, 74]) +
            lista(["Jonas Holm", "Opbygge muskler", "6 af 7 dage", u.chip("Godt med", "ok")]) +
            '<div class="caja caja-ia anim anim-2"><h5>Til Mads</h5><p>Maja har ikke registreret noget i 4 dage. Det samme skete i sidste uge, og en besked fik hende i gang igen.</p></div>' +
            '<div class="fila">' + u.btn("Skriv til Maja", false) + u.btn("Se alle planer", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Mads’ computer", seccion: "Kost", cuerpo: cuerpo });
      }
    },

    {
      id: "revisiones",
      montaje: { plazo: "1 a 2 semanas", con: "Jeres opfølgningsskema og WhatsApp Business" },
      nav: "Ugentlig opfølgning",
      titulo: "Den ugentlige opfølgning, uden at jagte nogen",
      hoy: "Hver søndag skriver Louise og Mads til hver kunde og spørger om vægten, og hvordan ugen er gået. Halvdelen svarer om tirsdagen, og nogle svarer aldrig.",
      con: "Om søndagen får hver kunde sin opfølgning: vægt, mål, hvordan de har haft det og billeder, hvis de vil. Den, der ikke svarer, får en påmindelse, og om mandagen har teamet alle svarene samlet.",
      pasos: [
        { quien: "auto", t: "Opfølgningen kommer om søndagen", d: "Kl. 10.00 på WhatsApp. Fem spørgsmål, der tager to minutter.", boton: "Åbn opfølgningen" },
        { quien: "cliente", nombre: "Nanna, kunde", t: "Nanna udfylder den fra sofaen", d: "Vægt, talje, hvordan hun har sovet, hvor meget energi hun har haft og en kommentar. Billeder er frivillige, og kun hendes træner ser dem.", boton: "Send opfølgningen" },
        { quien: "auto", t: "Den, der ikke svarer, får en påmindelse", d: "Mandag kl. 9.00 har Peter stadig ikke sendt sin. Han får en kort påmindelse og svarer, at han ikke har kunnet træne i denne uge.", boton: "Se panelet" },
        { quien: "equipo", nombre: "Louise, træner", t: "Om mandagen er alle opfølgninger samlet", d: "Hvem der er blevet bedre, hvem der står stille, og hvem der ikke har trænet i to uger. Louise starter med dem, der har mest brug for det.", boton: "Se resultatet" }
      ],
      final: { antes: "Beskeder til én ad gangen hver søndag og opfølgninger, der kommer halvt udfyldt eller slet ikke.", ahora: "Opfølgningerne kommer af sig selv, og om mandagen ved teamet, hvem de skal ringe til." },
      escena: function (x) {
        var u = UI, movil;
        var fila = function (nombre, semana, estado) { return [nombre, semana, estado]; };
        var contestadas = [0, 29, 41, 41][x.p];

        if (x.p === 0) {
          movil = u.movil({ quien: "Nannas mobil", app: "wa", hora: "10.00", cuerpo:
            u.fecha("Søndag") +
            u.ellos("Hej Nanna. Så er det tid til opfølgningen for <strong>uge 7</strong>. Fem spørgsmål, to minutter.", "10.00", x.n(0)) +
            u.respuestas(["Åbn opfølgningen"], 0)
          });
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Nannas mobil", hora: "10.04", titulo: "Opfølgning · uge 7", cuerpo:
            u.campos([
              ["Vægt (kg)", "64,2"],
              ["Talje (cm)", "71"],
              ["Hvordan har du sovet?", u.opc(["Dårligt", "Okay", "Godt"], 2)]
            ]) +
            u.escala(10, 8, "Energi i denne uge (0 til 10)") +
            u.campos([["Kommentar", "I weekenden er det svært at få protein nok."], ["Billeder af fremskridt", '<span class="tenue">Frivilligt</span>']]) +
            u.btn("Send opfølgningen", true, "ancho")
          });
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Peters mobil", app: "wa", hora: "9.00", cuerpo:
            u.fecha("Søndag") +
            u.ellos("Hej Peter. Så er det tid til opfølgningen for <strong>uge 3</strong>. Fem spørgsmål, to minutter.", "10.00") +
            u.fecha("Mandag") +
            u.ellos("Peter, vi mangler stadig din opfølgning for denne uge. Skal jeg sende den igen?", "9.00", x.n(2)) +
            u.respuestas(["Udfyld den nu", "Jeg har ikke kunnet træne i denne uge"], null, 1) +
            u.ellos("Tak, fordi du siger det. Vi giver det videre til Louise, så hun kan tale med dig om det.", "9.02", x.n(2))
          });
        } else {
          movil = "";
        }

        var cuerpo;
        if (x.p < 3) {
          cuerpo = u.kpis([["45", "opfølgninger sendt"], [String(contestadas), "besvaret", contestadas ? "ok" : ""]]) +
            u.tabla(["Kunde", "Opfølgning", "Status"], [
              fila("Nanna Vinther", "Uge 7", x.p >= 1 ? u.chip("Besvaret", "ok") : u.chip("Sendt", "info")),
              fila("Peter Ravn", "Uge 3", x.p >= 2 ? u.chip("Har ikke kunnet træne", "alerta") : u.chip("Sendt", "info")),
              fila("Jonas Holm", "Uge 4", x.p >= 1 ? u.chip("Besvaret", "ok") : u.chip("Sendt", "info"))
            ], [x.p === 1 ? "is-resaltada" : "", x.p === 2 ? "is-resaltada" : ""]);
        } else {
          cuerpo = '<div class="anim">' + u.kpis([["12", "er blevet bedre", "ok"], ["25", "uændret"], ["4", "skal ringes op", "alerta"]]) + "</div>" +
            u.tabla(["Kunde", "Denne uge", "Hold øje med", "Status"], [
              ["Nanna Vinther", "−0,4 kg · energi 8", "Protein i weekenden", u.chip("Går godt", "ok")],
              ["Jonas Holm", "+0,4 kg (vil tage på)", "—", u.chip("Går godt", "ok")],
              ["Camilla Storm", "Samme vægt i 3 uger", "Står stille", u.chip("Se på programmet", "pend")],
              ["Peter Ravn", "Ingen træning", "2 uger uden træning", u.chip("Ring op", "alerta")]
            ], ["", "", "", "is-resaltada"]) +
            '<div class="caja caja-ia anim anim-2"><h5>I dag</h5><p>Ring til Peter og Rasmus, som ikke har trænet i to uger. Camilla har haft samme vægt i tre uger, så måske skal programmet ændres.</p></div>' +
            '<div class="fila">' + u.btn("Ring til Peter", false) + u.btn("Se alle opfølgninger", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Louises computer", seccion: "Opfølgning", cuerpo: cuerpo });
      }
    },

    {
      id: "altas",
      montaje: { plazo: "2 semanas", con: "Jeres startskema, WhatsApp Business og appen" },
      nav: "Nye kunder",
      titulo: "Nye kunder med alle oplysninger på plads, før de starter",
      hoy: "Henvendelserne kommer på Instagram og WhatsApp. Louise svarer på de samme spørgsmål hver gang, og startskemaet bliver udfyldt til første træning.",
      con: "Den, der spørger, får oplysningerne med det samme og et skema om mål, skader, tider og allergier. Louise og Mads møder op til første træning og ved, hvem de skal arbejde med.",
      pasos: [
        { quien: "cliente", nombre: "Rasmus, 34 år", t: "Rasmus spørger en søndag aften", d: "Han vil i form og ved ikke, om det passer ham bedst at træne i studiet eller online. Han skriver på WhatsApp kl. 22.40.", boton: "Send" },
        { quien: "auto", t: "Han får svar på det, han skal vide", d: "Hvordan det foregår i studiet og online, og hvad næste skridt er. Det, den ikke kan svare på, går videre til teamet.", boton: "Jeg vil gerne starte" },
        { quien: "cliente", nombre: "Rasmus, 34 år", t: "Han udfylder startskemaet", d: "Sit mål, hvor mange dage han kan træne, en skulderskade fra for to år siden, og at han ikke tåler laktose. Han vælger dag til første træning.", boton: "Send skemaet" },
        { quien: "equipo", nombre: "Louise, træner", t: "Om mandagen skal Louise bare planlægge træningen", d: "Rasmus’ oplysninger er på plads. Mads ved allerede det med laktosen, og Louise tager hensyn til skulderen, når hun planlægger første træning.", boton: "Se resultatet" }
      ],
      final: { antes: "De samme svar på WhatsApp og første træning brugt på papirarbejde.", ahora: "Nye kunder kommer med oplysningerne på plads, og første træning bruges på at træne." },
      escena: function (x) {
        var u = UI, movil, cuerpo;
        var pregunta = u.fecha("Søndag") + u.yo("Hej, jeg vil gerne i gang med at træne, men ved ikke, om studiet eller online passer mig bedst. Hvordan foregår det?", "22.40");
        var info = u.ellos("Hej Rasmus. Der er to måder:<br><br><strong>I studiet:</strong> du træner med Louise en time ad gangen, mandag til lørdag.<br><strong>Online:</strong> du har dit program i appen, med video til hver øvelse og en opfølgning hver uge.<br><br>Begge steder kan Mads også lave en madplan til dig. Skal vi starte med et kort skema?", "22.40", x.n(1));
        var consultas = function (estadoRuben) {
          return u.tabla(["Person", "Kom via", "Status"], [
            ["Rasmus Olsen", "WhatsApp · søndag 22.40", estadoRuben],
            ["Emma Lund", "Instagram", u.chip("Skema sendt", "pend")],
            ["Tobias Krog", "Hjemmeside", u.chip("Første træning torsdag", "ok")]
          ], ["is-resaltada"]);
        };

        if (x.p === 0) {
          movil = u.movil({ quien: "Rasmus’ mobil", app: "wa", hora: "22.40", cuerpo: pregunta });
          cuerpo = consultas(u.chip("Ny henvendelse", "info"));
        } else if (x.p === 1) {
          movil = u.movil({ quien: "Rasmus’ mobil", app: "wa", hora: "22.41", cuerpo: pregunta + info + u.respuestas(["Jeg vil gerne starte", "Jeg har et andet spørgsmål"], 0) });
          cuerpo = consultas(u.chip("Besvaret automatisk", "ok"));
        } else if (x.p === 2) {
          movil = u.movil({ quien: "Rasmus’ mobil", hora: "22.46", titulo: "Startskema", cuerpo:
            u.campos([
              ["Mål", u.opc(["Tabe fedt", "Opbygge muskler", "Komme i form"], 2)],
              ["Dage om ugen", u.opc(["2", "3", "4"], 1)],
              ["Hvor", u.opc(["I studiet", "Online"], 0)],
              ["Skader eller smerter", "Højre skulder, for to år siden"],
              ["Allergier", "Laktose"],
              ["Første træning", u.opc(["To 8 · 18.00", "Lø 10 · 10.00"], 0)]
            ]) +
            u.btn("Send skemaet", true, "ancho")
          });
          cuerpo = consultas(u.chip("Udfylder skemaet", "pend"));
        } else {
          movil = u.movil({ quien: "Rasmus’ mobil", app: "wa", hora: "22.47", cuerpo:
            pregunta + info + u.respuestas(["Jeg vil gerne starte", "Jeg har et andet spørgsmål"], null, 0) +
            u.ellos("Så er det på plads, Rasmus. Vi ses <strong>torsdag den 8. kl. 18.00</strong> i studiet. Tag behageligt tøj og vand med. Louise har allerede læst dit skema.", "22.47", x.n(3))
          });
          cuerpo = '<div class="caja caja-suave anim"><div class="entre"><strong>Rasmus Olsen</strong>' + u.chip("Ny", "marca") + "</div>" +
              u.ficha([["Mål", "Komme i form · 3 dage om ugen"], ["Hvor", "I studiet, med Louise"], ["Første træning", "Torsdag den 8. kl. 18.00"], ["Hold øje med", "Højre skulder · tåler ikke laktose"]]) + "</div>" +
            '<div class="caja caja-ia anim anim-2"><h5>Til teamet</h5><p>Louise: ingen pres over hovedet i første træning, før du har set på skulderen. Mads: madplan uden laktose.</p></div>' +
            '<div class="fila">' + u.btn("Planlæg første træning", false) + u.btn("Se oplysningerne", false, "sec") + "</div>";
        }
        return movil + u.ventana({ quien: "Louises computer", seccion: "Nye kunder", cuerpo: cuerpo });
      }
    }
  ]
});
