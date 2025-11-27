const pool = require('../config/database');

class Aula {
  // Obtener todas las aulas ordenadas por nombre
  static async getAll() {
    try {
      const result = await pool.query('SELECT * FROM aula ORDER BY nombre');
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener aula por ID
  static async getById(id) {
    try {
      const result = await pool.query('SELECT * FROM aula WHERE id = $1', [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Crear nueva aula
  static async create(nombre) {
    try {
      const result = await pool.query(
        'INSERT INTO aula (nombre) VALUES ($1) RETURNING *',
        [nombre]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar aula existente
  static async update(id, nombre) {
    try {
      const result = await pool.query(
        'UPDATE aula SET nombre = $1 WHERE id = $2 RETURNING *',
        [nombre, id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminar aula
  static async delete(id) {
    try {
      const result = await pool.query(
        'DELETE FROM aula WHERE id = $1 RETURNING *',
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Verificar si el aula existe
  static async exists(id) {
    try {
      const result = await pool.query('SELECT 1 FROM aula WHERE id = $1', [id]);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Crear tabla de aulas (si no existe)
  static async createTable() {
    try {
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS aula (
          id SERIAL PRIMARY KEY,
          nombre VARCHAR(100) NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      
      await pool.query(createTableQuery);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Aula;