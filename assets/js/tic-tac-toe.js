const board = document.getElementById("board");
const statusText = document.getElementById("status");
const resetRoundBtn = document.getElementById("reset-round");
const resetScoresBtn = document.getElementById("reset-scores");
const scoreX = document.getElementById("score-x");
const scoreO = document.getElementById("score-o");
const playerXBox = document.getElementById("player-x");
const playerOBox = document.getElementById("player-o");

const winCombos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

let currentPlayer = "X";
let cells = Array.from(board.querySelectorAll(".cell"));
let gameActive = true;
let scores = {X: 0, O: 0};

const updateStatus = (message) => {
    statusText.textContent = message;
};

const setActivePlayer = (player) => {
    playerXBox.classList.toggle("active", player === "X");
    playerOBox.classList.toggle("active", player === "O");
};

const updateScores = () => {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
};

const clearBoard = () => {
    cells.forEach((cell) => {
        cell.textContent = "";
        cell.classList.remove("x", "o", "win");
        cell.disabled = false;
    });
};

const setRoundStart = () => {
    currentPlayer = Math.random() < 0.5 ? "X" : "O";
    gameActive = true;
    clearBoard();
    updateStatus(`Player ${currentPlayer}'s turn`);
    setActivePlayer(currentPlayer);
};

const handleWin = (combo) => {
    combo.forEach((index) => {
        cells[index].classList.add("win");
    });
    scores[currentPlayer] += 1;
    updateScores();
    updateStatus(`Player ${currentPlayer} wins!`);
    gameActive = false;
};

const checkWin = () => {
    return winCombos.find((combo) => {
        const [a, b, c] = combo;
        return (
            cells[a].textContent &&
            cells[a].textContent === cells[b].textContent &&
            cells[a].textContent === cells[c].textContent
        );
    });
};

const handleCellClick = (event) => {
    const cell = event.currentTarget;

    if (!gameActive || cell.textContent) {
        return;
    }

    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
    cell.disabled = true;

    const winningCombo = checkWin();
    if (winningCombo) {
        handleWin(winningCombo);
        return;
    }

    const isDraw = cells.every((item) => item.textContent);
    if (isDraw) {
        updateStatus("It's a draw! Start a new round.");
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatus(`Player ${currentPlayer}'s turn`);
    setActivePlayer(currentPlayer);
};

cells.forEach((cell) => {
    cell.addEventListener("click", handleCellClick);
});

resetRoundBtn.addEventListener("click", () => {
    setRoundStart();
});

resetScoresBtn.addEventListener("click", () => {
    scores = {X: 0, O: 0};
    updateScores();
    setRoundStart();
});

updateScores();
setRoundStart();
