const board = document.getElementById("board");
const statusText = document.getElementById("status");
const newGameBtn = document.getElementById("new-game");
const flagToggleBtn = document.getElementById("flag-toggle");
const mineCountEl = document.getElementById("mine-count");
const flagCountEl = document.getElementById("flag-count");

const rows = 8;
const cols = 8;
const mineTotal = 10;
let cells = [];
let gameActive = true;
let flagMode = false;
let revealedCount = 0;
let flagCount = 0;

const updateStatus = (message) => {
    statusText.textContent = message;
};

const updateStats = () => {
    mineCountEl.textContent = String(mineTotal);
    flagCountEl.textContent = String(flagCount);
};

const setFlagMode = (value) => {
    flagMode = value;
    flagToggleBtn.textContent = `Flag Mode: ${flagMode ? "On" : "Off"}`;
    flagToggleBtn.classList.toggle("active", flagMode);
};

const buildBoard = () => {
    board.style.setProperty("--cols", cols);
    board.innerHTML = "";
    cells = Array.from({length: rows}, () => Array.from({length: cols}, () => ({
        mine: false,
        revealed: false,
        flagged: false,
        count: 0
    })));

    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            const cell = document.createElement("button");
            cell.type = "button";
            cell.className = "mine-cell";
            cell.dataset.row = String(row);
            cell.dataset.col = String(col);
            cell.setAttribute("aria-label", `Row ${row + 1}, Column ${col + 1}`);
            board.appendChild(cell);
        }
    }
};

const placeMines = () => {
    let placed = 0;
    while (placed < mineTotal) {
        const row = Math.floor(Math.random() * rows);
        const col = Math.floor(Math.random() * cols);
        if (!cells[row][col].mine) {
            cells[row][col].mine = true;
            placed += 1;
        }
    }
};

const countAdjacentMines = (row, col) => {
    let count = 0;
    for (let r = row - 1; r <= row + 1; r += 1) {
        for (let c = col - 1; c <= col + 1; c += 1) {
            if (r === row && c === col) {
                continue;
            }
            if (r >= 0 && r < rows && c >= 0 && c < cols && cells[r][c].mine) {
                count += 1;
            }
        }
    }
    return count;
};

const calculateCounts = () => {
    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            cells[row][col].count = countAdjacentMines(row, col);
        }
    }
};

const getCellElement = (row, col) => {
    return board.querySelector(`.mine-cell[data-row="${row}"][data-col="${col}"]`);
};

const revealCell = (row, col) => {
    const cell = cells[row][col];
    if (cell.revealed || cell.flagged) {
        return;
    }

    const cellEl = getCellElement(row, col);
    cell.revealed = true;
    cellEl.classList.add("revealed");
    revealedCount += 1;

    if (cell.mine) {
        cellEl.classList.add("mine");
        cellEl.textContent = "M";
        return;
    }

    if (cell.count > 0) {
        cellEl.textContent = String(cell.count);
        cellEl.classList.add(`n${cell.count}`);
        return;
    }

    for (let r = row - 1; r <= row + 1; r += 1) {
        for (let c = col - 1; c <= col + 1; c += 1) {
            if (r >= 0 && r < rows && c >= 0 && c < cols) {
                revealCell(r, c);
            }
        }
    }
};

const revealAllMines = () => {
    for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
            if (cells[row][col].mine) {
                const cellEl = getCellElement(row, col);
                cellEl.classList.add("revealed", "mine");
                cellEl.textContent = "M";
            }
        }
    }
};

const toggleFlag = (row, col) => {
    const cell = cells[row][col];
    if (cell.revealed) {
        return;
    }

    cell.flagged = !cell.flagged;
    const cellEl = getCellElement(row, col);
    cellEl.classList.toggle("flagged", cell.flagged);
    cellEl.innerHTML = cell.flagged ? "<i class=\"ri-flag-2-line\"></i>" : "";
    flagCount += cell.flagged ? 1 : -1;
    updateStats();
};

const checkWin = () => {
    const safeCells = rows * cols - mineTotal;
    return revealedCount >= safeCells;
};

const handleReveal = (row, col) => {
    if (!gameActive) {
        return;
    }

    const cell = cells[row][col];
    if (cell.flagged || cell.revealed) {
        return;
    }

    revealCell(row, col);
    if (cell.mine) {
        updateStatus("Boom! You hit a mine.");
        revealAllMines();
        gameActive = false;
        return;
    }

    if (checkWin()) {
        updateStatus("You cleared the board!");
        gameActive = false;
    }
};

const handleCellAction = (row, col, isFlagAction) => {
    if (!gameActive) {
        return;
    }

    if (isFlagAction) {
        toggleFlag(row, col);
    } else {
        handleReveal(row, col);
    }
};

const startGame = () => {
    gameActive = true;
    revealedCount = 0;
    flagCount = 0;
    setFlagMode(false);
    buildBoard();
    placeMines();
    calculateCounts();
    updateStats();
    updateStatus("Find all safe tiles...");
};

board.addEventListener("click", (event) => {
    const cell = event.target.closest(".mine-cell");
    if (!cell) {
        return;
    }

    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    handleCellAction(row, col, flagMode);
});

board.addEventListener("contextmenu", (event) => {
    const cell = event.target.closest(".mine-cell");
    if (!cell) {
        return;
    }

    event.preventDefault();
    const row = Number(cell.dataset.row);
    const col = Number(cell.dataset.col);
    handleCellAction(row, col, true);
});

newGameBtn.addEventListener("click", () => {
    startGame();
});

flagToggleBtn.addEventListener("click", () => {
    setFlagMode(!flagMode);
});

startGame();