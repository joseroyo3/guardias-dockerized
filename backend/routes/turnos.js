const express = require('express');
const router = express.Router();
const Turno = require('../models/Turno');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// ========== ENDPOINTS DE TURNOS ==========

// GET - Obtener todos los turnos
router.get('/', authenticateToken, async (req, res) => {
  try {
    const turnos = await Turno.findAll();
    res.json(turnos);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error interno del servidor al obtener turnos' 
    });
  }
});

// GET - Obtener un turno por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const turno = await Turno.findById(req.params.id);
    
    if (!turno) {
      return res.status(404).json({ 
        error: 'Turno no encontrado' 
      });
    }
    
    res.json(turno);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error interno del servidor al obtener turno' 
    });
  }
});

// POST - Crear un nuevo turno
router.post('/', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { dia_semana, hora_inicio, hora_fin } = req.body;

    // Validar campos requeridos
    if (!dia_semana || !hora_inicio || !hora_fin) {
      return res.status(400).json({ 
        error: 'Todos los campos son requeridos: dia_semana, hora_inicio, hora_fin' 
      });
    }

    // Validar día de la semana
    const diasValidos = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    if (!diasValidos.includes(dia_semana)) {
      return res.status(400).json({ 
        error: 'Día de la semana no válido. Debe ser: Lunes, Martes, Miércoles, Jueves o Viernes' 
      });
    }

    // Verificar si ya existe un turno en el mismo horario
    const existeTurno = await Turno.exists(dia_semana, hora_inicio, hora_fin);
    if (existeTurno) {
      return res.status(400).json({ 
        error: 'Ya existe un turno en el mismo día y horario' 
      });
    }

    // Validar que la hora de inicio sea menor que la hora de fin
    if (hora_inicio >= hora_fin) {
      return res.status(400).json({ 
        error: 'La hora de inicio debe ser menor que la hora de fin' 
      });
    }

    // Crear nuevo turno
    const nuevoTurno = await Turno.create({
      dia_semana,
      hora_inicio,
      hora_fin
    });

    res.status(201).json(nuevoTurno);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error interno del servidor al crear turno' 
    });
  }
});

// PUT - Actualizar un turno existente
router.put('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    const { dia_semana, hora_inicio, hora_fin } = req.body;

    // Validaciones de campos (similar al POST)
    if (!dia_semana || !hora_inicio || !hora_fin) {
      return res.status(400).json({ 
        error: 'Todos los campos son requeridos: dia_semana, hora_inicio, hora_fin' 
      });
    }

    const diasValidos = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
    if (!diasValidos.includes(dia_semana)) {
      return res.status(400).json({ 
        error: 'Día de la semana no válido' 
      });
    }

    if (hora_inicio >= hora_fin) {
      return res.status(400).json({ 
        error: 'La hora de inicio debe ser menor que la hora de fin' 
      });
    }

    const turnoActualizado = await Turno.update(req.params.id, {
      dia_semana,
      hora_inicio,
      hora_fin
    });

    res.json(turnoActualizado);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error interno del servidor al actualizar turno' 
    });
  }
});

// DELETE - Eliminar un turno
router.delete('/:id', [authenticateToken, requireAdmin], async (req, res) => {
  try {
    // Verificar si existe el turno
    const turnoExistente = await Turno.findById(req.params.id);
    if (!turnoExistente) {
      return res.status(404).json({ 
        error: 'Turno no encontrado' 
      });
    }

    // Eliminar dependencias del turno primero
    const dependenciasEliminadas = await Turno.eliminarDependencias(req.params.id);
    
    if (!dependenciasEliminadas) {
      return res.status(400).json({ 
        error: 'No se pudieron eliminar las dependencias del turno' 
      });
    }

    // Eliminar el turno
    const turnoEliminado = await Turno.delete(req.params.id);

    res.json(turnoEliminado);
  } catch (error) {
    res.status(500).json({ 
      error: 'Error interno del servidor al eliminar turno' 
    });
  }
});

module.exports = router;