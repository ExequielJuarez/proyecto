const onlineGameService = require('../data/onlineGameService');
const sitio = require('../config/sitio');
const { jsonLd, migas, listaDeJuegos } = require('../helpers/seo');

// Las listas se muestran de a POR_PAGINA juegos (múltiplo de 24 para que los banners caigan parejo)
const POR_PAGINA = 96;

// Corta la lista en páginas. Devuelve null si la página pedida no existe (se responde 404).
function paginar(req, lista, base) {
  const crudo = req.query.pagina;
  if (crudo !== undefined && !/^[1-9]\d{0,4}$/.test(String(crudo))) return null;
  const actual = Number(crudo) || 1;
  const total = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  if (actual > total) return null;
  const sep = base.includes('?') ? '&' : '?';
  const url = (n) => (n === 1 ? base : `${base}${sep}pagina=${n}`);
  return { actual, total, url, items: lista.slice((actual - 1) * POR_PAGINA, actual * POR_PAGINA) };
}

// Datos comunes de SEO para una página de la lista
function seoPagina(res, pag) {
  if (pag.actual > 1) res.locals.canonical = sitio.url + pag.url(pag.actual);
  res.locals.relPrev = pag.actual > 1 ? sitio.url + pag.url(pag.actual - 1) : null;
  res.locals.relNext = pag.actual < pag.total ? sitio.url + pag.url(pag.actual + 1) : null;
  return pag.actual > 1 ? ` · Página ${pag.actual}` : '';
}

