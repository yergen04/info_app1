// Вместо node_modules/ws/lib/websocket-server.js
module.exports = global.WebSocket || global.MozWebSocket;
