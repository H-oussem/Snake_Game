// Game config
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 20;
const gridWidth = canvas.width / gridSize; // 30
const gridHeight = canvas.height / gridSize; // 30

let snake = [{ x: 15, y: 15 }];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let gameRunning = false;
let gamePaused = false;
let gameSpeed = 110; // Slightly faster on bigger grid
let gameLoopId = null;

// DOM Elements
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('finalScore');
const gameOverScreen = document.getElementById('gameOver');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const restartBtn = document.getElementById('restartBtn');

// Direction buttons
const upBtn = document.getElementById('upBtn');
const downBtn = document.getElementById('downBtn');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

// Initialize
food = spawnFood();
drawInitialScreen();

// ======================
// GAME LOGIC
// ======================

function spawnFood() {
  let newFood;
  do {
    newFood = {
      x: Math.floor(Math.random() * gridWidth),
      y: Math.floor(Math.random() * gridHeight)
    };
  } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
  return newFood;
}

function drawInitialScreen() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawSnake();
  drawFood();
}

function drawSnake() {
  snake.forEach((segment, index) => {
    const x = segment.x * gridSize;
    const y = segment.y * gridSize;

    // Body segment
    if (index === 0) {
      // HEAD
      ctx.fillStyle = '#00ffaa';
      ctx.shadowColor = '#00ffaa';
      ctx.shadowBlur = 20;
    } else {
      // BODY — gradient from head to tail
      const intensity = Math.max(150 - index * 3, 60);
      ctx.fillStyle = `rgb(0, ${intensity}, ${Math.min(200, 100 + index * 2)})`;
      ctx.shadowColor = 'rgba(0, 200, 255, 0.5)';
      ctx.shadowBlur = 8;
    }

    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, gridSize - 2, gridSize - 2, 6);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw eyes on head
    if (index === 0) {
      ctx.fillStyle = '#000';
      let eyeX1, eyeY1, eyeX2, eyeY2;

      // Position eyes based on direction
      switch (direction) {
        case 'right':
          eyeX1 = x + gridSize - 6; eyeY1 = y + 6;
          eyeX2 = x + gridSize - 6; eyeY2 = y + gridSize - 8;
          break;
        case 'left':
          eyeX1 = x + 4; eyeY1 = y + 6;
          eyeX2 = x + 4; eyeY2 = y + gridSize - 8;
          break;
        case 'up':
          eyeX1 = x + 6; eyeY1 = y + 4;
          eyeX2 = x + gridSize - 8; eyeY2 = y + 4;
          break;
        case 'down':
        default:
          eyeX1 = x + 6; eyeY1 = y + gridSize - 6;
          eyeX2 = x + gridSize - 8; eyeY2 = y + gridSize - 6;
      }

      ctx.beginPath();
      ctx.arc(eyeX1, eyeY1, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyeX2, eyeY2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawFood() {
  const centerX = food.x * gridSize + gridSize / 2;
  const centerY = food.y * gridSize + gridSize / 2;

  ctx.shadowColor = '#ff2266';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ff2266';
  ctx.beginPath();
  ctx.arc(centerX, centerY, gridSize / 2 - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function moveSnake() {
  if (!gameRunning || gamePaused) return;

  direction = nextDirection;
  const head = { ...snake[0] };

  switch (direction) {
    case 'up':    head.y--; break;
    case 'down':  head.y++; break;
    case 'left':  head.x--; break;
    case 'right': head.x++; break;
  }

  // Wall wrapping
  head.x = (head.x + gridWidth) % gridWidth;
  head.y = (head.y + gridHeight) % gridHeight;

  // Self collision
  if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreDisplay.textContent = score;
    food = spawnFood();
  } else {
    snake.pop();
  }

  // Redraw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSnake();
  drawFood();
}

function gameLoop() {
  if (!gameRunning) return;
  moveSnake();
  gameLoopId = setTimeout(gameLoop, gameSpeed);
}

// ======================
// GAME CONTROL FUNCTIONS
// ======================

function startGame() {
  if (gameRunning && !gamePaused) return;
  gameRunning = true;
  gamePaused = false;
  if (!gameLoopId) gameLoop();
}

function pauseGame() {
  if (!gameRunning) return;
  gamePaused = true;
}

function resumeGame() {
  if (!gameRunning || !gamePaused) return;
  gamePaused = false;
  gameLoop();
}

function resetGame() {
  clearTimeout(gameLoopId);
  gameLoopId = null;
  snake = [{ x: 15, y: 15 }];
  direction = 'right';
  nextDirection = 'right';
  score = 0;
  scoreDisplay.textContent = score;
  food = spawnFood();
  gameRunning = false;
  gamePaused = false;
  gameOverScreen.classList.add('hidden');
  drawInitialScreen();
}

function gameOver() {
  gameRunning = false;
  gamePaused = false;
  clearTimeout(gameLoopId);
  gameLoopId = null;
  finalScoreDisplay.textContent = score;
  gameOverScreen.classList.remove('hidden');
}

// ======================
// INPUT HANDLERS
// ======================

function setDirection(newDir, oppositeDir) {
  if (direction !== oppositeDir && gameRunning && !gamePaused) {
    nextDirection = newDir;
  }
}

// Keyboard
document.addEventListener('keydown', (e) => {
  if (!gameRunning) return;
  switch (e.key) {
    case 'ArrowUp':    setDirection('up', 'down'); break;
    case 'ArrowDown':  setDirection('down', 'up'); break;
    case 'ArrowLeft':  setDirection('left', 'right'); break;
    case 'ArrowRight': setDirection('right', 'left'); break;
  }
});

// Button controls
upBtn.addEventListener('click', () => setDirection('up', 'down'));
downBtn.addEventListener('click', () => setDirection('down', 'up'));
leftBtn.addEventListener('click', () => setDirection('left', 'right'));
rightBtn.addEventListener('click', () => setDirection('right', 'left'));

startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('click', resetGame);

// ======================
// UTILS
// ======================

if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    this.beginPath();
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}