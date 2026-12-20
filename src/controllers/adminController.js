const fs = require('fs');
const path = require('path');
const { validationResult } = require('express-validator');
const productService = require('../data/productService');
const userService = require('../data/userService');

const CARPETA_IMG = path.join(__dirname, '../../public/img/products');

// Borra las imágenes recién subidas cuando el formulario vuelve con errores
const borrarSubidas = (req) => {
  for (const f of [...(req.files?.portada || []), ...(req.files?.imagenes || [])]) fs.unlink(f.path, () => {});
};

// Arma el juego a partir del formulario
const datosDelForm = (body) => {
  const lineas = (t) => String(t || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const servidores = [].concat(body.linkServidor || []);
  const urls = [].concat(body.linkUrl || []);
  const links = urls
    .map((url, i) => ({ servidor: String(servidores[i] || '').trim() || 'Descarga', url: url.trim() }))
    .filter((l) => l.url);
  return {
    nombre: body.nombre.trim(),
    descripcion: body.descripcion.trim(),
    categoria: body.categoria,
    plataforma: body.plataforma,
    desarrollador: String(body.desarrollador || '').trim(),
    anio: body.anio ? Number(body.anio) : '',
    peso: String(body.peso || '').trim(),
    version: String(body.version || '').trim(),
    requisitosMinimos: lineas(body.requisitosMinimos),
    requisitosRecomendados: lineas(body.requisitosRecomendados),
    links,
    destacado: body.destacado === '1',
  };
};

const formVacio = { links: [{ servidor: 'Mega', url: '' }, { servidor: 'MediaFire', url: '' }], imagenes: [], requisitosMinimos: [], requisitosRecomendados: [], plataforma: 'windows' };

const adminController = {
  dashboard: (req, res) => {
    const juegos = productService.getAll();
    res.render('admin/dashboard', {
      titulo: 'Panel de administración',
      juegos,
      usuarios: userService.getAll(),
      sinLinks: juegos.filter((j) => !j.links.length).length,
    });
  },

  create: (req, res) => {
    res.render('admin/form', { titulo: 'Publicar juego', juego: formVacio, errors: {}, editando: false });
  },

  store: (req, res) => {
    const errs = validationResult(req);
    const datos = datosDelForm(req.body);
    const portada = req.files?.portada?.[0];
    const imagenes = (req.files?.imagenes || []).map((f) => f.filename);
    const errors = errs.isEmpty() ? {} : errs.mapped();
    if (req.errorImagen) errors.imagenes = { msg: req.errorImagen };
    if (!portada && !errors.imagenes) errors.portada = { msg: 'Subí una imagen de portada' };

    if (Object.keys(errors).length) {
      borrarSubidas(req);
      return res.status(422).render('admin/form', { titulo: 'Publicar juego', juego: { ...formVacio, ...datos, links: datos.links.length ? datos.links : formVacio.links }, errors, editando: false });
    }
    const juego = productService.create({ ...datos, portada: portada.filename, imagenes });
    req.session.flash = { tipo: 'ok', texto: `Publicaste “${juego.nombre}”.` };
    res.redirect('/product/detail/' + juego.id);
  },

  edit: (req, res) => {
    const juego = productService.getOne(req.params.id);
    if (!juego) return res.status(404).render('pages/404');
    res.render('admin/form', { titulo: `Editar ${juego.nombre}`, juego, errors: {}, editando: true });
  },

  update: (req, res) => {
    const actual = productService.getOne(req.params.id);
    if (!actual) { borrarSubidas(req); return res.status(404).render('pages/404'); }

    const errs = validationResult(req);
    const errors = errs.isEmpty() ? {} : errs.mapped();
    if (req.errorImagen) errors.imagenes = { msg: req.errorImagen };
    const datos = datosDelForm(req.body);

    // Capturas: se quitan las marcadas y se suman las nuevas
    const quitar = [].concat(req.body.quitarImagen || []);
    const imagenes = actual.imagenes.filter((i) => !quitar.includes(i)).concat((req.files?.imagenes || []).map((f) => f.filename));
    const portada = req.files?.portada?.[0]?.filename || actual.portada;

    if (Object.keys(errors).length) {
      borrarSubidas(req);
      return res.status(422).render('admin/form', { titulo: `Editar ${actual.nombre}`, juego: { ...actual, ...datos }, errors, editando: true });
    }
    productService.update(actual.id, { ...datos, portada, imagenes });
    req.session.flash = { tipo: 'ok', texto: 'Guardaste los cambios.' };
    res.redirect('/product/detail/' + actual.id);
  },

  destroy: (req, res) => {
    const juego = productService.delete(req.params.id);
    if (juego) {
      // Borra las imágenes subidas desde el panel (las originales del proyecto se conservan)
      for (const img of [juego.portada, ...juego.imagenes]) {
        if (img && img.startsWith('juego-')) fs.unlink(path.join(CARPETA_IMG, img), () => {});
      }
      req.session.flash = { tipo: 'ok', texto: `Borraste “${juego.nombre}”.` };
    }
    res.redirect('/admin');
  },
};

module.exports = adminController;
