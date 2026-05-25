const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".game-panel");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const game = tab.dataset.game;
    tabs.forEach((item) => {
      item.classList.toggle("is-active", item === tab);
      item.setAttribute("aria-selected", item === tab ? "true" : "false");
    });
    panels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === game);
    });
  });
});

// Snake
const snakeCanvas = document.querySelector("#snake-board");
const snakeContext = snakeCanvas.getContext("2d");
const snakeScore = document.querySelector("#snake-score");
const cellSize = 18;
const snakeCells = snakeCanvas.width / cellSize;
let snake;
let fruit;
let direction;
let nextDirection;
let snakePoints;

function resetSnake() {
  snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  snakePoints = 0;
  snakeScore.textContent = snakePoints;
  placeFruit();
  drawSnake();
}

function placeFruit() {
  do {
    fruit = {
      x: Math.floor(Math.random() * snakeCells),
      y: Math.floor(Math.random() * snakeCells)
    };
  } while (snake.some((part) => part.x === fruit.x && part.y === fruit.y));
}

function drawSnake() {
  snakeContext.fillStyle = "#edf9f4";
  snakeContext.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);
  snakeContext.strokeStyle = "rgba(35, 49, 79, 0.08)";
  for (let i = 0; i < snakeCells; i += 1) {
    snakeContext.beginPath();
    snakeContext.moveTo(i * cellSize, 0);
    snakeContext.lineTo(i * cellSize, snakeCanvas.height);
    snakeContext.stroke();
    snakeContext.beginPath();
    snakeContext.moveTo(0, i * cellSize);
    snakeContext.lineTo(snakeCanvas.width, i * cellSize);
    snakeContext.stroke();
  }
  snakeContext.fillStyle = "#ff6b8a";
  snakeContext.beginPath();
  snakeContext.arc(fruit.x * cellSize + 9, fruit.y * cellSize + 9, 7, 0, Math.PI * 2);
  snakeContext.fill();
  snake.forEach((part, index) => {
    snakeContext.fillStyle = index === 0 ? "#23314f" : "#77dd77";
    snakeContext.fillRect(part.x * cellSize + 2, part.y * cellSize + 2, cellSize - 4, cellSize - 4);
  });
}

function moveSnake() {
  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };
  const crashed = head.x < 0 || head.y < 0 || head.x >= snakeCells || head.y >= snakeCells ||
    snake.some((part) => part.x === head.x && part.y === head.y);

  if (crashed) {
    resetSnake();
    return;
  }

  snake.unshift(head);
  if (head.x === fruit.x && head.y === fruit.y) {
    snakePoints += 1;
    snakeScore.textContent = snakePoints;
    placeFruit();
  } else {
    snake.pop();
  }
  drawSnake();
}

function setSnakeDirection(name) {
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const move = directions[name];
  if (!move || move.x + direction.x === 0 && move.y + direction.y === 0) return;
  nextDirection = move;
}

document.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };
  if (keyMap[event.key]) {
    event.preventDefault();
    setSnakeDirection(keyMap[event.key]);
  }
});

document.querySelectorAll(".direction-pad button").forEach((button) => {
  button.addEventListener("click", () => setSnakeDirection(button.dataset.dir));
});
document.querySelector("#snake-reset").addEventListener("click", resetSnake);
resetSnake();
setInterval(moveSnake, 145);

// Minesweeper
const mineBoard = document.querySelector("#mine-board");
const mineStatus = document.querySelector("#mine-status");
const mineSize = 8;
const mineTotal = 10;
let mineCells = [];
let mineGameOver = false;

function createMines() {
  mineBoard.innerHTML = "";
  mineGameOver = false;
  mineStatus.textContent = `Mines: ${mineTotal}`;
  mineCells = Array.from({ length: mineSize * mineSize }, (_, index) => ({
    index,
    mine: false,
    open: false,
    flagged: false,
    count: 0
  }));

  let placed = 0;
  while (placed < mineTotal) {
    const cell = mineCells[Math.floor(Math.random() * mineCells.length)];
    if (!cell.mine) {
      cell.mine = true;
      placed += 1;
    }
  }

  mineCells.forEach((cell) => {
    cell.count = neighbors(cell.index).filter((neighbor) => neighbor.mine).length;
    const button = document.createElement("button");
    button.className = "mine-cell";
    button.type = "button";
    button.setAttribute("aria-label", "Closed Minesweeper tile");
    let longPressTimer;
    let flagClick = false;
    button.addEventListener("pointerdown", () => {
      flagClick = false;
      longPressTimer = window.setTimeout(() => {
        flagClick = true;
        flagMineCell(cell.index);
      }, 550);
    });
    button.addEventListener("pointerup", () => window.clearTimeout(longPressTimer));
    button.addEventListener("pointerleave", () => window.clearTimeout(longPressTimer));
    button.addEventListener("click", () => {
      if (flagClick) return;
      openMineCell(cell.index);
    });
    button.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      flagMineCell(cell.index);
    });
    mineBoard.append(button);
  });
}

function neighbors(index) {
  const row = Math.floor(index / mineSize);
  const col = index % mineSize;
  const nearby = [];
  for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
    for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
      if (rowOffset === 0 && colOffset === 0) continue;
      const nextRow = row + rowOffset;
      const nextCol = col + colOffset;
      if (nextRow >= 0 && nextRow < mineSize && nextCol >= 0 && nextCol < mineSize) {
        nearby.push(mineCells[nextRow * mineSize + nextCol]);
      }
    }
  }
  return nearby;
}

