const boardElement = document.getElementById("board");
const playerScoreElement = document.getElementById("playerScore");
const playerO_scoreElement = document.getElementById("playerO_score");
const difficultySelect = document.getElementById("difficulty");
const difficultyLabel = document.getElementById("difficultyLabel");
const modeSelect = document.getElementById("mode");
const playerO_label = document.getElementById("playerO_label");
const modal = document.getElementById("modal");
const modalMessage = document.getElementById("modal-message");
const restartBtn = document.getElementById("restartBtn");
const resetScoresBtn = document.getElementById("resetScoresBtn");
const closeModalBtn = document.getElementById("closeModalBtn");

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameOver = false;
let playerScore = 0;
let playerO_score = 0;
let aiThinking = false;

const WIN_CONDITIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function createBoard() {
  boardElement.innerHTML = "";
  board.forEach((cell, index) => {
    const cellElement = document.createElement("div");
    cellElement.classList.add("cell");
    cellElement.textContent = cell;
    cellElement.addEventListener("click", () => makeMove(index));
    if (aiThinking || gameOver) cellElement.style.pointerEvents = "none";
    boardElement.appendChild(cellElement);
  });
  updateScoreboardLabels();
}

function makeMove(index) {
  if (board[index] === "" && !gameOver && !aiThinking) {
    board[index] = currentPlayer;
    createBoard();
    const winner = checkWinner();

    if (!winner) {
      currentPlayer = currentPlayer === "X" ? "O" : "X";
      if (modeSelect.value === "pvc" && currentPlayer === "O") {
        aiThinking = true;
        createBoard();
        setTimeout(() => {
          computerMove();
          aiThinking = false;
          createBoard();
        }, 500);
      }
    }
  }
}

function computerMove() {
  if (gameOver) return;
  const difficulty = difficultySelect.value;
  let move;

  if (difficulty === "easy") {
    move = randomMove();
  } else if (difficulty === "medium") {
    move = Math.random() < 0.5 ? randomMove() : bestMove();
  } else {
    move = bestMove();
  }

  if (move !== undefined) {
    board[move] = "O";
    createBoard();
    checkWinner();
    currentPlayer = "X";
  }
}

function randomMove() {
  const emptyCells = board.map((val, idx) => val === "" ? idx : null).filter(v => v !== null);
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function bestMove() {
  let bestScore = -Infinity;
  let move;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === "") {
      board[i] = "O";
      let score = minimax(board, 0, false);
      board[i] = "";
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(boardState, depth, isMaximizing) {
  const result = checkWin(boardState);
  if (result !== null) {
    if (result === "X") return -10 + depth;
    if (result === "O") return 10 - depth;
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < boardState.length; i++) {
      if (boardState[i] === "") {
        boardState[i] = "O";
        const score = minimax(boardState, depth + 1, false);
        boardState[i] = "";
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < boardState.length; i++) {
      if (boardState[i] === "") {
        boardState[i] = "X";
        const score = minimax(boardState, depth + 1, true);
        boardState[i] = "";
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function checkWinner() {
  const winner = checkWin(board);
  if (winner) {
    gameOver = true;
    if (winner === "X") {
      playerScore++;
      playerScoreElement.textContent = playerScore;
      showModal("Player X Wins!");
      highlightWinningCells(board);
    } else if (winner === "O") {
      playerO_score++;
      playerO_scoreElement.textContent = playerO_score;
      showModal(modeSelect.value === "pvc" ? "Computer Wins!" : "Player O Wins!");
      highlightWinningCells(board);
    } else {
      showModal("It's a Draw!");
      boardElement.querySelectorAll('.cell').forEach(cell => cell.classList.add('draw'));
    }
    return winner;
  }
  return null;
}

function checkWin(boardState) {
  for (let condition of WIN_CONDITIONS) {
    const [a, b, c] = condition;
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      return boardState[a];
    }
  }
  if (!boardState.includes("")) return "Draw";
  return null;
}

function highlightWinningCells(boardState) {
  for (let condition of WIN_CONDITIONS) {
    const [a, b, c] = condition;
    if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
      boardElement.children[a].classList.add("winner");
      boardElement.children[b].classList.add("winner");
      boardElement.children[c].classList.add("winner");
      break;
    }
  }
}

function restartGame() {
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameOver = false;
  aiThinking = false;
  createBoard();
}

function resetScores() {
  playerScore = 0;
  playerO_score = 0;
  playerScoreElement.textContent = playerScore;
  playerO_scoreElement.textContent = playerO_score;
}

function showModal(message) {
  modalMessage.textContent = message;
  modal.style.display = "flex";
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");
}

function updateScoreboardLabels() {
  if (modeSelect.value === "pvp") {
    difficultySelect.disabled = true;
    difficultyLabel.style.display = 'none';
    playerO_label.innerHTML = `Player O: <span id="playerO_score">${playerO_score}</span>`;
  } else {
    difficultySelect.disabled = false;
    difficultyLabel.style.display = '';
    playerO_label.innerHTML = `Computer O: <span id="playerO_score">${playerO_score}</span>`;
  }
}

modeSelect.addEventListener('change', () => {
  restartGame();
  updateScoreboardLabels();
});

restartBtn.addEventListener("click", restartGame);
resetScoresBtn.addEventListener("click", resetScores);
closeModalBtn.addEventListener("click", closeModal);

createBoard();
