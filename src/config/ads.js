// Configuración de anuncios.
// Orden de prioridad en cada espacio:
//   1) Google AdSense, si el espacio tiene un slot cargado (AD_SLOT_* en el .env).
//   2) Adsterra, si está activo (ADSTERRA_ACTIVO distinto de "false").
//   3) Un recuadro "Espacio publicitario" para ver dónde va (con ADS_MOSTRAR_ESPACIOS=true).
// Los códigos de Adsterra no son secretos (quedan visibles en el HTML), por eso tienen valores por defecto.
const adsterraHost = (process.env.ADSTERRA_HOST || 'https://bauval.org').replace(/\/+$/, '');

module.exports = {
  client: process.env.ADSENSE_CLIENT || 'ca-pub-4920193372811220',
  mostrarEspacios: process.env.ADS_MOSTRAR_ESPACIOS !== 'false',
  slots: {
    lateralIzquierdo: process.env.AD_SLOT_LATERAL_IZQ || '', // 160×600, fijo a la izquierda en pantallas anchas
    lateralDerecho: process.env.AD_SLOT_LATERAL_DER || '',   // 160×600, fijo a la derecha en pantallas anchas
    banner: process.env.AD_SLOT_BANNER || '',                // horizontal, entre secciones
    descarga: process.env.AD_SLOT_DESCARGA || '',            // junto a los enlaces de descarga
    inferior: process.env.AD_SLOT_INFERIOR || '',            // barra fija abajo, se puede cerrar
  },

  // Adsterra (sitio goodgames.veltaweb.com.ar). Solo banners y Native Banner: nada de popunder ni social bar.
  adsterra: {
    activo: process.env.ADSTERRA_ACTIVO !== 'false',
    banners: {
      '160x600': process.env.ADSTERRA_160X600 || '28b242f1544e8ca6f99ffad06ca2595e',
      '728x90': process.env.ADSTERRA_728X90 || 'f582b4031142503694a28a1cc83e9ebd',
      '320x50': process.env.ADSTERRA_320X50 || 'be502c4e61ba85351a80977b0f339b3d',
      '300x250': process.env.ADSTERRA_300X250 || '02bd5dae6e2b989bb806723ed038221a',
    },
    nativo: process.env.ADSTERRA_NATIVO || '51279de2a38eee575e1567ddbed406da',
    bannerSrc: (key) => `${adsterraHost}/22/${key}`,
    nativoSrc: (key) => `${adsterraHost}/21/${key}`,
  },

  // Qué tamaños de Adsterra prueba cada formato, de mayor a menor (se usa el primero que entra en pantalla)
  tamanos: {
    lateral: ['160x600'],
    banner: ['728x90', '320x50'],
    inferior: ['728x90', '320x50'],
    cuadro: ['300x250'],
  },
};
