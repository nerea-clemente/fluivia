/* Audios grabados de AQ Learn (ElevenLabs, inglés británico, varias voces como en los exámenes).
   Clave: el texto exacto que se lee; valor: el archivo. Lo que no está aquí lo lee el navegador. */
window.AQAUD = {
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
window.AQAUD_para = function () {
  if (window.AQAUD_a) try { window.AQAUD_a.pause(); window.AQAUD_a.currentTime = 0; } catch (e) {}
  if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {}
};
