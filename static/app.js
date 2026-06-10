const socket = io();
const gridElement = document.getElementById("grid");

let rows = 0;
let cols = 0;

const totalNode = document.getElementById("total");
const filledNode = document.getElementById("filled");
const percentNode = document.getElementById("percent");
const entropyNode = document.getElementById("entropy");

function renderStats(stats) {
    totalNode.textContent = String(stats.total);
    filledNode.textContent = String(stats.filled);
    percentNode.textContent = `${stats.percent.toFixed(2)}%`;
    entropyNode.textContent = stats.entropy.toFixed(4);
}

function createGrid(r, c) {
    rows = r;
    cols = c;
    gridElement.innerHTML = "";

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const cell = document.createElement("button");
            cell.className = "cell";
            cell.dataset.row = row;
            cell.dataset.col = col;
            cell.addEventListener("click", () => {
                socket.emit("toggle_cell", { row, col });
            });
            gridElement.appendChild(cell);
        }
    }
}

function updateCell(row, col, state) {
    const cell = gridElement.children[row * cols + col];
    if (!cell) return;
    cell.classList.toggle("active", state === 1);
}

socket.on("state_init", (payload) => {
    renderStats(payload.stats);
    createGrid(payload.rows, payload.cols);
    payload.active.forEach(({ row, col }) => updateCell(row, col, 1));
});

socket.on("cell_updated", (payload) => {
    updateCell(payload.row, payload.col, payload.state);
});

socket.on("server_error", (payload) => {
    alert(payload.message);
});

socket.on("stats_updated", renderStats);
