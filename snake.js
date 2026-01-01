(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const speedEl = document.getElementById("speed");
  const wallsOnEl = document.getElementById("wallsOn");
  const bonusAppleOnEl = document.getElementById("bonusAppleOn");

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");

  const GRID = 24;
  const CELL = canvas.width / GRID;

  let snake, dir, nextDir, food, bonusApple;
  let score, best, foodsEaten;
  let running = false, paused = false;
  let timer;

  best = Number(localStorage.getItem("snake_best") || 0);
  bestEl.textContent = best;

  function resetGame() {
    const mid = Math.floor(GRID / 2);
    snake = [];
    for (let i = 0; i < 4; i++) snake.push({ x: mid - i, y: mid });
    dir = nextDir = { x: 1, y: 0 };
    score = 0;
    foodsEaten = 0;
    bonusApple = null;
    spawnFood();
    scoreEl.textContent = "0";
  }

  function spawnFood() {
    food = randomEmptyCell();
  }

  function randomEmptyCell() {
    while (true) {
      const c = { x: rand(), y: rand() };
      if (!snake.some(s => s.x === c.x && s.y === c.y)) return c;
    }
  }

  function rand() {
    return Math.floor(Math.random() * GRID);
  }

  function startGame() {
    resetGame();
    running = true;
    paused = false;
    overlay.style.display = "none";
    startLoop();
  }

  function startLoop() {
    clearInterval(timer);
    timer = setInterval(tick, Number(speedEl.value));
  }

  function gameOver() {
    running = false;
    clearInterval(timer);

    if (score > best) {
      best = score;
      localStorage.setItem("snake_best", best);
      bestEl.textContent = best;
    }

    overlay.style.display = "flex";
    overlayTitle.textContent = "Game Over";
    overlayText.innerHTML = `Score: <b>${score}</b>`;
  }

  function tick() {
    if (!running || paused) return;

    dir = nextDir;
    let head = { ...snake[0] };
    head.x += dir.x;
    head.y += dir.y;

    if (wallsOnEl.checked) {
      if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
        gameOver();
        return;
      }
    } else {
      head.x = (head.x + GRID) % GRID;
      head.y = (head.y + GRID) % GRID;
    }

    if (snake.some(s => s.x === head.x && s.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    if (food.x === head.x && food.y === head.y) {
      score++;
      foodsEaten++;
      scoreEl.textContent = score;
      spawnFood();

      if (bonusAppleOnEl.checked && foodsEaten % 5 === 0) {
        bonusApple = randomEmptyCell();
      }
    } else if (bonusApple && bonusApple.x === head.x && bonusApple.y === head.y) {
      score += 3;
      scoreEl.textContent = score;
      bonusApple = null;
    } else {
      snake.pop();
    }

    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCell(food, "#00e0b4");
    if (bonusApple) drawCell(bonusApple, "#ffcc00");

    snake.forEach((s, i) => {
      drawCell(s, i === 0 ? "#fff" : "#ccc");
    });
  }

  function drawCell(c, color) {
    ctx.fillStyle = color;
    ctx.fillRect(c.x * CELL, c.y * CELL, CELL - 1, CELL - 1);
  }

  window.addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (k === "enter" && !running) startGame();
    if (k === "r") startGame();
    if (k === " ") paused = !paused;

    if (k === "arrowup" || k === "w") nextDir = { x: 0, y: -1 };
    if (k === "arrowdown" || k === "s") nextDir = { x: 0, y: 1 };
    if (k === "arrowleft" || k === "a") nextDir = { x: -1, y: 0 };
    if (k === "arrowright" || k === "d") nextDir = { x: 1, y: 0 };
  });

  startBtn.onclick = startGame;
  restartBtn.onclick = startGame;

  resetGame();
  draw();
})();
