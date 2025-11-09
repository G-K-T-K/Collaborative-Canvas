const roomStates = new Map();

function ensureRoomState(roomName) {
    if (!roomStates.has(roomName)) {
        roomStates.set(roomName, {
            undoStack: [],
            redoStack: [],
        });
    }
}

function addOperation(roomName, operationData) {
    ensureRoomState(roomName);
    const state = roomStates.get(roomName);
    
    state.undoStack.push(operationData);
    
    state.redoStack = []; 
}

function undoLastOperation(roomName) {
    ensureRoomState(roomName);
    const state = roomStates.get(roomName);
    
    if (state.undoStack.length > 0) {
        const lastOperation = state.undoStack.pop();
        state.redoStack.push(lastOperation);
    }
    
    return state.undoStack;
}

function redoLastOperation(roomName) {
    ensureRoomState(roomName);
    const state = roomStates.get(roomName);

    if (state.redoStack.length > 0) {
        const lastUndoneOperation = state.redoStack.pop();
        state.undoStack.push(lastUndoneOperation);
    }

    return state.undoStack;
}

function getFullState(roomName) {
    ensureRoomState(roomName);
    return roomStates.get(roomName).undoStack;
}

function clearRoomState(roomName) {
    if (roomStates.has(roomName)) {
        roomStates.delete(roomName);
    }
}

module.exports = {
    addOperation,
    undoLastOperation,
    redoLastOperation,
    getFullState,
    clearRoomState
};