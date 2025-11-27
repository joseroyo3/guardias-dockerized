const db = require('../config/database');

class Asignatura {
  // Crear tabla de asignaturas
  static async createTable() {
    try {
      await db.query(`
        CREATE TABLE IF NOT EXISTS asignatura (
          id SERIAL PRIMARY KEY,
          nombre VARCHAR(100) NOT NULL,
          usuario_id INT NOT NULL,  
          grupo_id INT NOT NULL,
          descripcion TEXT,  
          creditos INT,       
          asignada BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          
          FOREIGN KEY (usuario_id) REFERENCES usuario(id),
          FOREIGN KEY (grupo_id) REFERENCES grupo(id),
          UNIQUE (nombre, usuario_id, grupo_id)
        )
      `);
      console.log('Tabla asignatura creada o ya existe');
    } catch (error) {
      throw error;
    }
  }

  // Obtener todas las asignaturas
  static async getAll() {
    try {
      const result = await db.query(`
        SELECT a.*, 
               u.nombrecompleto as profesor_nombre,
               g.nombre as grupo_nombre
        FROM asignatura a
        JOIN usuario u ON a.usuario_id = u.id
        JOIN grupo g ON a.grupo_id = g.id
        ORDER BY a.nombre, g.nombre
      `);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener asignaturas por profesor
  static async getByProfesor(usuario_id) {
    try {
      const result = await db.query(`
        SELECT a.*, 
               u.nombrecompleto as profesor_nombre,
               g.nombre as grupo_nombre
        FROM asignatura a
        JOIN usuario u ON a.usuario_id = u.id
        JOIN grupo g ON a.grupo_id = g.id
        WHERE a.usuario_id = $1
        ORDER BY a.nombre, g.nombre
      `, [usuario_id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener asignaturas por grupo
  static async getByGrupo(grupo_id) {
    try {
      const result = await db.query(`
        SELECT a.*, 
               u.nombrecompleto as profesor_nombre,
               g.nombre as grupo_nombre
        FROM asignatura a
        JOIN usuario u ON a.usuario_id = u.id
        JOIN grupo g ON a.grupo_id = g.id
        WHERE a.grupo_id = $1
        ORDER BY a.nombre
      `, [grupo_id]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener asignatura por ID
  static async findById(id) {
    try {
      const result = await db.query(`
        SELECT a.*, 
               u.nombrecompleto as profesor_nombre,
               g.nombre as grupo_nombre
        FROM asignatura a
        JOIN usuario u ON a.usuario_id = u.id
        JOIN grupo g ON a.grupo_id = g.id
        WHERE a.id = $1
      `, [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Crear nueva asignatura
  static async create(asignaturaData) {
    try {
      const { nombre, usuario_id, grupo_id, descripcion, creditos, asignada } = asignaturaData;
      
      const result = await db.query(
        `INSERT INTO asignatura (nombre, usuario_id, grupo_id, descripcion, creditos, asignada) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         RETURNING *`,
        [nombre, usuario_id, grupo_id, descripcion, creditos, asignada !== undefined ? asignada : true]
      );
      
      return result.rows[0];
    } catch (error) {
      // Manejar error de duplicado
      if (error.code === '23505') {
        throw new Error('El profesor ya tiene una asignatura con este nombre para el mismo grupo');
      }
      throw error;
    }
  }

  // Actualizar asignatura
  static async update(id, asignaturaData) {
    try {
      const { nombre, usuario_id, grupo_id, descripcion, creditos, asignada } = asignaturaData;
      
      const result = await db.query(
        `UPDATE asignatura 
         SET nombre = $1, usuario_id = $2, grupo_id = $3, descripcion = $4, creditos = $5, asignada = $6
         WHERE id = $7
         RETURNING *`,
        [nombre, usuario_id, grupo_id, descripcion, creditos, asignada, id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Asignatura no encontrada');
      }
      
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('El profesor ya tiene una asignatura con este nombre para el mismo grupo');
      }
      throw error;
    }
  }

  // Eliminar asignatura
  static async delete(id) {
    try {
      const result = await db.query(
        'DELETE FROM asignatura WHERE id = $1 RETURNING id',
        [id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Asignatura no encontrada');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cambiar estado de asignada
  static async toggleAsignada(id) {
    try {
      // Obtener el estado actual
      const currentState = await db.query(
        'SELECT asignada FROM asignatura WHERE id = $1',
        [id]
      );
      
      if (currentState.rows.length === 0) {
        throw new Error('Asignatura no encontrada');
      }
      
      const nuevaAsignada = !currentState.rows[0].asignada;
      
      // Actualizar al estado contrario
      const result = await db.query(
        'UPDATE asignatura SET asignada = $1 WHERE id = $2 RETURNING *',
        [nuevaAsignada, id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Asignatura;