import { emitDrawing, emitUndo, emitRedo, emitClear } from './websocket.js';

let canvas;
let context;
let drawing = false;
let lastPos = { x: 0, y: 0 };

const toolState = {
    color: '#FFFFFF',
    width: 2,
    mode: 'brush'
};

let colorPicker, strokeWidth, strokeValue, penBtn, eraserBtn, undoBtn, redoBtn, clearBtn;

function drawOperation(op) {
    context.beginPath();
    
    context.lineWidth = op.width;

    if (op.mode === 'eraser') {
        context.globalCompositeOperation = 'destination-out';
    } else {
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = op.color;
        context.lineCap = 'round';
        context.lineJoin = 'round';
    }
    
    context.moveTo(op.x0, op.y0);
    context.lineTo(op.x1, op.y1);
    context.stroke();
    context.closePath();
    
    context.globalCompositeOperation = 'source-over';
}

export function externalDraw(op) {
    drawOperation(op);
}

export function redrawCanvas(history) {
    context.clearRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = '#1e1e1e';
    context.fillRect(0, 0, canvas.width, canvas.height);

    history.forEach(op => {
        drawOperation(op);
    });
}

function onMouseDown(e) {
    drawing = true;
    lastPos = { x: e.offsetX, y: e.offsetY };
}

function onMouseUp() {
    drawing = false;
}

function onMouseMove(e) {
    if (!drawing) return;

    const currentPos = { x: e.offsetX, y: e.offsetY };

    const operation = {
        ...toolState,
        x0: lastPos.x,
        y0: lastPos.y,
        x1: currentPos.x,
        y1: currentPos.y
    };

    drawOperation(operation);

    emitDrawing(operation);

    lastPos = currentPos;
}

function setupToolbar() {
    colorPicker = document.getElementById('color-picker');
    strokeWidth = document.getElementById('stroke-width');
    strokeValue = document.getElementById('stroke-value');
    
    penBtn = document.getElementById('pen-tool');
    eraserBtn = document.getElementById('eraser-tool');
    undoBtn = document.getElementById('undo-button');
    redoBtn = document.getElementById('redo-button');
    clearBtn = document.getElementById('clear-button');
    
    penBtn.classList.add('active');

    const colorPickerLabel = document.querySelector('label[for="color-picker"]');

    colorPickerLabel.style.backgroundColor = toolState.color;

    colorPicker.addEventListener('change', (e) => {
        toolState.color = e.target.value;
        colorPickerLabel.style.backgroundColor = e.target.value;
    });

    strokeWidth.addEventListener('input', (e) => {
        const width = e.target.value;
        toolState.width = width;
        strokeValue.textContent = width;
    });

    penBtn.addEventListener('click', () => {
        toolState.mode = 'brush';
        penBtn.classList.add('active');
        eraserBtn.classList.remove('active');
    });

    eraserBtn.addEventListener('click', () => {
        toolState.mode = 'eraser';
        eraserBtn.classList.add('active');
        penBtn.classList.remove('active');
    });

    undoBtn.addEventListener('click', () => {
        emitUndo();
    });

    redoBtn.addEventListener('click', () => {
        emitRedo();
    });

    clearBtn.addEventListener('click', () => {
        emitClear();
    });
}

export function initCanvas() {
    canvas = document.getElementById('drawing-canvas');
    context = canvas.getContext('2d');
    
    canvas.width = 1000;
    canvas.height = 700;
    
    context.fillStyle = '#1e1e1e';
    context.fillRect(0, 0, canvas.width, canvas.height);

    setupToolbar();

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseleave', onMouseUp);

    console.log("Canvas initialized.");
}