const db = require('../config/database');

class User {
  // Crear tabla de usuarios
  static async createTable() {
    try {
      await db.query(`
        CREATE TABLE IF NOT EXISTS usuario (
          id SERIAL PRIMARY KEY,
          nombrecompleto VARCHAR(100) NOT NULL,
          username VARCHAR(50) UNIQUE NOT NULL,
          password VARCHAR(255) NOT NULL,
          role VARCHAR(20) NOT NULL DEFAULT 'profesor',
          baja BOOLEAN DEFAULT FALSE
        )
      `);
    } catch (error) {
      throw error;
    }
  }
  
  // En models/User.js - añade este método después de getProfesoresPorAsignaturas
static async getProfesoresPorTurno(turnoId) {
  try {
    if (!turnoId || isNaN(parseInt(turnoId))) {
      throw new Error('Se requiere un ID de turno válido');
    }

    const result = await db.query(`
      SELECT 
        u.id AS usuario_id,
        u.nombrecompleto,
        g.id AS grupo_id,
        g.nombre AS nombre_grupo,
        a.id AS aula_id,
        a.nombre AS nombre_aula
      FROM usuario u
      INNER JOIN asignatura asi ON u.id = asi.usuario_id
      INNER JOIN grupo g ON asi.grupo_id = g.id
      INNER JOIN sesion s ON asi.id = s.asignatura_id
      INNER JOIN aula a ON s.aula_id = a.id
      INNER JOIN turno t ON s.turno_id = t.id
      WHERE u.role = 'profesor'
        AND u.baja = FALSE
        AND t.id = $1
        AND s.activa = TRUE
      ORDER BY u.nombrecompleto, g.nombre
    `, [turnoId]);
    
    return result.rows;
  } catch (error) {
    throw error;
  }
}
  
  // En models/User.js - añade este método
static async getProfesoresPorAsignaturas(asignaturaIds) {
  try {
    if (!asignaturaIds || !Array.isArray(asignaturaIds) || asignaturaIds.length === 0) {
      throw new Error('Se requiere un array de IDs de asignaturas');
    }

    // Convertir a números y eliminar duplicados
    const ids = [...new Set(asignaturaIds.map(id => parseInt(id)))].filter(id => !isNaN(id));
    
    if (ids.length === 0) {
      throw new Error('IDs de asignaturas inválidos');
    }

    const placeholders = ids.map((_, index) => `$${index + 1}`).join(',');
    
    const result = await db.query(`
      SELECT DISTINCT u.id, u.nombrecompleto, u.username, u.role
      FROM usuario u
      JOIN asignatura a ON u.id = a.usuario_id
      WHERE a.id IN (${placeholders}) AND u.baja = false
      ORDER BY u.nombrecompleto
    `, ids);
    
    return result.rows;
  } catch (error) {
    throw error;
  }
}

  // Obtener todos los usuarios
  static async getAll() {
    try {
      const result = await db.query(
        'SELECT id, username, nombrecompleto, role, baja FROM usuario ORDER BY nombrecompleto'
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Actualizar contraseña de usuario
  static async updatePassword(id, nuevaPassword) {
    try {
      const result = await db.query(
        'UPDATE usuario SET password = $1 WHERE id = $2 RETURNING id',
        [nuevaPassword, id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Obtener solo profesores activos
  static async getProfesores() {
    try {
      const result = await db.query(
        'SELECT id, username, nombrecompleto, role FROM usuario WHERE role = $1 AND baja = false ORDER BY nombrecompleto',
        ['profesor']
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener todos los profesores (incluyendo de baja)
  static async getAllProfesores() {
    try {
      const result = await db.query(
        'SELECT id, username, nombrecompleto, role, baja FROM usuario WHERE role = $1 ORDER BY nombrecompleto',
        ['profesor']
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Buscar usuario por ID
  static async findById(id) {
    try {
      const result = await db.query(
        'SELECT id, username, nombrecompleto, role, baja FROM usuario WHERE id = $1 AND baja = false',
        [id]
      );
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Buscar usuario por username
  static async findByUsername(username) {
    try {
      const result = await db.query(
        'SELECT * FROM usuario WHERE username = $1 AND baja = false',
        [username]
      );
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Crear nuevo usuario
  static async create(userData) {
    try {
      const { username, nombre_completo, password, role } = userData;
      
      const result = await db.query(
        `INSERT INTO usuario (username, nombrecompleto, password, role) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id, username, nombrecompleto, role, baja`,
        [username, nombre_completo, password, role]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar usuario
  static async update(id, userData) {
    try {
      const { username, nombre_completo, role } = userData;
      
      const result = await db.query(
        `UPDATE usuario 
         SET username = $1, nombrecompleto = $2, role = $3
         WHERE id = $4 AND baja = false
         RETURNING id, username, nombrecompleto, role, baja`,
        [username, nombre_completo, role, id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminación física definitiva del usuario
  static async deleteDefinitivo(id) {
    try {
      if (id === 1) {
        throw new Error('No se puede eliminar al administrador principal');
      }
      
      const result = await db.query(
        'DELETE FROM usuario WHERE id = $1 RETURNING id',
        [id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cambiar estado de baja (toggle)
  static async toggleBaja(id) {
    try {
      if (id === 1) {
        throw new Error('No se puede cambiar el estado del administrador principal');
      }
      
      // Obtener el estado actual
      const currentState = await db.query(
        'SELECT baja FROM usuario WHERE id = $1',
        [id]
      );
      
      if (currentState.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      const nuevaBaja = !currentState.rows[0].baja;
      
      // Actualizar al estado contrario
      const result = await db.query(
        'UPDATE usuario SET baja = $1 WHERE id = $2 RETURNING id, username, nombrecompleto, role, baja',
        [nuevaBaja, id]
      );
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar solo el campo baja
  static async updateBaja(id, baja) {
    try {
      if (id === 1) {
        throw new Error('No se puede cambiar el estado del administrador principal');
      }
      
      const result = await db.query(
        'UPDATE usuario SET baja = $1 WHERE id = $2 RETURNING id, username, nombrecompleto, role, baja',
        [baja, id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminar usuario (marcar como baja)
  static async delete(id) {
    try {
      if (id === 1) {
        throw new Error('No se puede eliminar al administrador principal');
      }
      
      const result = await db.query(
        'UPDATE usuario SET baja = true WHERE id = $1 RETURNING id',
        [id]
      );
      
      if (result.rows.length === 0) {
        throw new Error('Usuario no encontrado');
      }
      
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;