(() => {
  "use strict";

  const boardEl = document.getElementById("board");
  const turnText = document.getElementById("turnText");
  const messageText = document.getElementById("messageText");
  const restartBtn = document.getElementById("restartBtn");

  const scoreXEl = document.getElementById("scoreX");
  const scoreOEl = document.getElementById("scoreO");

  // ----------------------------
  // Game state
  // ----------------------------
  // Board indexes 0..8
  let board = Array(9).fill("");
  let currentPlayer = "X"; // X or O
  let gameOver = false;

  // Persistent scores (localStorage)
  let scores = loadScores();

  function loadScores() {
    try {
      const x = Number(localStorage.getItem("ttt-score-x")) || 0;
      const o = Number(localStorage.getItem("ttt-score-o")) || 0;
      return { X: x, O: o };
    } catch {
      return { X: 0, O: 0 };
    }
  }

  function saveScores() {
    localStorage.setItem("ttt-score-x", String(scores.X));
    localStorage.setItem("ttt-score-o", String(scores.O));
  }

  function renderScores() {
    scoreXEl.textContent = String(scores.X);
    scoreOEl.textContent = String(scores.O);
  }

  // Winning combos
  const WIN_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  // ----------------------------
  // Build board UI
  // ----------------------------
  function buildBoard() {
    boardEl.innerHTML = "";

    for (let i = 0; i < 9; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cell";
      btn.dataset.index = String(i);
      btn.setAttribute("aria-label", "Cell " + (i + 1));

      btn.innerHTML = `
        <div class="mark x">X</div>
        <div class="mark o">O</div>
      `;

      btn.dataset.filled = "false";

      btn.addEventListener("click", () => handleMove(i, btn));
      boardEl.appendChild(btn);
    }
  }

  function setCellMark(i) {
    const cellBtn = boardEl.querySelector(`button[data-index="${i}"]`);
    if (!cellBtn) return;

    const xMark = cellBtn.querySelector(".mark.x");
    const oMark = cellBtn.querySelector(".mark.o");

    if (board[i] === "X") {
      cellBtn.dataset.filled = "true";
      xMark.style.display = "block";
      oMark.style.display = "none";
    } else if (board[i] === "O") {
      cellBtn.dataset.filled = "true";
      oMark.style.display = "block";
      xMark.style.display = "none";
    }

    // Ensure marks are hidden initially
    if (board[i] === "") {
      cellBtn.dataset.filled = "false";
      xMark.style.display = "none";
      oMark.style.display = "none";
    }
  }

  function resetBoardUI() {
    for (let i = 0; i < 9; i++) {
      board[i] = "";
      setCellMark(i);
      const cellBtn = boardEl.querySelector(`button[data-index="${i}"]`);
      if (cellBtn) cellBtn.disabled = false;
    }
  }

  // ----------------------------
  // Game logic
  // ----------------------------
  function checkWinner(b) {
    for (const [a, c, d] of WIN_LINES) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) {
        return b[a]; // "X" or "O"
      }
    }
    return null;
  }

  function isDraw(b) {
    // draw if no empty cells and no winner
    return b.every((x) => x !== "") && !checkWinner(b);
  }

  function handleMove(index, cellBtn) {
    if (gameOver) return;
    if (board[index] !== "") return;

    board[index] = currentPlayer;
    // Update UI
    const xMark = cellBtn.querySelector(".mark.x");
    const oMark = cellBtn.querySelector(".mark.o");

    cellBtn.dataset.filled = "true";

    if (currentPlayer === "X") {
      xMark.style.display = "block";
      oMark.style.display = "none";
      xMark.textContent = "X";
    } else {
      oMark.style.display = "block";
      xMark.style.display = "none";
      oMark.textContent = "O";
    }

    cellBtn.disabled = true;

    // Check winner / draw
    const winner = checkWinner(board);
    if (winner) {
      gameOver = true;
      scores[winner] += 1;
      saveScores();
      renderScores();
      turnText.textContent = winner;
      messageText.textContent = winner + " wins!";
      return;
    }

    if (isDraw(board)) {
      gameOver = true;
      messageText.textContent = "It\'s a draw!";
      return;
    }

    // Next turn
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    turnText.textContent = currentPlayer;
    messageText.textContent = "";
  }

  function restartGame() {
    gameOver = false;
    currentPlayer = "X";
    turnText.textContent = currentPlayer;
    messageText.textContent = "Make your move.";
    resetBoardUI();
  }

  // ----------------------------
  // Animations: card reveal
  // ----------------------------
  function initReveal() {
    const els = document.querySelectorAll("[data-animate]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }

    const obs = new IntersectionObserver((entries, observer) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          observer.unobserve(e.target);
        }
      }
    }, { threshold: 0.12 });

    els.forEach((el) => obs.observe(el));
  }

  // ----------------------------
  // Init
  // ----------------------------
  function init() {
    buildBoard();

    // Ensure initial marks hidden
    for (let i = 0; i < 9; i++) setCellMark(i);

    renderScores();
    restartGame();

    restartBtn.addEventListener("click", restartGame);

    initReveal();
  }

  init();
})();

