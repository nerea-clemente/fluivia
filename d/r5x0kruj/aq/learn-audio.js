/* Audios grabados de AQ Learn (ElevenLabs, inglés británico, varias voces como en los exámenes).
   Clave: el texto exacto que se lee; valor: el archivo. Lo que no está aquí lo lee el navegador. */
window.AQAUD = {
 "Good morning and welcome to Young Minds. My guest today is seventeen-year-old Oliver Grant, who has just won a national prize for his invention. Oliver, how did it all start? Well, it actually started with my gran. She kept forgetting to water her plants, and they kept dying. So I thought, there must be a way to make the plants ask for water themselves.": "learn-audio/inventor-l1.mp3",
 "And what exactly does your invention do? It's a small sensor that you push into the soil. When the soil gets too dry, it sends a message to your phone. At first I wanted it to water the plant automatically, but that made it far too big and expensive, so I kept it simple.": "learn-audio/inventor-l2.mp3",
 "How long did it take you to build? About eight months in total. The first version was ready in six weeks, but it only worked for a couple of days before the battery died. Most of the time went into making the battery last longer. Now it lasts nearly a year.": "learn-audio/inventor-l3.mp3",
 "Did anyone help you along the way? My physics teacher, Mrs Patel, was brilliant. She didn't give me the answers, though. Whenever I got stuck, she'd just ask me the right question, and I'd work it out myself. That was really frustrating at the time, but I learnt so much more that way.": "learn-audio/inventor-l4.mp3",
 "You've just won the Young Inventor of the Year award. How did that feel? Honestly, I didn't expect it at all. The other finalists had much more complicated projects, like a robot that sorts rubbish. I think the judges liked mine because anyone could actually use it at home.": "learn-audio/inventor-l5.mp3",
 "What are you going to do with the prize money? Part of it is going towards producing the first hundred sensors, which a local garden centre has offered to sell. The rest I'm saving for university. I'd love to study engineering, maybe in Manchester.": "learn-audio/inventor-l6.mp3",
 "Finally, what advice would you give to other young people with an idea? Don't wait until it's perfect. My first version was terrible, but building it showed me what was wrong. If I'd waited until I had the perfect design in my head, I'd never have started.": "learn-audio/inventor-l7.mp3",
 "Hello everyone, and welcome to the Riverside Youth Club. Before we start, a few quick notices. This Saturday's trip to the climbing centre will now leave at half past eight instead of nine, because the centre has asked us to arrive earlier. Please bring a packed lunch, as the café there is closed for repairs. If you haven't returned your permission form yet, you can hand it in at reception until Thursday evening. And finally, we're still looking for helpers for the charity cake sale next month. You don't need to bake anything. We just need a couple of hours of your time and a friendly smile.": "learn-audio/b2-listening-1.mp3",
 "The train to Valencia will leave from platform four at twenty past six.": "learn-audio/ej-1.mp3",
 "I'd rather go to the cinema tonight than stay in.": "learn-audio/ej-2.mp3",
 "A return ticket to Oxford is twelve pounds fifty, please.": "learn-audio/ej-3.mp3",
 "renewable": "learn-audio/v7-renewable.mp3",
 "emissions": "learn-audio/v7-emissions.mp3",
 "device": "learn-audio/v7-device.mp3",
 "to recycle": "learn-audio/v7-to-recycle.mp3",
 "sustainable": "learn-audio/v7-sustainable.mp3",
 "to charge": "learn-audio/v7-to-charge.mp3",
 "footprint": "learn-audio/v7-footprint.mp3",
 "to upgrade": "learn-audio/v7-to-upgrade.mp3"
};
window.AQAUD_suena = function (texto, fin) {
  var f = window.AQAUD[String(texto).trim()]; if (!f) return false;
  var a = window.AQAUD_a || (window.AQAUD_a = new Audio());
  try { a.pause(); } catch (e) {}
  if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {}
  a.src = f; var hecho = false; function acaba(ok) { if (hecho) return; hecho = true; if (fin) fin(ok); }
  a.onended = function () { acaba(true); }; a.onerror = function () { acaba(false); };
  var p = a.play(); if (p && p.catch) p.catch(function () { acaba(false); });
  return true;
};
