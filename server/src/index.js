const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('colyseus');
const { monitor } = require('@colyseus/monitor');
const { GameRoom } = require('./rooms/GameRoom');

const app = express();
app.use(cors());
app.use(express.json());
const server = http.createServer(app);
const gameServer = new Server({ server, express: app, pingInterval: 5000, pingMaxRetries: 3 });
gameServer.define('bomb_room', GameRoom);
app.use('/colyseus', monitor());
app.get('/', (req, res) => res.json({ status: 'ok' }));
const PORT = process.env.PORT || 2567;
server.listen(PORT, () => console.log(`Server on port ${PORT}`));
