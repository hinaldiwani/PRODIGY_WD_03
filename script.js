/**
 * Tic-Tac-Toe Web Application
 * Supports 2-Player mode and Player vs Smart AI (Minimax algorithm).
 */

/* ==========================================================================
   Constants & Game Configuration
   ========================================================================== */
const HUMAN_PLAYER = "X";
const AI_PLAYER = "O";
const AI_DELAY_MS = 350;

// All 8 possible winning combinations (3 rows, 3 columns, 2 diagonals)
const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// ==========================================================================
// Game State
// ==========================================================================
const state = {
  board: Array(9).fill(null), // Stores null, "X", or "O" for each cell
  currentPlayer: "X",
  mode: "pvp", // "pvp" (2 Players) or "ai" (Player vs AI)
  isGameActive: true,
  isAiThinking: false,
  scores: {
    X: 0,
    O: 0,
    draw: 0,
  },
  aiTimerId: null,
};

// ==========================================================================
// DOM Elements
// ==========================================================================
const boardEl = document.getElementById("board");
const cellEls = Array.from(document.querySelectorAll(".cell"));

const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
const restartBtn = document.getElementById("restart-btn");
const resetBtn = document.getElementById("reset-btn");

const statusBannerEl = document.getElementById("status-banner");
const statusBadgeEl = document.getElementById("status-badge");
const statusTextEl = document.getElementById("status-text");

const cardXEl = document.getElementById("card-x");
const cardOEl = document.getElementById("card-o");
const labelXEl = document.getElementById("label-x");
const labelOEl = document.getElementById("label-o");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

// ==========================================================================
// SVG Mark Templates
// ==========================================================================

/**
 * Creates a crisp, animated SVG element for "X" or "O".
 * @param {"X" | "O"} player
 * @returns {string} SVG markup string
 */
function createMarkSvg(player) {
  if (player === "X") {
    return `
      <svg class="mark-svg mark-x" viewBox="0 0 100 100" aria-hidden="true">
        <line x1="22" y1="22" x2="78" y2="78"></line>
        <line x1="78" y1="22" x2="22" y2="78"></line>
      </svg>
    `;
  }

  return `
    <svg class="mark-svg mark-o" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="30"></circle>
    </svg>
  `;
}

// ==========================================================================
// Core Game Logic
// ==========================================================================

/**
 * Handles a click on any board cell.
 * @param {MouseEvent} event
 */
function handleCellClick(event) {
  const cell = event.currentTarget;
  const index = Number(cell.dataset.index);

  // Ignore clicks if the round is over, AI is thinking, or cell is already taken
  if (!state.isGameActive || state.isAiThinking || state.board[index] !== null) {
    return;
  }

  makeMove(index, state.currentPlayer);

  // Trigger AI response if playing vs AI and the round is still active
  if (state.mode === "ai" && state.isGameActive && state.currentPlayer === AI_PLAYER) {
    triggerAiMove();
  }
}

/**
 * Places a player's mark on the board, updates UI, and checks for win/draw.
 * @param {number} index - Cell index (0 to 8)
 * @param {"X" | "O"} player - Current player
 */
function makeMove(index, player) {
  state.board[index] = player;

  // Render the mark in the cell
  const cell = cellEls[index];
  cell.innerHTML = createMarkSvg(player);
  cell.classList.add("taken");
  cell.setAttribute("aria-disabled", "true");
  updateCellAriaLabel(cell, index, player);

  // Check if this move won the game
  const winResult = checkWinner(state.board);
  if (winResult) {
    handleWin(winResult.winner, winResult.line);
    return;
  }

  // Check if all cells are filled (Draw)
  if (isBoardFull(state.board)) {
    handleDraw();
    return;
  }

  // Otherwise, switch to the next player's turn
  state.currentPlayer = player === "X" ? "O" : "X";
  updateTurnUI();
}

/**
 * Checks the board for a winning combination.
 * @param {(string|null)[]} board
 * @returns {{ winner: string, line: number[] } | null}
 */
function checkWinner(board) {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: combo };
    }
  }
  return null;
}

