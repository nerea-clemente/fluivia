// ---------------------------------------------------------------------------
// Correo: envío con Resend, el correo de la demo y las plantillas de la ficha.
// Con DEV=1 (o sin RESEND_API_KEY) no se envía nada: se escribe en el registro.
// ---------------------------------------------------------------------------

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const SECTOR_TEXTO = {
  gestoria: { una: 'una gestoría', plural: 'gestorías' },
  inmobiliaria: { una: 'una inmobiliaria', plural: 'inmobiliarias' },
  clinica: { una: 'una clínica', plural: 'clínicas' },
  academia: { una: 'una academia', plural: 'academias' },
  idiomas: { una: 'una academia de idiomas', plural: 'academias de idiomas' },
  distribucion: { una: 'una empresa de distribución', plural: 'empresas de distribución' },
  consultoria: { una: 'una consultoría o agencia', plural: 'consultorías y agencias' },
  comercio: { una: 'un comercio', plural: 'comercios' },
  autoescuela: { una: 'una autoescuela', plural: 'autoescuelas' },
  entrenador: { una: 'un entrenador o nutricionista', plural: 'entrenadores y nutricionistas' },
};
export const sectorTexto = (s) => SECTOR_TEXTO[s] || { una: 'tu negocio', plural: 'pequeñas empresas' };
export const tieneDemo = (s) => !!SECTOR_TEXTO[s];