function openMineCell(index) {
  const cell = mineCells[index];
  if (mineGameOver || cell.open || cell.flagged) return;
  cell.open = true;
  const button = mineBoard.children[index];
  button.classList.add("open");
  if (cell.mine) {
    button.textContent = "*";
    mineStatus.textContent = "Boom! Try a new board.";
    mineGameOver = true;
    revealMines();
    return;
  }
  button.textContent = cell.count || "";
  button.setAttribute("aria-label", cell.count ? `${cell.count} nearby mines` : "Open safe tile");
  if (cell.count === 0) {
    neighbors(index).forEach((neighbor) => openMineCell(neighbor.index));
  }
  const safeOpen = mineCells.filter((item) => item.open && !item.mine).length;
  if (safeOpen === mineCells.length - mineTotal) {
    mineStatus.textContent = "You cleared it!";
    mineGameOver = true;
  }
}

function flagMineCell(index) {
  const cell = mineCells[index];
  if (mineGameOver || cell.open) return;
  cell.flagged = !cell.flagged;
  const button = mineBoard.children[index];
  button.classList.toggle("flagged", cell.flagged);
  button.textContent = cell.flagged ? "F" : "";
}

function revealMines() {
  mineCells.forEach((cell, index) => {
    if (cell.mine) {
      mineBoard.children[index].textContent = "*";
      mineBoard.children[index].setAttribute("aria-label", "Mine");
      mineBoard.children[index].classList.add("open");
    }
  });
}

document.querySelector("#mine-reset").addEventListener("click", createMines);
createMines();

// Connect 4
const connectBoard = document.querySelector("#connect-board");
const connectStatus = document.querySelector("#connect-status");
const connectRows = 6;
const connectCols = 7;
let connectGrid = [];
let connectPlayer = "red";
let connectOver = false;

function resetConnect() {
  connectGrid = Array.from({ length: connectRows }, () => Array(connectCols).fill(""));
  connectPlayer = "red";
  connectOver = false;
  connectStatus.textContent = "Red's turn";
  renderConnect();
}

function renderConnect() {
  connectBoard.innerHTML = "";
  for (let row = 0; row < connectRows; row += 1) {
    for (let col = 0; col < connectCols; col += 1) {
      const button = document.createElement("button");
      button.className = `connect-cell ${connectGrid[row][col]}`;
      button.type = "button";
      button.setAttribute("aria-label", `Drop piece in column ${col + 1}`);
      button.addEventListener("click", () => dropConnect(col));
      connectBoard.append(button);
    }
  }
}

function dropConnect(col) {
  if (connectOver) return;
  for (let row = connectRows - 1; row >= 0; row -= 1) {
    if (!connectGrid[row][col]) {
      connectGrid[row][col] = connectPlayer;
      if (hasConnectWin(row, col, connectPlayer)) {
        connectStatus.textContent = `${titleCase(connectPlayer)} wins!`;
        connectOver = true;
      } else if (connectGrid.every((line) => line.every(Boolean))) {
        connectStatus.textContent = "Board full. Nice match!";
        connectOver = true;
      } else {
        connectPlayer = connectPlayer === "red" ? "yellow" : "red";
        connectStatus.textContent = `${titleCase(connectPlayer)}'s turn`;
      }
      renderConnect();
      return;
    }
  }
}

function hasConnectWin(row, col, player) {
  const vectors = [[1, 0], [0, 1], [1, 1], [1, -1]];
  return vectors.some(([rowStep, colStep]) => {
    let count = 1;
    count += countConnect(row, col, rowStep, colStep, player);
    count += countConnect(row, col, -rowStep, -colStep, player);
    return count >= 4;
  });
}

function countConnect(row, col, rowStep, colStep, player) {
  let total = 0;
  let nextRow = row + rowStep;
  let nextCol = col + colStep;
  while (
    nextRow >= 0 && nextRow < connectRows &&
    nextCol >= 0 && nextCol < connectCols &&
    connectGrid[nextRow][nextCol] === player
  ) {
    total += 1;
    nextRow += rowStep;
    nextCol += colStep;
  }
  return total;
}

function titleCase(word) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

document.querySelector("#connect-reset").addEventListener("click", resetConnect);
resetConnect();

// Tic-Tac-Toe
const ticBoard = document.querySelector("#tic-board");
const ticStatus = document.querySelector("#tic-status");
const ticWins = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
let ticCells = [];
let ticPlayer = "X";
let ticOver = false;

function resetTic() {
  ticCells = Array(9).fill("");
  ticPlayer = "X";
  ticOver = false;
  ticStatus.textContent = "X's turn";
  renderTic();
}

function renderTic() {
  ticBoard.innerHTML = "";
  ticCells.forEach((value, index) => {
    const button = document.createElement("button");
    button.className = "tic-cell";
    button.type = "button";
    button.textContent = value;
    button.setAttribute("aria-label", value ? `${value} mark` : `Empty square ${index + 1}`);
    button.addEventListener("click", () => playTic(index));
    ticBoard.append(button);
  });
}

function playTic(index) {
  if (ticOver || ticCells[index]) return;
  ticCells[index] = ticPlayer;
  const winner = ticWins.find((line) => line.every((spot) => ticCells[spot] === ticPlayer));
  if (winner) {
    ticStatus.textContent = `${ticPlayer} wins!`;
    ticOver = true;
  } else if (ticCells.every(Boolean)) {
    ticStatus.textContent = "Tie game!";
    ticOver = true;
  } else {
    ticPlayer = ticPlayer === "X" ? "O" : "X";
    ticStatus.textContent = `${ticPlayer}'s turn`;
  }
  renderTic();
}

document.querySelector("#tic-reset").addEventListener("click", resetTic);
resetTic();
