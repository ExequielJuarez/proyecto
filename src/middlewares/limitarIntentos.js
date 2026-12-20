// Freno contra la fuerza bruta, contado por dirección IP en memoria del servidor.
// Después de "max" intentos fallidos (respuestas 4xx) en la ventana, responde 429.
const registros = new Map();

setInterval(() => {
  const ahora = Date.now();
  for (const [clave, r] of registros) if (ahora - r.desde > r.ventanaMs) registros.delete(clave);
}, 10 * 60 * 1000).unref();

module.exports = ({ max = 8, ventanaMs = 15 * 60 * 1000, nombre = 'general' } = {}) =>
  (req, res, next) => {
    if (req.method !== 'POST') return next();
    const clave = `${nombre}:${req.ip}`;
    const ahora = Date.now();
    let r = registros.get(clave);
    if (!r || ahora - r.desde > ventanaMs) {
      r = { cantidad: 0, desde: ahora, ventanaMs };
      registros.set(clave, r);
    }
    if (r.cantidad < max) {
      res.on('finish', () => { if (res.statusCode >= 400 && res.statusCode !== 429) r.cantidad += 1; });
      return next();
    }
    const minutos = Math.ceil((r.desde + ventanaMs - ahora) / 60000);
    res.set('Retry-After', String(minutos * 60));
    res.status(429).render('pages/mensaje', {
      titulo: 'Demasiados intentos',
      texto: `Hubo demasiados intentos desde tu conexión. Probá de nuevo en ${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}.`,
    });
  };
