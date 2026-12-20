// Subida de portada y capturas de los juegos a public/img/products
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const TIPOS = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../public/img/products'),
  filename: (req, file, cb) => cb(null, `juego-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${TIPOS[file.mimetype]}`),
});

module.exports = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 7 },
  fileFilter: (req, file, cb) => {
    if (TIPOS[file.mimetype]) return cb(null, true);
    req.errorImagen = 'Solo se aceptan imágenes JPG, PNG, WEBP o GIF.';
    cb(null, false);
  },
}).fields([{ name: 'portada', maxCount: 1 }, { name: 'imagenes', maxCount: 6 }]);