const onlineController = {
  // Página de inicio: juegos online como protagonistas
  home: (req, res) => {
    const todos = onlineGameService.getAll();
    const filas = ['juegos-de-armas', 'juegos-de-2-jugadores', 'juegos-de-futbol', 'juegos-de-carreras', 'juegos-de-puzzle', 'juegos-de-accion', 'juegos-de-zombies', 'juegos-de-deportes']
      .map((s) => ({ ...onlineGameService.colecciones().find((c) => c.slug === s), juegos: onlineGameService.juegosDeColeccion(s).slice(0, 12) }))
      .filter((f) => f.slug && f.juegos.length >= 6);

    res.render('online/home', {
      tituloSeo: 'Juegos Online Gratis 🎮 Jugá sin descargar | GoodGame',
      descripcionMeta: `Más de ${Math.floor(todos.length / 50) * 50} juegos online gratis para jugar sin descargar: juegos de armas, de 2 jugadores, de fútbol, carreras, puzzle y más. En PC y celular.`,
      populares: todos.slice(0, 18),
      collage: todos.slice(0, 9),
      filas,
      colecciones: onlineGameService.colecciones(),
      total: todos.length,
      jsonLd: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite', name: sitio.nombre, url: sitio.url + '/', inLanguage: 'es',
            potentialAction: { '@type': 'SearchAction', target: `${sitio.url}/juegos-online?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
          },
          { '@type': 'Organization', name: sitio.nombre, url: sitio.url + '/', logo: sitio.url + '/img/logo.png' },
        ],
      }),
    });
  },

  // Todos los juegos (y la búsqueda)
  index: (req, res, next) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 60) : '';
    const juegos = q ? onlineGameService.buscar(q) : onlineGameService.getAll();
    const pag = paginar(req, juegos, q ? `/juegos-online?q=${encodeURIComponent(q)}` : '/juegos-online');
    if (!pag) return next();
    const sufijo = seoPagina(res, pag);
    res.render('online/lista', {
      pag, total: juegos.length,
      tituloSeo: q ? `“${q}” · Juegos online${sufijo} | GoodGame` : `Todos los Juegos Online Gratis (${juegos.length})${sufijo} | GoodGame`,
      descripcionMeta: `Lista completa de ${juegos.length} juegos online gratis para jugar en el navegador sin descargar. Filtrá por categoría o buscá tu juego favorito.`,
      noindex: !!q, // las búsquedas no se indexan
      h1: q ? `Resultados para “${q}”` : 'Todos los juegos online',
      intro: q ? `Encontramos ${juegos.length} ${juegos.length === 1 ? 'juego' : 'juegos'} para tu búsqueda.` : 'Todos nuestros juegos gratis en un solo lugar. Elegí uno y jugá al instante desde el navegador, sin descargar nada.',
      juegos, q, coleccionActual: null,
      colecciones: onlineGameService.colecciones(),
      jsonLd: q ? null : jsonLd({ '@context': 'https://schema.org', '@graph': [migas([['Inicio', '/'], ['Juegos online', '/juegos-online']]), listaDeJuegos(pag.items)] }),
    });
  },

  // Página de una colección (ej: /juegos-de-futbol)
  coleccion: (req, res, next) => {
    const c = onlineGameService.getColeccion(req.params.coleccion);
    const juegos = c ? onlineGameService.juegosDeColeccion(c.slug) : [];
    if (!c || juegos.length < 6) return next();
    const pag = paginar(req, juegos, '/' + c.slug);
    if (!pag) return next();
    const sufijo = seoPagina(res, pag);
    res.render('online/lista', {
      pag, total: juegos.length,
      tituloSeo: sufijo ? c.tituloSeo.replace(' | ', `${sufijo} | `) : c.tituloSeo,
      descripcionMeta: c.descripcion,
      h1: c.h1,
      intro: c.intro,
      juegos, q: '', coleccionActual: c,
      colecciones: onlineGameService.colecciones(),
      ogImage: juegos[0]?.thumb,
      jsonLd: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'CollectionPage', name: c.h1, description: c.descripcion, url: `${sitio.url}/${c.slug}`, inLanguage: 'es' },
          migas([['Inicio', '/'], [c.h1, '/' + c.slug]]),
          listaDeJuegos(pag.items),
        ],
      }),
    });
  },

  play: (req, res) => {
    const juego = onlineGameService.getBySlug(req.params.slug);
    if (!juego) return res.status(404).render('pages/404');
    const principal = onlineGameService.coleccionPrincipal(juego);
    const colecciones = onlineGameService.coleccionesDeJuego(juego).filter((c) => c.cantidad >= 6);
    const genero = (principal ? principal.nombre : juego.categoria).toLowerCase();
    res.render('online/play', {
      tituloSeo: `${juego.titulo} 🎮 Jugar gratis online | GoodGame`,
      descripcionMeta: `Jugá ${juego.titulo} gratis online, sin descargar. Juego de ${genero} para el navegador en PC y celular. ${juego.descripcion}`.slice(0, 158),
      ogImage: juego.thumb,
      juego, principal, colecciones,
      icono: onlineGameService.ICONOS[juego.categoria],
      relacionados: onlineGameService.relacionados(juego),
      jsonLd: jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'VideoGame', name: juego.titulo, url: `${sitio.url}/jugar/${juego.slug}`, image: juego.thumb,
            description: juego.descripcion, genre: principal ? principal.nombre : juego.categoria,
            gamePlatform: ['Navegador web', 'PC', 'Celular'], applicationCategory: 'Game', operatingSystem: 'Cualquiera',
            playMode: 'SinglePlayer', isAccessibleForFree: true, inLanguage: 'es',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
          },
          migas([['Inicio', '/'], ...(principal ? [[principal.h1, '/' + principal.slug]] : []), [juego.titulo, '/jugar/' + juego.slug]]),
        ],
      }),
    });
  },

  sitemap: (req, res) => {
    const hoy = new Date().toISOString().slice(0, 10);
    const urls = [
      ['/', '1.0', 'daily'],
      ['/juegos-online', '0.9', 'daily'],
      ...onlineGameService.colecciones().map((c) => ['/' + c.slug, '0.8', 'weekly']),
      ...onlineGameService.getAll().map((g) => ['/jugar/' + g.slug, '0.6', 'monthly']),
      ['/ayuda', '0.3', 'monthly'],
    ];
    res.type('application/xml').send(
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map(([u, p, f]) => `  <url><loc>${sitio.url}${u}</loc><lastmod>${hoy}</lastmod><changefreq>${f}</changefreq><priority>${p}</priority></url>`).join('\n') +
      '\n</urlset>\n'
    );
  },

  robots: (req, res) => {
    res.type('text/plain').send(
      ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /users', 'Disallow: /juegos-online?q=', '', `Sitemap: ${sitio.url}/sitemap.xml`, ''].join('\n')
    );
  },
};

module.exports = onlineController;
