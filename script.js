const gridSize = 10;
const grid = document.getElementById("grid");

let cells = [];

const start = [0, 0];
const end = [9, 9];

const walls = [
    [1,1],[1,2],[1,3],
    [2,3],[3,3],[4,3],
    [5,5],[6,5],[7,5]
];

function createGrid() {
    grid.innerHTML = "";
    cells = [];

    for(let row = 0; row < gridSize; row++) {
        let rowCells = [];

        for(let col = 0; col < gridSize; col++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");

            if(row === start[0] && col === start[1]) {
                cell.classList.add("start");
            }

            if(row === end[0] && col === end[1]) {
                cell.classList.add("end");
            }

            walls.forEach(w => {
                if(row === w[0] && col === w[1]) {
                    cell.classList.add("wall");
                }
            });

            grid.appendChild(cell);
            rowCells.push(cell);
        }

        cells.push(rowCells);
    }
}

function isValid(r, c, visited) {
    return (
        r >= 0 &&
        c >= 0 &&
        r < gridSize &&
        c < gridSize &&
        !visited[r][c] &&
        !walls.some(w => w[0] === r && w[1] === c)
    );
}

async function runDFS() {

    resetGrid();

    let visited = Array.from({length:gridSize},
        () => Array(gridSize).fill(false));

    async function dfs(r, c) {

        if(!isValid(r, c, visited)) return false;

        visited[r][c] = true;

        if(!(r === start[0] && c === start[1]) &&
           !(r === end[0] && c === end[1])) {

            cells[r][c].classList.add("visited");
        }

        await sleep(100);

        if(r === end[0] && c === end[1]) {
            return true;
        }

        const directions = [
            [0,1],
            [1,0],
            [0,-1],
            [-1,0]
        ];

        for(let d of directions) {
            const nr = r + d[0];
            const nc = c + d[1];

            if(await dfs(nr, nc)) {

                if(!(r === start[0] && c === start[1])) {
                    cells[r][c].classList.add("path");
                }

                return true;
            }
        }

        return false;
    }

    dfs(start[0], start[1]);
}

async function runUCS() {

    resetGrid();

    let queue = [[0, start[0], start[1], []]];
    let visited = Array.from({length:gridSize},
        () => Array(gridSize).fill(false));

    while(queue.length > 0) {

        queue.sort((a,b) => a[0] - b[0]);

        let [cost, r, c, path] = queue.shift();

        if(!isValid(r, c, visited)) continue;

        visited[r][c] = true;

        path = [...path, [r,c]];

        if(!(r === start[0] && c === start[1]) &&
           !(r === end[0] && c === end[1])) {

            cells[r][c].classList.add("visited");
        }

        await sleep(100);

        if(r === end[0] && c === end[1]) {

            for(let p of path) {

                let pr = p[0];
                let pc = p[1];

                if(!(pr === start[0] && pc === start[1]) &&
                   !(pr === end[0] && pc === end[1])) {

                    cells[pr][pc].classList.add("path");
                }
            }

            return;
        }

        const directions = [
            [0,1],
            [1,0],
            [0,-1],
            [-1,0]
        ];

        for(let d of directions) {

            let nr = r + d[0];
            let nc = c + d[1];

            queue.push([cost + 1, nr, nc, path]);
        }
    }
}

function resetGrid() {
    createGrid();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

createGrid();