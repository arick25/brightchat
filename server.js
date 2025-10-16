// server.js
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// static files
app.use(express.static(path.join(__dirname, 'public')));

// broadcast user list
function broadcastUsers() {
  io.emit('users', Array.from(io.sockets.sockets.keys()));
}

io.on('connection', (socket) => {
  broadcastUsers();

  socket.on('chat message', (msg) => {
    io.emit('chat message', { from: socket.id, text: msg });
  });

  socket.on('private message', ({ content, to }) => {
    socket.to(to).emit('private message', { from: socket.id, text: content }); // PM logic [web:6]
  });

  socket.on('disconnect', broadcastUsers);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Listening on ${PORT}`));
