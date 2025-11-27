const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Sesion = require('../models/Sesion');

// ========== ENDPOINTS DE SESIONES ==========

// GET - Obtener todas las sesiones
router.get('/', authenticateToken, async (req, res) => {
  try {
    const sesiones = await Sesion.getAll();
    res.json({
      success: true,
      sesiones: sesiones
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor al obtener sesiones' 
    });
  }
});

// GET - Obtener sesiones por turno
router.get('/turno/:turnoId', authenticateToken, async (req, res) => {
  try {
    const { turnoId } = req.params;
    const sesiones = await Sesion.getByTurno(turnoId);
    res.json({
      success: true,
      sesiones: sesiones
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener sesiones del turno' 
    });
  }
});

// GET - Obtener sesiones por asignatura
router.get('/asignatura/:asignatura_id', authenticateToken, async (req, res) => {
  try {
    const { asignatura_id } = req.params;
    const sesiones = await Sesion.getByAsignatura(asignatura_id);
    res.json({
      success: true,
      sesiones: sesiones
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener sesiones de la asignatura' 
    });
  }
});

// GET - Obtener sesiones por profesor
router.get('/profesor/:usuario_id', authenticateToken, async (req, res) => {
  try {
    const { usuario_id } = req.params;
    const sesiones = await Sesion.getByProfesor(usuario_id);
    res.json({
      success: true,
      sesiones: sesiones
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener sesiones del profesor' 
    });
  }
});

// GET - Obtener sesiones por grupo
router.get('/grupo/:grupo_id', authenticateToken, async (req, res) => {
  try {
    const { grupo_id } = req.params;
    const sesiones = await Sesion.getByGrupo(grupo_id);
    res.json({
      success: true,
      sesiones: sesiones
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener sesiones del grupo' 
    });
  }
});

// GET - Obtener sesión por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const sesion = await Sesion.findById(id);
    
    if (!sesion) {
      return res.status(404).json({
        success: false,
        error: 'Sesión no encontrada'
      });
    }
    
    res.json({
      success: true,
      sesion: sesion
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor' 
    });
  }
});

// POST - Crear nueva sesión (requiere admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { turno_id, aula_id, asignatura_id, activa } = req.body;
    
    // Validaciones básicas
    if (!turno_id || !aula_id || !asignatura_id) {
      return res.status(400).json({
        success: false,
        error: 'Turno, aula y asignatura son obligatorios'
      });
    }
    
    const nuevaSesion = await Sesion.create({
      turno_id,
      aula_id,
      asignatura_id,
      activa
    });
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'SESION_CREADA',
        data: nuevaSesion,
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Sesión creada exitosamente',
      sesion: nuevaSesion
    });
  } catch (error) {
    if (error.message.includes('ya tiene una sesión') || error.message.includes('ya existe')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    res.status(500).json({
      success: false,
      error: 'Error al crear sesión'
    });
  }
});

// PUT - Actualizar sesión (requiere admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { turno_id, aula_id, asignatura_id, activa } = req.body;
    
    const sesionActualizada = await Sesion.update(id, {
      turno_id,
      aula_id,
      asignatura_id,
      activa
    });
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'SESION_ACTUALIZADA',
        data: sesionActualizada,
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.json({
      success: true,
      message: 'Sesión actualizada exitosamente',
      sesion: sesionActualizada
    });
  } catch (error) {
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    if (error.message.includes('ya tiene una sesión') || error.message.includes('ya existe')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    res.status(500).json({
      success: false,
      error: 'Error al actualizar sesión'
    });
  }
});

// DELETE - Eliminar sesión (requiere admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const sesionEliminada = await Sesion.delete(id);
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'SESION_ELIMINADA',
        data: { id: parseInt(id) },
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.json({
      success: true,
      message: 'Sesión eliminada exitosamente',
      id: sesionEliminada.id
    });
  } catch (error) {
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    res.status(500).json({
      success: false,
      error: 'Error al eliminar sesión'
    });
  }
});

// PATCH - Cambiar estado activa
router.patch('/:id/toggle-activa', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const sesionActualizada = await Sesion.toggleActiva(id);
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'SESION_ACTUALIZADA',
        data: sesionActualizada,
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.json({
      success: true,
      message: `Sesión ${sesionActualizada.activa ? 'activada' : 'desactivada'} exitosamente`,
      sesion: sesionActualizada
    });
  } catch (error) {
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    res.status(500).json({
      success: false,
      error: 'Error al cambiar estado de sesión'
    });
  }
});

module.exports = router;