/**
 * Returns true when no empty cells remain on the board.
 * @param {(string|null)[]} board
 * @returns {boolean}
 */
function isBoardFull(board) {
  return board.every((cell) => cell !== null);
}

/**
 * Finalizes the round when a player wins.
 * @param {"X" | "O"} winner
 * @param {number[]} winningLine
 */
function handleWin(winner, winningLine) {
  state.isGameActive = false;
  state.scores[winner] += 1;

  // Highlight the 3 winning cells
  boardEl.classList.add("has-winner");
  boardEl.dataset.interactive = "false";
  winningLine.forEach((index) => {
    cellEls[index].classList.add("win-cell");
  });

  // Update scoreboard & status message
  updateScoreboardUI();
  cardXEl.classList.remove("active-turn");
  cardOEl.classList.remove("active-turn");

  const winnerName = getPlayerDisplayName(winner);
  const winMessage = winnerName === "You" ? "You Win!" : `${winnerName} Wins!`;
  setStatusBanner("result-win", winner, winMessage);
}

/**
 * Finalizes the round when the game ends in a draw.
 */
function handleDraw() {
  state.isGameActive = false;
  state.scores.draw += 1;

  boardEl.dataset.interactive = "false";
  updateScoreboardUI();
  cardXEl.classList.remove("active-turn");
  cardOEl.classList.remove("active-turn");

  setStatusBanner("result-draw", "=", "It's a Draw!");
}

// ==========================================================================
// Smart AI Opponent (Minimax Algorithm)
// ==========================================================================

/**
 * Schedules the AI's move with a short delay so the turn feels natural.
 */
function triggerAiMove() {
  state.isAiThinking = true;
  boardEl.dataset.interactive = "false";
  setStatusBanner("turn-o", AI_PLAYER, "AI is thinking...");

  state.aiTimerId = setTimeout(() => {
    state.aiTimerId = null;

    if (!state.isGameActive) {
      state.isAiThinking = false;
      return;
    }

    const bestIndex = getBestMove(state.board);
    state.isAiThinking = false;

    if (bestIndex !== -1) {
      makeMove(bestIndex, AI_PLAYER);
    }
  }, AI_DELAY_MS);
}

/**
 * Finds the optimal cell index for the AI using the Minimax algorithm.
 * @param {(string|null)[]} board
 * @returns {number} Best cell index (0-8), or -1 if none available
 */
function getBestMove(board) {
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) {
      // Try placing AI mark here
      board[i] = AI_PLAYER;
      const score = minimax(board, 0, false);
      // Undo move so we don't mutate the actual board
      board[i] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
}

/**
 * Recursive Minimax evaluation.
 * Prefers faster wins (10 - depth) and slower losses (depth - 10).
 *
 * @param {(string|null)[]} board - Current board simulation
 * @param {number} depth - Current recursion depth
 * @param {boolean} isMaximizing - True on AI's turn, false on human's turn
 * @returns {number} Heuristic score for the board state
 */
function minimax(board, depth, isMaximizing) {
  const winResult = checkWinner(board);
  if (winResult) {
    return winResult.winner === AI_PLAYER ? 10 - depth : depth - 10;
  }

  if (isBoardFull(board)) {
    return 0;
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i += 1) {
      if (board[i] === null) {
        board[i] = AI_PLAYER;
        const score = minimax(board, depth + 1, false);
        board[i] = null;
        bestScore = Math.max(bestScore, score);
      }
    }
    return bestScore;
  }

  // Minimizing player (Human)
  let bestScore = Infinity;
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) {
      board[i] = HUMAN_PLAYER;
      const score = minimax(board, depth + 1, true);
      board[i] = null;
      bestScore = Math.min(bestScore, score);
    }
  }
  return bestScore;
}

// ==========================================================================
// UI & State Controls (Restart, Reset, Mode Switch)
// ==========================================================================

/**
 * Cancels any scheduled AI move to prevent stale moves after reset/mode change.
 */
function clearPendingAiMove() {
  if (state.aiTimerId !== null) {
    clearTimeout(state.aiTimerId);
    state.aiTimerId = null;
  }
  state.isAiThinking = false;
}

