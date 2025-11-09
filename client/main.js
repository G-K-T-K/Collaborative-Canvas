import { initCanvas, externalDraw, redrawCanvas } from './canvas.js';
import { initWebSocket } from './websocket.js';

window.addEventListener('load', () => {
    initCanvas();
    
    initWebSocket(
        externalDraw,
        redrawCanvas
    );
    
    console.log("Application started.");
});