const express = require('express');
const cors = require('./middleware/cors');
const authRoutes = require('./routes/auth');
const guardiasRoutes = require('./routes/guardias');
const usersRoutes = require('./routes/users');
const turnosRoutes = require('./routes/turnos'); 
const aulasRoutes = require('./routes/aulas');
const grupoRoutes = require('./routes/grupos');
const disponibilidadProfesoresRoutes = require('./routes/disponibilidadprofesores'); 
const asignaturasRoutes = require('./routes/asignaturas');
const sesionesRoutes = require('./routes/sesiones');

const User = require('./models/User');
const Guardia = require('./models/Guardia');
const Turno = require('./models/Turno'); 
const Aula = require('./models/Aula');
const Grupo = require('./models/Grupo');
const DisponibilidadProfesor = require('./models/DisponibilidadProfesor'); 
const Asignatura = require('./models/Asignatura');
const Sesion = require('./models/Sesion');

const http = require('http');
const setupWebSocketServer = require('./websocket-server');
const { initDatabase } = require('./scripts/initDB'); // ← NUEVA IMPORTACIÓN

const app = express();
const PORT = process.env.PORT || 3002;

const server = http.createServer(app);
const { broadcast } = setupWebSocketServer(server);

app.use(cors);
app.use(express.json());

// 🔧 INICIALIZAR CON EL NUEVO SISTEMA ROBUSTO
initDatabase()
  .then(() => {
    console.log('✅ Todas las tablas creadas correctamente');
    
    // Configurar rutas después de que la BD esté lista
    app.locals.broadcast = broadcast;

    app.use('/api/auth', authRoutes);
    app.use('/api/guardias', guardiasRoutes);
    app.use('/api/users', usersRoutes);
    app.use('/api/turnos', turnosRoutes);
    app.use('/api/aulas', aulasRoutes);
    app.use('/api/grupos', grupoRoutes);
    app.use('/api/disponibilidad-profesores', disponibilidadProfesoresRoutes);
    app.use('/api/asignaturas', asignaturasRoutes);
    app.use('/api/sesiones', sesionesRoutes);

    app.get('/health', (req, res) => {
      res.json({ 
        status: 'OK', 
        message: 'Servidor funcionando',
        timestamp: new Date().toISOString(),
        websocket: 'active' 
      });
    });

    app.get('/test-websocket', (req, res) => {
      if (req.app.locals.broadcast) {
        req.app.locals.broadcast({
          type: 'GUARDIA_AGREGADA',
          data: {
            id: 999,
            fecha: new Date().toISOString(),
            profesor: 'TEST',
            mensaje: 'Mensaje de prueba del WebSocket'
          },
          timestamp: new Date().toISOString(),
          usuario: 'Sistema'
        });
        
        res.json({ success: true, message: 'Mensaje de prueba enviado' });
      } else {
        res.json({ success: false, message: 'WebSocket no disponible' });
      }
    });

    app.get('/websocket-info', (req, res) => {
      res.json({
        websocket: 'available',
        endpoint: `ws://localhost:${PORT}/ws`,
        status: 'running'
      });
    });

    app.use('*', (req, res) => {
      res.status(404).json({ 
        error: 'Ruta no encontrada',
        path: req.originalUrl 
      });
    });

    // Iniciar servidor después de que todo esté listo
    server.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`📊 Panel de salud: http://localhost:${PORT}/health`);
    });
  })
  .catch(error => {
    console.error('❌ Error crítico al iniciar servidor:', error);
    process.exit(1);
  });

module.exports = app;
