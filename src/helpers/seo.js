// Ayudas para buscadores: datos estructurados (JSON-LD) que Google lee para entender las páginas.
const sitio = require('../config/sitio');

// JSON seguro para meter dentro de <script>
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

const migas = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([nombre, ruta], i) => ({ '@type': 'ListItem', position: i + 1, name: nombre, item: sitio.url + ruta })),
});

const listaDeJuegos = (juegos) => ({
  '@type': 'ItemList',
  numberOfItems: juegos.length,
  itemListElement: juegos.slice(0, 40).map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${sitio.url}/jugar/${g.slug}`, name: g.titulo })),
});

module.exports = { jsonLd, migas, listaDeJuegos };
