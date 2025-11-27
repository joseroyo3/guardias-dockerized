const jwt = require('jsonwebtoken');

/**
 * MIDDLEWARE AUTHENTICATETOKEN - Verifica tokens JWT
 * Se ejecuta antes de las rutas protegidas para validar la autenticación
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Extrae "Bearer token"

  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  // Verifica el token JWT con la clave secreta
  jwt.verify(token, 'tu_jwt_secret_flutter', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido' });
    }
    req.user = user; // { userId: 1, username: 'admin', role: 'administrador' }
    next();
  });
};

/**
 * MIDDLEWARE REQUIREADMIN - Verifica rol de administrador
 * Solo permite acceso a usuarios con rol 'administrador'
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Se requiere rol de administrador' });
  }
  next();
};

module.exports = { authenticateToken, requireAdmin };