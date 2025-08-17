// Точка входа для `require('ws')`
module.exports = global.WebSocket || global.MozWebSocket;
