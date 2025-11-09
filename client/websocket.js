let socket;

let canvasRedrawCallback = null;

export function initWebSocket(onDraw, onCanvasState) {
    canvasRedrawCallback = onCanvasState;

    const urlParams = new URLSearchParams(window.location.search);
    const roomName = urlParams.get('room') || 'default';

    socket = io({
        query: { room: roomName }
    });

    socket.on('drawing', (data) => {
        onDraw(data);
    });

    socket.on('canvas-state', (fullState) => {
        if (canvasRedrawCallback) {
            canvasRedrawCallback(fullState);
        }
    });

    socket.on('connect', () => {
        console.log(`WebSocket client connected: ${socket.id} in room ${roomName}`);
    });

    socket.on('disconnect', () => {
        console.log("WebSocket client disconnected.");
    });
}

export function emitDrawing(data) {
    if (socket) {
        socket.emit('drawing', data);
    }
}

export function emitUndo() {
    if (socket) {
        socket.emit('undo');
    }
}

export function emitRedo() {
    if (socket) {
        socket.emit('redo');
    }
}

export function emitClear() {
    if (socket) {
        socket.emit('clear');
    }
}