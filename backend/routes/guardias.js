const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Guardia = require('../models/Guardia');

// ========== ENDPOINTS DE GUARDIAS ==========

// GET - Obtener todas las guardias
router.get('/', authenticateToken, async (req, res) => {
  try {
    const guardias = await Guardia.getAll();
    res.json({ success: true, guardias: guardias });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener guardias' });
  }
});

// GET - Obtener guardias por fecha específica
router.get('/fecha/:fecha', authenticateToken, async (req, res) => {
  try {
    const { fecha } = req.params;
    const guardias = await Guardia.getByFecha(fecha);
    res.json({ success: true, guardias: guardias });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener guardias por fecha' });
  }
});

// GET - Obtener guardias por usuario (profesor)
router.get('/usuario/:usuarioId', authenticateToken, async (req, res) => {
  try {
    const usuarioId = parseInt(req.params.usuarioId);
    const guardias = await Guardia.getByUsuario(usuarioId);
    res.json({ success: true, guardias: guardias });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener guardias del usuario' });
  }
});

// GET - Obtener guardias del profesor logueado
router.get('/mis-guardias', authenticateToken, async (req, res) => {
  try {
    const usuarioId = req.user.id;
    const guardias = await Guardia.getByUsuario(usuarioId);
    res.json({ success: true, guardias: guardias });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener mis guardias' });
  }
});

// PUT - Actualizar guardia (para admin y profesores)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const guardiaId = parseInt(req.params.id);
    const updates = req.body;
    const usuarioActual = req.user;
    
    const guardiaActualizada = await Guardia.update(guardiaId, updates, usuarioActual);

    if (!guardiaActualizada) {
      return res.status(404).json({ error: 'Guardia no encontrada' });
    }
    
    console.log(`Guardia ${guardiaId} modificada por: ${usuarioActual.username} (ID: ${usuarioActual.userId})`);

    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'GUARDIA_ACTUALIZADA',
        data: guardiaActualizada,
        timestamp: new Date().toISOString(),
        usuario: usuarioActual.nombrecompleto || usuarioActual.username
      });
    }

    res.json({
      success: true,
      message: 'Guardia actualizada exitosamente',
      guardia: guardiaActualizada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al actualizar guardia' });
  }
});

// POST - Crear nueva guardia (solo admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const guardiaData = req.body;
    const nuevaGuardia = await Guardia.create(guardiaData);
    
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'GUARDIA_AGREGADA',
        data: nuevaGuardia,
        timestamp: new Date().toISOString(),
        usuario: req.user.nombrecompleto || req.user.username
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Guardia creada exitosamente',
      guardia: nuevaGuardia
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al crear guardia' });
  }
});

// ========== RUTAS DELETE - ORDEN CORREGIDO ==========

// AGREGAR ESTA RUTA NUEVA - usa una URL diferente
router.delete('/bulk/delete-all', authenticateToken, requireAdmin, async (req, res) => {
  try {
    console.log('🔍 BACKEND: DELETE /api/guardias/bulk/delete-all recibida');
    
    const resultado = await Guardia.deleteAll();
    
    console.log(`🔍 BACKEND: Resultado de deleteAll: ${resultado}`);
    
    if (resultado === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'No hay guardias para eliminar' 
      });
    }
    
    console.log(`🔍 BACKEND: ${resultado} guardias eliminadas exitosamente`);
    
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'TODAS_GUARDIAS_ELIMINADAS',
        data: { 
          cantidad: resultado,
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString(),
        usuario: req.user.nombrecompleto || req.user.username
      });
    }

    res.json({
      success: true,
      message: `Se eliminaron ${resultado} guardias exitosamente`,
      cantidadEliminada: resultado
    });
  } catch (error) {
    console.error('Error al eliminar todas las guardias:', error);
    res.status(500).json({ 
      success: false,
      error: 'Error del servidor al eliminar todas las guardias' 
    });
  }
});

// DELETE - Eliminar guardia (solo admin) - DEBE IR DESPUÉS
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const guardiaId = parseInt(req.params.id);
    const guardiaEliminada = await Guardia.delete(guardiaId);
    
    if (!guardiaEliminada) {
      return res.status(404).json({ error: 'Guardia no encontrada' });
    }
    
    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'GUARDIA_ELIMINADA',
        data: { id: guardiaId },
        timestamp: new Date().toISOString(),
        usuario: req.user.nombrecompleto || req.user.username
      });
    }
        
    res.json({
      success: true,
      message: 'Guardia eliminada exitosamente'
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al eliminar guardia' });
  }
});

// PATCH - Actualizar estado de guardia (para sustitución)
router.patch('/:id/estado', authenticateToken, async (req, res) => {
  try {
    const guardiaId = parseInt(req.params.id);
    const { estado, profesor_sustituto_id } = req.body;
    const usuarioActual = req.user;
    
    const guardiaActualizada = await Guardia.updateEstado(
      guardiaId, 
      estado, 
      profesor_sustituto_id
    );

    if (!guardiaActualizada) {
      return res.status(404).json({ error: 'Guardia no encontrada' });
    }
    
    console.log(`Guardia ${guardiaId} modificada por: ${usuarioActual.nombrecompleto} (ID: ${usuarioActual.id})`);

    if (req.app.locals.broadcast) {
      req.app.locals.broadcast({
        type: 'GUARDIA_ACTUALIZADA',
        data: guardiaActualizada,
        timestamp: new Date().toISOString(),
        usuario: usuarioActual.nombrecompleto || usuarioActual.username
      });
    }

    res.json({
      success: true,
      message: 'Estado de guardia actualizado exitosamente',
      guardia: guardiaActualizada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al actualizar estado de guardia' });
  }
});

module.exports = router;