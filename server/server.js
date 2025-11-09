const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require("socket.io");

const Rooms = require('./rooms.js');
const State = require('./drawing-state.js');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

const clientPath = path.join(__dirname, '../client');
app.use(express.static(clientPath));

io.on('connection', (socket) => {
    
    const roomName = socket.handshake.query.room || 'default';
    socket.join(roomName);
    Rooms.addUser(socket.id, roomName);
    
    console.log(`User ${socket.id} joined room ${roomName}`);

    const fullState = State.getFullState(roomName);
    socket.emit('canvas-state', fullState);

    socket.on('drawing', (data) => {
        const room = Rooms.getRoom(socket.id);
        if (!room) return; 

        State.addOperation(room, data);
        socket.to(room).emit('drawing', data);
    });

    socket.on('undo', () => {
        const room = Rooms.getRoom(socket.id);
        if (!room) return;

        const newState = State.undoLastOperation(room);
        io.to(room).emit('canvas-state', newState);
    });

    socket.on('redo', () => {
        const room = Rooms.getRoom(socket.id);
        if (!room) return;

        const newState = State.redoLastOperation(room);
        io.to(room).emit('canvas-state', newState);
    });

    socket.on('clear', () => {
        const room = Rooms.getRoom(socket.id);
        if (!room) return;

        State.clearRoomState(room);

        const newState = State.getFullState(room);

        io.to(room).emit('canvas-state', newState);
    });

    socket.on('disconnect', () => {
        const room = Rooms.removeUser(socket.id);
        if (!room) return;
        
        console.log(`User ${socket.id} left room ${room}`);

        const usersInRoom = Rooms.getUsersInRoom(room);
        if (usersInRoom.length === 0) {
            console.log(`Room ${room} is empty, clearing state.`);
            State.clearRoomState(room);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});