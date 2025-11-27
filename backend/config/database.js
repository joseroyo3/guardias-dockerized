const { Pool } = require('pg');

/**
 * CONFIGURACIÓN DE CONEXIÓN A POSTGRESQL
 * Establece la conexión con la base de datos casaos
 */
const pool = new Pool({
  user: 'casaos',
  host: 'guardias-db',    // IP de tu servidor PostgreSQL
  database: 'guardias',       // Nombre de la base de datos
  password: 'casaos',       // Contraseña
  port: 5432,               // Puerto de PostgreSQL
  /*max: 20,                  // Máximo de conexiones simultáneas
  idleTimeoutMillis: 30000, // Tiempo máximo de conexión inactiva
  connectionTimeoutMillis: 2000, // Timeout de conexión*/
});

// Eventos de conexión
pool.on('connect', () => {
});

pool.on('error', (err) => {
  console.error('❌ Error en la conexión a PostgreSQL:', err);
});

module.exports = pool;
