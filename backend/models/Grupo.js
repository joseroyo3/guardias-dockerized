const db = require('../config/database');

class Grupo {
  // Obtener todos los grupos ordenados por nombre
  static async getAll() {
    try {
      const result = await db.query('SELECT * FROM grupo ORDER BY nombre');
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener grupo por ID
  static async getById(id) {
    try {
      const result = await db.query('SELECT * FROM grupo WHERE id = $1', [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Verificar si un grupo existe
  static async exists(id) {
    try {
      const result = await db.query('SELECT 1 FROM grupo WHERE id = $1', [id]);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Verificar si existe un grupo con el mismo nombre
  static async existsByNombre(nombre, excludeId = null) {
    try {
      let query = 'SELECT 1 FROM grupo WHERE nombre = $1';
      const params = [nombre];
      
      if (excludeId) {
        query += ' AND id != $2';
        params.push(excludeId);
      }
      
      const result = await db.query(query, params);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Crear nuevo grupo
  static async create(nombre) {
    try {
      const result = await db.query(
        'INSERT INTO grupo (nombre) VALUES ($1) RETURNING *',
        [nombre]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar grupo
  static async update(id, nombre) {
    try {
      const result = await db.query(
        'UPDATE grupo SET nombre = $1 WHERE id = $2 RETURNING *',
        [nombre, id]
      );
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Eliminar grupo
  static async delete(id) {
    try {
      const result = await db.query(
        'DELETE FROM grupo WHERE id = $1 RETURNING *',
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Grupo;