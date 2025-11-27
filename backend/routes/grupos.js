const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const Grupo = require('../models/Grupo');

// ========== ENDPOINTS DE GRUPOS ==========

// GET - Obtener todos los grupos
router.get('/', authenticateToken, async (req, res) => {
  try {
    const grupos = await Grupo.getAll();
    res.json(grupos);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET - Obtener grupo por ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const grupo = await Grupo.getById(id);
    
    if (!grupo) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }
    
    res.json(grupo);
  } catch (error) {
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// POST - Crear nuevo grupo (solo admin)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { nombre } = req.body;
    
    // Validar campo requerido
    if (!nombre) {
      return res.status(400).json({ error: 'El nombre del grupo es requerido' });
    }

    // Validar longitud mínima
    if (nombre.length < 2) {
      return res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres' });
    }

    // Verificar si ya existe un grupo con el mismo nombre
    const grupoExiste = await Grupo.existsByNombre(nombre);
    if (grupoExiste) {
      return res.status(400).json({ error: 'Ya existe un grupo con ese nombre' });
    }

    const nuevoGrupo = await Grupo.create(nombre);
    res.status(201).json(nuevoGrupo);
  } catch (error) {
    // Manejar error de duplicado de base de datos
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Ya existe un grupo con ese nombre' });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// PUT - Actualizar grupo (solo admin)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;
    
    // Validar campo requerido
    if (!nombre) {
      return res.status(400).json({ error: 'El nombre del grupo es requerido' });
    }

    // Validar longitud mínima
    if (nombre.length < 2) {
      return res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres' });
    }

    // Verificar si el grupo existe
    const grupoExists = await Grupo.exists(id);
    if (!grupoExists) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }

    // Verificar si ya existe otro grupo con el mismo nombre
    const nombreExiste = await Grupo.existsByNombre(nombre, id);
    if (nombreExiste) {
      return res.status(400).json({ error: 'Ya existe un grupo con ese nombre' });
    }

    const grupoActualizado = await Grupo.update(id, nombre);
    res.json(grupoActualizado);
  } catch (error) {
    // Manejar error de duplicado de base de datos
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Ya existe un grupo con ese nombre' });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE - Eliminar grupo (solo admin)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el grupo existe
    const grupoExists = await Grupo.exists(id);
    if (!grupoExists) {
      return res.status(404).json({ error: 'Grupo no encontrado' });
    }

    const grupoEliminado = await Grupo.delete(id);
    res.json({ 
      message: 'Grupo eliminado correctamente',
      grupo: grupoEliminado 
    });
  } catch (error) {
    // Manejar error de clave foránea (grupo en uso)
    if (error.code === '23503') {
      return res.status(400).json({ 
        error: 'No se puede eliminar el grupo porque está siendo utilizado en guardias' 
      });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;