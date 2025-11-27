const db = require('../config/database');

class DisponibilidadProfesor {
  // Obtener disponibilidad por día y rango horario
  static async getByDiaYHora(diaSemana, horaInicio, horaFin) {
    try {
      const query = `
        SELECT 
          dp.*,
          u.id as profesor_id,
          u.nombrecompleto as profesor_nombrecompleto,
          t.id as turno_id,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin
        FROM disponibilidad_profesores dp
        JOIN usuario u ON dp.profesor_id = u.id
        JOIN turno t ON dp.turno_id = t.id
        WHERE t.dia_semana = $1 
          AND t.hora_inicio >= $2 
          AND t.hora_fin <= $3
          AND dp.disponible = true
          AND u.baja = false
          AND u.role = 'profesor'
        ORDER BY t.hora_inicio, u.nombrecompleto
      `;
      const result = await db.query(query, [diaSemana, horaInicio, horaFin]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener disponibilidad por día de la semana
  static async getByDiaSemana(diaSemana) {
    try {
      const query = `
        SELECT 
          dp.*,
          u.id as profesor_id,
          u.nombrecompleto as profesor_nombrecompleto,
          t.id as turno_id,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin
        FROM disponibilidad_profesores dp
        JOIN usuario u ON dp.profesor_id = u.id
        JOIN turno t ON dp.turno_id = t.id
        WHERE t.dia_semana = $1 
          AND dp.disponible = true
          AND u.baja = false
          AND u.role = 'profesor'
        ORDER BY t.hora_inicio, u.nombrecompleto
      `;
      const result = await db.query(query, [diaSemana]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener disponibilidad por ID de turno
  static async getByTurno(turnoId) {
    try {
      const query = `
        SELECT 
          dp.*,
          u.nombrecompleto as profesor_nombrecompleto,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin
        FROM disponibilidad_profesores dp
        JOIN usuario u ON dp.profesor_id = u.id
        JOIN turno t ON dp.turno_id = t.id
        WHERE dp.turno_id = $1 AND dp.disponible = true
        ORDER BY u.nombrecompleto
      `;
      const result = await db.query(query, [turnoId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener todas las disponibilidades
  static async getAll() {
    try {
      const query = `
        SELECT 
          dp.*,
          u.nombrecompleto as profesor_nombrecompleto,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin
        FROM disponibilidad_profesores dp
        JOIN usuario u ON dp.profesor_id = u.id
        JOIN turno t ON dp.turno_id = t.id
        ORDER BY u.nombrecompleto, t.hora_inicio
      `;
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener disponibilidad por ID de profesor
  static async getByProfesor(profesorId) {
    try {
      const query = `
        SELECT 
          dp.*,
          u.nombrecompleto as profesor_nombrecompleto,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin
        FROM disponibilidad_profesores dp
        JOIN usuario u ON dp.profesor_id = u.id
        JOIN turno t ON dp.turno_id = t.id
        WHERE dp.profesor_id = $1
        ORDER BY t.hora_inicio
      `;
      const result = await db.query(query, [profesorId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener disponibilidad específica (profesor + turno)
  static async getByProfesorAndTurno(profesorId, turnoId) {
    try {
      const query = `
        SELECT 
          dp.*,
          u.nombrecompleto as profesor_nombrecompleto,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin
        FROM disponibilidad_profesores dp
        JOIN usuario u ON dp.profesor_id = u.id
        JOIN turno t ON dp.turno_id = t.id
        WHERE dp.profesor_id = $1 AND dp.turno_id = $2
      `;
      const result = await db.query(query, [profesorId, turnoId]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Obtener profesores disponibles para un turno
  static async getProfesoresDisponibles(turnoId) {
    try {
      const query = `
        SELECT 
          u.id,
          u.nombrecompleto,
          u.username,
          dp.disponible
        FROM usuario u
        JOIN disponibilidad_profesores dp ON u.id = dp.profesor_id
        WHERE dp.turno_id = $1 AND dp.disponible = true
        AND u.role = 'profesor'
        AND u.baja = false
        ORDER BY u.nombrecompleto
      `;
      const result = await db.query(query, [turnoId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Crear nueva disponibilidad
  static async create(disponibilidadData) {
    try {
      const { profesor_id, turno_id, disponible = true } = disponibilidadData;
      
      const query = `
        INSERT INTO disponibilidad_profesores (profesor_id, turno_id, disponible)
        VALUES ($1, $2, $3)
        RETURNING *
      `;
      const result = await db.query(query, [profesor_id, turno_id, disponible]);
      return result.rows[0];
    } catch (error) {
      // Manejar error de constraint única
      if (error.code === '23505') {
        throw new Error('Ya existe una disponibilidad para este profesor y turno');
      }
      throw error;
    }
  }

  // Actualizar disponibilidad
  static async update(id, updates) {
    try {
      const { disponible } = updates;
      
      const query = `
        UPDATE disponibilidad_profesores 
        SET disponible = $1
        WHERE id = $2
        RETURNING *
      `;
      const result = await db.query(query, [disponible, id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Actualizar disponibilidad por profesor y turno
  static async updateByProfesorAndTurno(profesorId, turnoId, disponible) {
    try {
      const query = `
        UPDATE disponibilidad_profesores 
        SET disponible = $1
        WHERE profesor_id = $2 AND turno_id = $3
        RETURNING *
      `;
      const result = await db.query(query, [disponible, profesorId, turnoId]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Eliminar disponibilidad
  static async delete(id) {
    try {
      const query = 'DELETE FROM disponibilidad_profesores WHERE id = $1 RETURNING *';
      const result = await db.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Obtener turnos disponibles para un profesor
  static async getTurnosDisponibles(profesorId) {
    try {
      const query = `
        SELECT 
          t.id,
          t.dia_semana,
          t.hora_inicio,
          t.hora_fin,
          dp.disponible
        FROM turno t
        JOIN disponibilidad_profesores dp ON t.id = dp.turno_id
        WHERE dp.profesor_id = $1 AND dp.disponible = true
        ORDER BY t.hora_inicio
      `;
      const result = await db.query(query, [profesorId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = DisponibilidadProfesor;