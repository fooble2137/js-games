const board = document.getElementById("board");
const statusText = document.getElementById("status");
const resetRoundBtn = document.getElementById("reset-round");
const resetScoresBtn = document.getElementById("reset-scores");
const scoreRed = document.getElementById("score-red");
const scoreYellow = document.getElementById("score-yellow");
const playerRedBox = document.getElementById("player-red");
const playerYellowBox = document.getElementById("player-yellow");

const rows = 6;
const cols = 7;
let boardState = [];
let currentPlayer = "R";
let gameActive = true;
let scores = {R: 0, Y: 0};

const updateStatus = (message) => {
    statusText.textContent = message;
};

const setActivePlayer = (player) => {
    playerRedBox.classList.toggle("active", player === "R");
    playerYellowBox.classList.toggle("active", player === "Y");
};

const updateScores = () => {
    scoreRed.textContent = scores.R;
    scoreYellow.textContent = scores.Y;
};

const buildBoard = () => {
    board.innerHTML = "";
    boardState = Array.from({length: rows}, () => Array(cols).fill(null));

    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "connect-cell";
            cell.dataset.row = String(row);
            cell.dataset.col = String(col);
            cell.setAttribute("aria-label", `Row ${row + 1}, Column ${col + 1}`);
            board.appendChild(cell);
        }
    }
};

const setRoundStart = () => {
    currentPlayer = Math.random() < 0.5 ? "R" : "Y";
    gameActive = true;
    buildBoard();
    updateStatus(`${currentPlayer === "R" ? "Red" : "Yellow"}'s turn`);
    setActivePlayer(currentPlayer);
};

const getCellElement = (row, col) => {
    return board.querySelector(`.connect-cell[data-row="${row}"][data-col="${col}"]`);
};

const checkDirection = (row, col, rowStep, colStep) => {
    const target = boardState[row][col];
    let count = 0;
    let r = row;
    let c = col;

    while (
        r >= 0 &&
        r < rows &&
        c >= 0 &&
        c < cols &&
        boardState[r][c] === target
        ) {
        count += 1;
        r += rowStep;
        c += colStep;
    }

    return count;
};

const checkWin = (row, col) => {
    const directions = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1]
    ];

    return directions.some(([rowStep, colStep]) => {
        const forward = checkDirection(row, col, rowStep, colStep);
        const backward = checkDirection(row, col, -rowStep, -colStep);
        return forward + backward - 1 >= 4;
    });
};

const highlightWin = (player) => {
    const cells = board.querySelectorAll(".connect-cell");
    cells.forEach((cell) => {
        if (cell.classList.contains(player === "R" ? "red" : "yellow")) {
            cell.classList.add("win");
        }
    });
};

const placeDisc = (col) => {
    for (let row = rows - 1; row >= 0; row -= 1) {
        if (!boardState[row][col]) {
            boardState[row][col] = currentPlayer;
            const cell = getCellElement(row, col);
            cell.classList.add(currentPlayer === "R" ? "red" : "yellow");

            if (checkWin(row, col)) {
                scores[currentPlayer] += 1;
                updateScores();
                updateStatus(`${currentPlayer === "R" ? "Red" : "Yellow"} wins!`);
                highlightWin(currentPlayer);
                gameActive = false;
                return;
            }

            const isDraw = boardState.every((rowData) => rowData.every(Boolean));
            if (isDraw) {
                updateStatus("It's a draw! Start a new round.");
                gameActive = false;
                return;
            }

            currentPlayer = currentPlayer === "R" ? "Y" : "R";
            updateStatus(`${currentPlayer === "R" ? "Red" : "Yellow"}'s turn`);
            setActivePlayer(currentPlayer);
            return;
        }
    }
};

board.addEventListener("click", (event) => {
    const cell = event.target.closest(".connect-cell");
    if (!cell || !gameActive) {
        return;
    }

    const col = Number(cell.dataset.col);
    placeDisc(col);
});

resetRoundBtn.addEventListener("click", () => {
    setRoundStart();
});

resetScoresBtn.addEventListener("click", () => {
    scores = {R: 0, Y: 0};
    updateScores();
    setRoundStart();
});

updateScores();
setRoundStart();

