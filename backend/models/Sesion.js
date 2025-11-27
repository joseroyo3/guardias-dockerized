const db = require('../config/database');

class Sesion {
  // Crear tabla de sesiones
  static async createTable() {
    try {
      await db.query(`
        CREATE TABLE IF NOT EXISTS sesion (
          id SERIAL PRIMARY KEY,
          turno_id INT NOT NULL,
          aula_id INT NOT NULL,
          asignatura_id INT NOT NULL,
          activa BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          
          FOREIGN KEY (turno_id) REFERENCES turno(id),
          FOREIGN KEY (aula_id) REFERENCES aula(id),
          FOREIGN KEY (asignatura_id) REFERENCES asignatura(id) ON DELETE CASCADE,
          UNIQUE (asignatura_id, turno_id)
        )
      `);
      console.log('Tabla sesion creada o ya existe');
    } catch (error) {
      throw error;
    }
  }

  // Obtener todas las sesiones
  static async getAll() {
    try {
      const result = await db.query(`
        SELECT s.*, 
               t.dia_semana, t.hora_inicio, t.hora_fin,
               a.nombre as aula_nombre,
               asig.nombre as asignatura_nombre,
               asig.grupo_id,
               g.nombre as grupo_nombre,
               u.nombrecompleto as profesor_nombre
        FROM sesion s
        JOIN turno t ON s.turno_id = t.id
        JOIN aula a ON s.aula_id = a.id
        JOIN asignatura asig ON s.asignatura_id = asig.id
        JOIN grupo g ON asig.grupo_id = g.id
        JOIN usuario u ON asig.usuario_id = u.id
        ORDER BY t.dia_semana, t.hora_inicio, g.nombre
      `);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener sesiones por turno
  static async getByTurno(turnoId) {
    try {
      const result = await db.query(`
        SELECT s.*, 
               t.dia_semana, t.hora_inicio, t.hora_fin,
               a.nombre as aula_nombre,
               asig.nombre as asignatura_nombre,
               asig.grupo_id,
               asig.usuario_id as profesor_id,
               g.nombre as grupo_nombre,
               u.nombrecompleto as profesor_nombre
        FROM sesion s
        JOIN turno t ON s.turno_id = t.id
        JOIN aula a ON s.aula_id = a.id
        JOIN asignatura asig ON s.asignatura_id = asig.id
        JOIN grupo g ON asig.grupo_id = g.id
        JOIN usuario u ON asig.usuario_id = u.id
        WHERE s.turno_id = $1 AND s.activa = true
        ORDER BY t.hora_inicio
      `, [turnoId]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener sesiones por asignatura
  static async getByAsignatura(asignatura_id) {
    try {
      const result = await db.query(`
        SELECT s.*, 
               t.dia_semana, t.hora_inicio, t.hora_fin,
               a.nombre as aula_nombre,
               asig.nombre as asignatura_nombre,
               g.nombre as grupo_nombre
        FROM sesion s
        JOIN turno t ON s.turno_id = t.id
        JOIN aula a ON s.aula_id = a.id
        JOIN asignatura asig ON s.asignatura_id = asig.id
        JOIN grupo g ON asig.grupo_id = g.id
        WHERE s.asignatura_id = $1
        ORDER BY t.dia_semana, t.hora_inicio
      `, [asignatura_id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener sesiones por profesor
  static async getByProfesor(usuario_id) {
    try {
      const result = await db.query(`
        SELECT s.*, 
               t.dia_semana, t.hora_inicio, t.hora_fin,
               a.nombre as aula_nombre,
               asig.nombre as asignatura_nombre,
               g.nombre as grupo_nombre
        FROM sesion s
        JOIN turno t ON s.turno_id = t.id
        JOIN aula a ON s.aula_id = a.id
        JOIN asignatura asig ON s.asignatura_id = asig.id
        JOIN grupo g ON asig.grupo_id = g.id
        WHERE asig.usuario_id = $1
        ORDER BY t.dia_semana, t.hora_inicio, g.nombre
      `, [usuario_id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener sesiones por grupo
  static async getByGrupo(grupo_id) {
    try {
      const result = await db.query(`
        SELECT s.*, 
               t.dia_semana, t.hora_inicio, t.hora_fin,
               a.nombre as aula_nombre,
               asig.nombre as asignatura_nombre,
               u.nombrecompleto as profesor_nombre
        FROM sesion s
        JOIN turno t ON s.turno_id = t.id
        JOIN aula a ON s.aula_id = a.id
        JOIN asignatura asig ON s.asignatura_id = asig.id
        JOIN usuario u ON asig.usuario_id = u.id
        WHERE asig.grupo_id = $1
        ORDER BY t.dia_semana, t.hora_inicio
      `, [grupo_id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener sesión por ID
  static async findById(id) {
    try {
      const result = await db.query(`
        SELECT s.*, 
               t.dia_semana, t.hora_inicio, t.hora_fin,
               a.nombre as aula_nombre,
               asig.nombre as asignatura_nombre,
               asig.grupo_id,
               g.nombre as grupo_nombre,
               u.nombrecompleto as profesor_nombre
        FROM sesion s
        JOIN turno t ON s.turno_id = t.id
        JOIN aula a ON s.aula_id = a.id
        JOIN asignatura asig ON s.asignatura_id = asig.id
        JOIN grupo g ON asig.grupo_id = g.id
        JOIN usuario u ON asig.usuario_id = u.id
        WHERE s.id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Crear nueva sesión
  static async create(sesionData) {
    try {
      const { turno_id, aula_id, asignatura_id, activa } = sesionData;
      
      const result = await db.query(
        `INSERT INTO sesion (turno_id, aula_id, asignatura_id, activa) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [turno_id, aula_id, asignatura_id, activa !== undefined ? activa : true]
      );
      
      return result.rows[0];
    } catch (error) {
      // Manejar error de duplicado
      if (error.code === '23505') {
        throw new Error('La asignatura ya tiene una sesión en este turno');
      }
      throw error;
    }
  }

  // Actualizar sesión
  static async update(id, sesionData) {
    try {
      const { turno_id, aula_id, asignatura_id, activa } = sesionData;
      
      const result = await db.query(
        `UPDATE sesion 
         SET turno_id = $1, aula_id = $2, asignatura_id = $3, activa = $4
         WHERE id = $5
         RETURNING *`,
        [turno_id, aula_id, asignatura_id, activa, id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Sesión no encontrada');
      }
      
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('La asignatura ya tiene una sesión en este turno');
      }
      throw error;
    }
  }

  // Eliminar sesión
  static async delete(id) {
    try {
      const result = await db.query(
        'DELETE FROM sesion WHERE id = $1 RETURNING id',
        [id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Sesión no encontrada');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cambiar estado activa
  static async toggleActiva(id) {
    try {
      // Obtener el estado actual
      const currentState = await db.query(
        'SELECT activa FROM sesion WHERE id = $1',
        [id]
      );
      
      if (currentState.rows.length === 0) {
        throw new Error('Sesión no encontrada');
      }
      
      const nuevaActiva = !currentState.rows[0].activa;
      
      // Actualizar al estado contrario
      const result = await db.query(
        'UPDATE sesion SET activa = $1 WHERE id = $2 RETURNING *',
        [nuevaActiva, id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Sesion;