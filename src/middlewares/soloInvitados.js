// Login y registro no tienen sentido si ya hay sesión iniciada
module.exports = (req, res, next) => {
  if (req.session.usuario) return res.redirect('/users/cuenta');
  next();
};
