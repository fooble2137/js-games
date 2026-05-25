const board = document.getElementById("board");
const statusText = document.getElementById("status");
const moveCountEl = document.getElementById("move-count");
const matchCountEl = document.getElementById("match-count");
const newGameBtn = document.getElementById("new-game");

const symbols = ["A", "B", "C", "D", "E", "F", "G", "H"];
const totalPairs = symbols.length;
let firstCard = null;
let secondCard = null;
let locked = false;
let moves = 0;
let matches = 0;

const updateStats = () => {
    moveCountEl.textContent = String(moves);
    matchCountEl.textContent = String(matches);
};

const updateStatus = (message) => {
    statusText.textContent = message;
};

const shuffle = (array) => {
    for (let i = array.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
};

const buildBoard = () => {
    board.innerHTML = "";
    const deck = shuffle([...symbols, ...symbols]);

    deck.forEach((value, index) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "memory-card";
        card.dataset.value = value;
        card.dataset.index = String(index);
        card.setAttribute("aria-label", "Memory card");
        board.appendChild(card);
    });
};

const resetSelections = () => {
    firstCard = null;
    secondCard = null;
    locked = false;
};

const flipCard = (card) => {
    card.classList.add("flipped");
    card.textContent = card.dataset.value;
};

const unflipCard = (card) => {
    card.classList.remove("flipped");
    card.textContent = "";
};

const handleMatch = () => {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    matches += 1;
    updateStats();

    if (matches === totalPairs) {
        updateStatus("All pairs found!");
    } else {
        updateStatus("Nice match! Keep going...");
    }

    resetSelections();
};

const handleMismatch = () => {
    locked = true;
    setTimeout(() => {
        unflipCard(firstCard);
        unflipCard(secondCard);
        resetSelections();
    }, 700);
};

const handleCardClick = (event) => {
    const card = event.target.closest(".memory-card");
    if (!card || locked) {
        return;
    }

    if (card.classList.contains("flipped") || card.classList.contains("matched")) {
        return;
    }

    flipCard(card);

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    moves += 1;
    updateStats();

    if (firstCard.dataset.value === secondCard.dataset.value) {
        handleMatch();
    } else {
        updateStatus("Try again!");
        handleMismatch();
    }
};

const startGame = () => {
    moves = 0;
    matches = 0;
    updateStats();
    updateStatus("Find all pairs...");
    resetSelections();
    buildBoard();
};

board.addEventListener("click", handleCardClick);
newGameBtn.addEventListener("click", startGame);

startGame();
