const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// ========== ENDPOINTS DE AUTENTICACIÓN ==========

// POST - Login de usuario
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Buscar usuario en la base de datos
    const user = await User.findByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    if (user.password !== password) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar si el usuario está de baja
    if (user.baja === true) {
      return res.status(401).json({ error: 'Usuario dado de baja' });
    }

    // Generar token JWT
    const token = jwt.sign(
      { 
        userId: user.id, 
        username: user.username,
        role: user.role 
      },
      'tu_jwt_secret_flutter',
      { expiresIn: '24h' }
    );

    // Respuesta exitosa con token y datos del usuario
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        nombre_completo: user.nombre_completo,
        role: user.role
      }
    });

  } catch (error) {
    res.status(500).json({ error: 'Error del servidor' });
  }
});

module.exports = router;