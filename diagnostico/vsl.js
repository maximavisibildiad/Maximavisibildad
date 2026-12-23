/* Reproductor propio del VSL. Sin librerias. Nunca llama a fbq: la retencion es solo medicion interna. */
(function () {
  'use strict';
  var C = window.GP_CONFIG || {};
  var KEY = 'vsl_' + C.VSL_VERSION;
  var $ = function (id) { return document.getElementById(id); };
  var v = $('vsl'), tapSonido = $('tap-sonido'), tapPlay = $('tap-play'), bar = $('bar'), fill = $('bar-fill'),
    btn = $('btn-diag'), msg = $('msg-boton'), reanudar = $('reanudar'), bReanudar = $('b-reanudar'), bInicio = $('b-inicio'), final = $('final');
  if (!v) return;

  /* ---- estado persistente ---- */
  var st = { desbloqueado: false, maxVisto: 0, v: C.VSL_VERSION };
  try { var g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g && g.v === C.VSL_VERSION) st = g; } catch (e) {}
  function guardar() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ---- medicion interna (configurable por constante; nunca fbq) ---- */
  var sid = Math.random().toString(36).slice(2, 10);
  var P = {}; try { P = JSON.parse(sessionStorage.getItem('gp_params') || '{}'); } catch (e) {}
  function medir(ev, extra) {
    var d = { sid: sid, v: C.VSL_VERSION, d: P.d || '', utm_content: P.utm_content || '', ev: ev, ts: Date.now(), hook: v.getAttribute('data-hook') || '' };
    for (var k in extra) d[k] = extra[k];
    try { var l = JSON.parse(localStorage.getItem('gp_med_log') || '[]'); l.push(d); localStorage.setItem('gp_med_log', JSON.stringify(l.slice(-200))); } catch (e) {}
    if (C.MEDICION && C.MEDICION.CONSOLA) console.debug('[med]', d);
    if (window.GPEnviar) window.GPEnviar(d);
    if (C.MEDICION && C.MEDICION.ENDPOINT) { try { fetch(C.MEDICION.ENDPOINT, { method: 'POST', body: JSON.stringify(d), keepalive: true, headers: { 'Content-Type': 'application/json' } }); } catch (e) {} }
  }
  window.GPMedir = medir;

  /* ---- util ---- */
  function dur() { return isFinite(v.duration) && v.duration > 0 ? v.duration : 0; }
  function mm(s) { return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
  function pintar() { var d = dur(); fill.style.width = d ? Math.min(100, st.maxVisto / d * 100) + '%' : '0%'; bar.setAttribute('aria-valuenow', d ? Math.round(st.maxVisto / d * 100) : 0); }
  function chequearBoton() {
    var d = dur();
    if (!st.desbloqueado && d && st.maxVisto >= C.UMBRAL_BOTON * d) { st.desbloqueado = true; guardar(); medir('boton_visible', {}); }
    if (st.desbloqueado) { btn.hidden = false; msg.hidden = true; }
  }

  /* ---- reproduccion ---- */
  var decilMax = 0, conSonido = false, adelantoOk = true;
  v.playbackRate = 1;
  v.addEventListener('ratechange', function () { if (v.playbackRate !== 1) v.playbackRate = 1; });
  v.addEventListener('timeupdate', function () {
    var t = v.currentTime;
    if (!v.seeking && !v.paused) {
      if (t > st.maxVisto + 1.5) { v.currentTime = st.maxVisto; return; } /* salto hacia adelante: se devuelve */
      if (t > st.maxVisto) st.maxVisto = t;
    }
    var d = dur(); pintar(); chequearBoton();
    if (d) { var dec = Math.floor(st.maxVisto / d * 10); while (decilMax < dec) { decilMax++; medir('decil', { decil: decilMax }); } }
    if (Math.floor(t) % 5 === 0) guardar();
  });
  v.addEventListener('seeking', function () { if (v.currentTime > st.maxVisto + 1) v.currentTime = st.maxVisto; });
  v.addEventListener('pause', guardar);
  v.addEventListener('ended', function () { st.maxVisto = dur(); guardar(); pintar(); chequearBoton(); final.hidden = false; medir('fin', {}); });
  v.addEventListener('play', function () { tapPlay.hidden = true; final.hidden = true; });
  v.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function intentarPlay() {
    var p = v.play();
    if (p && p.then) p.then(function () { medir('play', { sonido: !v.muted }); }, function () { tapPlay.hidden = false; tapSonido.hidden = true; medir('autoplay_bloqueado', {}); });
  }
  function conSonidoDesde(t) {
    v.muted = false; conSonido = true; tapSonido.hidden = true; tapPlay.hidden = true; reanudar.hidden = true;
    try { v.currentTime = t; } catch (e) {} intentarPlay(); medir('sonido', { desde: Math.round(t) });
  }
  tapSonido.addEventListener('click', function () { conSonidoDesde(0); });
  tapPlay.addEventListener('click', function () { conSonidoDesde(v.currentTime || 0); });
  v.addEventListener('click', function () { if (!conSonido) return; if (v.paused) v.play(); else v.pause(); });
  $('b-repetir').addEventListener('click', function () { final.hidden = true; v.currentTime = 0; v.play(); });

  /* barra: no se arrastra ni se adelanta; un toque solo vuelve atras */
  bar.addEventListener('click', function (e) {
    var r = bar.getBoundingClientRect(), d = dur(); if (!d) return;
    var t = (e.clientX - r.left) / r.width * d;
    if (t <= st.maxVisto) v.currentTime = Math.max(0, t);
  });

  /* ---- arranque ---- */
  function arrancar() {
    pintar(); chequearBoton();
    if (st.maxVisto >= 5 && dur() && st.maxVisto < dur() - 2) {
      reanudar.hidden = false; bReanudar.textContent = 'Seguir donde ibas (min ' + mm(st.maxVisto) + ')';
      bReanudar.onclick = function () { medir('reanudar', {}); conSonidoDesde(st.maxVisto); };
      bInicio.onclick = function () { reanudar.hidden = true; v.muted = true; v.currentTime = 0; tapSonido.hidden = false; intentarPlay(); };
      tapSonido.hidden = true; v.pause();
      return;
    }
    tapSonido.hidden = false;
    intentarPlay();
  }
  /* El toque para ver va visible desde el inicio: el navegador de Instagram en iPhone no carga los metadatos
     del video hasta que la persona toca, y esperar 'loadedmetadata' dejaba el video sin ningun boton (JP 2026-12-23). */
  if (v.readyState >= 1) arrancar();
  else { tapSonido.hidden = false; v.addEventListener('loadedmetadata', arrancar, { once: true }); intentarPlay(); }

  btn.addEventListener('click', function () { medir('boton', {}); document.dispatchEvent(new CustomEvent('gp:abrir-form')); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { guardar(); medir('salida', { maxVisto: Math.round(st.maxVisto) }); } });
  window.addEventListener('pagehide', guardar);
})();
