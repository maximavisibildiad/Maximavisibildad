/* Constantes del embudo a VSL de Growth Partner. Es el UNICO archivo que se edita para conectar piezas reales.
   Todo lo que esta vacio o marcado "PRUEBA" falta por conectar (spec SPEC_EMBUDO_VSL_2026-12-20.md). */
window.GP_CONFIG = {
  /* Pixel de Meta. Vacio = el pixel NO se carga (ningun evento sale). */
  PIXEL_ID: '',
  /* Inbound Webhook de GHL (Maxima Visibilidad). Vacio = el formulario no envia nada (modo prueba). */
  WEBHOOK_URL: '',
  /* URL del calendario incrustado de GHL "Diagnostico de viabilidad". Vacio = se muestra un aviso en su lugar. */
  CALENDAR_URL: '',
  /* VIDEO DE PRUEBA: 60 s generados con ffmpeg (carta de ajuste + tono). Se reemplaza por el VSL real editado. */
  VIDEO_SRC: '/diagnostico/media/vsl_prueba_720.mp4',
  POSTER: '/diagnostico/media/poster.webp',
  VIDEO_ES_DE_PRUEBA: true,
  /* Cambiar la version al subir un VSL nuevo: reinicia el avance guardado de todos los visitantes. */
  VSL_VERSION: 'prueba1',
  /* Fraccion vista (maxVisto/duracion) que desbloquea el boton. Decision de JP: 40 %. */
  UMBRAL_BOTON: 0.40,
  /* Medicion interna (retencion). NUNCA va a fbq. ENDPOINT vacio = solo localStorage (gp_med_log) y consola. */
  MEDICION: { ENDPOINT: '', CONSOLA: true },
  /* Version del texto de la casilla de datos; sube cuando JP apruebe /privacidad/. */
  CONSENT_VERSION: 'borrador-1',
  WHATSAPP: '573158313357'
};
