const CELL_SIZE = 24;

// 0: Dot, 1: Wall, 2: Power Pellet, 3: Empty, 4: Ghost Door, 5: Pacman Start
const MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,2,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,2,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,0,1,1,1,3,1,3,1,1,1,0,1,1,1,1],
    [3,3,3,1,0,1,3,3,3,3,3,3,3,1,0,1,3,3,3],
    [1,1,1,1,0,1,3,1,1,4,1,1,3,1,0,1,1,1,1],
    [3,3,3,3,0,3,3,1,3,3,3,1,3,3,0,3,3,3,3],
    [1,1,1,1,0,1,3,1,1,1,1,1,3,1,0,1,1,1,1],
    [3,3,3,1,0,1,3,3,3,3,3,3,3,1,0,1,3,3,3],
    [1,1,1,1,0,1,3,1,1,1,1,1,3,1,0,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
    [1,2,0,1,0,0,0,0,0,5,0,0,0,0,0,1,0,2,1], // Pacman spawn is roughly here
    [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
    [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

function isWallForPacman(c, r) {
    // Top/Bottom boundaries are absolute
    if (r < 0 || r >= MAP.length) return true;
    
    // Left/Right boundaries: only allow if it's a tunnel row
    if (c < 0 || c >= MAP[0].length) {
        // Rows 7, 9, 11 are tunnels in this map
        return ![7, 9, 11].includes(r);
    }
    
    return MAP[r][c] === 1 || MAP[r][c] === 4; // Door acts as a wall for Pacman
}

function isWallForGhost(nextC, nextR, ghost) {
    // Top/Bottom boundaries are absolute
    if (nextR < 0 || nextR >= MAP.length) return true;

    // Left/Right boundaries: only allow if it's a tunnel row
    if (nextC < 0 || nextC >= MAP[0].length) {
        return ![7, 9, 11].includes(nextR);
    }

    if (MAP[nextR][nextC] === 1) return true;
    if (MAP[nextR][nextC] === 4) {
        if (ghost.state === 'eaten') return false; // Eaten ghosts can enter house
        if (ghost.inHouse) return false; // Ghosts inside can leave
        return true; // Ghosts outside cannot enter
    }
    return false;
}

function drawMap(ctx, currentMap) {
    for (let r = 0; r < currentMap.length; r++) {
        for (let c = 0; c < currentMap[r].length; c++) {
            if (currentMap[r][c] === 1) {
                ctx.fillStyle = '#1919A6';
                ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            } else if (currentMap[r][c] === 4) {
                ctx.fillStyle = 'pink';
                ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE + CELL_SIZE/2 - 2, CELL_SIZE, 4);
            } else if (currentMap[r][c] === 0) {
                ctx.fillStyle = '#ffb8ae';
                ctx.beginPath();
                ctx.arc(c * CELL_SIZE + CELL_SIZE/2, r * CELL_SIZE + CELL_SIZE/2, 3, 0, Math.PI * 2);
                ctx.fill();
            } else if (currentMap[r][c] === 2) {
                ctx.fillStyle = '#ffb8ae';
                ctx.beginPath();
                ctx.arc(c * CELL_SIZE + CELL_SIZE/2, r * CELL_SIZE + CELL_SIZE/2, 8, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}