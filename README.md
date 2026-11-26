# Tic-Tac-Toe Web Application

A responsive, modern **Tic-Tac-Toe** web application built with HTML, CSS, and vanilla JavaScript. Play locally against a friend in **2 Players** mode or challenge an unbeatable **vs AI** opponent powered by the Minimax algorithm.

## Features

- **Two Game Modes**
  - **2 Players:** Local pass-and-play alternating `X` and `O` turns.
  - **vs AI:** Play as `X` against an AI opponent (`O`) that uses recursive **Minimax** with depth scoring (`10 - depth` / `depth - 10`) to choose optimal moves.
- **Win & Draw Detection:** Detects all 8 winning lines (rows, columns, and diagonals) as well as draws, and highlights the 3 winning cells while dimming the rest of the board.
- **Live Turn & Scoreboard Tracking:** Displays whose turn it is, highlights the active player's score card, and tracks `X`, `Draws`, and `O` scores.
- **Restart & Reset Controls:**
  - **Restart Round:** Clears the board for a new round while keeping current scores and mode.
  - **Reset Game:** Clears the board and resets all scores to `0`.
- **Smooth Animations & Responsive Design:** Includes animated SVG `X`/`O` marks, hover ghost-mark previews on hover-capable devices, mobile-friendly layout, ARIA labels, and `prefers-reduced-motion` support.

## Project Structure

```text
├── index.html   # Semantic HTML layout and 3×3 board buttons
├── style.css    # Theme variables, responsive grid, hover effects, and animations
├── script.js    # Game state, win/draw logic, UI updates, and Minimax AI
└── README.md    # Project documentation
```

## Getting Started

No build tools or dependencies are required.

1. Open `index.html` directly in any modern web browser (or serve the folder with a local static server).
2. Choose **2 Players** or **vs AI** at the top.
3. Click any empty cell to place your mark.
4. Use **Restart Round** to play another round or **Reset Game** to clear all scores.
