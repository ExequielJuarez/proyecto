// Importa juegos HTML5 desde el catálogo público de GameMonetize (juegos hechos para
// insertarse en otros sitios) y guarda una selección variada en src/data/onlineGames.json.
// Uso: npm run online:importar -- 450   → suma juegos nuevos hasta llegar a 450 (conserva los que ya hay)
//      npm run online:importar -- 450 --reemplazar   → arma la lista de cero
const fs = require('fs');
const path = require('path');

const CANTIDAD = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a))) || 100;
const REEMPLAZAR = process.argv.includes('--reemplazar');
const SALIDA = path.join(__dirname, '../src/data/onlineGames.json');
const FEED = (pagina) => `https://gamemonetize.com/feed.php?format=0&num=200&page=${pagina}&popularity=mostplayed`;

// Categoría del proveedor → categoría del sitio, y cuántos juegos de cada una
const MAPA = {
  Action: 'Acción', Shooting: 'Acción', Stickman: 'Acción',
  Arcade: 'Arcade', Hypercasual: 'Arcade', Clicker: 'Arcade',
  Adventure: 'Aventura',
  Racing: 'Carreras',
  Puzzle: 'Puzzle',
  Sports: 'Deportes', Soccer: 'Deportes',
  '3D': '3D',
  Multiplayer: 'Multijugador',
};
const CUPOS = { 'Acción': 16, 'Arcade': 14, 'Aventura': 12, 'Carreras': 14, 'Puzzle': 14, 'Deportes': 10, '3D': 10, 'Multijugador': 6, 'Casual': 4 };

// El catálogo trae algunos textos con entidades HTML (&amp;, &#039;…): se decodifican
const ENTIDADES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ',
  rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', bull: '•', hellip: '…', ouml: 'ö', uuml: 'ü', auml: 'ä', eacute: 'é', aacute: 'á', iacute: 'í', oacute: 'ó', uacute: 'ú', ntilde: 'ñ', copy: '©', reg: '®', trade: '™', deg: '°', times: '×', ecirc: 'ê', divide: '÷', middot: '·', rarr: '→', larr: '←', laquo: '«', raquo: '»', egrave: 'è', agrave: 'à', ccedil: 'ç', infin: '∞', hearts: '♥', star: '☆', zwj: '', zwnj: '', shy: '' };
const decodificar = (t) => t.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENTIDADES[e.toLowerCase()] ?? m;
});
const limpiar = (t, max = 600) => decodificar(decodificar(String(t || ''))).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
const slug = (t) => limpiar(t, 80).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const urlValida = (u, host) => { try { const x = new URL(u); return x.protocol === 'https:' && host.test(x.hostname); } catch { return false; } };

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// Pide una página del catálogo; si responde "demasiados pedidos" (429) espera y reintenta
async function pedirPagina(pagina) {
  for (let intento = 1; intento <= 8; intento++) {
    const res = await fetch(FEED(pagina));
    if (res.ok) return res.json();
    if (res.status !== 429 || intento === 8) throw new Error(`El catálogo respondió ${res.status}`);
    console.log(`Página ${pagina}: el catálogo pide esperar (intento ${intento})...`);
    await esperar(intento * 15000);
  }
}

(async () => {
  // Los juegos que ya están se conservan (salvo con --reemplazar) y se suman nuevos hasta llegar a CANTIDAD
  const actuales = !REEMPLAZAR && fs.existsSync(SALIDA) ? JSON.parse(fs.readFileSync(SALIDA, 'utf-8')) : [];
  if (actuales.length >= CANTIDAD) return console.log(`Ya hay ${actuales.length} juegos: no hace falta agregar.`);

  // Se piden páginas del catálogo hasta tener de sobra para elegir
  let todos = [];
  for (let pagina = 1; pagina <= 45 && todos.length < CANTIDAD * 2 + 200; pagina++) {
    if (pagina > 1) await esperar(5000);
    let lote;
    try { lote = await pedirPagina(pagina); } catch (e) {
      if (!todos.length) throw e;
      console.log(`Página ${pagina} no disponible (${e.message}); sigo con lo que hay.`);
      break;
    }
    console.log(`Página ${pagina}: ${Array.isArray(lote) ? lote.length : 0} juegos`);
    if (!Array.isArray(lote) || !lote.length) break;
    todos = todos.concat(lote);
  }

  const vistos = new Set(actuales.map((g) => String(g.id)));
  const slugs = new Set(actuales.map((g) => g.slug));
  const porCategoria = {};
  for (const g of todos) {
    if (vistos.has(String(g.id))) continue;
    vistos.add(String(g.id));
    if (!urlValida(g.url, /^html5\.gamemonetize\.(co|com)$/) || !urlValida(g.thumb, /^img\.gamemonetize\.com$/)) continue;
    const titulo = limpiar(g.title, 80);
    let s = slug(titulo);
    if (!s) continue;
    if (slugs.has(s)) s += '-' + g.id;
    const categoria = MAPA[g.category] || 'Casual';
    (porCategoria[categoria] ||= []).push({
      id: Number(g.id),
      slug: s,
      titulo,
      descripcion: limpiar(g.description, 900),
      instrucciones: limpiar(g.instructions, 400),
      categoria,
      tags: limpiar(g.tags, 200).split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6),
      url: g.url,
      thumb: g.thumb,
      ancho: Number(g.width) || 800,
      alto: Number(g.height) || 600,
    });
    slugs.add(s);
  }

  // Reparte según los cupos (contando los que ya hay); si una categoría no llega, completa con los más jugados que sobren
  const faltan = CANTIDAD - actuales.length;
  const nuevos = [];
  for (const [cat, cupo] of Object.entries(CUPOS)) {
    const objetivo = Math.round((cupo / 100) * CANTIDAD);
    const yaHay = actuales.filter((g) => g.categoria === cat).length;
    nuevos.push(...(porCategoria[cat] || []).slice(0, Math.max(0, objetivo - yaHay)));
  }
  const ids = new Set(nuevos.map((g) => g.id));
  const resto = Object.values(porCategoria).flat().filter((g) => !ids.has(g.id));
  nuevos.push(...resto.slice(0, Math.max(0, faltan - nuevos.length)));

  // Mezcla las categorías respetando la popularidad dentro de cada una
  const colas = Object.keys(CUPOS).map((c) => nuevos.filter((g) => g.categoria === c));
  const mezclados = [];
  while (mezclados.length < nuevos.length) for (const cola of colas) if (cola.length) mezclados.push(cola.shift());

  const final = [...actuales, ...mezclados.slice(0, faltan)];
  fs.writeFileSync(SALIDA, JSON.stringify(final, null, 2) + '\n');
  const resumen = {};
  final.forEach((g) => { resumen[g.categoria] = (resumen[g.categoria] || 0) + 1; });
  console.log(`Se agregaron ${final.length - actuales.length} juegos. Total: ${final.length}`, resumen);
  if (final.length < CANTIDAD) console.log(`El catálogo no tenía suficientes juegos nuevos para llegar a ${CANTIDAD}.`);
})().catch((e) => { console.error('No se pudo importar:', e.message); process.exit(1); });
