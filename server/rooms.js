const userRooms = new Map();

function addUser(socketId, roomName) {
    userRooms.set(socketId, roomName);
}

function removeUser(socketId) {
    const roomName = userRooms.get(socketId);
    userRooms.delete(socketId);
    return roomName || null;
}

function getRoom(socketId) {
    return userRooms.get(socketId) || null;
}

function getUsersInRoom(roomName) {
    const users = [];
    for (const [socketId, room] of userRooms.entries()) {
        if (room === roomName) {
            users.push(socketId);
        }
    }
    return users;
}

module.exports = {
    addUser,
    removeUser,
    getRoom,
    getUsersInRoom
};