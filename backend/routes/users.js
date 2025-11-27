const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const User = require('../models/User');

// ========== ENDPOINTS DE USUARIOS ==========

// En routes/users.js - versión usando el modelo
router.post('/por-asignaturas', authenticateToken, async (req, res) => {
  try {
    const { asignatura_ids } = req.body;
    
    const profesores = await User.getProfesoresPorAsignaturas(asignatura_ids);
    
    res.json({
      success: true,
      profesores: profesores
    });
  } catch (error) {
    console.error('Error obteniendo profesores por asignaturas:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor al obtener profesores' 
    });
  }
});


// GET - Obtener profesores que tienen clase en un turno específico
router.get('/por-turno/:turnoId', authenticateToken, async (req, res) => {
  try {
    const { turnoId } = req.params;
    
    if (!turnoId || isNaN(parseInt(turnoId))) {
      return res.status(400).json({
        success: false,
        error: 'ID de turno inválido'
      });
    }

    const profesores = await User.getProfesoresPorTurno(turnoId);
    
    res.json({
      success: true,
      turno_id: parseInt(turnoId),
      profesores: profesores,
      count: profesores.length
    });
  } catch (error) {
    console.error('Error obteniendo profesores por turno:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor al obtener profesores por turno' 
    });
  }
});

// GET - Obtener todos los usuarios (requiere autenticación)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const users = await User.getAll();
    res.json({
      success: true,
      users: users
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// GET - Obtener solo profesores ACTIVOS (sin baja)
router.get('/profesores', async (req, res) => {
  try {
    const profesores = await User.getProfesores();
    res.json(profesores);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener profesores' });
  }
});

// GET - Obtener TODOS los profesores (incluyendo de baja)
router.get('/profesores/todos', async (req, res) => {
  try {
    const profesores = await User.getAllProfesores();
    res.json(profesores);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener todos los profesores' });
  }
});

// POST - Crear nuevo usuario (requiere autenticación y rol admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { username, nombre_completo, password, role } = req.body;

    // Validar campos requeridos
    if (!username || !nombre_completo || !password || !role) {
      return res.status(400).json({ 
        error: 'Todos los campos son requeridos' 
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ 
        error: 'El nombre de usuario ya existe' 
      });
    }

    // Crear nuevo usuario
    const newUser = await User.create({
      username,
      nombre_completo,
      password,
      role
    });

    res.status(201).json({
      success: true,
      message: 'Usuario creado exitosamente',
      user: {
        id: newUser.id,
        username: newUser.username,
        nombre_completo: newUser.nombre_completo,
        role: newUser.role,
        created_at: newUser.created_at
      }
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Error del servidor al crear usuario' 
    });
  }
});

// PUT - Actualizar usuario (requiere autenticación y rol admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { username, nombre_completo, role } = req.body;

    // Validar campos requeridos
    if (!username || !nombre_completo || !role) {
      return res.status(400).json({ 
        success: false,
        error: 'Todos los campos son requeridos' 
      });
    }

    // Verificar que el usuario existe
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ 
        success: false,
        error: 'Usuario no encontrado' 
      });
    }

    // Verificar que el username no esté en uso por otro usuario
    const userWithSameUsername = await User.findByUsername(username);
    if (userWithSameUsername && userWithSameUsername.id !== userId) {
      return res.status(400).json({ 
        success: false,
        error: 'El nombre de usuario ya está en uso' 
      });
    }

    // Actualizar usuario
    const updatedUser = await User.update(userId, {
      username,
      nombre_completo,
      role
    });

    if (!updatedUser) {
      return res.status(500).json({ 
        success: false,
        error: 'Error al actualizar el usuario' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      user: updatedUser
    });

  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor al actualizar usuario' 
    });
  }
});

// DELETE - Eliminación física definitiva (requiere autenticación y rol admin)
router.delete('/:id/definitivo', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await User.deleteDefinitivo(parseInt(id));
    res.json({ success: true, message: 'Usuario eliminado definitivamente' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT - Cambiar estado de baja (toggle) (requiere autenticación y rol admin)
router.put('/:id/toggle-baja', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const usuario = await User.toggleBaja(parseInt(id));
    res.json({ success: true, usuario });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT - Actualizar estado de baja específico (requiere autenticación y rol admin)
router.put('/:id/baja', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { baja } = req.body;
    
    // Validar que el campo baja sea booleano
    if (typeof baja !== 'boolean') {
      return res.status(400).json({ error: 'El campo baja debe ser un booleano' });
    }
    
    const usuario = await User.updateBaja(parseInt(id), baja);
    res.json({ success: true, usuario });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE - Eliminar usuario (requiere autenticación y rol admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    // Prevenir eliminación del administrador principal
    if (userId === 1) {
      return res.status(400).json({ 
        error: 'No se puede eliminar al administrador principal' 
      });
    }

    // Verificar que el usuario existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        error: 'Usuario no encontrado' 
      });
    }

    // Eliminar usuario
    await User.delete(userId);
    
    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente',
      deletedUserId: userId
    });

  } catch (error) {
    res.status(500).json({ 
      error: 'Error del servidor al eliminar usuario' 
    });
  }
});

// ========== CAMBIAR CONTRASEÑA ==========

// PUT - Cambiar contraseña (requiere autenticación)
router.put('/:id/cambiar-password', authenticateToken, async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { nueva_password } = req.body;

    // Validar que se proporcionó nueva contraseña
    if (!nueva_password) {
      return res.status(400).json({ 
        success: false,
        error: 'La nueva contraseña es requerida' 
      });
    }

    // Verificar permisos: el usuario solo puede cambiar su propia contraseña, a menos que sea admin
    if (req.user.userId !== userId && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        error: 'No tienes permisos para cambiar esta contraseña' 
      });
    }

    // Verificar que el usuario existe
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false,
        error: 'Usuario no encontrado' 
      });
    }

    // Actualizar contraseña
    await User.updatePassword(userId, nueva_password);

    res.json({
      success: true,
      message: 'Contraseña cambiada exitosamente'
    });

  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message || 'Error del servidor al cambiar contraseña' 
    });
  }
});

module.exports = router;