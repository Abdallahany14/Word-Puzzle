const gridEl = document.getElementById("grid");
const refreshBtn = document.getElementById("refresh");
const messageEl = document.getElementById("message");
const foundEl = document.getElementById("found");

let answers = [];
let foundWords = new Set();
let selectedCells = [];
let isMouseDown = false;


// API  from 5 word
const WORD_API =
  "https://api.datamuse.com/words?sp=?????&max=30&md=dp";


async function loadGame() {
  messageEl.textContent = "";
  foundWords.clear();
  foundEl.textContent = 0;
  clearSelection();

  const words = await getRandomWords();

  // choose 5 word
  answers = words.slice(0, 5);

  const grid = generateGrid(answers, 10);
  createGrid(grid);
}


async function getRandomWords() {
  const res = await fetch(WORD_API + "&_=" + Date.now());
  const data = await res.json();

  // shuffle + filter
  return data
    .map(w => w.word.toLowerCase())
    .filter(w => w.length === 5)
    .sort(() => Math.random() - 0.5);
}

// Grid (Horizontal & Vertical)
function generateGrid(words, size) {
  const grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "")
  );

  words.forEach(word => {
    let placed = false;

    while (!placed) {
      const direction = Math.random() < 0.5 ? "H" : "V";
      const row = Math.floor(Math.random() * size);
      const col = Math.floor(Math.random() * size);

      if (direction === "H") {
        if (col + word.length > size) continue;

        let canPlace = true;
        for (let i = 0; i < word.length; i++) {
          if (grid[row][col + i] !== "") {
            canPlace = false;
            break;
          }
        }

        if (!canPlace) continue;

        for (let i = 0; i < word.length; i++) {
          grid[row][col + i] = word[i];
        }

        placed = true;
      }

      if (direction === "V") {
        if (row + word.length > size) continue;

        let canPlace = true;
        for (let i = 0; i < word.length; i++) {
          if (grid[row + i][col] !== "") {
            canPlace = false;
            break;
          }
        }

        if (!canPlace) continue;

        for (let i = 0; i < word.length; i++) {
          grid[row + i][col] = word[i];
        }

        placed = true;
      }
    }
  });

  // Fill in blanks with random letters
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === "") {
        grid[r][c] =
          String.fromCharCode(97 + Math.floor(Math.random() * 26));
      }
    }
  }

  return grid.map(row => row.join(" "));
}


// Drawing Grid
function createGrid(gridData) {
  gridEl.innerHTML = "";

  gridData.forEach(row => {
    row.split(" ").forEach(letter => {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.textContent = letter;

      cell.addEventListener("mousedown", () => start(cell));
      cell.addEventListener("mouseenter", () => select(cell));
      cell.addEventListener("mouseup", end);

      gridEl.appendChild(cell);
    });
  });
}


// Selection with the mouse

function start(cell) {
  clearSelection();
  isMouseDown = true;
  select(cell);
}

function select(cell) {
  if (!isMouseDown) return;

  if (!selectedCells.includes(cell)) {
    selectedCells.push(cell);
    cell.classList.add("selected");
  }
}

function end() {
  isMouseDown = false;
  checkWord();
}


// check
function checkWord() {
  const word = selectedCells.map(c => c.textContent).join("");

  if (answers.includes(word) && !foundWords.has(word)) {
    foundWords.add(word);

    selectedCells.forEach(c => {
      c.classList.remove("selected");
      c.classList.add("correct");
    });

    foundEl.textContent = foundWords.size;

    if (foundWords.size === 5) {
      messageEl.textContent = " You found all words!";
    }
  } else {
    selectedCells.forEach(c => c.classList.remove("selected"));
  }

  selectedCells = [];
}

function clearSelection() {
  selectedCells.forEach(c => c.classList.remove("selected"));
  selectedCells = [];
}

document.addEventListener("mouseup", () => (isMouseDown = false));
refreshBtn.addEventListener("click", loadGame);

loadGame();
