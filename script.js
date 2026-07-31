(() => {
  const ROWS = 6;
  const COLS = 7;

  const boardEl = document.getElementById('board');
  const turnText = document.getElementById('turnText');
  const turnDisc = document.getElementById('turnDisc');
  const statusBanner = document.getElementById('statusBanner');
  const moveCounterEl = document.getElementById('moveCounter');
  const restartBtn = document.getElementById('restartBtn');
  const newGameBtn = document.getElementById('newGameBtn');
  const redScoreEl = document.getElementById('redScore');
  const yellowScoreEl = document.getElementById('yellowScore');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayMessage = document.getElementById('overlayMessage');
  const overlayBtn = document.getElementById('overlayBtn');

  let grid = [];
  let currentPlayer = 'red';
  let moveCount = 0;
  let gameOver = false;
  let scores = { red: 0, yellow: 0 };

  function createGrid() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  }

  function buildBoard() {
    boardEl.innerHTML = '';
    boardEl.classList.remove('disabled');
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        cell.addEventListener('click', () => handleColumnClick(c));
        boardEl.appendChild(cell);
      }
    }
  }

  function handleColumnClick(col) {
    if (gameOver) return;
    const row = getLowestEmptyRow(col);
    if (row === -1) return;

    grid[row][col] = currentPlayer;
    placeDisc(row, col, currentPlayer);
    moveCount++;
    moveCounterEl.textContent = moveCount;

    const winInfo = checkWin(row, col, currentPlayer);
    if (winInfo) {
      endGame(winInfo);
      return;
    }

    if (moveCount === ROWS * COLS) {
      endGame(null, true);
      return;
    }

    switchPlayer();
  }

  function getLowestEmptyRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!grid[r][col]) return r;
    }
    return -1;
  }

  function placeDisc(row, col, player) {
    const cell = boardEl.querySelector(`[data-row="${row}"][data-col="${col}"]`);
    cell.classList.add('filled');
    const disc = document.createElement('div');
    disc.className = `disc ${player}`;
    cell.appendChild(disc);
  }

  function switchPlayer() {
    currentPlayer = currentPlayer === 'red' ? 'yellow' : 'red';
    updateTurnIndicator();
  }

  function updateTurnIndicator() {
    turnDisc.className = `turn-disc ${currentPlayer}`;
    turnText.textContent = `${capitalize(currentPlayer)}'s Turn`;
  }

  function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  const DIRECTIONS = [
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 1, dc: 1 },
    { dr: 1, dc: -1 }
  ];

  function checkWin(row, col, player) {
    for (const { dr, dc } of DIRECTIONS) {
      const line = [[row, col]];

      let r = row + dr, c = col + dc;
      while (inBounds(r, c) && grid[r][c] === player) {
        line.push([r, c]);
        r += dr; c += dc;
      }

      r = row - dr; c = col - dc;
      while (inBounds(r, c) && grid[r][c] === player) {
        line.push([r, c]);
        r -= dr; c -= dc;
      }

      if (line.length >= 4) return line;
    }
    return null;
  }

  function inBounds(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS;
  }

  function endGame(winLine, isDraw = false) {
    gameOver = true;
    boardEl.classList.add('disabled');

    if (isDraw) {
      statusBanner.textContent = "It's a draw!";
      showOverlay("It's a Draw!", "No more moves left on the board.");
      return;
    }

    winLine.forEach(([r, c]) => {
      const cell = boardEl.querySelector(`[data-row="${r}"][data-col="${c}"]`);
      const disc = cell.querySelector('.disc');
      if (disc) disc.classList.add('win');
    });

    scores[currentPlayer]++;
    updateScoreboard();
    statusBanner.textContent = `${capitalize(currentPlayer)} wins the round!`;
    showOverlay(`${capitalize(currentPlayer)} Wins!`, 'Four in a row — well played.');
  }

  function updateScoreboard() {
    redScoreEl.textContent = scores.red;
    yellowScoreEl.textContent = scores.yellow;
  }

  function showOverlay(title, message) {
    overlayTitle.textContent = title;
    overlayMessage.textContent = message;
    overlay.classList.add('show');
  }

  function hideOverlay() {
    overlay.classList.remove('show');
  }

  function startRound(resetScores = false) {
    createGrid();
    buildBoard();
    currentPlayer = 'red';
    moveCount = 0;
    gameOver = false;
    moveCounterEl.textContent = 0;
    statusBanner.textContent = '';
    updateTurnIndicator();
    hideOverlay();

    if (resetScores) {
      scores = { red: 0, yellow: 0 };
      updateScoreboard();
    }
  }

  restartBtn.addEventListener('click', () => startRound(false));
  newGameBtn.addEventListener('click', () => startRound(true));
  overlayBtn.addEventListener('click', () => startRound(false));

  startRound(true);
})();