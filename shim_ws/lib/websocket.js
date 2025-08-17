// Вместо node_modules/ws/lib/websocket.js
module.exports = global.WebSocket || global.MozWebSocket;
