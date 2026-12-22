/* Constantes del embudo a VSL de Growth Partner. Es el UNICO archivo que se edita para conectar piezas reales.
   Todo lo que esta vacio o marcado "PRUEBA" falta por conectar (spec SPEC_EMBUDO_VSL_2026-12-20.md). */
window.GP_CONFIG = {
  /* Pixel de Meta. Vacio = el pixel NO se carga (ningun evento sale). */
  PIXEL_ID: '1019873392667756',
  /* Inbound Webhook de GHL (Maxima Visibilidad). Vacio = el formulario no envia nada (modo prueba). */
  WEBHOOK_URL: 'https://services.leadconnectorhq.com/hooks/7QwPqGc8uyS6dFPU1HYh/webhook-trigger/46720fd8-d448-4572-bda1-3d38cc7debed',
  /* URL del calendario incrustado de GHL "Diagnostico de viabilidad". Vacio = se muestra un aviso en su lugar. */
  CALENDAR_URL: 'https://api.leadconnectorhq.com/widget/booking/2toWqaWzbsKRGtBcMupB',
  /* VSL real (editado 2026-12-20). Dos versiones: cambia solo el hook de apertura; el resto es igual.
     hook1 = "las clinicas pierden pacientes porque otra respondio primero"; hook2 = "agenda de referidos y chats que preguntan precio y desaparecen".
     Se elige por la clave ?d= del anuncio (HOOK_POR_ANUNCIO); sin clave = HOOK_DEFECTO. Pantallas <= 600 px o ahorro de datos = 540p. */
  VIDEOS: {
    hook1: { v720: '/diagnostico/media/vsl_hook1_720.mp4', v540: '/diagnostico/media/vsl_hook1_540.mp4' },
    hook2: { v720: '/diagnostico/media/vsl_hook2_720.mp4', v540: '/diagnostico/media/vsl_hook2_540.mp4' }
  },
  HOOK_POR_ANUNCIO: { tarde: 'hook1', caso: 'hook1', seleccion: 'hook1', retarget: 'hook1',
                      pocos: 'hook2', precio: 'hook2', promocionar: 'hook2', ciudades: 'hook2' },
  HOOK_DEFECTO: 'hook1',
  VIDEO_SRC: '',
  POSTER: '/diagnostico/media/poster_vsl.webp',
  VIDEO_ES_DE_PRUEBA: false,
  /* Cambiar la version al subir un VSL nuevo: reinicia el avance guardado de todos los visitantes. */
  VSL_VERSION: 'vsl-2026-12-20b',
  /* Fraccion vista (maxVisto/duracion) que desbloquea el boton. Decision de JP: 40 %. */
  UMBRAL_BOTON: 0.40,
  /* Medicion interna (retencion). NUNCA va a fbq. ENDPOINT vacio = solo localStorage (gp_med_log) y consola. */
  MEDICION: { ENDPOINT: '', CONSOLA: false,
    /* Formulario de Google «GP · Métricas del VSL» (cuenta de JP) -> hoja «GP · Métricas del VSL». Sin datos personales:
       solo sesión aleatoria, versión+hook, clave del anuncio, evento, valor y tipo de dispositivo. Se envía en segundo plano (no afecta la carga). */
    FORM: 'https://docs.google.com/forms/d/e/1FAIpQLSdxocs8vFnP0OhUQN3rIEUL9xYLdWZT1HCUMRpM1_xLQ59kjg/formResponse',
    CAMPOS: { sesion: 'entry.1960147550', version: 'entry.1432197905', anuncio: 'entry.756906909', evento: 'entry.397398947', valor: 'entry.1474755490', dispositivo: 'entry.774592612' } },
  /* Version de /privacidad/ y del texto de la casilla de datos. Subirla en cada cambio de cualquiera de los dos. */
  CONSENT_VERSION: 'v1.0-2026-12-22',
  WHATSAPP: '573158313357'
};
