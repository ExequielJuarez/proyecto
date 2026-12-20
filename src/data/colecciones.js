// Colecciones de juegos online: cada una es una página propia pensada para buscadores
// (ej: /juegos-de-futbol aparece cuando alguien busca "juegos de fútbol online").
// Un juego entra en una colección por su categoría o por palabras de su título y etiquetas.
const texto = (g) => `${g.titulo} | ${g.tags.join(', ')}`.toLowerCase();
const inicio = (g) => g.descripcion.slice(0, 220).toLowerCase();
const tiene = (re, reDesc) => (g) => re.test(texto(g)) || (reDesc ? reDesc.test(inicio(g)) : false);
const deCategoria = (cat) => (g) => g.categoria === cat;

const RE_FUTBOL = /\b(soccer|futbol|penalt\w*|goalkeeper)\b|\bfootball\b(?!.*american)/;
const esFutbol = (g) => !/american football/.test(texto(g)) && (RE_FUTBOL.test(texto(g)) || /\b(soccer|penalty kicks?)\b/.test(inicio(g)));
const esDeporteConPelota = (g) => esFutbol(g) || /\b(basketball|golf|tennis|baseball|volleyball|hockey)\b/.test(texto(g));

const COLECCIONES = [
  {
    slug: 'juegos-de-accion', nombre: 'Acción', icono: 'fa-bolt',
    h1: 'Juegos de acción online',
    tituloSeo: 'Juegos de Acción Online Gratis 🔥 Jugá sin descargar | GoodGame',
    descripcion: 'Juegos de acción online gratis: peleas, misiones y combates para jugar al instante desde el navegador, en PC o celular, sin descargar nada.',
    intro: 'Adrenalina pura: combates, persecuciones y misiones para jugar al toque. Todos los juegos de acción se abren en el navegador, sin instalar nada y gratis.',
    match: deCategoria('Acción'),
  },
  {
    slug: 'juegos-de-armas', nombre: 'Armas', icono: 'fa-crosshairs',
    h1: 'Juegos de armas y disparos online',
    tituloSeo: 'Juegos de Armas Online Gratis 🔫 Disparos y francotiradores | GoodGame',
    descripcion: 'Juegos de armas online gratis: disparos, francotiradores, guerra y shooters para jugar en el navegador sin descargar. Apuntá y disparó desde la PC o el celular.',
    intro: 'Shooters, francotiradores, batallas y misiones de guerra. Elegí tu arma y jugá gratis desde el navegador, sin descargas.',
    match: (g) => !esDeporteConPelota(g) && tiene(/\b(gun|guns|shoot\w*|shooter|sniper|weapon\w*|pistol|rifle|fps|bullet\w*|army|soldier\w*|war|combat)\b/, /\b(sniper|gun|guns|rifle|fps|shooter)\b/)(g),
  },
  {
    slug: 'juegos-de-2-jugadores', nombre: '2 Jugadores', icono: 'fa-user-group',
    h1: 'Juegos de 2 jugadores online',
    tituloSeo: 'Juegos de 2 Jugadores Online Gratis 👥 Para jugar con amigos | GoodGame',
    descripcion: 'Juegos de 2 jugadores online gratis para jugar con un amigo en la misma PC o por internet. Duelos, carreras y deportes sin descargar.',
    intro: 'Desafiá a un amigo: duelos, carreras, deportes y juegos de mesa para dos. Se juegan gratis en el navegador, en la misma compu o en línea.',
    match: (g) => g.categoria === 'Multijugador' || tiene(/\b(2[ -]?players?|two[ -]players?|2p|1v1|pvp|versus|multiplayer)\b/, /\b(2[ -]?players?|two[ -]players?|1v1|split[ -]?screen|local multiplayer|with a friend|against a friend)\b/)(g),
  },
  {
    slug: 'juegos-de-futbol', nombre: 'Fútbol', icono: 'fa-futbol',
    h1: 'Juegos de fútbol online',
    tituloSeo: 'Juegos de Fútbol Online Gratis ⚽ Penales, goles y más | GoodGame',
    descripcion: 'Juegos de fútbol online gratis: penales, tiros libres, partidos y desafíos de goles para jugar en el navegador sin descargar.',
    intro: 'Penales, tiros libres, partidos rápidos y desafíos de goles. Los mejores juegos de fútbol para jugar gratis desde el navegador.',
    match: esFutbol,
  },
  {
    slug: 'juegos-de-carreras', nombre: 'Carreras', icono: 'fa-flag-checkered',
    h1: 'Juegos de carreras online',
    tituloSeo: 'Juegos de Carreras Online Gratis 🏁 Autos, motos y más | GoodGame',
    descripcion: 'Juegos de carreras online gratis: autos, motos, drift y pistas extremas para jugar en el navegador sin descargar nada.',
    intro: 'Acelerá a fondo: carreras de autos, motos, camiones y pistas imposibles. Todos gratis y listos para jugar en el navegador.',
    match: deCategoria('Carreras'),
  },
  {
    slug: 'juegos-de-autos', nombre: 'Autos', icono: 'fa-car',
    h1: 'Juegos de autos online',
    tituloSeo: 'Juegos de Autos Online Gratis 🚗 Manejar, estacionar y drift | GoodGame',
    descripcion: 'Juegos de autos online gratis: manejar, estacionar, drift, taxis y camiones. Jugá en el navegador desde la PC o el celular sin descargar.',
    intro: 'Manejá autos, taxis, camiones y patrulleros. Estacioná, derrapá o recorré la ciudad: juegos de autos gratis para el navegador.',
    match: tiene(/\b(car|cars|drift\w*|parking|taxi|truck\w*|bus|driving)\b/),
  },
  {
    slug: 'juegos-de-motos', nombre: 'Motos', icono: 'fa-motorcycle',
    h1: 'Juegos de motos online',
    tituloSeo: 'Juegos de Motos Online Gratis 🏍️ Motocross y acrobacias | GoodGame',
    descripcion: 'Juegos de motos online gratis: motocross, acrobacias, bicicletas y carreras en ruta para jugar en el navegador sin descargar.',
    intro: 'Motocross, piruetas, bicis y carreras en ruta. Subite a la moto y jugá gratis desde el navegador.',
    match: tiene(/\b(moto\w*|bike|biker|motorcycle|motocross)\b/),
  },
  {
    slug: 'juegos-de-deportes', nombre: 'Deportes', icono: 'fa-basketball',
    h1: 'Juegos de deportes online',
    tituloSeo: 'Juegos de Deportes Online Gratis 🏀 Básquet, golf, fútbol y más | GoodGame',
    descripcion: 'Juegos de deportes online gratis: básquet, fútbol, golf, tenis y más para jugar en el navegador sin descargar.',
    intro: 'Básquet, fútbol, golf, tenis, béisbol y mucho más. Elegí tu deporte y jugá gratis desde el navegador.',
    match: deCategoria('Deportes'),
  },
  {
    slug: 'juegos-de-puzzle', nombre: 'Puzzle', icono: 'fa-puzzle-piece',
    h1: 'Juegos de puzzle e ingenio online',
    tituloSeo: 'Juegos de Puzzle Online Gratis 🧩 Ingenio y lógica | GoodGame',
    descripcion: 'Juegos de puzzle online gratis: ingenio, lógica, rompecabezas y desafíos mentales para jugar en el navegador sin descargar.',
    intro: 'Poné a prueba tu cabeza con rompecabezas, juegos de lógica y desafíos de ingenio. Gratis y sin descargar.',
    match: deCategoria('Puzzle'),
  },
  {
    slug: 'juegos-de-aventura', nombre: 'Aventura', icono: 'fa-map',
    h1: 'Juegos de aventura online',
    tituloSeo: 'Juegos de Aventura Online Gratis 🗺️ Explorá y sobreviví | GoodGame',
    descripcion: 'Juegos de aventura online gratis: explorá mundos, superá desafíos y sobreviví. Jugá en el navegador sin descargar nada.',
    intro: 'Explorá mundos, resolvé misterios y sobreviví a todo tipo de desafíos. Aventuras gratis para jugar en el navegador.',
    match: deCategoria('Aventura'),
  },
  {
    slug: 'juegos-arcade', nombre: 'Arcade', icono: 'fa-ghost',
    h1: 'Juegos arcade online',
    tituloSeo: 'Juegos Arcade Online Gratis 👾 Clásicos y rápidos | GoodGame',
    descripcion: 'Juegos arcade online gratis: partidas rápidas, adictivas y fáciles de jugar en el navegador, en PC o celular, sin descargar.',
    intro: 'Partidas rápidas y adictivas para pasar el rato. Juegos arcade gratis que se abren al instante en el navegador.',
    match: deCategoria('Arcade'),
  },
  {
    slug: 'juegos-3d', nombre: '3D', icono: 'fa-cube',
    h1: 'Juegos 3D online',
    tituloSeo: 'Juegos 3D Online Gratis 🎮 Gráficos 3D en el navegador | GoodGame',
    descripcion: 'Juegos 3D online gratis con gráficos tridimensionales para jugar en el navegador sin descargar: simuladores, construcción y más.',
    intro: 'Simuladores, construcción y mundos en tres dimensiones. Juegos 3D gratis que corren directo en el navegador.',
    match: deCategoria('3D'),
  },
  {
    slug: 'juegos-multijugador', nombre: 'Multijugador', icono: 'fa-users',
    h1: 'Juegos multijugador online',
    tituloSeo: 'Juegos Multijugador Online Gratis 🌐 Jugá con otros | GoodGame',
    descripcion: 'Juegos multijugador online gratis para jugar con otras personas desde el navegador sin descargar.',
    intro: 'Competí o cooperá con otros jugadores. Juegos multijugador gratis para el navegador.',
    match: (g) => g.categoria === 'Multijugador' || tiene(/\b(multiplayer|\.io)\b/)(g),
  },
  {
    slug: 'juegos-de-zombies', nombre: 'Zombies', icono: 'fa-skull',
    h1: 'Juegos de zombies online',
    tituloSeo: 'Juegos de Zombies Online Gratis 🧟 Sobreviví al apocalipsis | GoodGame',
    descripcion: 'Juegos de zombies online gratis: sobrevivencia, disparos y escapes del apocalipsis zombie para jugar en el navegador sin descargar.',
    intro: 'Sobreviví al apocalipsis: escapá, defendete y eliminá hordas de zombies. Gratis y sin descargar.',
    match: tiene(/\b(zombie\w*|zomby|undead)\b/, /\bzombies?\b/),
  },
  {
    slug: 'juegos-de-terror', nombre: 'Terror', icono: 'fa-ghost',
    h1: 'Juegos de terror online',
    tituloSeo: 'Juegos de Terror Online Gratis 👻 Escapes y sustos | GoodGame',
    descripcion: 'Juegos de terror online gratis: casas embrujadas, escapes y sustos para jugar en el navegador sin descargar.',
    intro: 'Casas embrujadas, hospitales abandonados y escapes de miedo. Jugá con la luz apagada… si te animás.',
    match: tiene(/\b(horror|scary|creepy|haunted)\b/, /\b(horror|scary|creepy)\b/),
  },
  {
    slug: 'juegos-de-chicas', nombre: 'Chicas', icono: 'fa-wand-magic-sparkles',
    h1: 'Juegos de chicas online',
    tituloSeo: 'Juegos de Chicas Online Gratis 💅 Vestir, maquillar y más | GoodGame',
    descripcion: 'Juegos de chicas online gratis: vestir, maquillar, moda y simuladores para jugar en el navegador sin descargar.',
    intro: 'Vestí, maquillá y armá tus looks favoritos. Juegos de moda y estilo gratis para el navegador.',
    match: tiene(/\b(dress[ -]?up|makeup|make-up|fashion|princess|girls?|beauty|nails?|salon)\b/),
  },
  {
    slug: 'juegos-de-cocina', nombre: 'Cocina', icono: 'fa-utensils',
    h1: 'Juegos de cocina online',
    tituloSeo: 'Juegos de Cocina Online Gratis 🍔 Restaurantes y recetas | GoodGame',
    descripcion: 'Juegos de cocina online gratis: restaurantes, recetas, tortas y comida rápida para jugar en el navegador sin descargar.',
    intro: 'Cociná, atendé tu restaurante y prepará las mejores recetas. Juegos de cocina gratis para el navegador.',
    match: tiene(/\b(cook\w*|chef|kitchen|restaurant|burger|pizza|food|cake|dumpling)\b/),
  },
  {
    slug: 'juegos-de-animales', nombre: 'Animales', icono: 'fa-paw',
    h1: 'Juegos de animales online',
    tituloSeo: 'Juegos de Animales Online Gratis 🐾 Mascotas y simuladores | GoodGame',
    descripcion: 'Juegos de animales online gratis: mascotas, dinosaurios, lobos y simuladores para jugar en el navegador sin descargar.',
    intro: 'Mascotas, dinosaurios, lobos y mucho más. Juegos de animales gratis para jugar en el navegador.',
    match: tiene(/\b(animals?|dogs?|cats?|pets?|horses?|dino\w*|wolf)\b/),
  },
  {
    slug: 'juegos-de-aviones', nombre: 'Aviones', icono: 'fa-plane',
    h1: 'Juegos de aviones online',
    tituloSeo: 'Juegos de Aviones Online Gratis ✈️ Volar y pilotear | GoodGame',
    descripcion: 'Juegos de aviones online gratis: volar, pilotear y manejar aeropuertos en el navegador sin descargar.',
    intro: 'Despegá, volá y aterrizá. Juegos de aviones y aeropuertos gratis para el navegador.',
    match: tiene(/\b(planes?|airplanes?|flight|pilot|jets?|aircraft|airport)\b/),
  },
];

// En el menú de arriba (el resto va en "Más")
const MENU = ['juegos-de-accion', 'juegos-de-armas', 'juegos-de-2-jugadores', 'juegos-de-futbol', 'juegos-de-carreras', 'juegos-de-puzzle'];

module.exports = { COLECCIONES, MENU };
