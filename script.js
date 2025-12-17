// --- CONFIGURACIÓN DINÁMICA ---
const cellSize = 20; // Tamaño en pixeles de cada celda
let rows;
let cols;
let speed = 100;
let isPlaying = false;
let intervalId;

// Arrays de estado
let grid = [];
let nextGrid = [];

// Referencias al DOM
const gridContainer = document.getElementById('grid-container');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const randomBtn = document.getElementById('randomBtn');
const clearBtn = document.getElementById('clearBtn');
const speedRange = document.getElementById('speedRange');

speedRange.addEventListener('input', () => {
    // 1. Obtenemos los valores del HTML
    const rangeVal = parseInt(speedRange.value);
    const max = parseInt(speedRange.max);
    const min = parseInt(speedRange.min);

    // 2. INVERSIÓN MATEMÁTICA:
    // Cuando mueves a la derecha (aumenta rangeVal), queremos que 'speed' (ms) baje.
    // Ejemplo: Si max es 500 y mueves el slider al tope derecho (500):
    // speed = (500 + 10) - 500 = 10ms (¡Muy rápido!)
    // Si mueves al tope izquierdo (10):
    // speed = (500 + 10) - 10 = 500ms (Lento)
    speed = (max + min) - rangeVal;

    // 3. Reiniciar el intervalo si está jugando
    if (isPlaying) {
        clearInterval(intervalId);
        intervalId = setInterval(gameLoop, speed);
    }
});


// --- CÁLCULO DE TAMAÑO ---
function calculateSize() {
    // Calculamos el ancho disponible
    const width = window.innerWidth;
    // Calculamos el alto disponible (restamos 100px aprox para el título y botones)
    const height = window.innerHeight - 100;

    // Dividimos el espacio por el tamaño de la celda y redondeamos hacia abajo
    cols = Math.floor(width / cellSize);
    rows = Math.floor(height / cellSize);
}

// --- INICIALIZACIÓN ---
function initialize() {
    // 1. Calcular filas y columnas según la pantalla
    calculateSize();

    // 2. Limpiar contenedor (por si reiniciamos)
    gridContainer.innerHTML = '';
    
    // 3. Configurar CSS Grid dinámicamente
    gridContainer.style.gridTemplateColumns = `repeat(${cols}, ${cellSize}px)`;
    gridContainer.style.width = `${cols * cellSize}px`; // Fijar ancho exacto para centrar
    
    // 4. Crear estructura
    grid = [];
    nextGrid = [];
    
    for (let r = 0; r < rows; r++) {
        grid[r] = [];
        nextGrid[r] = []; 
        for (let c = 0; c < cols; c++) {
            grid[r][c] = 0;
            nextGrid[r][c] = 0;
            
            const cell = document.createElement('div');
            cell.classList.add('cell', 'dead');
            cell.id = `${r}-${c}`; 
            cell.addEventListener('click', () => toggleCell(r, c));
            
            gridContainer.appendChild(cell);
        }
    }
}

// --- LÓGICA DEL JUEGO  ---

function countNeighbors(r, c) {
    let count = 0;
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            if (i === 0 && j === 0) continue; 
            
            const x = r + i;
            const y = c + j;

            if (x >= 0 && x < rows && y >= 0 && y < cols) {
                count += grid[x][y];
            }
        }
    }
    return count;
}

function computeNextGen() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const neighbors = countNeighbors(r, c);
            const state = grid[r][c];

            if (state === 1) {
                if (neighbors < 2 || neighbors > 3) nextGrid[r][c] = 0;
                else nextGrid[r][c] = 1;
            } else {
                if (neighbors === 3) nextGrid[r][c] = 1;
                else nextGrid[r][c] = 0;
            }
        }
    }

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            grid[r][c] = nextGrid[r][c];
        }
    }
}

function updateView() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            // Verificamos que el elemento exista antes de acceder (seguridad por si redimensionamos)
            const cell = document.getElementById(`${r}-${c}`);
            if (cell) {
                if (grid[r][c] === 1) {
                    cell.classList.remove('dead');
                    cell.classList.add('alive');
                } else {
                    cell.classList.remove('alive');
                    cell.classList.add('dead');
                }
            }
        }
    }
}

// --- CONTROLADORES ---

function gameLoop() {
    computeNextGen();
    updateView();
}

function start() {
    if (!isPlaying) {
        isPlaying = true;
        startBtn.disabled = true;
        stopBtn.disabled = false;
        intervalId = setInterval(gameLoop, speed);
    }
}

function stop() {
    isPlaying = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    clearInterval(intervalId);
}

function toggleCell(r, c) {
    grid[r][c] = grid[r][c] === 1 ? 0 : 1;
    updateView();
}

function randomize() {
    stop();
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            grid[r][c] = Math.random() > 0.85 ? 1 : 0; // Ajusté la probabilidad para que no se llene tanto
        }
    }
    updateView();
}

function clearGrid() {
    stop();
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            grid[r][c] = 0;
        }
    }
    updateView();
}

// Listeners
startBtn.addEventListener('click', start);
stopBtn.addEventListener('click', stop);
randomBtn.addEventListener('click', randomize);
clearBtn.addEventListener('click', clearGrid);

// Detectar cambio de tamaño de pantalla para reiniciar el tablero
window.addEventListener('resize', () => {
    stop();
    initialize();
    randomize();
});

// Inicio
initialize();
randomize();