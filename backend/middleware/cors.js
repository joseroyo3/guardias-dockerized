/**
 * MIDDLEWARE CORS - Controla qué dominios pueden acceder a la API
 * PERMITIR CUALQUIER IP en el puerto del frontend (2026) para producción
 */
const configureCors = (req, res, next) => {
  const origin = req.headers.origin;
  
  // ✅ PRODUCCIÓN: Permitir cualquier IP/host en el puerto del frontend (2026)
  if (origin && origin.includes(':2026')) {
    res.header('Access-Control-Allow-Origin', origin);
  }

  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Upgrade, Connection, Sec-WebSocket-Key, Sec-WebSocket-Version');

  // Manejar preflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }

  next();
};

module.exports = configureCors;
