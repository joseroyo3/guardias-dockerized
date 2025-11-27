const pool = require('../database/config');

class Guardia {
  // Obtener guardias por fecha
  static async getByFecha(fecha) {
    try {
      const result = await pool.query(
        `SELECT 
          g.*,
          u_faltante.nombrecompleto as profesor_faltante_nombre,
          u_faltante.username as profesor_faltante_username,
          u_sustituto.nombrecompleto as profesor_sustituto_nombre,
          gr.nombre as grupo_nombre,
          a.nombre as aula_nombre,
          t.dia_semana as turno_dia_semana,
          t.hora_inicio as turno_hora_inicio,
          t.hora_fin as turno_hora_fin
         FROM guardia g 
         LEFT JOIN usuario u_faltante ON g.profesor_faltante_id = u_faltante.id 
         LEFT JOIN usuario u_sustituto ON g.profesor_sustituto_id = u_sustituto.id
         LEFT JOIN grupo gr ON g.grupo_id = gr.id
         LEFT JOIN aula a ON g.aula_id = a.id
         LEFT JOIN turno t ON g.turno_id = t.id
         WHERE g.fecha = $1 
         ORDER BY t.hora_inicio ASC`,
        [fecha]
      );
      
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener todas las guardias
  static async getAll() {
    try {
      const result = await pool.query(`
        SELECT 
          g.*,
          u_faltante.nombrecompleto as profesor_faltante_nombre,
          u_faltante.username as profesor_faltante_username,
          u_sustituto.nombrecompleto as profesor_sustituto_nombre,
          gr.nombre as grupo_nombre,
          a.nombre as aula_nombre,
          t.dia_semana as turno_dia_semana,
          t.hora_inicio as turno_hora_inicio,
          t.hora_fin as turno_hora_fin
        FROM guardia g
        LEFT JOIN usuario u_faltante ON g.profesor_faltante_id = u_faltante.id
        LEFT JOIN usuario u_sustituto ON g.profesor_sustituto_id = u_sustituto.id
        LEFT JOIN grupo gr ON g.grupo_id = gr.id
        LEFT JOIN aula a ON g.aula_id = a.id
        LEFT JOIN turno t ON g.turno_id = t.id
        ORDER BY g.fecha DESC, t.hora_inicio ASC
      `);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener guardias por usuario
  static async getByUsuario(usuarioId) {
    try {
      const result = await pool.query(`
        SELECT 
          g.*,
          u_faltante.nombrecompleto as profesor_faltante_nombre,
          u_faltante.username as profesor_faltante_username,
          u_sustituto.nombrecompleto as profesor_sustituto_nombre,
          gr.nombre as grupo_nombre,
          a.nombre as aula_nombre,
          t.dia_semana as turno_dia_semana,
          t.hora_inicio as turno_hora_inicio,
          t.hora_fin as turno_hora_fin
        FROM guardia g
        LEFT JOIN usuario u_faltante ON g.profesor_faltante_id = u_faltante.id
        LEFT JOIN usuario u_sustituto ON g.profesor_sustituto_id = u_sustituto.id
        LEFT JOIN grupo gr ON g.grupo_id = gr.id
        LEFT JOIN aula a ON g.aula_id = a.id
        LEFT JOIN turno t ON g.turno_id = t.id
        WHERE g.profesor_faltante_id = $1 OR g.profesor_sustituto_id = $1
        ORDER BY g.fecha DESC, t.hora_inicio ASC
      `, [usuarioId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Actualizar guardia
  static async update(id, updates) {
    try {
      const {
        grupo_id = null,
        aula_id = null, 
        tarea_asignada = null,
        observaciones = null,
        profesor_sustituto_id = null,
        estado = null,
        ocupable = null,
        profesor_faltante_id = null
      } = updates;

      const fields = [];
      const values = [];
      let paramCount = 1;

      if (grupo_id !== null) { fields.push(`grupo_id = $${paramCount}`); values.push(grupo_id); paramCount++; }
      if (aula_id !== null) { fields.push(`aula_id = $${paramCount}`); values.push(aula_id); paramCount++; }
      if (tarea_asignada !== null) { fields.push(`tarea_asignada = $${paramCount}`); values.push(tarea_asignada); paramCount++; }
      if (observaciones !== null) { fields.push(`observaciones = $${paramCount}`); values.push(observaciones); paramCount++; }
      if (estado !== null) { fields.push(`estado = $${paramCount}`); values.push(estado); paramCount++; }
      if (ocupable !== null) { fields.push(`ocupable = $${paramCount}`); values.push(ocupable); paramCount++; }
      if (profesor_faltante_id !== null) { fields.push(`profesor_faltante_id = $${paramCount}`); values.push(profesor_faltante_id); paramCount++; }
      
      let profesorSustitutoIdValue = null;
      if (profesor_sustituto_id !== null && profesor_sustituto_id !== undefined && profesor_sustituto_id !== '') {
        profesorSustitutoIdValue = parseInt(profesor_sustituto_id);
        if (isNaN(profesorSustitutoIdValue)) {
          profesorSustitutoIdValue = null;
        }
      }
      fields.push(`profesor_sustituto_id = $${paramCount}`);
      values.push(profesorSustitutoIdValue);
      paramCount++;

      values.push(id);

      if (fields.length === 0) {
        throw new Error('No hay campos para actualizar');
      }

      const query = `
        UPDATE guardia 
        SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${paramCount} 
        RETURNING *
      `;

      const result = await pool.query(query, values);
      
      if (result.rows.length > 0) {
        return result.rows[0];
      } else {
        return null;
      }
    } catch (error) {
      throw error;
    }
  }

  // Crear guardia
  static async create(guardiaData) {
    try {
      const { 
        profesor_faltante_id, 
        fecha, 
        turno_id, 
        grupo_id, 
        aula_id, 
        tarea_asignada = false, 
        observaciones = '',
        estado = 'pendiente',
        ocupable = true 
      } = guardiaData;
      
      const result = await pool.query(
        `INSERT INTO guardia (
          profesor_faltante_id, fecha, turno_id, grupo_id, aula_id, 
          tarea_asignada, observaciones, estado, ocupable 
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
         RETURNING *`,
        [
          profesor_faltante_id, fecha, turno_id, grupo_id, aula_id, 
          tarea_asignada, observaciones, estado, ocupable 
        ]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminar guardia
  static async delete(guardiaId) {
    try {
      const result = await pool.query(
        'DELETE FROM guardia WHERE id = $1 RETURNING id',
        [guardiaId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
  
// Eliminar TODAS las guardias
static async deleteAll() {
  try {
    const result = await pool.query('DELETE FROM guardia');
    return result.rowCount; // Devuelve el número de filas eliminadas
  } catch (error) {
    throw error;
  }
}

  // Crear tabla de guardias (si no existe)
  static async createTable() {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS guardia (
          id SERIAL PRIMARY KEY,
          profesor_faltante_id INTEGER REFERENCES usuario(id) NOT NULL,
          profesor_sustituto_id INTEGER REFERENCES usuario(id),
          fecha DATE NOT NULL,
          turno_id INTEGER REFERENCES turno(id) NOT NULL,
          grupo_id INTEGER REFERENCES grupo(id) NOT NULL,
          aula_id INTEGER REFERENCES aula(id) NOT NULL,
          tarea_asignada BOOLEAN DEFAULT FALSE,
          observaciones TEXT,
          ocupable BOOLEAN DEFAULT TRUE,
          estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'asignada')),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Guardia;