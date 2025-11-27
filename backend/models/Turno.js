const db = require('../config/database');

class Turno {
  // Obtener todos los turnos ordenados por ID
  static async findAll() {
    try {
      const result = await db.query('SELECT id, dia_semana, hora_inicio, hora_fin FROM turno ORDER BY id');
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener turno por ID
  static async findById(id) {
    try {
      const result = await db.query('SELECT id, dia_semana, hora_inicio, hora_fin FROM turno WHERE id = $1', [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Crear nuevo turno
  static async create(turnoData) {
    try {
      const { dia_semana, hora_inicio, hora_fin } = turnoData;
      const result = await db.query(
        'INSERT INTO turno (dia_semana, hora_inicio, hora_fin) VALUES ($1, $2, $3) RETURNING id, dia_semana, hora_inicio, hora_fin',
        [dia_semana, hora_inicio, hora_fin]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar turno existente
  static async update(id, turnoData) {
    try {
      const { dia_semana, hora_inicio, hora_fin } = turnoData;
      const result = await db.query(
        'UPDATE turno SET dia_semana = $1, hora_inicio = $2, hora_fin = $3 WHERE id = $4 RETURNING id, dia_semana, hora_inicio, hora_fin',
        [dia_semana, hora_inicio, hora_fin, id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminar turno
  static async delete(id) {
    try {
      const result = await db.query(
        'DELETE FROM turno WHERE id = $1 RETURNING id, dia_semana, hora_inicio, hora_fin',
        [id]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Verificar si existe un turno en el mismo horario
  static async exists(dia_semana, hora_inicio, hora_fin, excludeId = null) {
    try {
      let query = `
        SELECT id FROM turno 
        WHERE dia_semana = $1 
        AND (
          (hora_inicio <= $2 AND hora_fin > $2) OR
          (hora_inicio < $3 AND hora_fin >= $3) OR
          (hora_inicio >= $2 AND hora_fin <= $3)
        )
      `;
      const params = [dia_semana, hora_inicio, hora_fin];
      
      if (excludeId) {
        query += ' AND id != $4';
        params.push(excludeId);
      }
      
      const result = await db.query(query, params);
      return result.rows.length > 0;
    } catch (error) {
      throw error;
    }
  }

  // Eliminar dependencias del turno antes de eliminarlo
  static async eliminarDependencias(turnoId) {
    const client = await db.connect();
    
    try {
      await client.query('BEGIN');
      
      // Eliminar dependencias en tabla guardia
      await client.query('DELETE FROM guardia WHERE turno_id = $1', [turnoId]);
      
      // Eliminar dependencias en tabla disponibilidad_profesores
      await client.query('DELETE FROM disponibilidad_profesores WHERE turno_id = $1', [turnoId]);
      
      await client.query('COMMIT');
      return true;
      
    } catch (error) {
      await client.query('ROLLBACK');
      return false;
    } finally {
      client.release();
    }
  }
}

module.exports = Turno;