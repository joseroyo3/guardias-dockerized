const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Asignatura = require('../models/Asignatura');

// ========== ENDPOINTS DE ASIGNATURAS ==========

// GET - Obtener todas las asignaturas
router.get('/', authenticateToken, async (req, res) => {
  try {
    const asignaturas = await Asignatura.getAll();
    res.json({
      success: true,
      asignaturas: asignaturas
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor al obtener asignaturas' 
    });
  }
});

// GET - Obtener asignaturas por profesor
router.get('/profesor/:usuario_id', authenticateToken, async (req, res) => {
  try {
    const { usuario_id } = req.params;
    const asignaturas = await Asignatura.getByProfesor(usuario_id);
    res.json({
      success: true,
      asignaturas: asignaturas
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener asignaturas del profesor' 
    });
  }
});

// GET - Obtener asignaturas por grupo
router.get('/grupo/:grupo_id', authenticateToken, async (req, res) => {
  try {
    const { grupo_id } = req.params;
    const asignaturas = await Asignatura.getByGrupo(grupo_id);
    res.json({
      success: true,
      asignaturas: asignaturas
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error al obtener asignaturas del grupo' 
    });
  }
});

// GET - Obtener asignatura por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const asignatura = await Asignatura.findById(id);
    
    if (!asignatura) {
      return res.status(404).json({
        success: false,
        error: 'Asignatura no encontrada'
      });
    }
    
    res.json({
      success: true,
      asignatura: asignatura
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor' 
    });
  }
});

// POST - Crear nueva asignatura (requiere admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { nombre, usuario_id, grupo_id, descripcion, creditos, asignada } = req.body;
    
    // Validaciones básicas
    if (!nombre || !usuario_id || !grupo_id) {
      return res.status(400).json({
        success: false,
        error: 'Nombre, profesor y grupo son obligatorios'
      });
    }
    
    const nuevaAsignatura = await Asignatura.create({
      nombre,
      usuario_id,
      grupo_id,
      descripcion,
      creditos,
      asignada
    });
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'ASIGNATURA_CREADA',
        data: nuevaAsignatura,
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Asignatura creada exitosamente',
      asignatura: nuevaAsignatura
    });
  } catch (error) {
    if (error.message.includes('ya tiene una asignatura') || error.message.includes('ya existe')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    res.status(500).json({
      success: false,
      error: 'Error al crear asignatura'
    });
  }
});

// PUT - Actualizar asignatura (requiere admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, usuario_id, grupo_id, descripcion, creditos, asignada } = req.body;
    
    const asignaturaActualizada = await Asignatura.update(id, {
      nombre,
      usuario_id,
      grupo_id,
      descripcion,
      creditos,
      asignada
    });
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'ASIGNATURA_ACTUALIZADA',
        data: asignaturaActualizada,
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.json({
      success: true,
      message: 'Asignatura actualizada exitosamente',
      asignatura: asignaturaActualizada
    });
  } catch (error) {
    if (error.message.includes('no encontrada')) {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    if (error.message.includes('ya tiene una asignatura') || error.message.includes('ya existe')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    res.status(500).json({
      success: false,
      error: 'Error al actualizar asignatura'
    });
  }
});

// DELETE - Eliminar asignatura (requiere admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const asignaturaEliminada = await Asignatura.delete(id);
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'ASIGNATURA_ELIMINADA',
        data: { id: parseInt(id) },
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.json({
      success: true,
      message: 'Asignatura eliminada exitosamente',
      id: asignaturaEliminada.id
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
      error: 'Error al eliminar asignatura'
    });
  }
});

// PATCH - Cambiar estado de asignada
router.patch('/:id/toggle-asignada', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    const asignaturaActualizada = await Asignatura.toggleAsignada(id);
    
    // Emitir evento WebSocket
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'ASIGNATURA_ACTUALIZADA',
        data: asignaturaActualizada,
        timestamp: new Date().toISOString(),
        usuario: req.user.username
      });
    }
    
    res.json({
      success: true,
      message: `Asignatura ${asignaturaActualizada.asignada ? 'asignada' : 'no asignada'} exitosamente`,
      asignatura: asignaturaActualizada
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
      error: 'Error al cambiar estado de asignatura'
    });
  }
});

module.exports = router;