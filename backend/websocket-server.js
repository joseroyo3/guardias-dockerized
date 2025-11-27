// websocket-server.js - VERSIÓN SIN AUTENTICACIÓN
const WebSocket = require('ws');

function setupWebSocketServer(server) {
    const wss = new WebSocket.Server({ 
        server: server,
        perMessageDeflate: false,
        clientTracking: true,
        path: '/ws',
        // ✅ ELIMINAR VERIFICACIÓN DE CLIENTE (causa el 401)
        // verifyClient: (info, callback) => {
        //     callback(true); // Permitir todas las conexiones
        // }
    });

    const clients = new Set();

    wss.on('connection', function connection(ws, req) {
        console.log('📱 Cliente WebSocket conectado desde:', req.headers.origin || req.socket.remoteAddress);
        clients.add(ws);

        // Heartbeat
        ws.isAlive = true;
        ws.on('pong', () => { ws.isAlive = true; });

        // ✅ ENVIAR MENSAJE DE CONEXIÓN EXITOSA
        ws.send(JSON.stringify({
            type: 'CONNECTED',
            message: 'Conectado al servidor de guardias',
            timestamp: new Date().toISOString()
        }));

        ws.on('message', (data) => {
            try {
                const message = JSON.parse(data);
                console.log('📨 Mensaje WebSocket recibido:', message);
            } catch (e) {
                console.log('📨 Mensaje recibido (texto):', data.toString());
            }
        });

        ws.on('close', (code, reason) => {
            console.log(`📱 Cliente desconectado: ${code} - ${reason}`);
            clients.delete(ws);
        });

        ws.on('error', (error) => {
            console.error('❌ WebSocket error:', error);
            clients.delete(ws);
        });
    });

    // Heartbeat cada 30 segundos
    const interval = setInterval(() => {
        wss.clients.forEach((ws) => {
            if (ws.isAlive === false) {
                console.log('💔 Cliente sin heartbeat, desconectando...');
                return ws.terminate();
            }
            ws.isAlive = false;
            ws.ping();
        });
    }, 30000);

    wss.on('close', () => {
        clearInterval(interval);
        console.log('🔴 Servidor WebSocket cerrado');
    });

    function broadcast(data) {
        const message = JSON.stringify(data);
        let clientCount = 0;
        
        clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message, (error) => {
                    if (error) {
                        console.error('❌ Error enviando mensaje:', error);
                        clients.delete(client);
                    }
                });
                clientCount++;
            }
        });
        
        console.log(`📢 Broadcast enviado a ${clientCount} clientes:`, data.type);
        return clientCount;
    }

    return { wss, broadcast };
}

module.exports = setupWebSocketServer;