// ระบบเกม Tic Tac Toe และ AI สำหรับคอมพิวเตอร์
document.addEventListener("DOMContentLoaded", () => {
  const cells = Array.from(document.querySelectorAll(".cell"));
  const playerMarkSelect = document.getElementById("player-mark");
  const difficultySelect = document.getElementById("difficulty");
  const difficultyLabel = document.getElementById("difficulty-label");
  const turnMessage = document.getElementById("turn-message");
  const thinkingMessage = document.getElementById("thinking-message");
  const resultMessage = document.getElementById("result-message");
  const playerScoreElement = document.getElementById("player-score");
  const computerScoreElement = document.getElementById("computer-score");
  const drawScoreElement = document.getElementById("draw-score");
  const playAgainButton = document.getElementById("play-again-button");
  const clearScoreButton = document.getElementById("clear-score-button");
  const changeDifficultyButton = document.getElementById("change-difficulty-button");

  const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];

  const difficultyNames = {
    easy: "Easy",
    normal: "Normal",
    hard: "Hard"
  };

  let board = Array(9).fill("");
  let playerMark = playerMarkSelect.value;
  let computerMark = playerMark === "X" ? "O" : "X";
  let currentTurn = "player";
  let gameOver = false;
  let computerIsThinking = false;
  let computerTimer = null;
  let gameNumber = 0;

  const scores = {
    player: 0,
    computer: 0,
    draw: 0
  };

  // เริ่มเกมใหม่ โดยเก็บคะแนนสะสมไว้
  function startNewGame() {
    gameNumber += 1;
    clearTimeout(computerTimer);

    board = Array(9).fill("");
    playerMark = playerMarkSelect.value;
    computerMark = playerMark === "X" ? "O" : "X";
    currentTurn = playerMark === "X" ? "player" : "computer";
    gameOver = false;
    computerIsThinking = false;

    resultMessage.textContent = "";
    thinkingMessage.hidden = true;
    updateDifficultyLabel();
    renderBoard();

    if (currentTurn === "player") {
      turnMessage.textContent = "Your turn";
    } else {
      turnMessage.textContent = "Computer's turn";
      scheduleComputerTurn();
    }
  }

  // อัปเดตข้อความระดับความยากที่กำลังเล่น
  function updateDifficultyLabel() {
    difficultyLabel.textContent = `Difficulty: ${difficultyNames[difficultySelect.value]}`;
  }

  // วาดตัวหมากและกำหนดว่าช่องใดกดได้
  function renderBoard() {
    cells.forEach((cell, index) => {
      const mark = board[index];
      cell.textContent = mark;
      cell.classList.toggle("mark-x", mark === "X");
      cell.classList.toggle("mark-o", mark === "O");
      cell.disabled = Boolean(mark) || gameOver || currentTurn !== "player" || computerIsThinking;
      cell.setAttribute(
        "aria-label",
        mark ? `ช่องที่ ${index + 1}: ${mark}` : `ช่องที่ ${index + 1}: ว่าง`
      );
    });
  }

  // ตรวจสอบว่ามีผู้ชนะหรือไม่ และส่งคืนเส้นที่ชนะ
  function getWinningLine(currentBoard, mark) {
    return winningLines.find((line) =>
      line.every((index) => currentBoard[index] === mark)
    ) || null;
  }

  // ตรวจสอบผลหลังจากมีการลงตัวหมาก
  function checkGameResult(mark, owner) {
    const winningLine = getWinningLine(board, mark);

    if (winningLine) {
      finishGame(owner, winningLine);
      return true;
    }

    if (board.every(Boolean)) {
      finishGame("draw");
      return true;
    }

    return false;
  }

  // จบเกม แสดงผล และปรับคะแนน
  function finishGame(result, winningLine = []) {
    gameOver = true;
    computerIsThinking = false;
    thinkingMessage.hidden = true;
    clearTimeout(computerTimer);

    winningLine.forEach((index) => {
      cells[index].classList.add("winning-cell");
    });

    if (result === "player") {
      scores.player += 1;
      resultMessage.textContent = "YOU WIN";
      turnMessage.textContent = "Game over";
    } else if (result === "computer") {
      scores.computer += 1;
      resultMessage.textContent = "COMPUTER WINS";
      turnMessage.textContent = "Game over";
    } else {
      scores.draw += 1;
      resultMessage.textContent = "DRAW";
      turnMessage.textContent = "Game over";
    }

    updateScoreboard();
    renderBoard();
  }

  // แสดงคะแนนสะสมบนหน้าจอ
  function updateScoreboard() {
    playerScoreElement.textContent = scores.player;
    computerScoreElement.textContent = scores.computer;
    drawScoreElement.textContent = scores.draw;
  }

  // รับการลงตัวหมากของผู้เล่น
  function handlePlayerMove(event) {
    const index = Number(event.currentTarget.dataset.index);

    if (
      gameOver ||
      computerIsThinking ||
      currentTurn !== "player" ||
      board[index]
    ) {
      return;
    }

    board[index] = playerMark;
    renderBoard();

    if (checkGameResult(playerMark, "player")) {
      return;
    }

    currentTurn = "computer";
    turnMessage.textContent = "Computer's turn";
    renderBoard();
    scheduleComputerTurn();
  }

  // แสดงสถานะกำลังคิด และหน่วงเวลาการเดินของคอมพิวเตอร์
  function scheduleComputerTurn() {
    computerIsThinking = true;
    thinkingMessage.hidden = false;
    turnMessage.textContent = "Computer's turn";
    renderBoard();

    const activeGameNumber = gameNumber;

    computerTimer = setTimeout(() => {
      if (activeGameNumber !== gameNumber || gameOver) {
        return;
      }

      makeComputerMove();
    }, 650);
  }

  // เลือกและวางตัวหมากของคอมพิวเตอร์
  function makeComputerMove() {
    const difficulty = difficultySelect.value;
    let move;

    if (difficulty === "easy") {
      move = chooseEasyMove();
    } else if (difficulty === "normal") {
      move = chooseNormalMove();
    } else {
      move = chooseHardMove();
    }

    if (move === undefined) {
      computerIsThinking = false;
      thinkingMessage.hidden = true;
      return;
    }

    board[move] = computerMark;
    computerIsThinking = false;
    thinkingMessage.hidden = true;
    renderBoard();

    if (checkGameResult(computerMark, "computer")) {
      return;
    }

    currentTurn = "player";
    turnMessage.textContent = "Your turn";
    renderBoard();
  }

  // Easy: สุ่มเลือกช่องว่าง
  function chooseEasyMove() {
    const availableMoves = getAvailableMoves(board);
    return chooseRandomMove(availableMoves);
  }

  // Normal: ชนะก่อน จากนั้นป้องกัน แล้วสุ่มเลือกช่องว่าง
  function chooseNormalMove() {
    const winningMove = findImmediateMove(board, computerMark);
    if (winningMove !== null) {
      return winningMove;
    }

    const blockingMove = findImmediateMove(board, playerMark);
    if (blockingMove !== null) {
      return blockingMove;
    }

    return chooseRandomMove(getAvailableMoves(board));
  }

  // Hard: ใช้ Minimax เพื่อเลือกการเดินที่ดีที่สุด
  function chooseHardMove() {
    let bestScore = -Infinity;
    let bestMove = null;

    getAvailableMoves(board).forEach((index) => {
      board[index] = computerMark;
      const score = minimax(board, 0, false);
      board[index] = "";

      if (score > bestScore) {
        bestScore = score;
        bestMove = index;
      }
    });

    return bestMove;
  }

  // Minimax จำลองตาของทั้งสองฝ่ายเพื่อประเมินผลลัพธ์
  function minimax(currentBoard, depth, isComputerTurn) {
    if (getWinningLine(currentBoard, computerMark)) {
      return 10 - depth;
    }

    if (getWinningLine(currentBoard, playerMark)) {
      return depth - 10;
    }

    const availableMoves = getAvailableMoves(currentBoard);
    if (availableMoves.length === 0) {
      return 0;
    }

    if (isComputerTurn) {
      let bestScore = -Infinity;

      availableMoves.forEach((index) => {
        currentBoard[index] = computerMark;
        bestScore = Math.max(
          bestScore,
          minimax(currentBoard, depth + 1, false)
        );
        currentBoard[index] = "";
      });

      return bestScore;
    }

    let bestScore = Infinity;

    availableMoves.forEach((index) => {
      currentBoard[index] = playerMark;
      bestScore = Math.min(
        bestScore,
        minimax(currentBoard, depth + 1, true)
      );
      currentBoard[index] = "";
    });

    return bestScore;
  }

  // หาช่องที่ลงแล้วจะชนะได้ทันที
  function findImmediateMove(currentBoard, mark) {
    for (const index of getAvailableMoves(currentBoard)) {
      currentBoard[index] = mark;
      const hasWon = Boolean(getWinningLine(currentBoard, mark));
      currentBoard[index] = "";

      if (hasWon) {
        return index;
      }
    }

    return null;
  }

  // คืนค่ารายการช่องว่างทั้งหมด
  function getAvailableMoves(currentBoard) {
    return currentBoard.reduce((moves, mark, index) => {
      if (!mark) {
        moves.push(index);
      }
      return moves;
    }, []);
  }

  // สุ่มเลือกหนึ่งช่องจากรายการช่องว่าง
  function chooseRandomMove(availableMoves) {
    if (availableMoves.length === 0) {
      return undefined;
    }

    const randomIndex = Math.floor(Math.random() * availableMoves.length);
    return availableMoves[randomIndex];
  }

  // เปลี่ยนระดับความยากตามค่าที่เลือกในรายการ
  function cycleDifficulty() {
    const difficultyOptions = ["easy", "normal", "hard"];
    const currentIndex = difficultyOptions.indexOf(difficultySelect.value);
    const nextIndex = (currentIndex + 1) % difficultyOptions.length;

    difficultySelect.value = difficultyOptions[nextIndex];
    startNewGame();
  }

  cells.forEach((cell) => {
    cell.addEventListener("click", handlePlayerMove);
  });

  playerMarkSelect.addEventListener("change", startNewGame);
  difficultySelect.addEventListener("change", startNewGame);
  playAgainButton.addEventListener("click", startNewGame);
  changeDifficultyButton.addEventListener("click", cycleDifficulty);

  clearScoreButton.addEventListener("click", () => {
    scores.player = 0;
    scores.computer = 0;
    scores.draw = 0;
    updateScoreboard();
    startNewGame();
  });

  startNewGame();
});
