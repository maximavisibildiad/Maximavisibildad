/* Envio de la medicion interna al formulario de Google (nunca a Meta). Se carga con defer y cada envio va en segundo plano. */
(function () {
  var C = window.GP_CONFIG || {}, M = C.MEDICION || {};
  var disp = ((window.matchMedia && matchMedia('(pointer:coarse)').matches) ? 'movil' : 'pc') + '-' + (window.innerWidth || 0);
  window.GPEnviar = function (d) {
    if (!M.FORM || !M.CAMPOS) return;
    try {
      var extra = {}; for (var k in d) if (['sid', 'v', 'd', 'ev', 'ts', 'utm_content', 'hook'].indexOf(k) < 0) extra[k] = d[k];
      var f = new URLSearchParams();
      f.append(M.CAMPOS.sesion, d.sid || '');
      f.append(M.CAMPOS.version, (d.v || C.VSL_VERSION || '') + (d.hook ? ' ' + d.hook : ''));
      f.append(M.CAMPOS.anuncio, (d.d || '') + (d.utm_content ? ' | ' + d.utm_content : ''));
      f.append(M.CAMPOS.evento, d.ev || '');
      f.append(M.CAMPOS.valor, JSON.stringify(extra).slice(0, 300));
      f.append(M.CAMPOS.dispositivo, disp);
      fetch(M.FORM, { method: 'POST', mode: 'no-cors', body: f, keepalive: true }).catch(function () {});
    } catch (e) {}
  };
})();
