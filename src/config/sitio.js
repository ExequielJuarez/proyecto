// Datos generales del sitio.
// - url: la dirección pública del sitio (sin barra al final). Se usa en el sitemap, los enlaces
//   canónicos y las vistas previas al compartir. Cambiala en .env (SITE_URL) cuando tengas dominio.
// - descargasActivas: muestra u oculta la sección de descargas (juegos para Windows/Android).
//   Mientras esté en false, esas páginas solo las ve el administrador.
module.exports = {
  nombre: 'GoodGame',
  url: (process.env.SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  descargasActivas: process.env.DESCARGAS_ACTIVAS === 'true',
};
