/* Pixel de Meta. Solo se carga si PIXEL_ID existe. autoConfig en false: apaga el envio automatico de clics y campos. */
(function () {
  var C = window.GP_CONFIG || {};
  window.GPPixel = {
    activo: false,
    init: function (opts) {
      if (!C.PIXEL_ID || this.activo) return;
      this.activo = true;
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('set', 'autoConfig', false, C.PIXEL_ID);
      window.fbq('init', C.PIXEL_ID);
      if (!opts || opts.pageView !== false) window.fbq('track', 'PageView');
    }
  };
})();