/**
 * Clears the board for a new round while keeping current scores and mode.
 */
function restartRound() {
  clearPendingAiMove();

  state.board = Array(9).fill(null);
  state.currentPlayer = "X";
  state.isGameActive = true;

  boardEl.classList.remove("has-winner");
  cellEls.forEach((cell, index) => {
    cell.innerHTML = "";
    cell.classList.remove("taken", "win-cell");
    cell.setAttribute("aria-disabled", "false");
    updateCellAriaLabel(cell, index, null);
  });

  updateTurnUI();
}

/**
 * Resets both the board and all scoreboard counters back to zero.
 */
function resetGame() {
  state.scores = { X: 0, O: 0, draw: 0 };
  updateScoreboardUI();
  restartRound();
}

/**
 * Switches between "pvp" (2 Players) and "ai" (Player vs AI) modes.
 * @param {"pvp" | "ai"} newMode
 */
function switchMode(newMode) {
  if (state.mode === newMode) {
    return;
  }

  state.mode = newMode;

  modeButtons.forEach((btn) => {
    const isSelected = btn.dataset.mode === newMode;
    btn.classList.toggle("active", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });

  updatePlayerLabels();
  resetGame();
}

// ==========================================================================
// UI Helpers
// ==========================================================================

/**
 * Updates turn indicator banner, board data attributes, and active score card.
 */
function updateTurnUI() {
  const player = state.currentPlayer;
  const isHumanTurn = state.isGameActive && !(state.mode === "ai" && player === AI_PLAYER);

  boardEl.dataset.turn = player;
  boardEl.dataset.interactive = String(isHumanTurn);

  cardXEl.classList.toggle("active-turn", player === "X");
  cardOEl.classList.toggle("active-turn", player === "O");

  const statusClass = player === "X" ? "turn-x" : "turn-o";
  const playerName = getPlayerDisplayName(player);
  const turnText = playerName === "You" ? "Your Turn (X)" : `${playerName}'s Turn`;

  setStatusBanner(statusClass, player, turnText);
}

/**
 * Updates the status banner classes, badge text, and status message.
 * @param {string} statusClass
 * @param {string} badgeText
 * @param {string} message
 */
function setStatusBanner(statusClass, badgeText, message) {
  statusBannerEl.className = `status-banner ${statusClass}`;
  statusBadgeEl.textContent = badgeText;
  statusTextEl.textContent = message;
}

/**
 * Updates the scoreboard numbers in the DOM.
 */
function updateScoreboardUI() {
  scoreXEl.textContent = String(state.scores.X);
  scoreOEl.textContent = String(state.scores.O);
  scoreDrawEl.textContent = String(state.scores.draw);
}

/**
 * Updates player labels based on the active game mode.
 */
function updatePlayerLabels() {
  if (state.mode === "ai") {
    labelXEl.textContent = "You (X)";
    labelOEl.textContent = "AI (O)";
  } else {
    labelXEl.textContent = "Player X";
    labelOEl.textContent = "Player O";
  }
}

/**
 * Returns a human-friendly name for "X" or "O" based on the current mode.
 * @param {"X" | "O"} player
 * @returns {string}
 */
function getPlayerDisplayName(player) {
  if (state.mode === "ai") {
    return player === HUMAN_PLAYER ? "You" : "AI";
  }
  return player === "X" ? "Player X" : "Player O";
}

/**
 * Keeps screen-reader cell descriptions accurate as marks are placed or cleared.
 * @param {HTMLButtonElement} cell
 * @param {number} index
 * @param {string | null} mark
 */
function updateCellAriaLabel(cell, index, mark) {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  const stateLabel = mark ? `marked ${mark}` : "empty";
  cell.setAttribute("aria-label", `Row ${row}, Column ${col}, ${stateLabel}`);
}

// ==========================================================================
// Event Listeners & Initialization
// ==========================================================================
cellEls.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchMode(btn.dataset.mode));
});

restartBtn.addEventListener("click", restartRound);
resetBtn.addEventListener("click", resetGame);

// Initialize UI labels and turn state on load
updatePlayerLabels();
updateTurnUI();
