const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Aula = require('../models/Aula');

// ========== ENDPOINTS DE AULAS ==========

// GET - Obtener todas las aulas
router.get('/', authenticateToken, async (req, res) => {
  try {
    const aulas = await Aula.getAll();
    res.json(aulas);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET - Obtener aula por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const aula = await Aula.getById(id);
    
    if (!aula) {
      return res.status(404).json({ error: 'Aula no encontrada' });
    }
    
    res.json(aula);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST - Crear nueva aula (solo admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { nombre } = req.body;
    
    // Validar campo requerido
    if (!nombre) {
      return res.status(400).json({ error: 'El nombre del aula es requerido' });
    }

    // Validar longitud mínima
    if (nombre.length < 2) {
      return res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres' });
    }

    const nuevaAula = await Aula.create(nombre);
    res.status(201).json(nuevaAula);
  } catch (error) {
    // Manejar error de duplicado de base de datos
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Ya existe un aula con ese nombre' });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT - Actualizar aula (solo admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;
    
    // Validar campo requerido
    if (!nombre) {
      return res.status(400).json({ error: 'El nombre del aula es requerido' });
    }

    // Validar longitud mínima
    if (nombre.length < 2) {
      return res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres' });
    }

    // Verificar si el aula existe
    const aulaExists = await Aula.exists(id);
    if (!aulaExists) {
      return res.status(404).json({ error: 'Aula no encontrada' });
    }

    const aulaActualizada = await Aula.update(id, nombre);
    res.json(aulaActualizada);
  } catch (error) {
    // Manejar error de duplicado de base de datos
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Ya existe un aula con ese nombre' });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE - Eliminar aula (solo admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el aula existe
    const aulaExists = await Aula.exists(id);
    if (!aulaExists) {
      return res.status(404).json({ error: 'Aula no encontrada' });
    }

    const aulaEliminada = await Aula.delete(id);
    res.json({ 
      message: 'Aula eliminada correctamente',
      aula: aulaEliminada 
    });
  } catch (error) {
    // Manejar error de clave foránea (aula en uso)
    if (error.code === '23503') {
      return res.status(400).json({ 
        error: 'No se puede eliminar el aula porque está siendo utilizada en guardias' 
      });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;