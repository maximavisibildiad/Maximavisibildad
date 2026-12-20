/* Formulario propio: una pregunta por pantalla, todo en la misma URL.
   Paciente o facturacion menor a $10 M: ningun evento a Meta, ningun envio, ningun dato personal.
   Califica: un Lead (pixel) + envio al webhook, y recien despues el calendario. */
(function () {
  'use strict';
  var C = window.GP_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var hoy = function () { return new Date().toISOString().slice(0, 10); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var medir = function (ev, x) { if (window.GPMedir) window.GPMedir(ev, x || {}); };

  /* ---- titulo segun d (lista cerrada, textContent) y parametros de la campana ---- */
  var TITULOS = {
    ciudades: 'Doctor, tu pauta no está fallando: te está trayendo gente que no puede venir a tu consultorio',
    pocos: 'Te escriben muchos por la pauta, pero pocos llegan a la valoración. Aquí te muestro por qué',
    tarde: 'Si tu clínica responde después de 5 minutos, ese paciente ya se fue con otro',
    caso: 'Un odontólogo invirtió $5,5 millones en pauta y facturó más de $60 millones en 4 meses. Así lo hicimos',
    seleccion: 'No trabajo con todos los odontólogos. Mira si tu clínica califica',
    precio: 'Te preguntan el precio y te dejan en visto. El problema no es el precio',
    promocionar: 'Darle «promocionar» te trae me gusta. Esto es lo que te trae pacientes',
    retarget: 'Así convierten los mensajes de la pauta en pacientes que sí llegan a la valoración'
  };
  var TITULO_DEFECTO = TITULOS.retarget;
  var q = new URLSearchParams(location.search), P = {};
  try { P = JSON.parse(sessionStorage.getItem('gp_params') || '{}'); } catch (e) {}
  ['d', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ad_name', 'fbclid'].forEach(function (k) { if (q.get(k)) P[k] = q.get(k).slice(0, 200); });
  if (!P.url_entrada) P.url_entrada = location.origin + location.pathname;
  try { sessionStorage.setItem('gp_params', JSON.stringify(P)); } catch (e) {}
  var d = Object.prototype.hasOwnProperty.call(TITULOS, P.d) ? P.d : '';
  $('titulo').textContent = TITULOS[d] || TITULO_DEFECTO;

  /* ---- preguntas ---- */
  var O = function (a) { return a.map(function (x) { return { v: x[0], t: x[1] }; }); };
  var PASOS = [
    { k: 'persona', t: '¿Quién eres?', o: O([['doctor', 'Doctor o dueño de la clínica'], ['equipo', 'Equipo o administración de una clínica'], ['paciente', 'Soy paciente buscando un doctor']]) },
    { k: 'tipo', t: '¿Qué tipo de clínica tienes?', o: O([['odontologia', 'Odontología'], ['armonizacion', 'Armonización o medicina estética'], ['cirugia', 'Cirugía plástica'], ['otra_citas', 'Otra especialidad con citas'], ['otro_negocio', 'Otro negocio sin citas']]) },
    { k: 'facturacion_rango', t: '¿Cuánto factura tu clínica al mes?', o: O([['menos_10', 'Menos de $10 millones'], ['10_50', 'Entre $10 y $50 millones'], ['50_100', 'Entre $50 y $100 millones'], ['mas_100', 'Más de $100 millones']]) },
    { k: 'ciudad', t: '¿En qué ciudad está tu clínica?', o: O([['Cali', 'Cali'], ['Medellín', 'Medellín'], ['Bogotá', 'Bogotá'], ['Cartagena', 'Cartagena'], ['otra', 'Otra']]), otra: true },
    { k: 'problema', t: '¿Cuál es el mayor problema de tu clínica hoy?', o: O([['pocos_nuevos', 'Me escriben pocos pacientes nuevos'], ['no_agendan', 'Me escriben, preguntan el precio y no agendan'], ['no_llegan', 'Agendan, pero no llegan a la cita'], ['no_cierran', 'Llegan a la cita, pero no cierran'], ['sin_medicion', 'No sé cuántos pacientes me trae la pauta ni cuánto me cuestan']]) },
    { k: 'decisor', t: '¿Quién más decide si invertir en la clínica?', ayuda: 'Si decides con alguien más, lo ideal es que esté en la llamada.', o: O([['yo', 'Solo yo'], ['socio', 'Mi socio o socios, o mi pareja'], ['otra', 'Otra persona']]), contacto: true }
  ];
  var R = {}, idx = 0, enviando = false;
  var sec = $('form-sec'), cont = $('pasos'), prog = $('form-prog'), atras = $('atras');

  function ver(id) {
    ['vsl-sec', 'form-sec', 'vista-paciente', 'vista-nocalifica', 'vista-calendario', 'vista-error'].forEach(function (s) { $(s).hidden = (s !== id); });
    if (id !== 'vsl-sec') { var v = $('vsl'); if (v && !v.paused) v.pause(); $(id).scrollIntoView(); var h = $(id).querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
  }
  function limpiar() { while (cont.firstChild) cont.removeChild(cont.firstChild); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  function pintarPaso() {
    limpiar(); var p = PASOS[idx];
    prog.style.width = (idx / (PASOS.length + 1) * 100) + '%'; atras.hidden = idx === 0;
    var h = el('h2', 'qh', p.t); h.id = 'q-titulo'; cont.appendChild(h);
    if (p.ayuda) cont.appendChild(el('p', 's', p.ayuda));
    var caja = el('div', 'ops'); caja.setAttribute('role', 'group'); caja.setAttribute('aria-labelledby', 'q-titulo'); cont.appendChild(caja);
    p.o.forEach(function (o) {
      var b = el('button', 'op', o.t); b.type = 'button';
      b.onclick = function () { elegir(p, o, caja); };
      caja.appendChild(b);
    });
  }
  function elegir(p, o, caja) {
    if (p.otra && o.v === 'otra') {
      if (caja.querySelector('input')) return;
      var i = el('input'); i.placeholder = 'Escribe tu ciudad'; i.setAttribute('aria-label', 'Tu ciudad'); i.maxLength = 60;
      var b = el('button', 'btn', 'Continuar'); b.type = 'button';
      b.onclick = function () { if (!i.value.trim()) { i.focus(); return; } R[p.k] = i.value.trim(); avanzar(); };
      caja.appendChild(i); caja.appendChild(b); i.focus(); return;
    }
    if (p.contacto) {
      R[p.k] = o.v;
      if (o.v !== 'yo' && !caja.querySelector('input')) {
        var c = el('input'); c.placeholder = 'WhatsApp o correo de esa persona (opcional)'; c.setAttribute('aria-label', 'Contacto de quien decide, opcional'); c.maxLength = 120;
        var b2 = el('button', 'btn', 'Continuar'); b2.type = 'button';
        b2.onclick = function () { R.contacto_decisor = c.value.trim(); avanzar(); };
        caja.appendChild(c); caja.appendChild(b2); c.focus(); return;
      }
      avanzar(); return;
    }
    R[p.k] = o.v; avanzar();
  }
  function avanzar() {
    var p = PASOS[idx];
    if (p.k === 'persona' && R.persona === 'paciente') { medir('paciente', {}); ver('vista-paciente'); return; }
    if ((p.k === 'tipo' && R.tipo === 'otro_negocio') || (p.k === 'facturacion_rango' && R.facturacion_rango === 'menos_10')) {
      store.set('dq', hoy()); medir('no_califica', {}); ver('vista-nocalifica'); return;
    }
    idx++;
    if (idx < PASOS.length) pintarPaso(); else pintarContacto();
  }
  function volver() { if (idx > 0) { idx--; pintarPaso(); } else ver('vsl-sec'); }
  atras.onclick = volver;

  /* ---- contacto + casillas ---- */
  function pintarContacto() {
    limpiar(); prog.style.width = (PASOS.length / (PASOS.length + 1) * 100) + '%'; atras.hidden = false;
    var f = $('plantilla-contacto').content.cloneNode(true); cont.appendChild(f);
    $('f-contacto').addEventListener('submit', enviar);
  }

  /* ---- util de datos ---- */
  function cookie(n) { var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; }
  function tel(s) { var n = String(s).replace(/\D/g, ''); if (n.length === 12 && n.indexOf('57') === 0) n = n.slice(2); return /^3\d{9}$/.test(n) ? '57' + n : ''; }
  function sha(s) {
    if (!(window.crypto && crypto.subtle)) return Promise.resolve('');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }, function () { return ''; });
  }
  function norm(s) { return String(s).toLowerCase().trim(); }
  function ciudadNorm(s) { return norm(s).normalize('NFD').replace(/[^a-z]/g, ''); }

  function enviar(ev) {
    ev.preventDefault(); if (enviando) return;
    var f = ev.target, err = $('f-error'); err.textContent = '';
    var nombre = f.nombre.value.trim(), clinica = f.clinica.value.trim(), correo = f.correo.value.trim(), w = tel(f.whatsapp.value);
    if (!nombre || !clinica) { err.textContent = 'Escribe tu nombre y el de tu clínica.'; return; }
    if (!w) { err.textContent = 'Escribe tu WhatsApp con 10 dígitos, por ejemplo 315 123 4567.'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) { err.textContent = 'Escribe un correo válido: ahí llega la invitación a la llamada.'; return; }
    if (!f.consent.checked) { err.textContent = 'Para agendar necesitamos tu autorización para usar tus datos.'; return; }
    enviando = true; f.querySelector('button[type=submit]').disabled = true;
    /* quien ya dio facturacion baja hoy y cambio la respuesta: no se envia nada (spec 4.2, boton atras) */
    if (store.get('dq') === hoy()) { store.set('cambio_facturacion', '1'); medir('cambio_facturacion', {}); ver('vista-nocalifica'); return; }

    var suf = Date.now() + '_' + Math.random().toString(36).slice(2, 10);
    var eventId = 'lead_' + suf, schId = 'sch_' + suf, ahora = new Date();
    store.set('lead_event_id', eventId); store.set('sch_event_id', schId); store.set('califica', '1');
    var fbclid = P.fbclid || '', fbc = cookie('_fbc') || (fbclid ? 'fb.1.' + Date.now() + '.' + fbclid : '');
    var consentTexto = f.querySelector('label[for=consent]').textContent.trim();
    var base = {
      nombre: nombre, clinica: clinica, whatsapp: '+' + w, correo: correo,
      persona: R.persona, tipo: R.tipo, facturacion_rango: R.facturacion_rango, ciudad: R.ciudad, problema: R.problema,
      decisor: R.decisor, contacto_decisor: R.contacto_decisor || '',
      califica: true, origen: 'pagina', etiquetas: ['origen-pagina', 'califica', 'consent-datos'].concat(f.contenido.checked ? ['consent-contenido'] : []),
      consent_texto: consentTexto, consent_fecha: ahora.toISOString(), consent_version: C.CONSENT_VERSION, consent_contenido: !!f.contenido.checked,
      event_id: eventId, schedule_event_id: schId, d: d, ad_name: P.ad_name || '', fbclid: fbclid, fbp: cookie('_fbp'), fbc: fbc, url_entrada: P.url_entrada || ''
    };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (k) { base[k] = P[k] || ''; });
    var partes = nombre.split(/\s+/);
    Promise.all([sha(norm(correo)), sha(w), sha(norm(partes[0])), sha(partes.length > 1 ? norm(partes.slice(1).join('')) : ''), sha(ciudadNorm(R.ciudad || '')), sha('co')]).then(function (h) {
      base.hash = { em: h[0], ph: h[1], fn: h[2], ln: h[3], ct: h[4], country: h[5] };
      /* Lead: unico evento del embudo para quien califica; mismo event_id que el servidor */
      if (window.fbq) window.fbq('track', 'Lead', { content_name: R.tipo }, { eventID: eventId });
      medir('califica', { event_id: eventId });
      return mandar(base, 0);
    }).then(function (ok) {
      if (ok) mostrarCalendario(); else { medir('webhook_fallo', { event_id: eventId }); ver('vista-error'); }
    });
  }
  function mandar(payload, intento) {
    if (!C.WEBHOOK_URL) return Promise.resolve(true); /* modo prueba: no se envia */
    return fetch(C.WEBHOOK_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return true; })
      .catch(function () { return intento < 2 ? mandar(payload, intento + 1) : false; });
  }
  function mostrarCalendario() {
    ver('vista-calendario'); var caja = $('cal-caja');
    if (C.CALENDAR_URL) {
      var fr = el('iframe'); fr.src = C.CALENDAR_URL; fr.title = 'Calendario para agendar tu diagnóstico'; fr.loading = 'lazy'; fr.setAttribute('scrolling', 'yes'); caja.appendChild(fr);
    } else caja.appendChild(el('p', 'aviso-dev', 'Calendario por conectar (CALENDAR_URL vacío en config.js).'));
  }

  /* ---- abrir el formulario desde el boton del 40 % ---- */
  document.addEventListener('gp:abrir-form', function () {
    if (!enviando) { idx = 0; R = {}; ver('form-sec'); pintarPaso(); }
  });
  document.querySelectorAll('[data-corregir]').forEach(function (b) { b.onclick = function () { if (idx >= PASOS.length) idx = PASOS.length - 1; ver('form-sec'); pintarPaso(); }; });
  document.querySelectorAll('[data-volver-video]').forEach(function (b) { b.onclick = function () { ver('vsl-sec'); }; });
})();
