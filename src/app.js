require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const methodOverride = require('method-override');
const userService = require('./data/userService');

const app = express();
const puerto = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: false }));
// methodOverride: permite usar PUT y DELETE en formularios HTML (?_method=PUT o campo oculto _method)
app.use(methodOverride((req) => {
  if (req.body && typeof req.body === 'object' && '_method' in req.body) {
    const m = req.body._method;
    delete req.body._method;
    return m;
  }
}));
app.use(methodOverride('_method'));

if (!process.env.SESSION_SECRET && process.env.NODE_ENV === 'production') {
  console.warn('⚠️  Falta SESSION_SECRET en el archivo .env: usá una clave larga y secreta.');
}
app.use(session({
  name: 'goodgame.sid',
  secret: process.env.SESSION_SECRET || 'clave-solo-para-desarrollo-local',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' ? 'auto' : false },
}));

app.use(require('./middlewares/locals'));
app.use('/', require('./routes/index.Routes'));

// Página no encontrada
app.use((req, res) => res.status(404).render('pages/404', { titulo: 'Página no encontrada' }));

// Error inesperado
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    req.session.flash = { tipo: 'error', texto: 'Cada imagen puede pesar hasta 5 MB.' };
    return res.redirect('back');
  }
  res.status(500).render('pages/mensaje', { titulo: 'Algo salió mal', texto: 'Tuvimos un problema. Probá de nuevo en un rato.' });
});

userService.asegurarAdmin().then(() => {
  app.listen(puerto, () => console.log(`GoodGame funcionando en http://localhost:${puerto}`));
});
