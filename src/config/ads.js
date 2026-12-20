// Configuración de anuncios (Google AdSense).
// - client: tu ID de editor de AdSense (ca-pub-...).
// - slots: el "data-ad-slot" de cada bloque que crees en AdSense → Anuncios → Por bloque de anuncios.
//   Mientras un slot esté vacío, en su lugar se muestra un recuadro "Espacio publicitario"
//   para que veas dónde va a ir (podés ocultarlos con mostrarEspacios: false).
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
};
