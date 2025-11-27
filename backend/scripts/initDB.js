const db = require('../config/database');

async function createDatabaseIfNotExists() {
  try {
    console.log('🔍 Verificando existencia de la base de datos...');
    
    const { Client } = require('pg');
    
    // Usar variables de entorno o valores por defecto
    const tempClient = new Client({
      host: process.env.DB_HOST || 'guardias-db',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'casaos',
      password: process.env.DB_PASSWORD || 'casaos',
      database: 'postgres'
    });
    
    await tempClient.connect();
    
    // Verificar si la base de datos existe
    const result = await tempClient.query(`
      SELECT 1 FROM pg_database WHERE datname = 'guardias'
    `);
    
    if (result.rows.length === 0) {
      console.log('📦 Creando base de datos "guardias"...');
      await tempClient.query('CREATE DATABASE guardias;');
      console.log('✅ Base de datos "guardias" creada');
    } else {
      console.log('ℹ️  Base de datos "guardias" ya existe');
    }
    
    await tempClient.end();
    await new Promise(resolve => setTimeout(resolve, 1000));
    
  } catch (error) {
    if (error.message.includes('already exists')) {
      console.log('ℹ️  Base de datos "guardias" ya existe');
    } else {
      console.log('⚠️  Error verificando/creando BD:', error.message);
    }
  }
}

async function initDatabase() {
  try {
    // Primero crear la base de datos si no existe
    await createDatabaseIfNotExists();
    
    console.log('🔄 Inicializando base de datos con SQL directo...');

    // ... (el resto de tu código de tablas permanece igual)
    const tables = [
      `CREATE TABLE IF NOT EXISTS usuario (
        id SERIAL PRIMARY KEY,
        nombrecompleto VARCHAR(100) NOT NULL,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'profesor', 'secretaria')),
        baja BOOLEAN DEFAULT FALSE
      )`,

      `CREATE TABLE IF NOT EXISTS grupo (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(50) NOT NULL UNIQUE
      )`,

      `CREATE TABLE IF NOT EXISTS aula (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(50) NOT NULL UNIQUE
      )`,

      `CREATE TABLE IF NOT EXISTS turno (
        id SERIAL PRIMARY KEY,
        dia_semana VARCHAR(10) NOT NULL CHECK (dia_semana IN ('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes')),
        hora_inicio TIME NOT NULL,
        hora_fin TIME NOT NULL
      )`,

      // Tablas con dependencias
      `CREATE TABLE IF NOT EXISTS asignatura (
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
      )`,

      `CREATE TABLE IF NOT EXISTS sesion (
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
      )`,

      `CREATE TABLE IF NOT EXISTS guardia (
        id SERIAL PRIMARY KEY,
        profesor_faltante_id INT NOT NULL,
        profesor_sustituto_id INT NULL,
        fecha DATE NOT NULL,
        turno_id INT NOT NULL,
        grupo_id INT NOT NULL,
        aula_id INT NOT NULL,
        tarea_asignada BOOLEAN,
        observaciones TEXT,
        ocupable BOOLEAN DEFAULT TRUE,
        estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'asignada')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (profesor_faltante_id) REFERENCES usuario(id) ON DELETE SET NULL,
        FOREIGN KEY (profesor_sustituto_id) REFERENCES usuario(id) ON DELETE SET NULL,
        FOREIGN KEY (turno_id) REFERENCES turno(id),
        FOREIGN KEY (grupo_id) REFERENCES grupo(id),
        FOREIGN KEY (aula_id) REFERENCES aula(id)
      )`,

      `CREATE TABLE IF NOT EXISTS disponibilidad_profesores (
        id SERIAL PRIMARY KEY,
        profesor_id INT NOT NULL,
        turno_id INT NOT NULL,
        disponible BOOLEAN DEFAULT TRUE,
        FOREIGN KEY (profesor_id) REFERENCES usuario(id) ON DELETE CASCADE,
        FOREIGN KEY (turno_id) REFERENCES turno(id),
        UNIQUE (profesor_id, turno_id)
      )`,

      `CREATE TABLE IF NOT EXISTS archivo (
        id SERIAL PRIMARY KEY,
        nombre_archivo VARCHAR(255) NOT NULL,
        ruta_archivo VARCHAR(500) NOT NULL,
        guardia_id INT NOT NULL,
        tamaño_archivo INT,
        tipo_archivo VARCHAR(50),
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (guardia_id) REFERENCES guardia(id) ON DELETE CASCADE
      )`
    ];
    for (let i = 0; i < tables.length; i++) {
      try {
        await db.query(tables[i]);
        console.log(`✅ Tabla ${i + 1} creada`);
        await new Promise(resolve => setTimeout(resolve, 200));
      } catch (error) {
        console.log(`⚠️  Error tabla ${i + 1}: ${error.message}`);
      }
    }

    // Insertar datos básicos
    console.log('📝 Insertando datos básicos...');
    
    const inserts = [
      `INSERT INTO usuario (nombrecompleto, username, password, role, baja) 
       VALUES ('Administrador', 'admin', '123123', 'admin', FALSE)
       ON CONFLICT (username) DO NOTHING`,
       
      `INSERT INTO usuario (nombrecompleto, username, password, role, baja) 
       VALUES ('Profesor', 'profesor', '123456', 'admin', FALSE)
       ON CONFLICT (username) DO NOTHING`,
    ];

    for (let insert of inserts) {
      try {
        await db.query(insert);
        console.log('✅ Datos insertados');
      } catch (error) {
        console.log('⚠️  Error insertando datos:', error.message);
      }
    }

    console.log('🎉 Base de datos inicializada completamente');
    
  } catch (error) {
    console.error('❌ Error crítico:', error);
    throw error;
  }
}

module.exports = { initDatabase };
