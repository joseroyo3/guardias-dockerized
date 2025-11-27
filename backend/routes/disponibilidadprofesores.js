const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const DisponibilidadProfesor = require('../models/DisponibilidadProfesor');

// ========== ENDPOINTS DE DISPONIBILIDAD ==========

// GET - Obtener disponibilidad por día y rango horario
router.get('/dia/:diaSemana/hora/:horaInicio/:horaFin', authenticateToken, async (req, res) => {
  try {
    const { diaSemana, horaInicio, horaFin } = req.params;
    const disponibilidades = await DisponibilidadProfesor.getByDiaYHora(diaSemana, horaInicio, horaFin);
    res.json({ success: true, disponibilidades: disponibilidades });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener disponibilidades por día y hora' });
  }
});

// GET - Obtener disponibilidad por día de la semana
router.get('/dia/:diaSemana', authenticateToken, async (req, res) => {
  try {
    const { diaSemana } = req.params;
    const disponibilidades = await DisponibilidadProfesor.getByDiaSemana(diaSemana);
    res.json({ success: true, disponibilidades: disponibilidades });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener disponibilidades por día' });
  }
});

// GET - Obtener todas las disponibilidades
router.get('/', authenticateToken, async (req, res) => {
  try {
    const disponibilidades = await DisponibilidadProfesor.getAll();
    res.json({ success: true, disponibilidades: disponibilidades });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener disponibilidades' });
  }
});

// GET - Obtener disponibilidad por profesor
router.get('/profesor/:profesorId', authenticateToken, async (req, res) => {
  try {
    const profesorId = parseInt(req.params.profesorId);
    const disponibilidades = await DisponibilidadProfesor.getByProfesor(profesorId);
    res.json({ success: true, disponibilidades: disponibilidades });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener disponibilidad del profesor' });
  }
});

// GET - Obtener disponibilidad por turno
router.get('/turno/:turnoId', authenticateToken, async (req, res) => {
  try {
    const turnoId = parseInt(req.params.turnoId);
    const disponibilidades = await DisponibilidadProfesor.getByTurno(turnoId);
    res.json({ success: true, disponibilidades: disponibilidades });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener disponibilidades por turno' });
  }
});

// GET - Obtener disponibilidad específica (profesor + turno)
router.get('/profesor/:profesorId/turno/:turnoId', authenticateToken, async (req, res) => {
  try {
    const profesorId = parseInt(req.params.profesorId);
    const turnoId = parseInt(req.params.turnoId);
    
    const disponibilidad = await DisponibilidadProfesor.getByProfesorAndTurno(profesorId, turnoId);
    
    if (!disponibilidad) {
      return res.status(404).json({ error: 'Disponibilidad no encontrada' });
    }
    
    res.json({ success: true, disponibilidad: disponibilidad });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener disponibilidad específica' });
  }
});

// GET - Obtener profesores disponibles para un turno
router.get('/turno/:turnoId/disponibles', authenticateToken, async (req, res) => {
  try {
    const turnoId = parseInt(req.params.turnoId);
    const profesores = await DisponibilidadProfesor.getProfesoresDisponibles(turnoId);
    res.json({ success: true, profesores: profesores });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener profesores disponibles' });
  }
});

// GET - Obtener turnos disponibles para un profesor
router.get('/profesor/:profesorId/disponibles', authenticateToken, async (req, res) => {
  try {
    const profesorId = parseInt(req.params.profesorId);
    const turnos = await DisponibilidadProfesor.getTurnosDisponibles(profesorId);
    res.json({ success: true, turnos: turnos });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al obtener turnos disponibles' });
  }
});

// POST - Crear nueva disponibilidad (solo admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const disponibilidadData = req.body;
    const nuevaDisponibilidad = await DisponibilidadProfesor.create(disponibilidadData);
    
    res.status(201).json({
      success: true,
      message: 'Disponibilidad creada exitosamente',
      disponibilidad: nuevaDisponibilidad
    });
  } catch (error) {
    // Manejar error de disponibilidad duplicada
    if (error.message.includes('Ya existe una disponibilidad')) {
      return res.status(400).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Error del servidor al crear disponibilidad' });
  }
});

// PUT - Actualizar disponibilidad (solo admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const disponibilidadId = parseInt(req.params.id);
    const updates = req.body;
    
    const disponibilidadActualizada = await DisponibilidadProfesor.update(disponibilidadId, updates);

    if (!disponibilidadActualizada) {
      return res.status(404).json({ error: 'Disponibilidad no encontrada' });
    }

    res.json({
      success: true,
      message: 'Disponibilidad actualizada exitosamente',
      disponibilidad: disponibilidadActualizada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al actualizar disponibilidad' });
  }
});

// PUT - Actualizar disponibilidad por profesor y turno (solo admin)
router.put('/profesor/:profesorId/turno/:turnoId', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const profesorId = parseInt(req.params.profesorId);
    const turnoId = parseInt(req.params.turnoId);
    const { disponible } = req.body;
    
    const disponibilidadActualizada = await DisponibilidadProfesor.updateByProfesorAndTurno(
      profesorId, 
      turnoId, 
      disponible
    );

    if (!disponibilidadActualizada) {
      return res.status(404).json({ error: 'Disponibilidad no encontrada' });
    }

    res.json({
      success: true,
      message: 'Disponibilidad actualizada exitosamente',
      disponibilidad: disponibilidadActualizada
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al actualizar disponibilidad' });
  }
});

// DELETE - Eliminar disponibilidad (solo admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const disponibilidadId = parseInt(req.params.id);
    const disponibilidadEliminada = await DisponibilidadProfesor.delete(disponibilidadId);
    
    if (!disponibilidadEliminada) {
      return res.status(404).json({ error: 'Disponibilidad no encontrada' });
    }
    
    res.json({
      success: true,
      message: 'Disponibilidad eliminada exitosamente'
    });
  } catch (error) {
    res.status(500).json({ error: 'Error del servidor al eliminar disponibilidad' });
  }
});

module.exports = router;