export async function enviar(env, correo) {
  if (env.DEV === '1' || !env.RESEND_API_KEY) {
    console.log(`[correo] (sin enviar) a ${[].concat(correo.to).join(', ')} · ${correo.subject}\n${correo.text || ''}`);
    return { id: `dev-${Date.now()}` };
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${String(env.RESEND_API_KEY).trim()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.REMITENTE, ...correo }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

// Texto plano a un HTML sencillo con la marca: párrafos y enlaces.
export function html(texto, pie = '') {
  const cuerpo = String(texto).split(/\n{2,}/).map((p) => {
    const t = esc(p).replace(/\n/g, '<br>').replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" style="color:#123F35;font-weight:bold">$1</a>');
    return `<p style="margin:0 0 16px">${t}</p>`;
  }).join('');
  return `<!doctype html><html lang="es"><body style="margin:0;background:#F1F4F3;font-family:Arial,sans-serif;color:#123F35">
  <div style="max-width:560px;margin:0 auto;padding:28px 18px">
    <div style="background:#fff;border-radius:16px;padding:28px 26px;font-size:16px;line-height:1.6">${cuerpo}</div>
    ${pie ? `<p style="font-size:12px;color:#5B6662;text-align:center;margin-top:14px">${esc(pie)}</p>` : ''}
  </div></body></html>`;
}

// Idioma de la demo para un contacto: el que eligió en la web; si no, danés para Dinamarca.
export const idiomaDe = (c) => (['es', 'en', 'da'].includes(c.idioma) ? c.idioma : c.pais === 'DK' ? 'da' : 'es');

// La demo existe en español, inglés y danés (las autoescuelas, solo en español).
export function enlaceDemo(env, sector, empresa, idioma = 'es') {
  const url = new URL(env.DEMO_URL || 'https://fluivia.es/d/r5x0kruj/');
  if (idioma === 'en' || idioma === 'da') url.searchParams.set('lang', idioma);
  // Las academias de idiomas ven la demo de academia (con los simulacros de Cambridge).
  if (tieneDemo(sector)) url.searchParams.set('s', sector === 'idiomas' ? 'academia' : sector);
  if (empresa) url.searchParams.set('n', empresa.slice(0, 60));
  const responder = (env.AVISOS || '').split(',')[0].trim();
  if (responder) url.searchParams.set('r', responder);
  return url.toString();
}

// El correo que recibe quien pide la demo desde la web, en el idioma de la web
// desde la que la pidió (español, inglés o danés). La demo está en español.
const SECTOR_EN = { autoescuela: 'a driving school', gestoria: 'an accountancy firm', inmobiliaria: 'an estate agency', clinica: 'a clinic', idiomas: 'a language school', academia: 'a school', distribucion: 'a distribution business', consultoria: 'a consultancy or agency', comercio: 'a shop', entrenador: 'a personal trainer or nutritionist' };
const SECTOR_DA = { autoescuela: 'en køreskole', gestoria: 'et bogholderi', inmobiliaria: 'en ejendomsmægler', clinica: 'en klinik', idiomas: 'en sprogskole', academia: 'en skole', distribucion: 'en distributionsvirksomhed', consultoria: 'et konsulenthus eller bureau', comercio: 'en butik', entrenador: 'en personlig træner eller kostvejleder' };

export function correoDemo(env, d, enlace) {
  const idioma = ['en', 'da'].includes(d.idioma) ? d.idioma : 'es';
  const responder = (env.AVISOS || '').split(',')[0].trim() || undefined;
  const conDemo = tieneDemo(d.sector);
  let asunto, partes, pie;
  if (idioma === 'en') {
    asunto = `Your Fluivia demo for ${d.empresa}`;
    partes = [`Hi ${d.nombre},`, `Here is the Fluivia demo prepared for ${d.empresa}:`, enlace,
      conDemo ? `It shows four everyday situations for ${SECTOR_EN[d.sector]}, step by step. It takes about five minutes. If you prefer, just reply to this email and I will walk you through it.`
        : 'We do not have a demo for your industry yet, so here is the general one. Reply and tell me what you do, and I will prepare one with your own cases.',
      env.CITA_URL ? `If you prefer to see it with me, book a 20-minute call: ${env.CITA_URL}` : 'If you prefer to see it with me, reply to this email and we will find a 20-minute slot.',
      'Best regards,\nFluivia'];
    pie = 'You are receiving this email because you requested the demo on the Fluivia website.';
  } else if (idioma === 'da') {
    asunto = `Din Fluivia-demo til ${d.empresa}`;
    partes = [`Hej ${d.nombre}`, `Her er Fluivia-demoen, som vi har lavet til ${d.empresa}:`, enlace,
      conDemo ? `Den viser fire situationer fra hverdagen i ${SECTOR_DA[d.sector]}, trin for trin, og tager omkring fem minutter. Svar gerne på denne mail, hvis du hellere vil have, at jeg viser dig den.`
        : 'Vi har endnu ikke en demo til din branche, så her er den generelle. Svar og fortæl, hvad I laver, så laver jeg en med jeres egne eksempler.',
      env.CITA_URL ? `Vil du hellere se den sammen med mig, kan du booke et opkald på 20 minutter: ${env.CITA_URL}` : 'Vil du hellere se den sammen med mig, så svar på denne mail, så finder vi 20 minutter.',
      'Venlig hilsen\nFluivia'];
    pie = 'Du får denne mail, fordi du har bedt om demoen på Fluivias hjemmeside.';
  } else {
    const s = sectorTexto(d.sector);
    asunto = `Aquí tienes la demo de ${d.empresa}`;
    partes = [`Hola, ${d.nombre}:`, `Aquí tienes la demo de Fluivia preparada para ${d.empresa}:`, enlace,
      conDemo ? `Son cuatro situaciones del día a día de ${s.una}, contadas paso a paso. Se recorre en unos cinco minutos.`
        : 'Todavía no tenemos una demo de tu sector, así que te mando la general. Respóndeme contándome a qué te dedicas y te preparo una con tus casos.',
      env.CITA_URL ? `Si prefieres verla conmigo, reserva una llamada de 20 minutos: ${env.CITA_URL}` : 'Si prefieres verla conmigo, responde a este correo y buscamos un hueco de 20 minutos.',
      'Un saludo,\nNerea'];
    pie = 'Recibes este correo porque has pedido la demo en la web de Fluivia.';
  }
  const texto = partes.join('\n\n');
  if (idioma === 'es') return { to: [d.email], reply_to: responder, ...personal(env, { asunto, texto, pie }) };
  return { to: [d.email], reply_to: responder, subject: asunto, text: texto, html: html(texto, pie) };
}

// Confirmación para quien escribe desde el formulario de contacto, en su idioma.
export function correoRecibido(env, d) {
  const idioma = ['en', 'da'].includes(d.idioma) ? d.idioma : 'es';
  const responder = (env.AVISOS || '').split(',')[0].trim() || undefined;
  const cita = /^https:\/\//.test(env.CITA_URL || '') ? env.CITA_URL : '';
  const T = {
    es: { asunto: 'He recibido tu mensaje', partes: [`Hola, ${d.nombre}:`, 'Gracias por escribirme. He recibido tu mensaje y te contesto en un día laborable como mucho.', cita ? `Si prefieres contármelo en una llamada, reserva aquí 20 minutos:\n${cita}` : '', 'Si quieres añadir algo, responde a este correo o escríbeme por WhatsApp.', 'Un saludo,\nNerea'], pie: 'Recibes este correo porque has escrito desde la web de Fluivia.' },
    en: { asunto: 'We have received your message', partes: [`Hi ${d.nombre},`, 'Thank you for getting in touch. We have received your message and will reply within one working day.', cita ? `If you would rather talk it through on a call, book 20 minutes here:\n${cita}` : '', 'If you would like to add anything, just reply to this email.', 'Best regards,\nFluivia'], pie: 'You are receiving this email because you wrote to us through the Fluivia website.' },
    da: { asunto: 'Vi har modtaget din besked', partes: [`Hej ${d.nombre}`, 'Tak fordi du skrev til os. Vi har modtaget din besked og svarer senest inden for en arbejdsdag.', cita ? `Vil du hellere tage det i et opkald, kan du booke 20 minutter her:\n${cita}` : '', 'Vil du tilføje noget, så svar bare på denne mail.', 'Venlig hilsen\nFluivia'], pie: 'Du får denne mail, fordi du har skrevet til os via Fluivias hjemmeside.' },
  }[idioma];
  const texto = T.partes.filter(Boolean).join('\n\n');
  if (idioma === 'es') return { to: [d.email], reply_to: responder, ...personal(env, { asunto: T.asunto, texto, pie: T.pie }) };
  return { to: [d.email], reply_to: responder, subject: T.asunto, text: texto, html: html(texto, T.pie) };
}

// Plantillas para escribir desde la ficha. Se rellenan y se pueden cambiar antes de enviar.
// Las de España las firma Nerea (la firma completa, con el WhatsApp, la añade personal()).
export const PLANTILLAS = {
  'primer-contacto': {
    nombre: '1 · Primer correo: ¿os pasa esto? (España)',
    asunto: '{asunto_1}',
    texto: 'Hola, {nombre}:\n\nSoy Nerea, de Fluivia. Trabajo con {sector_plural} y hay algo que me encuentro casi siempre.\n\n{gancho} {coste}\n\n¿[[Te|Os]] pasa también en {empresa}? Con un sí o un no me basta, y así sé si tiene sentido que [[te|os]] cuente cómo lo están resolviendo otros.\n\nY si no es el caso, [[dímelo|decídmelo]] y no [[te|os]] vuelvo a escribir.\n\nUn saludo,\nNerea',
  },
  'segundo-contacto': {
    nombre: '2 · Cómo lo resuelven otros (España)',
    asunto: 'Re: {asunto_1}',
    texto: 'Hola, {nombre}:\n\n[[Te|Os]] escribí hace unos días sobre {problema}. [[Te|Os]] cuento cómo lo resuelven otros negocios como el [[tuyo|vuestro]], por si [[te|os]] sirve aunque no trabajemos juntos.\n\n{solucion}\n\nNo hace falta cambiar de programa: se monta encima de lo que ya [[usas|usáis]]. En Study and Beyond, una empresa pequeña, lo hicimos con los documentos y el seguimiento de cada cliente, y lo [[tienes|tenéis]] contado aquí:\nhttps://fluivia.es/caso-real.html\n\nSi [[quieres|queréis]], [[te|os]] preparo una demo con el nombre de {empresa} para que [[veas|veáis]] cómo quedaría. ¿[[Te|Os]] la mando?\n\nUn saludo,\nNerea',
  },
  'tercer-contacto': {
    nombre: '3 · La demo y la llamada (España)',
    asunto: 'La demo de {empresa}',
    texto: 'Hola, {nombre}:\n\nComo [[te|os]] contaba, he preparado una demo con el nombre de {empresa}. Se ve en cinco minutos:\n{demo}\n\n{oferta}\n\nSi [[te|os]] encaja, [[te|os]] lo enseño en una llamada de 20 minutos y [[te|os]] digo qué tendría sentido en [[tu|vuestro]] caso, en cuánto tiempo estaría funcionando y cuánto costaría. [[Puedes|Podéis]] elegir el hueco aquí:\n{cita}\n\nY si no es el momento, [[dímelo|decídmelo]] y no [[te|os]] vuelvo a escribir.\n\nUn saludo,\nNerea',
  },
  'caso-estudio': {
    nombre: 'Automatización gratis a cambio de caso real (España)',
    asunto: '¿[[Te|Os]] pasa esto en {empresa}?',
    texto: 'Hola, {nombre}:\n\nSoy Nerea, de Fluivia. Trabajo con {sector_plural} y hay algo que me encuentro casi siempre.\n\n{gancho} {coste}\n\nEstoy buscando un par de negocios de la zona para trabajar con ellos de cerca estos meses, y he pensado en {empresa}. [[Te propongo montarte|Os propongo montaros]] gratis una automatización para eso, o para lo que más tiempo [[te|os]] quite. A cambio, [[me dejarías|me dejaríais]] contarlo en la web como caso real, con [[tu|vuestra]] opinión y algunos datos de cómo ha ido.\n\nLa puesta en marcha no [[te|os]] cuesta nada. Cuando ya esté funcionando y lo [[estés|estéis]] usando, solo [[pagas|pagáis]] la cuota mensual, que cubre el mantenimiento, las copias de seguridad y los ajustes pequeños. Y si no [[te|os]] convence, lo dejamos ahí.\n\n¿Lo hablamos en una llamada de 20 minutos? [[Puedes|Podéis]] elegir el hueco aquí:\n{cita}\n\nUn saludo,\nNerea',
  },
  'linkedin-es': {
    nombre: '1 · Mensaje de LinkedIn (España)',
    asunto: 'Primer contacto',
    texto: 'Hola, {nombre}. Soy Nerea, de Fluivia. Una pregunta rápida: {pregunta} Lo pregunto porque trabajo con {sector_plural} y me lo encuentro casi siempre.',
  },
  'primer-contacto-dk': {
    nombre: '1 · Første mail: kender I det? (Danmark)',
    asunto: 'Kender I det hos {empresa}?',
    texto: 'Hej {nombre}\n\nJeg hedder Nerea og driver Fluivia her i Aarhus. Jeg arbejder med {sector_plural_da}, og der er én ting, jeg støder på næsten hver gang.\n\n{scene_da} Det føles sjældent som et problem, fordi det er fem minutter her og der. Men lagt sammen bliver det til timer hver uge.\n\nKender I det også hos {empresa}? Et ja eller et nej er nok, så ved jeg, om det giver mening at fortælle, hvordan andre har løst det.\n\nOg hvis det ikke er relevant, så sig til, så skriver jeg ikke igen.\n\nVenlig hilsen\nNerea\nFluivia',
  },
  'segundo-contacto-dk': {
    nombre: '2 · Hvordan andre løser det (Danmark)',
    asunto: 'Re: Kender I det hos {empresa}?',
    texto: 'Hej {nombre}\n\nJeg skrev for nogle dage siden om {problema_da}. Her er, hvordan andre virksomheder som jeres har løst det, hvis I kan bruge det, også selvom vi ikke ender med at arbejde sammen.\n\nDe gentagne opgaver kører af sig selv: svar på de faste spørgsmål, påmindelser og data, der skal flyttes fra ét sted til et andet. En medarbejder kigger kun på det, der er tvivl om, og det bygges oven på de programmer, I allerede bruger.\n\nHvis I vil, laver jeg en demo med {empresa}s navn, så I kan se, hvordan det ville se ud. Skal jeg sende den?\n\nVenlig hilsen\nNerea\nFluivia',
  },
  'linkedin-dk': {
    nombre: '1 · LinkedIn-besked (Danmark)',
    asunto: 'Første kontakt',
    texto: 'Hej {nombre}. Jeg hedder Nerea og driver Fluivia i Aarhus. Et hurtigt spørgsmål: {scene_da} Kender I det hos {empresa}?',
  },
  'caso-estudio-dk': {
    nombre: 'Gratis automatisering mod kundecase (Danmark)',
    asunto: 'En gratis automatisering til {empresa}',
    texto: 'Hej {nombre}\n\nJeg hedder Nerea og driver Fluivia her i Aarhus. Jeg hjælper {sector_plural_da} med at automatisere de opgaver, der gentager sig hver uge.\n\n{scene_da} Det føles sjældent som et problem, men lagt sammen bliver det til timer hver uge.\n\nLige nu leder jeg efter et par lokale virksomheder, som jeg kan arbejde tæt sammen med de næste måneder, og jeg tænkte på {empresa}. Mit forslag er, at jeg gratis sætter en automatisering op til den opgave, der tager mest tid hos jer. Til gengæld må jeg fortælle om det som kundecase på hjemmesiden, med jeres udtalelse og et par tal for, hvordan det er gået.\n\nOpsætningen koster ikke noget. Når det kører, og I bruger det, betaler I kun det månedlige beløb, som dækker vedligeholdelse, backup og små justeringer. Og hvis I ikke er tilfredse, stopper vi bare der.\n\nHar du 20 minutter i næste uge, så vi kan tale om det? Du kan vælge et tidspunkt her:\n{cita}\n\nVenlig hilsen\nNerea\nFluivia',
  },
  'tras-demo': {
    nombre: 'Después de la demo',
    asunto: '¿Qué [[te|os]] ha parecido la demo?',
    texto: 'Hola, {nombre}:\n\n[[Te|Os]] escribo para saber qué [[te|os]] pareció la demo de {empresa}. Casi siempre hay un caso que [[te|os]] ahorraría más tiempo que los demás. ¿Cuál sería el [[tuyo|vuestro]]?\n\nSi [[quieres|queréis]], lo vemos en 20 minutos y [[te|os]] digo cómo lo montaríamos con lo que ya [[usas|usáis]], en cuánto tiempo estaría funcionando y cuánto costaría. [[Reserva|Reservad]] el hueco que mejor [[te|os]] venga:\n{cita}\n\nUn saludo,\nNerea',
  },
  seguimiento: {
    nombre: 'Seguimiento',
    asunto: '¿[[Has|Habéis]] podido darle una vuelta?',
    texto: 'Hola, {nombre}:\n\nRetomo lo que hablamos. ¿[[Has|Habéis]] podido darle una vuelta? Si [[te|os]] ha surgido alguna duda, o [[quieres|queréis]] empezar por una parte más pequeña para probar, [[dímelo|decídmelo]] y lo ajusto.\n\nUn saludo,\nNerea',
  },
  'datos-facturacion': {
    nombre: 'Pedir los datos para facturar',
    asunto: 'Lo que necesito para la factura',
    texto: 'Hola, {nombre}:\n\nPara preparar la factura necesito estos datos:\n\n· Razón social\n· NIF\n· Dirección fiscal\n\n[[Te|Os]] facturo desde Dinamarca, que también es UE, así que la factura irá sin IVA y con “inversión del sujeto pasivo”: el IVA lo declaráis vosotros en vuestra declaración trimestral. Para eso vuestro NIF tiene que estar dado de alta en el registro de operaciones intracomunitarias (ROI). Si no lo está, vuestra gestoría lo hace en un momento con el modelo 036.\n\nGracias,\nNerea',
  },
  propuesta: {
    nombre: 'Envío de propuesta',
    asunto: 'La propuesta para {empresa}',
    texto: 'Hola, {nombre}:\n\nComo hablamos, [[te|os]] mando la propuesta para {empresa}: qué montaríamos, en cuánto tiempo y lo que cuesta.\n\nSi [[quieres|queréis]] repasarla juntos, [[respóndeme|respondedme]] a este correo o [[escríbeme|escribidme]] por WhatsApp y lo vemos.\n\nUn saludo,\nNerea',
  },
};

// El asunto del primer correo: corto y sobre algo que les pasa de verdad.
// Todos los contactos nuevos están en el primer nivel de conciencia: todavía no ven
// el problema. La secuencia sube un nivel en cada correo: 1) ¿os pasa esto?,
// 2) así lo resuelven otros, 3) la demo y la llamada.
// El asunto del primer correo: una pregunta sobre el problema, sin la solución.
const ASUNTO = {
  gestoria: '¿Cuántos correos [[mandas|mandáis]] cada trimestre pidiendo facturas?',
  inmobiliaria: '¿Quién contesta en {empresa} a un contacto de Idealista a las 21:30?',
  clinica: '¿Cuántas citas se [[te|os]] quedan vacías cada semana?',
  academia: '¿Cuántas horas se van en {empresa} en matrículas y avisos?',
  idiomas: '¿Cuántas tardes se van en {empresa} corrigiendo simulacros?',
  autoescuela: '¿Cuántos WhatsApps [[recibes|recibís]] para cambiar una práctica?',
  distribucion: '¿Cuánto tarda {empresa} en pasar los pedidos de WhatsApp?',
  consultoria: '¿Cuánto [[tardas|tardáis]] en mandar una propuesta después de la reunión?',
  comercio: '¿Cuántos WhatsApps [[contestas|contestáis]] mientras [[atiendes|atendéis]] el mostrador?',
  entrenador: '¿Cuántos clientes [[te|os]] mandan los pesos por WhatsApp?',
};

// Por qué importa, sin cifras inventadas (nivel 1).
const COSTE = {
  gestoria: 'Como son cinco minutos aquí y allá, casi nadie lo cuenta como un problema. Pero al final del trimestre suman días que no se dedican a asesorar.',
  inmobiliaria: 'Casi nadie lo ve como un problema, porque el contacto sigue en la bandeja. Pero el que contesta primero suele quedarse la visita.',
  clinica: 'Cada llamada parece poca cosa, pero corta la sesión, y un hueco vacío es una hora que ya no se recupera.',
  academia: 'Como es lo de siempre, casi nadie lo cuenta, pero son horas de secretaría y de profesorado que no van a las clases.',
  idiomas: 'Como siempre se ha hecho así, casi nadie lo cuenta como un problema, pero son tardes enteras que no van a preparar clases.',
  autoescuela: 'Cada mensaje parece poca cosa, pero sumados son horas a la semana, y cada hueco que no se vuelve a ocupar es una clase que no se cobra.',
  distribucion: 'Como es solo un rato cada mañana, casi nadie lo ve como un problema, pero es ahí donde se cuelan los errores en los pedidos.',
  consultoria: 'Como cada propuesta es distinta, parece normal tardar, pero mientras tanto el cliente se enfría.',
  comercio: 'Cada pregunta son dos minutos, pero cortan las ventas del mostrador y muchas se quedan sin contestar.',
  entrenador: 'Como es solo un mensaje cada vez, casi nadie lo cuenta, pero es ahí donde se pierde quién está avanzando y quién está dejando de entrenar.',
};

// El problema en pocas palabras, para retomarlo en el segundo correo.
const PROBLEMA = {
  gestoria: 'el tiempo que se va cada trimestre pidiendo facturas', inmobiliaria: 'los contactos de los portales que llegan fuera de horario',
  clinica: 'las llamadas en mitad de las sesiones y los huecos vacíos', academia: 'las horas que se van en matrículas, avisos y correcciones',
  idiomas: 'las tardes que se van corrigiendo simulacros', autoescuela: 'los WhatsApps para cuadrar las prácticas',
  distribucion: 'los pedidos de WhatsApp que se pasan a mano', consultoria: 'el tiempo que tarda en salir una propuesta',
  comercio: 'las preguntas que llegan mientras se atiende el mostrador',
  entrenador: 'los planes en PDF y los pesos que llegan por WhatsApp',
};

// Cómo lo resuelven otros negocios (nivel 2: saben que hay solución, todavía sin vender).
const SOLUCION = {
  gestoria: 'Las gestorías que mejor lo llevan no persiguen a nadie. Cada cliente recibe su lista de lo que falta y un enlace para subirlo, los recordatorios salen solos y las facturas se leen al llegar. El equipo solo revisa lo que tiene dudas.',
  inmobiliaria: 'Las agencias que más visitas cierran contestan en un minuto, también de noche. El contacto recibe la ficha del inmueble y un par de preguntas, y al agente le llega por la mañana con la visita propuesta.',
  clinica: 'Las clínicas con la agenda llena dejan que los pacientes reserven online, les mandan un recordatorio para confirmar y, si alguien cancela, avisan solas a la lista de espera. El teléfono suena mucho menos.',
  academia: 'Las academias que mejor lo llevan hacen la matrícula online con una prueba de nivel, avisan a las familias por grupo y dejan que los exámenes de práctica se corrijan solos.',
  idiomas: 'Las academias que mejor lo llevan dejan que los simulacros se corrijan solos. El alumno ve en qué falla en cuanto termina, y el profesor ve en un panel qué tiene que repasar cada grupo.',
  autoescuela: 'Las autoescuelas que mejor lo llevan dejan que los alumnos reserven las prácticas desde el móvil, con los huecos libres de cada profesor. Si alguien cancela, el hueco se ofrece solo a la lista de espera.',
  distribucion: 'Las distribuidoras que mejor lo llevan dejan que los pedidos de WhatsApp se lean solos y entren en el programa de gestión con los códigos de producto. Alguien revisa solo lo que no está claro.',
  consultoria: 'Las agencias que más cierran sacan la propuesta el mismo día de la reunión, a partir de un borrador con lo hablado y sus tarifas, y la persona solo la revisa.',
  comercio: 'Los comercios que mejor lo llevan contestan solos las preguntas de siempre, con el horario y el stock de verdad, y la persona solo atiende lo que necesita a alguien de la tienda.',
  entrenador: 'Los entrenadores y nutricionistas que mejor lo llevan tienen a sus clientes en un portal con su nombre: ahí ven el entreno y el plan de comidas, apuntan los pesos y rellenan la revisión de cada semana. Ellos solo miran quién se ha estancado.',
};

// Lo mismo, en danés (nivel 1 y 2).
const ESCENA_DA = {
  gestoria: 'Hvert kvartal går der timer med at bede kunderne om bilag og taste fakturaer ind.',
  inmobiliaria: 'En køber skriver via portalen kl. 21.30, og når der bliver svaret næste dag, har vedkommende allerede ringet til en anden mægler.',
  clinica: 'Telefonen ringer midt i behandlingerne, og tider fra afbud bliver stående tomme.',
  academia: 'Tilmeldinger, beskeder til familierne og rettelser tager timer, der ikke går til undervisningen.',
  idiomas: 'Rettelse af prøver tager lærernes eftermiddage, og eleven finder først ud af, hvad der går galt, når det er for sent.',
  autoescuela: 'Køretimerne bliver aftalt over sms, og hver aflysning i sidste øjeblik betyder en bil, der holder stille.',
  distribucion: 'Hver morgen taster nogen ordrer fra sms og mail ind i hånden.',
  consultoria: 'Hvert tilbud bliver lavet forfra ud fra det sidste, og nye kunder starter med at jagte adgange.',
  comercio: 'De samme spørgsmål kommer på Messenger og Instagram, mens der er kunder ved disken.',
  entrenador: 'Programmerne bliver sendt som PDF, og vægtene kommer på WhatsApp, så det er svært at se, hvem der faktisk følger med.',
};
const PROBLEMA_DA = {
  gestoria: 'tiden, der går med at jagte bilag hvert kvartal', inmobiliaria: 'henvendelser fra portalerne uden for åbningstiden',
  clinica: 'opkald midt i behandlingerne og tomme tider', academia: 'tiden, der går med tilmeldinger og beskeder',
  idiomas: 'eftermiddagene, der går med at rette prøver', autoescuela: 'sms\'erne for at få køretimerne til at passe',
  distribucion: 'ordrer, der tastes ind i hånden', consultoria: 'tiden, før et tilbud bliver sendt',
  comercio: 'spørgsmålene, der kommer, mens der er kunder ved disken',
  entrenador: 'PDF-programmerne og vægtene på WhatsApp',
};


// La frase del primer correo que muestra que sabemos cómo es su día a día.
const GANCHO = {
  gestoria: 'En muchas gestorías, cada trimestre se va media semana persiguiendo facturas y contestando “¿hasta cuándo tengo para el IVA?”.',
  inmobiliaria: 'En muchas inmobiliarias, un contacto que escribe desde Idealista a las nueve de la noche ya ha llamado a otra agencia cuando se le contesta al día siguiente.',
  clinica: 'En muchas clínicas, el teléfono suena en mitad de las sesiones y los huecos de las cancelaciones se quedan vacíos.',
  academia: 'En muchas academias, las matrículas de septiembre y las renovaciones de junio se comen horas, y las familias preguntan lo mismo cada semana.',
  idiomas: 'En muchas academias de idiomas, corregir simulacros se lleva las tardes del profesorado y el alumno se entera de en qué falla cuando ya es tarde.',
  autoescuela: 'En muchas autoescuelas, las prácticas se cuadran por WhatsApp y cada cancelación de última hora es un coche parado.',
  distribucion: 'En muchas distribuidoras, cada mañana alguien pasa a mano los pedidos que llegan por WhatsApp, audios incluidos.',
  consultoria: 'En muchas consultorías y agencias, cada propuesta se rehace copiando la anterior y cada cliente nuevo empieza persiguiendo accesos.',
  comercio: 'En muchos comercios, las mismas preguntas llegan por WhatsApp e Instagram mientras se atiende el mostrador.',
  entrenador: 'Lo normal es mandar los planes en PDF y recibir los pesos y las fotos de las comidas por WhatsApp, mezclados con todo lo demás.',
};

// Lo que más vendemos en cada sector, para el primer correo (si no hay, el párrafo no sale).
const OFERTA_ACADEMIA = 'También montamos plataformas para que [[tus|vuestros]] alumnos practiquen con exámenes modelo al estilo de Cambridge o IELTS, que se corrigen solos. Ellos practican desde donde quieran, [[te ahorras|os ahorráis]] horas de corrección y, desde el área del profesorado, [[ves|veis]] de un vistazo quién está listo para presentarse y qué partes conviene repasar en clase.\n\nY si [[tienes|tenéis]] en mente otros recursos digitales, los hacemos a medida. Por ejemplo, listas de vocabulario interactivas, listenings con [[tus|vuestros]] propios audios, un banco de writings con los comentarios del profesor, ejercicios dinámicos para la pizarra, una plataforma de aprendizaje completa para complementar el libro o sustituirlo, o un área para que las familias vean cómo avanza cada alumno.';
const OFERTA = {
  academia: OFERTA_ACADEMIA,
  idiomas: OFERTA_ACADEMIA,
  autoescuela: 'También montamos un portal con el nombre de [[tu|vuestra]] autoescuela donde los alumnos hacen tests del teórico que se corrigen solos y reservan sus prácticas desde el móvil. [[Ves|Veis]] quién está listo para el examen y qué temas le cuestan, y si alguien cancela, el hueco se ofrece solo a la lista de espera.',
};

// ---- Correos en español: los firma Nerea, como en Study and Beyond -------------
// Remitente “Nerea de Fluivia”, texto sin tarjeta (parece escrito a mano) y, al
// final, la firma con el isotipo y el WhatsApp de España.
export const WHATSAPP_ES = '+34 635 369 915';
const WHATSAPP_URL = 'https://wa.me/34635369915';
const FIRMA_IMG = 'https://fluivia.es/assets/img/firma-correo.png';
export const FIRMA_TEXTO_ES = `Nerea Clemente\nFluivia\nWhatsApp: ${WHATSAPP_ES}\ninfo@fluivia.es\nfluivia.es`;
const direccion = (env) => (/<([^>]+)>/.exec(env.REMITENTE || '') || [])[1] || 'info@fluivia.ai';
export const remitenteNerea = (env) => `Nerea de Fluivia <${direccion(env)}>`;
export const firmaNerea = (c) => idiomaDe(c) === 'es';

export function personal(env, { asunto, texto, pie = '' }) {
  const t = String(texto).replace(/\r/g, '').trim();
  const enlace = (x) => esc(x).replace(/(https:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" style="color:#123F35;font-weight:bold">$1</a>');
  const parrafos = t.split(/\n\s*\n/).map((p) => `<p style="margin:0 0 14px">${p.split('\n').map(enlace).join('<br>')}</p>`).join('\n');
  const F = 'Arial,Helvetica,sans-serif';
  const firma = `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px"><tr>
  <td style="vertical-align:top;padding:2px 14px 0 0"><img src="${FIRMA_IMG}" width="56" height="56" alt="Fluivia" style="display:block;width:56px;height:56px;border:0;border-radius:12px"></td>
  <td style="vertical-align:top;font-family:${F}">
    <div style="font:bold 17px/1.3 ${F};color:#123F35">Nerea Clemente</div>
    <div style="font:15px/1.4 ${F};color:#5B6662">Fluivia</div>
    <div style="font:14px/1.7 ${F};margin-top:8px">
      <a href="${WHATSAPP_URL}" style="color:#123F35">WhatsApp: ${WHATSAPP_ES}</a><br>
      <a href="mailto:info@fluivia.es" style="color:#123F35;text-decoration:none">info@fluivia.es</a><br>
      <a href="https://fluivia.es" style="color:#123F35;text-decoration:none">fluivia.es</a>
    </div>
  </td></tr></table>`;
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:16px;background:#FFFFFF"><div style="max-width:600px;font:15px/1.6 ${F};color:#1C2B27">
${parrafos}
${firma}
${pie ? `<p style="font-size:12px;color:#5B6662;margin-top:22px">${esc(pie)}</p>` : ''}
</div></body></html>`;
  return { from: remitenteNerea(env), subject: String(asunto).replace(/\s+/g, ' ').trim(), text: `${t}\n\n--\n${FIRMA_TEXTO_ES}`, html };
}

// El correo que se escribe desde la ficha: firmado por Nerea si es en español.
export function deFicha(env, c, asunto, texto) {
  return firmaNerea(c) ? personal(env, { asunto, texto }) : { subject: asunto, text: texto, html: html(texto) };
}

const SECTOR_DA_PLURAL = { autoescuela: 'køreskoler', idiomas: 'sprogskoler', gestoria: 'bogholderier og revisorer', inmobiliaria: 'ejendomsmæglere', clinica: 'klinikker', academia: 'skoler og kursuscentre', distribucion: 'grossister', consultoria: 'konsulenthuse og bureauer', comercio: 'butikker', entrenador: 'personlige trænere og kostvejledere' };

export function rellenar(t, c, env) {
  const s = sectorTexto(c.sector);
  const nombre = (c.nombre || '').split(/\s+/)[0] || '';
  const dk = c.pais === 'DK';
  const vals = { nombre, empresa: c.empresa || (dk ? 'jer' : 'tu negocio'), sector_plural: s.plural, sector: s.una,
    sector_plural_da: SECTOR_DA_PLURAL[c.sector] || 'små virksomheder', demo: enlaceDemo(env, c.sector, c.empresa, idiomaDe(c)), cita: env.CITA_URL || 'responde a este correo y buscamos un hueco',
    oferta: OFERTA[c.sector] || '',
    asunto_1: ASUNTO[c.sector] || '¿Cuánto tiempo se va en {empresa} en tareas que se repiten?',
    // Para meterla en una frase: “Una pregunta rápida: ¿cuántas…?”
    pregunta: (ASUNTO[c.sector] || '¿Cuánto tiempo se va en {empresa} en tareas que se repiten?').replace(/^¿(.)/, (m, x) => '¿' + x.toLowerCase()),
    coste: COSTE[c.sector] || 'Como son cinco minutos aquí y allá, casi nadie lo cuenta como un problema, pero sumados son horas cada semana.',
    problema: PROBLEMA[c.sector] || 'las tareas que se repiten cada semana',
    solucion: SOLUCION[c.sector] || 'Los negocios que mejor lo llevan automatizan lo que se repite: las preguntas de siempre, los recordatorios y los datos que se pasan de un sitio a otro. La persona solo revisa lo que tiene dudas.',
    scene_da: ESCENA_DA[c.sector] || 'De samme opgaver gentager sig hver uge: svar på de faste spørgsmål, påmindelser og data, der skal flyttes fra ét sted til et andet.',
    problema_da: PROBLEMA_DA[c.sector] || 'de opgaver, der gentager sig hver uge',
    gancho: GANCHO[c.sector] || 'Muchas pequeñas empresas pierden horas cada semana contestando lo mismo, pidiendo papeles o pasando datos de un sitio a otro.' };
  // Sin nombre de persona: “Hola:” / “Hej” en vez de “Hola, :”.
  // Dos pasadas: algunos valores (el asunto del sector) llevan a su vez {empresa}.
  const poner = (x) => x.replace(/\{(\w+)\}/g, (m, k) => (k in vals ? vals[k] : m));
  return poner(poner(String(t))).replace(/\n{3,}/g, '\n\n')
    // Con nombre de persona se le habla de tú; sin él, de vosotros: [[tú|vosotros]].
    .replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, (m, tu, vos) => (nombre ? tu : vos))
    .replace(/^Hola, ([:.])/, 'Hola$1').replace(/^Hej ([.\n])/, (m, x) => (x === '.' ? 'Hej.' : 'Hej\n'));
}
